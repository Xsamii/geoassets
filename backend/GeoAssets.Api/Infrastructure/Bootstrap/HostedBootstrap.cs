using GeoAssets.Infrastructure.Persistence;

namespace GeoAssets.Infrastructure.Bootstrap;

public static class HostedBootstrap
{
    public static async Task Initialize(IServiceProvider services, IConfiguration configuration)
    {
        var db = services.GetRequiredService<Database>();
        await using var connection = await db.Open(CancellationToken.None);
        // Serialize initialization across an old/new instance during a redeploy.
        await Database.Scalar(connection, null, "SELECT pg_advisory_lock(719823610)", CancellationToken.None);
        try
        {
            await Bootstrap.Run(services, configuration, ["--migrate", "--import-boundary"]);
            var admins = await Database.Scalar(connection, null,
                "SELECT count(*) FROM app_user WHERE is_active AND role='administrator'", CancellationToken.None);
            if (admins is long count && count == 0)
                await Bootstrap.Run(services, configuration, ["--provision-admin"]);
            Console.WriteLine("Hosted initialization completed. Existing administrator credentials were not changed.");
        }
        finally
        {
            await Database.Scalar(connection, null, "SELECT pg_advisory_unlock(719823610)", CancellationToken.None);
        }
    }
}
