using GeoAssets.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace GeoAssets.Migrations;

[DbContext(typeof(GeoAssetsDbContext))]
[Migration("202612200001_InitialSchema")]
public sealed class InitialSchema : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        using var stream = typeof(InitialSchema).Assembly.GetManifestResourceStream("GeoAssets.Initial.sql")
            ?? throw new InvalidOperationException("Missing embedded initial schema.");
        using var reader = new StreamReader(stream);
        // EF owns the migration transaction and version history.
        var lines = reader.ReadToEnd().Split('\n').Where(line => line.Trim() is not ("BEGIN;" or "COMMIT;"));
        migrationBuilder.Sql(string.Join('\n', lines));
    }
    protected override void Down(MigrationBuilder migrationBuilder)
        => throw new NotSupportedException("Destructive rollback requires a reviewed restore/migration plan; do not drop asset records automatically.");
    protected override void BuildTargetModel(ModelBuilder modelBuilder)
        => modelBuilder.HasAnnotation("ProductVersion", "10.0.0");
}

[DbContext(typeof(GeoAssetsDbContext))]
public sealed class GeoAssetsDbContextModelSnapshot : ModelSnapshot
{
    protected override void BuildModel(ModelBuilder modelBuilder)
        => modelBuilder.HasAnnotation("ProductVersion", "10.0.0");
}
