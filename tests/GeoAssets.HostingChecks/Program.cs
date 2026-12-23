using GeoAssets.Hosting;
using GeoAssets.Infrastructure.Bootstrap;
using GeoAssets.Infrastructure.Persistence;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

var values = new Dictionary<string, string?> {
    ["PGHOST"] = "localhost", ["PGPORT"] = "5432", ["PGDATABASE"] = "geoassets",
    ["PGUSER"] = "test_user", ["PGPASSWORD"] = "special;pass=\"a@b:' /?#"
};
IConfiguration Config() => new ConfigurationBuilder().AddInMemoryCollection(values).Build();
var parsed = new NpgsqlConnectionStringBuilder(DatabaseConfiguration.ConnectionString(Config()));
Check(parsed.Password == values["PGPASSWORD"] && parsed.Username == "test_user" && parsed.MaxPoolSize == 10,
    "Structured PG settings preserve special characters without credential injection");
values["ConnectionStrings:GeoAssets"] = "Host=explicit;Database=existing";
Check(DatabaseConfiguration.ConnectionString(Config()) == values["ConnectionStrings:GeoAssets"], "Existing explicit connection string takes precedence");
values.Remove("ConnectionStrings:GeoAssets");
values.Remove("PGPASSWORD");
try { DatabaseConfiguration.ConnectionString(Config()); throw new Exception("Missing password was accepted"); }
catch (InvalidOperationException e) { Check(e.Message.Contains("PGPASSWORD") && !e.Message.Contains("special;pass"), "Missing PG settings fail without exposing credentials"); }

if (Environment.GetEnvironmentVariable("GEOASSETS_HOSTING_TEST_ISOLATED") != "YES")
{
    Console.WriteLine("Real hosted-bootstrap integration NOT RUN. Requires an explicitly isolated fresh geoassets_render_* database.");
    return 2;
}
var configuration = new ConfigurationBuilder().AddEnvironmentVariables().Build();
var cs = new NpgsqlConnectionStringBuilder(DatabaseConfiguration.ConnectionString(configuration));
if (!cs.Database!.StartsWith("geoassets_render_", StringComparison.Ordinal)) throw new Exception("Use only a fresh geoassets_render_* database");
var services = new ServiceCollection();
services.AddLogging();
services.AddGeoAssets(configuration);
await using var provider = services.BuildServiceProvider();
await HostedBootstrap.Initialize(provider, configuration);
var db = provider.GetRequiredService<Database>();
await using var connection = await db.Open(CancellationToken.None);
var originalHash = await Database.Scalar(connection, null, "SELECT password_hash FROM app_user WHERE role='administrator'", CancellationToken.None);
Check(originalHash is string, "Fresh hosted startup migrates and provisions administrator");
// Repeated and overlapping deploy initialization must not require or reset credentials.
Environment.SetEnvironmentVariable("GEOASSETS_ADMIN_PASSWORD", null);
await Task.WhenAll(HostedBootstrap.Initialize(provider, configuration), HostedBootstrap.Initialize(provider, configuration));
var newHash = await Database.Scalar(connection, null, "SELECT password_hash FROM app_user WHERE role='administrator'", CancellationToken.None);
Check(Equals(originalHash, newHash), "Repeated/concurrent startup retains existing administrator password");
Check((long)(await Database.Scalar(connection, null, "SELECT count(*) FROM app_user", CancellationToken.None))! == 1, "No duplicate users on redeploy");
Check((long)(await Database.Scalar(connection, null, "SELECT count(*) FROM boundary_version WHERE active", CancellationToken.None))! == 1, "Pinned boundary import remains singular");
Console.WriteLine("Hosting checks PASS; container boot and Render deployment remain separate.");
return 0;

static void Check(bool success, string name) { if (!success) throw new Exception(name); Console.WriteLine("PASS " + name); }
