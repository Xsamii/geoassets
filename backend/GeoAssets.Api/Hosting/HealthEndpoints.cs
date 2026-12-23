using GeoAssets.Infrastructure.Persistence;

namespace GeoAssets.Hosting;

public static class HealthEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/health/live", () => Results.Ok(new { status = "live" }));
        app.MapGet("/health/ready", async (Database db, CancellationToken ct) => { await using var c = await db.Open(ct); var count = await Database.Scalar(c, null, "SELECT count(*) FROM boundary_version WHERE active", ct); if (count is not long n || n != 1) throw new ApiFault(503, "BOUNDARY_UNAVAILABLE"); var admins = await Database.Scalar(c, null, "SELECT count(*) FROM app_user WHERE is_active AND role='administrator'", ct); if (admins is not long a || a < 1) throw new ApiFault(503, "DEPENDENCY_UNAVAILABLE"); return Results.Ok(new { status = "ready" }); });

    }
}
