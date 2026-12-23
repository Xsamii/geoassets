using GeoAssets.Infrastructure.Persistence;
using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Identity;

namespace GeoAssets.Features.Auth;

public static class AuthEndpoints
{
    public static void Map(WebApplication app)
    {
        app.MapGet("/api/v1/auth/csrf", (HttpContext h, IAntiforgery csrf) => Results.Ok(new { token = csrf.GetAndStoreTokens(h).RequestToken }));
        var absentUser = new IdentityAccount { Id = Guid.Empty };
        var absentUserHasher = new PasswordHasher<IdentityAccount>();
        var absentUserHash = absentUserHasher.HashPassword(absentUser, "Nonaccount timing work only.");
        app.MapPost("/api/v1/auth/login", async (LoginWrite input, HttpContext h, Database db, UserManager<IdentityAccount> manager, IdentityTransaction identityTx) =>
        {
            var username = Rules.Text(input.Username, 1, 30).ToUpperInvariant(); var password = Rules.Text(input.Password, 1, 128, false); var ct = h.RequestAborted;
            await using var c = await db.Open(ct); await using var tx = await c.BeginTransactionAsync(ct);
            var users = await Database.Query(c, tx, "SELECT " + Database.UserFields + " FROM app_user WHERE normalized_username=@name FOR UPDATE", Database.User, ct, ("name", username));
            var locked = users.Count == 0 ? null : await Database.Scalar(c, tx, "SELECT locked_until>now() FROM app_user WHERE id=@id", ct, ("id", users[0].Id));
            // Managed UserManager verifies and upgrades supported Identity hashes within
            // the same locked transaction, without stale role/session state.
            identityTx.Connection = c; identityTx.Transaction = tx;
            var user = users.FirstOrDefault();
            var account = user is null ? null : IdentityAccount.From(user);
            var verified = account is null
                ? absentUserHasher.VerifyHashedPassword(absentUser, absentUserHash, password) != PasswordVerificationResult.Failed
                : await manager.CheckPasswordAsync(account, password);
            if (user is not null && account is not null) user = user with { Version = account.Version, SecurityVersion = account.SecurityVersion };
            if (user is null || !verified || !user.IsActive || locked is true)
            {
                if (user is not null) await Database.Exec(c, tx, "UPDATE app_user SET failed_attempts=failed_attempts+1,locked_until=CASE WHEN failed_attempts+1>=5 THEN now()+interval '15 minutes' ELSE locked_until END WHERE id=@id", ct, ("id", user.Id));
                await tx.CommitAsync(ct); throw new ApiFault(401, "INVALID_CREDENTIALS");
            }
            var session = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
            await Database.Exec(c, tx, "UPDATE app_user SET failed_attempts=0,locked_until=NULL WHERE id=@id", ct, ("id", user.Id));
            await Database.Exec(c, tx, "INSERT INTO auth_session(ticket_hash,user_id,security_version,idle_expires_at,absolute_expires_at) VALUES(@ticket,@id,@sv,now()+interval '30 minutes',now()+interval '8 hours')", ct, ("ticket", Database.Digest(session)), ("id", user.Id), ("sv", user.SecurityVersion));
            await tx.CommitAsync(ct);
            await h.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme, new ClaimsPrincipal(new ClaimsIdentity([new(ClaimTypes.NameIdentifier, user.Id.ToString()), new("sid", session)], CookieAuthenticationDefaults.AuthenticationScheme)), new AuthenticationProperties { ExpiresUtc = DateTimeOffset.UtcNow.AddHours(8), IsPersistent = false });
            h.Response.Headers.ETag = $"\"v{user.Version}\""; return Results.Ok(user);
        }).RequireRateLimiting("login");
        app.MapGet("/api/v1/auth/session", (HttpContext h) => { var u = (AppUser)h.Items["actor"]!; h.Response.Headers.ETag = $"\"v{u.Version}\""; return Results.Ok(u); });
        app.MapPost("/api/v1/auth/logout", async (HttpContext h, Database db) =>
        {
            _ = Mutations.Key(h); await using var c = await db.Open(h.RequestAborted);
            await Database.Exec(c, null, "UPDATE auth_session SET revoked=true WHERE ticket_hash=@ticket", h.RequestAborted, ("ticket", Database.Digest(h.User.FindFirstValue("sid")!)));
            await h.SignOutAsync(); return Results.NoContent();
        });

    }
}
