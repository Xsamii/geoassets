using Microsoft.EntityFrameworkCore;

namespace GeoAssets.Infrastructure.Persistence;

/// <summary>
/// One EF Core database/migration boundary. Spatial/locking operations intentionally
/// use parameterized SQL against this same PostgreSQL database; no second datastore.
/// The initial schema is SQL-authored and tracked through EF's migration history.
/// </summary>
public sealed class GeoAssetsDbContext(DbContextOptions<GeoAssetsDbContext> options) : DbContext(options)
{
}
