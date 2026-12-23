using GeoAssets.Features.Assets;
using GeoAssets.Features.Auth;
using GeoAssets.Features.Categories;
using GeoAssets.Features.Operations;
using GeoAssets.Hosting;
using GeoAssets.Infrastructure.Bootstrap;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddGeoAssets(builder.Configuration);
var app = builder.Build();

if (args.Contains("--migrate") || args.Contains("--import-boundary") || args.Contains("--provision-user") || args.Contains("--provision-admin"))
{
    await Bootstrap.Run(app.Services, builder.Configuration, args);
    return;
}

if (builder.Configuration.GetValue<bool>("GeoAssets:InitializeOnStart"))
    await HostedBootstrap.Initialize(app.Services, builder.Configuration);

app.UseGeoAssetsPipeline();
HealthEndpoints.Map(app);
AuthEndpoints.Map(app);
CategoryEndpoints.Map(app);
AssetEndpoints.Map(app);
OperationEndpoints.Map(app);
app.MapFallback("/api/{**path}", () => Results.Json(new { type = "about:blank", title = "Route unavailable", status = 404, code = "INVALID_INPUT", operationStatus = "not_applied", traceId = "route" }, statusCode: 404));
await app.RunAsync();
public partial class Program { }
