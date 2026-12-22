using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;
using Npgsql;

namespace GeoAssets;

public static class Endpoints
{
    static void Admin(HttpContext h) { if(((AppUser)h.Items["actor"]!).Role!="administrator") throw new ApiFault(403,"FORBIDDEN"); }
    static string Serialize(object v)=>JsonSerializer.Serialize(v,Database.Json);
    static async Task<Asset> GetAsset(NpgsqlConnection c,NpgsqlTransaction? tx,long id,CancellationToken ct)
    { var rows=await Database.Query(c,tx,"SELECT "+Database.AssetFields+" FROM asset WHERE id=@id AND deleted_at IS NULL",Database.Asset,ct,("id",id));return rows.FirstOrDefault()??throw new ApiFault(404,"ASSET_UNAVAILABLE"); }
    static async Task<(long Id,bool Inside)> Boundary(NpgsqlConnection c,NpgsqlTransaction? tx,GeoPoint point,CancellationToken ct)
    {
        var list=await Database.Query(c,tx,"SELECT id,ST_Covers(geometry,ST_SetSRID(ST_MakePoint(@lon,@lat),4326)) FROM boundary_version WHERE active FOR SHARE",r=>(r.GetInt64(0),r.GetBoolean(1)),ct,("lon",point.Coordinates[0]),("lat",point.Coordinates[1]));
        if(list.Count!=1) throw new ApiFault(503,"BOUNDARY_UNAVAILABLE");
        if(!list[0].Item2) throw new ApiFault(422,"OUTSIDE_SAUDI_BOUNDARY");return list[0];
    }
    static async Task<List<Candidate>> Nearby(NpgsqlConnection c,NpgsqlTransaction? tx,long categoryId,GeoPoint point,CancellationToken ct,long? exclude=null)
    {
        return await Database.Query(c,tx,"SELECT id,asset_number,name,condition,ST_Distance(location,ST_SetSRID(ST_MakePoint(@lon,@lat),4326)::geography,true),version FROM asset WHERE deleted_at IS NULL AND category_id=@category AND id<>@exclude AND ST_DWithin(location,ST_SetSRID(ST_MakePoint(@lon,@lat),4326)::geography,10.0,true) ORDER BY id",r=>new Candidate(r.GetInt64(0),r.GetString(1),r.GetString(2),r.GetString(3),r.GetDouble(4),r.GetInt64(5)),ct,("category",categoryId),("exclude",exclude??0),("lon",point.Coordinates[0]),("lat",point.Coordinates[1]));
    }
    static string Binding(Guid actor,long category,GeoPoint point,IReadOnlyList<Candidate> candidates)=>Database.Digest(Serialize(new{actor,category,point,candidates=candidates.Select(x=>new{x.Id,x.Version})}));
    static NearbyResult Warning(IDataProtector protector,string binding,IReadOnlyList<Candidate> candidates,string? payload=null)
    {
        if(candidates.Count==0)return new(candidates,null,null);
        var expiry=DateTimeOffset.UtcNow.AddMinutes(5);
        var token=protector.Protect(Serialize(new Confirmation(binding,payload,expiry)));
        return new(candidates,token,expiry);
    }
    sealed record Confirmation(string Binding,string? Payload,DateTimeOffset Expires);
    public static void Map(WebApplication app)
    {
        app.MapGet("/api/v1/categories",async(Database db,CancellationToken ct)=>{await using var c=await db.Open(ct);return Results.Ok(await Database.Query(c,null,"SELECT id,name_ar,name_en,version FROM category ORDER BY id",Database.Category,ct));});
        app.MapGet("/api/v1/categories/{id:long}",async(long id,Database db,HttpContext h)=>{
            await using var c=await db.Open(h.RequestAborted);var rows=await Database.Query(c,null,"SELECT id,name_ar,name_en,version FROM category WHERE id=@id",Database.Category,h.RequestAborted,("id",id));
            var row=rows.FirstOrDefault()??throw new ApiFault(404,"CATEGORY_UNAVAILABLE");h.Response.Headers.ETag=$"\"v{row.Version}\"";return Results.Ok(row);
        });
        app.MapPost("/api/v1/categories",async(CategoryWrite input,HttpContext h,Database db)=>{
            Admin(h);var value=new CategoryWrite(Rules.Text(input.NameAr,1,50),Rules.Text(input.NameEn,1,50));
            return await Mutations.Run(h,db,Serialize(value),async(c,tx,ct)=>{
                var rows=await Database.Query(c,tx,"INSERT INTO category(name_ar,name_en) VALUES(@ar,@en) RETURNING id,name_ar,name_en,version",Database.Category,ct,("ar",value.NameAr),("en",value.NameEn));
                return new(rows[0],201,rows[0].Id,rows[0].Version,"category");
            },(_,_,id,v,_)=>Task.FromResult<object>(new Category(id!.Value,value.NameAr,value.NameEn,v!.Value)));
        });
        app.MapPut("/api/v1/categories/{id:long}",async(long id,CategoryWrite input,HttpContext h,Database db)=>{
            Admin(h);var expected=Mutations.Version(h);var value=new CategoryWrite(Rules.Text(input.NameAr,1,50),Rules.Text(input.NameEn,1,50));
            return await Mutations.Run(h,db,Serialize(value),async(c,tx,ct)=>{
                var old=await Database.Scalar(c,tx,"SELECT version FROM category WHERE id=@id FOR UPDATE",ct,("id",id));
                if(old is null)throw new ApiFault(404,"CATEGORY_UNAVAILABLE");if((long)old!=expected)throw new ApiFault(412,"STALE_VERSION");
                var rows=await Database.Query(c,tx,"UPDATE category SET name_ar=@ar,name_en=@en,version=version+1 WHERE id=@id RETURNING id,name_ar,name_en,version",Database.Category,ct,("id",id),("ar",value.NameAr),("en",value.NameEn));
                return new(rows[0],200,id,rows[0].Version,"category");
            },(_,_,rid,v,_)=>Task.FromResult<object>(new Category(rid!.Value,value.NameAr,value.NameEn,v!.Value)));
        });
        app.MapGet("/api/v1/assets/{id:long}",async(long id,HttpContext h,Database db)=>{await using var c=await db.Open(h.RequestAborted);var a=await GetAsset(c,null,id,h.RequestAborted);h.Response.Headers.ETag=$"\"v{a.Version}\"";return Results.Ok(a);});
        app.MapPost("/api/v1/nearby-preview",async(NearbyWrite input,HttpContext h,Database db,IDataProtectionProvider data)=>{
            Admin(h);if(input.ExcludeAssetId is <=0)throw new ApiFault(422,"INVALID_INPUT");
            var point=Rules.Point(input.Location);if(input.CategoryId<1)throw new ApiFault(422,"INVALID_INPUT");
            await using var c=await db.Open(h.RequestAborted);await Boundary(c,null,point,h.RequestAborted);
            var candidates=await Nearby(c,null,input.CategoryId,point,h.RequestAborted,input.ExcludeAssetId);
            return Results.Ok(Warning(data.CreateProtector("GeoAssets.Nearby.v1"),Binding(((AppUser)h.Items["actor"]!).Id,input.CategoryId,point,candidates),candidates));
        });
        app.MapPost("/api/v1/assets",async(AssetWrite input,HttpContext h,Database db,IDataProtectionProvider data)=>{
            Admin(h);var point=Rules.Point(input.Location);var value=input with{Name=Rules.Text(input.Name,1,100),Notes=Rules.Text(input.Notes,0,1000,false),Condition=Rules.Condition(input.Condition),Location=point,NearbyConfirmation=null};
            if(value.CategoryId<1 || value.PhotoAction!="keep")throw new ApiFault(422,"INVALID_INPUT","R0.1 registration accepts no-photo JSON with photoAction=keep.");
            var payload=Database.Digest(Serialize(value));var actor=(AppUser)h.Items["actor"]!;
            return await Mutations.Run(h,db,Serialize(value),async(c,tx,ct)=>{
                if(await Database.Scalar(c,tx,"SELECT id FROM category WHERE id=@id FOR KEY SHARE",ct,("id",value.CategoryId)) is null)throw new ApiFault(409,"CATEGORY_UNAVAILABLE");
                var boundary=await Boundary(c,tx,point,ct);
                // Serialize same-category registrations so concurrent saves recheck prior commits.
                await Database.Scalar(c,tx,"SELECT pg_advisory_xact_lock(hashtextextended(@scope,0))",ct,("scope","asset-category:"+value.CategoryId));
                var candidates=await Nearby(c,tx,value.CategoryId,point,ct);
                var protector=data.CreateProtector("GeoAssets.Nearby.v1");var binding=Binding(actor.Id,value.CategoryId,point,candidates);
                if(candidates.Count>0)
                {
                    var accepted=false;
                    if(input.NearbyConfirmation is not null) try {var token=JsonSerializer.Deserialize<Confirmation>(protector.Unprotect(input.NearbyConfirmation),Database.Json);accepted=token is not null && token.Expires>DateTimeOffset.UtcNow && token.Binding==binding && token.Payload==payload;} catch(Exception e) when(e is CryptographicException or JsonException or FormatException){ }
                    if(!accepted)throw new ApiFault(409,"NEARBY_CONFIRMATION_REQUIRED",nearby:Warning(protector,binding,candidates,payload));
                }
                var a=(await Database.Query(c,tx,"INSERT INTO asset(name,category_id,condition,location,notes,boundary_version_id,search_name) VALUES(@name,@category,@condition,ST_SetSRID(ST_MakePoint(@lon,@lat),4326)::geography,@notes,@boundary,@search) RETURNING "+Database.AssetFields,Database.Asset,ct,("name",value.Name),("category",value.CategoryId),("condition",value.Condition),("lon",point.Coordinates[0]),("lat",point.Coordinates[1]),("notes",value.Notes),("boundary",boundary.Id),("search",Rules.Normalize(value.Name))))[0];
                await Database.Exec(c,tx,"UPDATE asset SET search_number=@number WHERE id=@id",ct,("number",Rules.Normalize(a.AssetNumber)),("id",a.Id));
                return new(a,201,a.Id,a.Version,"asset");
            },async(c,tx,id,_,ct)=>await GetAsset(c,tx,id!.Value,ct));
        });
        app.MapPost("/api/v1/asset-queries",async(AssetFilter filter,HttpContext h,Database db)=>{
            if(!Guid.TryParse(h.Request.Headers["X-Query-ID"],out var queryId))throw new ApiFault(422,"INVALID_INPUT");
            if(filter.CategoryId is not null || filter.Condition is not null || filter.FromDate is not null || filter.ToDate is not null)throw new ApiFault(422,"INVALID_INPUT","Combined filters are deferred from R0.1.");
            var q=Rules.Text(filter.Q??"",0,100,false);await using var c=await db.Open(h.RequestAborted);
            var items=await Database.Query(c,null,"SELECT id,asset_number,name,category_id,condition,ST_X(location::geometry),ST_Y(location::geometry),registered_at,version FROM asset WHERE deleted_at IS NULL AND (search_name LIKE @q ESCAPE E'\\\\' OR search_number LIKE @q ESCAPE E'\\\\') ORDER BY registered_at DESC,id DESC",r=>new AssetSummary(r.GetInt64(0),r.GetString(1),r.GetString(2),r.GetInt64(3),r.GetString(4),new("Point",[r.GetDouble(5),r.GetDouble(6)]),r.GetDateTime(7),r.GetInt64(8)),h.RequestAborted,("q",Rules.LiteralPattern(q)));
            return Results.Ok(new{queryId,asOf=DateTimeOffset.UtcNow,totalMatches=items.Count,filter=new{q},items});
        });
        app.MapGet("/api/v1/operations/{key:guid}",async(Guid key,HttpContext h,Database db)=>{
            var actor=(AppUser)h.Items["actor"]!;Admin(h);await using var c=await db.Open(h.RequestAborted);
            var rows=await Database.Query(c,null,"SELECT resource_type,resource_id,result_version,http_status FROM operation_outcome WHERE actor_id=@actor AND idempotency_key=@key",r=>new{key,status="committed",resourceType=r.GetString(0),resourceId=r.IsDBNull(1)?null:r.GetInt64(1).ToString(),resultVersion=r.IsDBNull(2)?(long?)null:r.GetInt64(2),httpStatus=(int?)r.GetInt32(3),code=(string?)null},h.RequestAborted,("actor",actor.Id),("key",key));
            return rows.Count>0?(IResult)Results.Ok(rows[0]):Results.Json(new{key,status="unknown",resourceType=(string?)null,resourceId=(string?)null,resultVersion=(long?)null,httpStatus=(int?)null,code=(string?)null},statusCode:202);
        });
    }
}
