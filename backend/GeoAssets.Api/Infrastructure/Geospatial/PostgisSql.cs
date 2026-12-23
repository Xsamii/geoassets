namespace GeoAssets.Infrastructure.Geospatial;

/// <summary>
/// Reusable parameterized WGS84 point expressions. Callers supply @lon/@lat
/// through Npgsql parameters and keep their own filters and transaction policy.
/// </summary>
public static class PostgisSql
{
    public const string Wgs84Point = "ST_SetSRID(ST_MakePoint(@lon,@lat),4326)";
    public const string Wgs84GeographyPoint = Wgs84Point + "::geography";
}
