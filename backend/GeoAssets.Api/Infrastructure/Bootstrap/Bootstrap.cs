using GeoAssets.Features.Auth;
using GeoAssets.Infrastructure.Persistence;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Infrastructure.Bootstrap;

public static class Bootstrap
{
    public static async Task Run(IServiceProvider services, IConfiguration config, string[] args)
    {
        var db = services.GetRequiredService<Database>(); await using var c = await db.Open(CancellationToken.None);
        if (args.Contains("--migrate"))
        {
            await using var scope = services.CreateAsyncScope();
            var context = scope.ServiceProvider.GetRequiredService<GeoAssetsDbContext>();
            await context.Database.MigrateAsync();
            Console.WriteLine("Versioned EF Core schema migration completed. No acceptance tests implied.");
        }
        if (args.Contains("--import-boundary"))
        {
            var path = config["GeoAssets:BoundaryPath"] ?? throw new InvalidOperationException("GeoAssets__BoundaryPath required.");
            const string approvedChecksum = "ffb1fd510dde8866edfe0a15540c5a07be4acceda9171a792de4a86a605a3703";
            var bytes = await File.ReadAllBytesAsync(path); var checksum = Convert.ToHexString(SHA256.HashData(bytes)).ToLowerInvariant();
            if (checksum != approvedChecksum) throw new InvalidOperationException("Boundary checksum does not match the approved pinned reference.");
            using var json = JsonDocument.Parse(bytes); var root = json.RootElement;
            var geometry = root.GetProperty("features")[0].GetProperty("geometry").GetRawText();
            await using var tx = await c.BeginTransactionAsync();
            await Database.Exec(c, tx, "LOCK TABLE boundary_version IN EXCLUSIVE MODE", CancellationToken.None);
            // Never silently replace a different active boundary.
            var other = await Database.Scalar(c, tx, "SELECT checksum FROM boundary_version WHERE active", CancellationToken.None);
            if (other is string active && active != checksum) throw new InvalidOperationException("A different boundary is active; a reviewed migration is required.");
            await Database.Exec(c, tx, "INSERT INTO boundary_version(geometry,checksum,source_license_version,active) VALUES(ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON(@geo),4326)),@checksum,@source,true) ON CONFLICT(checksum) DO NOTHING", CancellationToken.None, ("geo", geometry), ("checksum", checksum), ("source", "geoBoundaries SAU-ADM0-44563762; represented 2017; ODbL 1.0; SRC-13"));
            await tx.CommitAsync(); Console.WriteLine("Pinned Saudi reference imported; application spatial acceptance remains separate.");
        }
        if (args.Contains("--provision-user") || args.Contains("--provision-admin"))
        {
            var prefix = args.Contains("--provision-admin") ? "GEOASSETS_ADMIN_" : "GEOASSETS_USER_";
            var username = Rules.Text(Environment.GetEnvironmentVariable(prefix + "USERNAME"), 3, 30);
            if (!Regex.IsMatch(username, "^[A-Za-z0-9._-]+$")) throw new InvalidOperationException("Invalid username.");
            var fullname = Rules.Text(Environment.GetEnvironmentVariable(prefix + "FULL_NAME"), 1, 100);
            var password = Rules.Text(Environment.GetEnvironmentVariable(prefix + "PASSWORD"), 15, 128, false);
            var role = args.Contains("--provision-admin") ? "administrator" : Environment.GetEnvironmentVariable(prefix + "ROLE") ?? "viewer";
            if (role is not ("administrator" or "viewer")) throw new InvalidOperationException("Invalid role.");
            var user = new IdentityAccount { UserName = username, FullName = fullname, Role = role };
            await using var tx = await c.BeginTransactionAsync();
            await Database.Scalar(c, tx, "SELECT id FROM admin_guard WHERE id=1 FOR UPDATE", CancellationToken.None);
            await using var identityScope = services.CreateAsyncScope();
            var identityTx = identityScope.ServiceProvider.GetRequiredService<IdentityTransaction>(); identityTx.Connection = c; identityTx.Transaction = tx;
            var manager = identityScope.ServiceProvider.GetRequiredService<UserManager<IdentityAccount>>();
            var created = await manager.CreateAsync(user, password);
            if (!created.Succeeded) throw new InvalidOperationException("Identity provisioning rejected: " + string.Join(",", created.Errors.Select(e => e.Code)));
            await tx.CommitAsync(); Console.WriteLine("Local account provisioned; no password or account data printed.");
        }
    }
}
