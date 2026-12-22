using Npgsql;
using NpgsqlTypes;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace GeoAssets;

public sealed class Database(NpgsqlDataSource source)
{
    public async Task<NpgsqlConnection> Open(CancellationToken ct) => await source.OpenConnectionAsync(ct);
    public static NpgsqlCommand Command(NpgsqlConnection c, NpgsqlTransaction? tx, string sql, params (string,object?)[] values)
    {
        var cmd=new NpgsqlCommand(sql,c,tx);
        foreach(var (name,value) in values) { if(value is null) cmd.Parameters.Add(new NpgsqlParameter(name,name is "id" or "v"?NpgsqlDbType.Bigint:NpgsqlDbType.Text){Value=DBNull.Value}); else cmd.Parameters.AddWithValue(name,value); }
        return cmd;
    }
    public static async Task<List<T>> Query<T>(NpgsqlConnection c,NpgsqlTransaction? tx,string sql,Func<NpgsqlDataReader,T> map,CancellationToken ct,params (string,object?)[] values)
    {
        await using var cmd=Command(c,tx,sql,values); await using var reader=await cmd.ExecuteReaderAsync(ct);
        var items=new List<T>(); while(await reader.ReadAsync(ct)) items.Add(map(reader)); return items;
    }
    public static async Task<object?> Scalar(NpgsqlConnection c,NpgsqlTransaction? tx,string sql,CancellationToken ct,params (string,object?)[] values)
    { await using var cmd=Command(c,tx,sql,values); return await cmd.ExecuteScalarAsync(ct); }
    public static async Task Exec(NpgsqlConnection c,NpgsqlTransaction? tx,string sql,CancellationToken ct,params (string,object?)[] values)
    { await using var cmd=Command(c,tx,sql,values); await cmd.ExecuteNonQueryAsync(ct); }
    public static Category Category(NpgsqlDataReader r)=>new(r.GetInt64(0),r.GetString(1),r.GetString(2),r.GetInt64(3));
    public static AppUser User(NpgsqlDataReader r)=>new(r.GetGuid(0),r.GetString(1),r.GetString(2),r.GetString(3),r.GetBoolean(4),r.GetInt64(5),r.GetString(6),r.GetInt64(7));
    public const string UserFields="id,username,full_name,role,is_active,version,password_hash,security_version";
    public const string AssetFields="id,asset_number,name,category_id,condition,ST_X(location::geometry),ST_Y(location::geometry),notes,registered_at,version";
    public static Asset Asset(NpgsqlDataReader r)=>new(r.GetInt64(0),r.GetString(1),r.GetString(2),r.GetInt64(3),r.GetString(4),new("Point",[r.GetDouble(5),r.GetDouble(6)]),r.GetString(7),false,r.GetDateTime(8),r.GetInt64(9));
    public static string Digest(string text)=>Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)));
    public static readonly JsonSerializerOptions Json=new(JsonSerializerDefaults.Web);
}

public sealed record MutationResult(object Body,int Status,long? ResourceId,long? Version,string ResourceType);
public static class Mutations
{
    public static Guid Key(HttpContext http)=>Guid.TryParse(http.Request.Headers["Idempotency-Key"],out var k)?k:throw new ApiFault(400,"IDEMPOTENCY_KEY_REQUIRED");
    public static long Version(HttpContext h)
    {
        var tag=h.Request.Headers.IfMatch.ToString();
        if(tag.Length==0) throw new ApiFault(428,"PRECONDITION_REQUIRED");
        if(tag.Length<4 || !tag.StartsWith("\"v") || !tag.EndsWith('"') || !long.TryParse(tag[2..^1],out var version) || version<1) throw new ApiFault(422,"INVALID_INPUT");
        return version;
    }
    public static async Task<IResult> Run(HttpContext h,Database db,string canonical,
        Func<NpgsqlConnection,NpgsqlTransaction,CancellationToken,Task<MutationResult>> apply,
        Func<NpgsqlConnection,NpgsqlTransaction,long?,long?,CancellationToken,Task<object>> replay)
    {
        var ct=h.RequestAborted; var user=(AppUser)h.Items["actor"]!; var key=Key(h);
        var digest=Database.Digest(h.Request.Method+":"+h.Request.Path+":"+canonical+":"+h.Request.Headers.IfMatch);
        await using var c=await db.Open(ct); await using var tx=await c.BeginTransactionAsync(ct);
        // Re-authorize while holding the actor row through commit.
        var role=await Database.Scalar(c,tx,"SELECT role FROM app_user WHERE id=@id AND is_active AND security_version=@sv FOR SHARE",ct,("id",user.Id),("sv",user.SecurityVersion));
        if(role as string!="administrator") throw new ApiFault(403,"FORBIDDEN");
        await Database.Scalar(c,tx,"SELECT pg_advisory_xact_lock(hashtextextended(@scope,0))",ct,("scope",user.Id+":"+key));
        var previous=await Database.Query(c,tx,"SELECT request_digest,resource_id,result_version,http_status FROM operation_outcome WHERE actor_id=@actor AND idempotency_key=@key",
            r=>(Digest:r.GetString(0),Id:r.IsDBNull(1)?(long?)null:r.GetInt64(1),Version:r.IsDBNull(2)?(long?)null:r.GetInt64(2),Status:r.GetInt32(3)),ct,("actor",user.Id),("key",key));
        if(previous.Count>0)
        {
            var p=previous[0]; if(p.Digest!=digest) throw new ApiFault(409,"IDEMPOTENCY_KEY_REUSED");
            var body=await replay(c,tx,p.Id,p.Version,ct); await tx.CommitAsync(ct);
            h.Response.Headers["Idempotent-Replayed"]="true"; if(p.Version is not null) h.Response.Headers.ETag=$"\"v{p.Version}\"";
            return Results.Json(body,statusCode:p.Status);
        }
        var result=await apply(c,tx,ct);
        await Database.Exec(c,tx,"INSERT INTO operation_outcome(actor_id,idempotency_key,request_digest,resource_type,resource_id,result_version,http_status) VALUES(@actor,@key,@digest,@kind,@id,@v,@status)",ct,
            ("actor",user.Id),("key",key),("digest",digest),("kind",result.ResourceType),("id",result.ResourceId),("v",result.Version),("status",result.Status));
        await tx.CommitAsync(ct); if(result.Version is not null) h.Response.Headers.ETag=$"\"v{result.Version}\"";
        return Results.Json(result.Body,statusCode:result.Status);
    }
}
