using GeoAssets.Infrastructure.Persistence;
using System.Security.Claims;
using Microsoft.AspNetCore.Antiforgery;

namespace GeoAssets.Features.Auth;

public static class SessionPipeline
{
    public static WebApplication UseGeoAssetsSession(this WebApplication app)
    {
        app.Use(async (h, next) =>
        {
            if (!h.Request.Path.StartsWithSegments("/api/v1")) { await next(h); return; }
            if (h.Request.Path == "/api/v1/auth/csrf" || h.Request.Path == "/api/v1/auth/login") { await next(h); return; }
            if (h.User.Identity?.IsAuthenticated != true || !Guid.TryParse(h.User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) || h.User.FindFirstValue("sid") is not string sid) throw new ApiFault(401, "AUTHENTICATION_REQUIRED");
            await using var c = await h.RequestServices.GetRequiredService<Database>().Open(h.RequestAborted);
            var users = await Database.Query(c, null, "SELECT u.id,u.username,u.full_name,u.role,u.is_active,u.version,u.password_hash,u.security_version FROM app_user u JOIN auth_session s ON s.user_id=u.id WHERE u.id=@id AND s.ticket_hash=@ticket AND u.is_active AND NOT s.revoked AND s.security_version=u.security_version AND s.idle_expires_at>now() AND s.absolute_expires_at>now()", Database.User, h.RequestAborted, ("id", id), ("ticket", Database.Digest(sid)));
            if (users.Count != 1) throw new ApiFault(401, "AUTHENTICATION_REQUIRED");
            h.Items["actor"] = users[0];
            await Database.Exec(c, null, "UPDATE auth_session SET idle_expires_at=LEAST(now()+interval '30 minutes',absolute_expires_at) WHERE ticket_hash=@ticket", h.RequestAborted, ("ticket", Database.Digest(sid)));
            await next(h);
        });
        app.Use(async (h, next) =>
        {
            if (h.Request.Path.StartsWithSegments("/api/v1") && h.Request.Method is not ("GET" or "HEAD" or "OPTIONS"))
            { try { await h.RequestServices.GetRequiredService<IAntiforgery>().ValidateRequestAsync(h); } catch (AntiforgeryValidationException) { throw new ApiFault(400, "INVALID_INPUT", "CSRF token required or invalid."); } }
            await next(h);
        });

        return app;
    }
}
