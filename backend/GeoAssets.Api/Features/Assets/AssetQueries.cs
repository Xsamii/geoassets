using GeoAssets.Infrastructure.Persistence;
using GeoAssets.Infrastructure.Geospatial;
using Microsoft.AspNetCore.DataProtection;
using Npgsql;
using static GeoAssets.Shared.ApiJson;

namespace GeoAssets.Features.Assets;

public static class AssetQueries
{
    internal static async Task<Asset> GetAsset(NpgsqlConnection c, NpgsqlTransaction? tx, long id, CancellationToken ct)
    { var rows = await Database.Query(c, tx, "SELECT " + Database.AssetFields + " FROM asset WHERE id=@id AND deleted_at IS NULL", Database.Asset, ct, ("id", id)); return rows.FirstOrDefault() ?? throw new ApiFault(404, "ASSET_UNAVAILABLE"); }
    internal static async Task<(long Id, bool Inside)> Boundary(NpgsqlConnection c, NpgsqlTransaction? tx, GeoPoint point, CancellationToken ct)
    {
        var list = await BoundaryCoverageQuery.ReadActive(c, tx, point, ct);
        if (list.Count != 1) throw new ApiFault(503, "BOUNDARY_UNAVAILABLE");
        if (!list[0].Inside) throw new ApiFault(422, "OUTSIDE_SAUDI_BOUNDARY"); return (list[0].Id, list[0].Inside);
    }
    internal static async Task<List<Candidate>> Nearby(NpgsqlConnection c, NpgsqlTransaction? tx, long categoryId, GeoPoint point, CancellationToken ct, long? exclude = null)
    {
        return await Database.Query(c, tx, "SELECT id,asset_number,name,condition,ST_Distance(location," + PostgisSql.Wgs84GeographyPoint + ",true),version FROM asset WHERE deleted_at IS NULL AND category_id=@category AND id<>@exclude AND ST_DWithin(location," + PostgisSql.Wgs84GeographyPoint + ",10.0,true) ORDER BY id", r => new Candidate(r.GetInt64(0), r.GetString(1), r.GetString(2), r.GetString(3), r.GetDouble(4), r.GetInt64(5)), ct, ("category", categoryId), ("exclude", exclude ?? 0), ("lon", point.Coordinates[0]), ("lat", point.Coordinates[1]));
    }
    internal static string Binding(Guid actor, long category, GeoPoint point, IReadOnlyList<Candidate> candidates) => Database.Digest(Serialize(new { actor, category, point, candidates = candidates.Select(x => new { x.Id, x.Version }) }));
    internal static NearbyResult Warning(IDataProtector protector, string binding, IReadOnlyList<Candidate> candidates, string? payload = null)
    {
        if (candidates.Count == 0) return new(candidates, null, null);
        var expiry = DateTimeOffset.UtcNow.AddMinutes(5);
        var token = protector.Protect(Serialize(new Confirmation(binding, payload, expiry)));
        return new(candidates, token, expiry);
    }
    internal sealed record Confirmation(string Binding, string? Payload, DateTimeOffset Expires);

}
