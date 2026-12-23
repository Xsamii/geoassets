using GeoAssets.Features.Auth;
using Npgsql;

namespace GeoAssets.Infrastructure.Persistence;

public sealed record MutationResult(object Body, int Status, long? ResourceId, long? Version, string ResourceType);
public static class Mutations
{
    public static Guid Key(HttpContext http) => Guid.TryParse(http.Request.Headers["Idempotency-Key"], out var k) ? k : throw new ApiFault(400, "IDEMPOTENCY_KEY_REQUIRED");
    public static long Version(HttpContext h)
    {
        var tag = h.Request.Headers.IfMatch.ToString();
        if (tag.Length == 0) throw new ApiFault(428, "PRECONDITION_REQUIRED");
        if (tag.Length < 4 || !tag.StartsWith("\"v") || !tag.EndsWith('"') || !long.TryParse(tag[2..^1], out var version) || version < 1) throw new ApiFault(422, "INVALID_INPUT");
        return version;
    }
    public static async Task<IResult> Run(HttpContext h, Database db, string canonical,
        Func<NpgsqlConnection, NpgsqlTransaction, CancellationToken, Task<MutationResult>> apply,
        Func<NpgsqlConnection, NpgsqlTransaction, long?, long?, CancellationToken, Task<object>> replay)
    {
        var ct = h.RequestAborted; var user = (AppUser)h.Items["actor"]!; var key = Key(h);
        var digest = Database.Digest(h.Request.Method + ":" + h.Request.Path + ":" + canonical + ":" + h.Request.Headers.IfMatch);
        await using var c = await db.Open(ct); await using var tx = await c.BeginTransactionAsync(ct);
        // Re-authorize while holding the actor row through commit.
        var role = await Database.Scalar(c, tx, "SELECT role FROM app_user WHERE id=@id AND is_active AND security_version=@sv FOR SHARE", ct, ("id", user.Id), ("sv", user.SecurityVersion));
        if (role as string != "administrator") throw new ApiFault(403, "FORBIDDEN");
        await Database.Scalar(c, tx, "SELECT pg_advisory_xact_lock(hashtextextended(@scope,0))", ct, ("scope", user.Id + ":" + key));
        var previous = await Database.Query(c, tx, "SELECT request_digest,resource_id,result_version,http_status FROM operation_outcome WHERE actor_id=@actor AND idempotency_key=@key",
            r => (Digest: r.GetString(0), Id: r.IsDBNull(1) ? (long?)null : r.GetInt64(1), Version: r.IsDBNull(2) ? (long?)null : r.GetInt64(2), Status: r.GetInt32(3)), ct, ("actor", user.Id), ("key", key));
        if (previous.Count > 0)
        {
            var p = previous[0]; if (p.Digest != digest) throw new ApiFault(409, "IDEMPOTENCY_KEY_REUSED");
            var body = await replay(c, tx, p.Id, p.Version, ct); await tx.CommitAsync(ct);
            h.Response.Headers["Idempotent-Replayed"] = "true"; if (p.Version is not null) h.Response.Headers.ETag = $"\"v{p.Version}\"";
            return Results.Json(body, statusCode: p.Status);
        }
        var result = await apply(c, tx, ct);
        await Database.Exec(c, tx, "INSERT INTO operation_outcome(actor_id,idempotency_key,request_digest,resource_type,resource_id,result_version,http_status) VALUES(@actor,@key,@digest,@kind,@id,@v,@status)", ct,
            ("actor", user.Id), ("key", key), ("digest", digest), ("kind", result.ResourceType), ("id", result.ResourceId), ("v", result.Version), ("status", result.Status));
        await tx.CommitAsync(ct); if (result.Version is not null) h.Response.Headers.ETag = $"\"v{result.Version}\"";
        return Results.Json(result.Body, statusCode: result.Status);
    }
}
