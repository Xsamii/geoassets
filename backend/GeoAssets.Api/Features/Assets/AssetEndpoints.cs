using GeoAssets.Features.Auth;
using GeoAssets.Infrastructure.Persistence;
using GeoAssets.Infrastructure.Geospatial;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.DataProtection;
using static GeoAssets.Shared.ApiJson;
using static GeoAssets.Features.Auth.ActorAccess;
using static GeoAssets.Features.Assets.AssetQueries;

namespace GeoAssets.Features.Assets;

public static class AssetEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/api/v1/assets/{id:long}", async (long id, HttpContext h, Database db) => { await using var c = await db.Open(h.RequestAborted); var a = await GetAsset(c, null, id, h.RequestAborted); h.Response.Headers.ETag = $"\"v{a.Version}\""; return Results.Ok(a); });
        app.MapPost("/api/v1/nearby-preview", async (NearbyWrite input, HttpContext h, Database db, IDataProtectionProvider data) =>
        {
            Admin(h); if (input.ExcludeAssetId is <= 0) throw new ApiFault(422, "INVALID_INPUT");
            var point = Rules.Point(input.Location); if (input.CategoryId < 1) throw new ApiFault(422, "INVALID_INPUT");
            await using var c = await db.Open(h.RequestAborted); await Boundary(c, null, point, h.RequestAborted);
            var candidates = await Nearby(c, null, input.CategoryId, point, h.RequestAborted, input.ExcludeAssetId);
            return Results.Ok(Warning(data.CreateProtector("GeoAssets.Nearby.v1"), Binding(((AppUser)h.Items["actor"]!).Id, input.CategoryId, point, candidates), candidates));
        });
        app.MapPost("/api/v1/assets", async (AssetWrite input, HttpContext h, Database db, IDataProtectionProvider data) =>
        {
            Admin(h); var point = Rules.Point(input.Location); var value = input with { Name = Rules.Text(input.Name, 1, 100), Notes = Rules.Text(input.Notes, 0, 1000, false), Condition = AssetRules.Condition(input.Condition), Location = point, NearbyConfirmation = null };
            if (value.CategoryId < 1 || value.PhotoAction != "keep") throw new ApiFault(422, "INVALID_INPUT", "R0.1 registration accepts no-photo JSON with photoAction=keep.");
            var payload = Database.Digest(Serialize(value)); var actor = (AppUser)h.Items["actor"]!;
            return await Mutations.Run(h, db, Serialize(value), async (c, tx, ct) =>
            {
                if (await Database.Scalar(c, tx, "SELECT id FROM category WHERE id=@id FOR KEY SHARE", ct, ("id", value.CategoryId)) is null) throw new ApiFault(409, "CATEGORY_UNAVAILABLE");
                var boundary = await Boundary(c, tx, point, ct);
                // Serialize same-category registrations so concurrent saves recheck prior commits.
                await Database.Scalar(c, tx, "SELECT pg_advisory_xact_lock(hashtextextended(@scope,0))", ct, ("scope", "asset-category:" + value.CategoryId));
                var candidates = await Nearby(c, tx, value.CategoryId, point, ct);
                var protector = data.CreateProtector("GeoAssets.Nearby.v1"); var binding = Binding(actor.Id, value.CategoryId, point, candidates);
                if (candidates.Count > 0)
                {
                    var accepted = false;
                    if (input.NearbyConfirmation is not null) try { var token = JsonSerializer.Deserialize<Confirmation>(protector.Unprotect(input.NearbyConfirmation), Database.Json); accepted = token is not null && token.Expires > DateTimeOffset.UtcNow && token.Binding == binding && token.Payload == payload; } catch (Exception e) when (e is CryptographicException or JsonException or FormatException) { }
                    if (!accepted) throw new ApiFault(409, "NEARBY_CONFIRMATION_REQUIRED", nearby: Warning(protector, binding, candidates, payload));
                }
                var a = (await Database.Query(c, tx, "INSERT INTO asset(name,category_id,condition,location,notes,boundary_version_id,search_name) VALUES(@name,@category,@condition," + PostgisSql.Wgs84GeographyPoint + ",@notes,@boundary,@search) RETURNING " + Database.AssetFields, Database.Asset, ct, ("name", value.Name), ("category", value.CategoryId), ("condition", value.Condition), ("lon", point.Coordinates[0]), ("lat", point.Coordinates[1]), ("notes", value.Notes), ("boundary", boundary.Id), ("search", Rules.Normalize(value.Name))))[0];
                await Database.Exec(c, tx, "UPDATE asset SET search_number=@number WHERE id=@id", ct, ("number", Rules.Normalize(a.AssetNumber)), ("id", a.Id));
                return new(a, 201, a.Id, a.Version, "asset");
            }, async (c, tx, id, _, ct) => await GetAsset(c, tx, id!.Value, ct));
        });
        app.MapPost("/api/v1/asset-queries", async (AssetFilter filter, HttpContext h, Database db) =>
        {
            if (!Guid.TryParse(h.Request.Headers["X-Query-ID"], out var queryId)) throw new ApiFault(422, "INVALID_INPUT");
            if (filter.CategoryId is not null || filter.Condition is not null || filter.FromDate is not null || filter.ToDate is not null) throw new ApiFault(422, "INVALID_INPUT", "Combined filters are deferred from R0.1.");
            var q = Rules.Text(filter.Q ?? "", 0, 100, false); await using var c = await db.Open(h.RequestAborted);
            var items = await Database.Query(c, null, "SELECT id,asset_number,name,category_id,condition,ST_X(location::geometry),ST_Y(location::geometry),registered_at,version FROM asset WHERE deleted_at IS NULL AND (search_name LIKE @q ESCAPE E'\\\\' OR search_number LIKE @q ESCAPE E'\\\\') ORDER BY registered_at DESC,id DESC", r => new AssetSummary(r.GetInt64(0), r.GetString(1), r.GetString(2), r.GetInt64(3), r.GetString(4), new("Point", [r.GetDouble(5), r.GetDouble(6)]), r.GetDateTime(7), r.GetInt64(8)), h.RequestAborted, ("q", Rules.LiteralPattern(q)));
            return Results.Ok(new { queryId, asOf = DateTimeOffset.UtcNow, totalMatches = items.Count, filter = new { q }, items });
        });
    }
}
