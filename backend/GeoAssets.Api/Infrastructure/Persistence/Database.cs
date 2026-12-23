using GeoAssets.Features.Assets;
using GeoAssets.Features.Auth;
using GeoAssets.Features.Categories;
using Npgsql;
using NpgsqlTypes;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace GeoAssets.Infrastructure.Persistence;

public sealed class Database(NpgsqlDataSource source)
{
    public async Task<NpgsqlConnection> Open(CancellationToken ct) => await source.OpenConnectionAsync(ct);
    public static NpgsqlCommand Command(NpgsqlConnection c, NpgsqlTransaction? tx, string sql, params (string, object?)[] values)
    {
        var cmd = new NpgsqlCommand(sql, c, tx);
        foreach (var (name, value) in values) { if (value is null) cmd.Parameters.Add(new NpgsqlParameter(name, name is "id" or "v" ? NpgsqlDbType.Bigint : NpgsqlDbType.Text) { Value = DBNull.Value }); else cmd.Parameters.AddWithValue(name, value); }
        return cmd;
    }
    public static async Task<List<T>> Query<T>(NpgsqlConnection c, NpgsqlTransaction? tx, string sql, Func<NpgsqlDataReader, T> map, CancellationToken ct, params (string, object?)[] values)
    {
        await using var cmd = Command(c, tx, sql, values); await using var reader = await cmd.ExecuteReaderAsync(ct);
        var items = new List<T>(); while (await reader.ReadAsync(ct)) items.Add(map(reader)); return items;
    }
    public static async Task<object?> Scalar(NpgsqlConnection c, NpgsqlTransaction? tx, string sql, CancellationToken ct, params (string, object?)[] values)
    { await using var cmd = Command(c, tx, sql, values); return await cmd.ExecuteScalarAsync(ct); }
    public static async Task Exec(NpgsqlConnection c, NpgsqlTransaction? tx, string sql, CancellationToken ct, params (string, object?)[] values)
    { await using var cmd = Command(c, tx, sql, values); await cmd.ExecuteNonQueryAsync(ct); }
    public static Category Category(NpgsqlDataReader r) => new(r.GetInt64(0), r.GetString(1), r.GetString(2), r.GetInt64(3));
    public static AppUser User(NpgsqlDataReader r) => new(r.GetGuid(0), r.GetString(1), r.GetString(2), r.GetString(3), r.GetBoolean(4), r.GetInt64(5), r.GetString(6), r.GetInt64(7));
    public const string UserFields = "id,username,full_name,role,is_active,version,password_hash,security_version";
    public const string AssetFields = "id,asset_number,name,category_id,condition,ST_X(location::geometry),ST_Y(location::geometry),notes,registered_at,version";
    public static Asset Asset(NpgsqlDataReader r) => new(r.GetInt64(0), r.GetString(1), r.GetString(2), r.GetInt64(3), r.GetString(4), new("Point", [r.GetDouble(5), r.GetDouble(6)]), r.GetString(7), false, r.GetDateTime(8), r.GetInt64(9));
    public static string Digest(string text) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(text)));
    public static readonly JsonSerializerOptions Json = ApiJson.Options;
}
