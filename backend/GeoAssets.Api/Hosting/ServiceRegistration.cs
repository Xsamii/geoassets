using GeoAssets.Features.Auth;
using GeoAssets.Infrastructure.Persistence;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace GeoAssets.Hosting;

public static class ServiceRegistration
{
    public static IServiceCollection AddGeoAssets(this IServiceCollection services, IConfiguration configuration)
    {
        services.ConfigureHttpJsonOptions(o => o.SerializerOptions.UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow);
        services.Configure<Microsoft.AspNetCore.Routing.RouteHandlerOptions>(o => o.ThrowOnBadRequest = true);
        services.AddSingleton(NpgsqlDataSource.Create(configuration.GetConnectionString("GeoAssets") ?? throw new InvalidOperationException("ConnectionStrings__GeoAssets is required.")));
        services.AddSingleton<Database>();
        services.AddDbContext<GeoAssetsDbContext>(o => o.UseNpgsql(configuration.GetConnectionString("GeoAssets")));
        services.AddScoped<IdentityTransaction>();
        services.AddIdentityCore<IdentityAccount>(o =>
        {
            o.User.AllowedUserNameCharacters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-";
            o.User.RequireUniqueEmail = false;
            o.Password.RequiredLength = 1; o.Password.RequiredUniqueChars = 0;
            o.Password.RequireDigit = false; o.Password.RequireLowercase = false; o.Password.RequireUppercase = false; o.Password.RequireNonAlphanumeric = false;
        }).AddUserStore<IdentityAccountStore>().AddPasswordValidator<ScalarPasswordValidator>();
        var keyDirectory = configuration["GeoAssets:KeyDirectory"] ?? Path.Combine(AppContext.BaseDirectory, "keys");
        Directory.CreateDirectory(keyDirectory);
        services.AddDataProtection().SetApplicationName("GeoAssets").PersistKeysToFileSystem(new DirectoryInfo(keyDirectory));
        services.AddAntiforgery(o => { o.HeaderName = "X-CSRF-Token"; o.Cookie.Name = "__Host-GeoAssets-CSRF"; o.Cookie.SecurePolicy = CookieSecurePolicy.Always; o.Cookie.SameSite = SameSiteMode.Strict; });
        services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
        {
            o.Cookie.Name = "__Host-GeoAssets"; o.Cookie.HttpOnly = true; o.Cookie.SecurePolicy = CookieSecurePolicy.Always; o.Cookie.SameSite = SameSiteMode.Strict;
            o.ExpireTimeSpan = TimeSpan.FromHours(8); o.SlidingExpiration = false;
            o.Events.OnRedirectToLogin = _ => throw new ApiFault(401, "AUTHENTICATION_REQUIRED");
            o.Events.OnRedirectToAccessDenied = _ => throw new ApiFault(403, "FORBIDDEN");
        });
        services.AddAuthorization();
        var trustedProxy = configuration["GeoAssets:KnownProxyIp"];
        if (!string.IsNullOrWhiteSpace(trustedProxy)) services.Configure<ForwardedHeadersOptions>(o =>
        {
            o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
            o.ForwardLimit = 1; o.KnownProxies.Clear(); o.KnownIPNetworks.Clear();
            var proxyAddress = System.Net.IPAddress.Parse(trustedProxy);
            o.KnownProxies.Add(proxyAddress);
            if (proxyAddress.AddressFamily == System.Net.Sockets.AddressFamily.InterNetwork) o.KnownProxies.Add(proxyAddress.MapToIPv6());
        });
        services.AddRateLimiter(o =>
        {
            o.RejectionStatusCode = 429;
            o.OnRejected = async (context, ct) =>
            {
                context.HttpContext.Response.StatusCode = 429;
                await context.HttpContext.Response.WriteAsJsonAsync(new { type = "about:blank", title = "Rate limited", status = 429, code = "RATE_LIMITED", operationStatus = "not_applied", traceId = context.HttpContext.TraceIdentifier }, options: Database.Json, contentType: "application/problem+json", cancellationToken: ct);
            };
            o.AddPolicy("login", context => RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new() { PermitLimit = 10, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
        });

        return services;
    }
}
