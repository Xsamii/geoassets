using GeoAssets.Features.Auth;
using GeoAssets.Infrastructure.Persistence;
using static GeoAssets.Features.Auth.ActorAccess;

namespace GeoAssets.Features.Operations;

public static class OperationEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/api/v1/operations/{key:guid}", async (Guid key, HttpContext h, Database db) =>
        {
            var actor = (AppUser)h.Items["actor"]!; Admin(h); await using var c = await db.Open(h.RequestAborted);
            var rows = await Database.Query(c, null, "SELECT resource_type,resource_id,result_version,http_status FROM operation_outcome WHERE actor_id=@actor AND idempotency_key=@key", r => new { key, status = "committed", resourceType = r.GetString(0), resourceId = r.IsDBNull(1) ? null : r.GetInt64(1).ToString(), resultVersion = r.IsDBNull(2) ? (long?)null : r.GetInt64(2), httpStatus = (int?)r.GetInt32(3), code = (string?)null }, h.RequestAborted, ("actor", actor.Id), ("key", key));
            return rows.Count > 0 ? (IResult)Results.Ok(rows[0]) : Results.Json(new { key, status = "unknown", resourceType = (string?)null, resourceId = (string?)null, resultVersion = (long?)null, httpStatus = (int?)null, code = (string?)null }, statusCode: 202);
        });
    }
}
