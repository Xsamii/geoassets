using GeoAssets.Infrastructure.Persistence;
using Npgsql;

namespace GeoAssets.Infrastructure.Geospatial;

/// <summary>
/// Reads active reference coverage without applying feature-specific rejection policy.
/// The caller retains connection/transaction ownership and the existing share lock.
/// </summary>
public static class BoundaryCoverageQuery
{
    public static Task<List<BoundaryCoverage>> ReadActive(
        NpgsqlConnection connection, NpgsqlTransaction? transaction, GeoPoint point, CancellationToken ct)
        => Database.Query(connection, transaction,
            "SELECT id,ST_Covers(geometry," + PostgisSql.Wgs84Point + ") FROM boundary_version WHERE active FOR SHARE",
            reader => new BoundaryCoverage(reader.GetInt64(0), reader.GetBoolean(1)), ct,
            ("lon", point.Coordinates[0]), ("lat", point.Coordinates[1]));
}
