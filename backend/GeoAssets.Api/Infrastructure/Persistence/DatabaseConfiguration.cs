using Npgsql;

namespace GeoAssets.Infrastructure.Persistence;

public static class DatabaseConfiguration
{
    public static string ConnectionString(IConfiguration configuration)
    {
        var configured = configuration.GetConnectionString("GeoAssets");
        if (!string.IsNullOrWhiteSpace(configured)) return configured;
        string Required(string key) => !string.IsNullOrWhiteSpace(configuration[key])
            ? configuration[key]!
            : throw new InvalidOperationException($"ConnectionStrings__GeoAssets or all PG connection settings are required (missing {key}).");
        // Build with Npgsql instead of concatenating credentials or parsing a URL.
        // This also handles passwords containing semicolons, quotes or '@'.
        var connection = new NpgsqlConnectionStringBuilder
        {
            Host = Required("PGHOST"), Port = int.Parse(Required("PGPORT"), System.Globalization.CultureInfo.InvariantCulture),
            Database = Required("PGDATABASE"), Username = Required("PGUSER"), Password = Required("PGPASSWORD"),
            MaxPoolSize = 10
        };
        return connection.ConnectionString;
    }
}
