using GeoAssets.Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Npgsql;
using System.Text.Json.Serialization;

namespace GeoAssets.Features.Auth;

// Internal managed-Identity model; public DTOs remain immutable and never expose hashes.
public sealed class IdentityAccount
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string? UserName { get; set; }
    [JsonIgnore] public string? NormalizedUserName { get; set; }
    [JsonIgnore] public string? PasswordHash { get; set; }
    public string FullName { get; set; } = "";
    public string Role { get; set; } = "viewer";
    public bool IsActive { get; set; } = true;
    public long Version { get; set; } = 1;
    [JsonIgnore] public long SecurityVersion { get; set; } = 1;
    public static IdentityAccount From(AppUser user) => new() { Id = user.Id, UserName = user.Username, NormalizedUserName = user.Username.ToUpperInvariant(), PasswordHash = user.PasswordHash, FullName = user.FullName, Role = user.Role, IsActive = user.IsActive, Version = user.Version, SecurityVersion = user.SecurityVersion };
}

// A request/one-shot command can bind managed Identity to its existing locked transaction.
// This object is scoped, never static or shared between concurrent requests.
public sealed class IdentityTransaction
{
    public NpgsqlConnection? Connection { get; set; }
    public NpgsqlTransaction? Transaction { get; set; }
}

public sealed class ScalarPasswordValidator : IPasswordValidator<IdentityAccount>
{
    public Task<IdentityResult> ValidateAsync(UserManager<IdentityAccount> manager, IdentityAccount user, string? password)
    {
        try { Rules.Text(password, 15, 128, false); return Task.FromResult(IdentityResult.Success); }
        catch (ApiFault) { return Task.FromResult(IdentityResult.Failed(new IdentityError { Code = "PasswordBounds", Description = "Password must contain 15–128 valid Unicode scalar values." })); }
    }
}

public sealed class IdentityAccountStore(Database db, IdentityTransaction ambient) : IUserStore<IdentityAccount>, IUserPasswordStore<IdentityAccount>
{
    public void Dispose() { }
    public Task<string> GetUserIdAsync(IdentityAccount user, CancellationToken ct) => Task.FromResult(user.Id.ToString());
    public Task<string?> GetUserNameAsync(IdentityAccount user, CancellationToken ct) => Task.FromResult(user.UserName);
    public Task SetUserNameAsync(IdentityAccount user, string? value, CancellationToken ct) { user.UserName = value; return Task.CompletedTask; }
    public Task<string?> GetNormalizedUserNameAsync(IdentityAccount user, CancellationToken ct) => Task.FromResult(user.NormalizedUserName);
    public Task SetNormalizedUserNameAsync(IdentityAccount user, string? value, CancellationToken ct) { user.NormalizedUserName = value; return Task.CompletedTask; }
    public Task<string?> GetPasswordHashAsync(IdentityAccount user, CancellationToken ct) => Task.FromResult(user.PasswordHash);
    public Task SetPasswordHashAsync(IdentityAccount user, string? value, CancellationToken ct) { user.PasswordHash = value; return Task.CompletedTask; }
    public Task<bool> HasPasswordAsync(IdentityAccount user, CancellationToken ct) => Task.FromResult(!string.IsNullOrEmpty(user.PasswordHash));
    private async Task<T> WithConnection<T>(Func<NpgsqlConnection, NpgsqlTransaction?, Task<T>> action, CancellationToken ct)
    {
        if (ambient.Connection is not null) return await action(ambient.Connection, ambient.Transaction);
        await using var c = await db.Open(ct); return await action(c, null);
    }
    public Task<IdentityAccount?> FindByIdAsync(string userId, CancellationToken ct)
        => Guid.TryParse(userId, out var id) ? Find("id=@id", ("id", id), ct) : Task.FromResult<IdentityAccount?>(null);
    public Task<IdentityAccount?> FindByNameAsync(string normalizedUserName, CancellationToken ct)
        => Find("normalized_username=@name", ("name", normalizedUserName), ct);
    private Task<IdentityAccount?> Find(string predicate, (string, object?) parameter, CancellationToken ct) => WithConnection(async (c, tx) =>
    {
        var rows = await Database.Query(c, tx, "SELECT " + Database.UserFields + " FROM app_user WHERE " + predicate, Database.User, ct, parameter);
        return rows.Count == 0 ? null : IdentityAccount.From(rows[0]);
    }, ct);
    public Task<IdentityResult> CreateAsync(IdentityAccount user, CancellationToken ct) => WithConnection(async (c, tx) =>
    {
        // Guarded provisioning is the only creation caller; never invent a default account.
        if (ambient.Transaction is null) throw new InvalidOperationException("Identity provisioning requires the caller's admin-guard transaction.");
        Rules.Text(user.UserName, 3, 30); Rules.Text(user.FullName, 1, 100);
        if (user.PasswordHash is null || user.Role is not ("administrator" or "viewer")) throw new ApiFault(422, "INVALID_INPUT");
        try { await Database.Exec(c, tx, "INSERT INTO app_user(id,username,normalized_username,full_name,password_hash,role,is_active) VALUES(@id,@name,@normalized,@full,@hash,@role,@active)", ct, ("id", user.Id), ("name", user.UserName), ("normalized", user.NormalizedUserName), ("full", user.FullName), ("hash", user.PasswordHash), ("role", user.Role), ("active", user.IsActive)); return IdentityResult.Success; }
        catch (PostgresException e) when (e.SqlState == "23505") { return IdentityResult.Failed(new IdentityError { Code = "DuplicateUserName", Description = "Username already exists." }); }
    }, ct);
    public Task<IdentityResult> UpdateAsync(IdentityAccount user, CancellationToken ct) => WithConnection(async (c, tx) =>
    {
        if (user.PasswordHash is null) return IdentityResult.Failed(new IdentityError { Code = "PasswordRequired", Description = "Password removal is outside the approved scope." });
        // Pilot update supports managed password rehash only. Account administration
        // must get its own reviewed guard/authorization flow, never bypass it here.
        var rows = await Database.Query(c, tx, "UPDATE app_user SET password_hash=@hash,version=version+1,security_version=security_version+CASE WHEN password_hash<>@hash THEN 1 ELSE 0 END WHERE id=@id AND version=@version AND username=@name AND normalized_username=@normalized AND full_name=@full AND role=@role AND is_active=@active RETURNING version,security_version", r => (Version: r.GetInt64(0), Security: r.GetInt64(1)), ct, ("id", user.Id), ("version", user.Version), ("hash", user.PasswordHash), ("name", user.UserName), ("normalized", user.NormalizedUserName), ("full", user.FullName), ("role", user.Role), ("active", user.IsActive));
        if (rows.Count == 0) return IdentityResult.Failed(new IdentityError { Code = "ConcurrencyFailure", Description = "Account changed; reload before updating." });
        user.Version = rows[0].Version; user.SecurityVersion = rows[0].Security; return IdentityResult.Success;
    }, ct);
    public Task<IdentityResult> DeleteAsync(IdentityAccount user, CancellationToken ct)
        => throw new NotSupportedException("Permanent account deletion is outside the approved scope.");
}
