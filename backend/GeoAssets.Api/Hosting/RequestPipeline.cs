using GeoAssets.Features.Auth;
using GeoAssets.Infrastructure.Persistence;
using System.Text.Json;
using Npgsql;

namespace GeoAssets.Hosting;

public static class RequestPipeline
{
    public static WebApplication UseGeoAssetsPipeline(this WebApplication app)
    {
        var trustedProxy = app.Configuration["GeoAssets:KnownProxyIp"];
        if (!string.IsNullOrWhiteSpace(trustedProxy)) app.UseForwardedHeaders();

        app.Use(async (h, next) =>
        {
            h.Response.Headers["X-Content-Type-Options"] = "nosniff";
            h.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
            if (h.Request.Path.StartsWithSegments("/api")) h.Response.Headers.CacheControl = "no-store";
            try { await next(h); }
            catch (Exception e) when (!h.Response.HasStarted)
            {
                var fault = e as ApiFault;
                var status = fault?.Status ?? (e is BadHttpRequestException or JsonException ? 400 : 503);
                var code = fault?.Code ?? (status == 400 ? "INVALID_INPUT" : "DEPENDENCY_UNAVAILABLE");
                if (e is PostgresException pg) { if (pg.SqlState == "23505") { status = 409; code = "CATEGORY_NAME_EXISTS"; } if (pg.SqlState == "23503") { status = 409; code = "CATEGORY_UNAVAILABLE"; } }
                // No payload, password, connection string or SQL exception detail is logged/returned.
                h.Response.StatusCode = status;
                var body = new Dictionary<string, object?> { { "type", "about:blank" }, { "title", code }, { "status", status }, { "code", code }, { "operationStatus", status >= 500 ? "unknown" : "not_applied" }, { "traceId", h.TraceIdentifier } };
                if (fault?.Detail is not null) body["detail"] = fault.Detail;
                if (fault?.Nearby is not null) body["nearby"] = fault.Nearby;
                await h.Response.WriteAsJsonAsync(body, options: Database.Json, contentType: "application/problem+json", cancellationToken: h.RequestAborted);
            }
        });
        app.UseAuthentication();
        app.UseGeoAssetsSession();
        app.UseAuthorization(); app.UseRateLimiter();

        return app;
    }
}

