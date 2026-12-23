using GeoAssets.Infrastructure.Persistence;
using static GeoAssets.Shared.ApiJson;
using static GeoAssets.Features.Auth.ActorAccess;

namespace GeoAssets.Features.Categories;

public static class CategoryEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/api/v1/categories", async (Database db, CancellationToken ct) => { await using var c = await db.Open(ct); return Results.Ok(await Database.Query(c, null, "SELECT id,name_ar,name_en,version FROM category ORDER BY id", Database.Category, ct)); });
        app.MapGet("/api/v1/categories/{id:long}", async (long id, Database db, HttpContext h) =>
        {
            await using var c = await db.Open(h.RequestAborted); var rows = await Database.Query(c, null, "SELECT id,name_ar,name_en,version FROM category WHERE id=@id", Database.Category, h.RequestAborted, ("id", id));
            var row = rows.FirstOrDefault() ?? throw new ApiFault(404, "CATEGORY_UNAVAILABLE"); h.Response.Headers.ETag = $"\"v{row.Version}\""; return Results.Ok(row);
        });
        app.MapPost("/api/v1/categories", async (CategoryWrite input, HttpContext h, Database db) =>
        {
            Admin(h); var value = new CategoryWrite(Rules.Text(input.NameAr, 1, 50), Rules.Text(input.NameEn, 1, 50));
            return await Mutations.Run(h, db, Serialize(value), async (c, tx, ct) =>
            {
                var rows = await Database.Query(c, tx, "INSERT INTO category(name_ar,name_en) VALUES(@ar,@en) RETURNING id,name_ar,name_en,version", Database.Category, ct, ("ar", value.NameAr), ("en", value.NameEn));
                return new(rows[0], 201, rows[0].Id, rows[0].Version, "category");
            }, (_, _, id, v, _) => Task.FromResult<object>(new Category(id!.Value, value.NameAr, value.NameEn, v!.Value)));
        });
        app.MapPut("/api/v1/categories/{id:long}", async (long id, CategoryWrite input, HttpContext h, Database db) =>
        {
            Admin(h); var expected = Mutations.Version(h); var value = new CategoryWrite(Rules.Text(input.NameAr, 1, 50), Rules.Text(input.NameEn, 1, 50));
            return await Mutations.Run(h, db, Serialize(value), async (c, tx, ct) =>
            {
                var old = await Database.Scalar(c, tx, "SELECT version FROM category WHERE id=@id FOR UPDATE", ct, ("id", id));
                if (old is null) throw new ApiFault(404, "CATEGORY_UNAVAILABLE"); if ((long)old != expected) throw new ApiFault(412, "STALE_VERSION");
                var rows = await Database.Query(c, tx, "UPDATE category SET name_ar=@ar,name_en=@en,version=version+1 WHERE id=@id RETURNING id,name_ar,name_en,version", Database.Category, ct, ("id", id), ("ar", value.NameAr), ("en", value.NameEn));
                return new(rows[0], 200, id, rows[0].Version, "category");
            }, (_, _, rid, v, _) => Task.FromResult<object>(new Category(rid!.Value, value.NameAr, value.NameEn, v!.Value)));
        });
    }
}

