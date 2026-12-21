using System.Security.Claims;
using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using GeoAssets;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Npgsql;

var builder=WebApplication.CreateBuilder(args);
builder.Services.ConfigureHttpJsonOptions(o=>o.SerializerOptions.UnmappedMemberHandling=JsonUnmappedMemberHandling.Disallow);
builder.Services.Configure<Microsoft.AspNetCore.Routing.RouteHandlerOptions>(o=>o.ThrowOnBadRequest=true);
builder.Services.AddSingleton(NpgsqlDataSource.Create(builder.Configuration.GetConnectionString("GeoAssets")??throw new InvalidOperationException("ConnectionStrings__GeoAssets is required.")));
builder.Services.AddSingleton<Database>();
builder.Services.AddDbContext<GeoAssetsDbContext>(o=>o.UseNpgsql(builder.Configuration.GetConnectionString("GeoAssets")));
builder.Services.AddScoped<IdentityTransaction>();
builder.Services.AddIdentityCore<IdentityAccount>(o=>{
    o.User.AllowedUserNameCharacters="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789._-";
    o.User.RequireUniqueEmail=false;
    o.Password.RequiredLength=1;o.Password.RequiredUniqueChars=0;
    o.Password.RequireDigit=false;o.Password.RequireLowercase=false;o.Password.RequireUppercase=false;o.Password.RequireNonAlphanumeric=false;
}).AddUserStore<IdentityAccountStore>().AddPasswordValidator<ScalarPasswordValidator>();
var keyDirectory=builder.Configuration["GeoAssets:KeyDirectory"]??Path.Combine(AppContext.BaseDirectory,"keys");
Directory.CreateDirectory(keyDirectory);
builder.Services.AddDataProtection().SetApplicationName("GeoAssets").PersistKeysToFileSystem(new DirectoryInfo(keyDirectory));
builder.Services.AddAntiforgery(o=>{o.HeaderName="X-CSRF-Token";o.Cookie.Name="__Host-GeoAssets-CSRF";o.Cookie.SecurePolicy=CookieSecurePolicy.Always;o.Cookie.SameSite=SameSiteMode.Strict;});
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o=>{
    o.Cookie.Name="__Host-GeoAssets";o.Cookie.HttpOnly=true;o.Cookie.SecurePolicy=CookieSecurePolicy.Always;o.Cookie.SameSite=SameSiteMode.Strict;
    o.ExpireTimeSpan=TimeSpan.FromHours(8);o.SlidingExpiration=false;
    o.Events.OnRedirectToLogin=_=>throw new ApiFault(401,"AUTHENTICATION_REQUIRED");
    o.Events.OnRedirectToAccessDenied=_=>throw new ApiFault(403,"FORBIDDEN");
});
builder.Services.AddAuthorization();
var trustedProxy=builder.Configuration["GeoAssets:KnownProxyIp"];
if(!string.IsNullOrWhiteSpace(trustedProxy)) builder.Services.Configure<ForwardedHeadersOptions>(o=>{
    o.ForwardedHeaders=ForwardedHeaders.XForwardedFor|ForwardedHeaders.XForwardedProto;
    o.ForwardLimit=1;o.KnownProxies.Clear();o.KnownIPNetworks.Clear();
    var proxyAddress=System.Net.IPAddress.Parse(trustedProxy);
    o.KnownProxies.Add(proxyAddress);
    if(proxyAddress.AddressFamily==System.Net.Sockets.AddressFamily.InterNetwork)o.KnownProxies.Add(proxyAddress.MapToIPv6());
});
builder.Services.AddRateLimiter(o=>{
    o.RejectionStatusCode=429;
    o.OnRejected=async(context,ct)=>{
        context.HttpContext.Response.StatusCode=429;
        await context.HttpContext.Response.WriteAsJsonAsync(new{type="about:blank",title="Rate limited",status=429,code="RATE_LIMITED",operationStatus="not_applied",traceId=context.HttpContext.TraceIdentifier},options:Database.Json,contentType:"application/problem+json",cancellationToken:ct);
    };
    o.AddPolicy("login",context=>RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString()??"unknown",_=>new(){PermitLimit=10,Window=TimeSpan.FromMinutes(1),QueueLimit=0}));
});
var app=builder.Build();
if(args.Contains("--migrate") || args.Contains("--import-boundary") || args.Contains("--provision-user") || args.Contains("--provision-admin"))
{ await Bootstrap.Run(app.Services,builder.Configuration,args);return; }

if(!string.IsNullOrWhiteSpace(trustedProxy))app.UseForwardedHeaders();

app.Use(async (h,next)=>{
    h.Response.Headers["X-Content-Type-Options"]="nosniff";
    h.Response.Headers["Referrer-Policy"]="strict-origin-when-cross-origin";
    if(h.Request.Path.StartsWithSegments("/api")) h.Response.Headers.CacheControl="no-store";
    try { await next(h); }
    catch(Exception e) when(!h.Response.HasStarted)
    {
        var fault=e as ApiFault;
        var status=fault?.Status??(e is BadHttpRequestException or JsonException?400:503);
        var code=fault?.Code??(status==400?"INVALID_INPUT":"DEPENDENCY_UNAVAILABLE");
        if(e is PostgresException pg) { if(pg.SqlState=="23505") {status=409;code="CATEGORY_NAME_EXISTS";} if(pg.SqlState=="23503") {status=409;code="CATEGORY_UNAVAILABLE";} }
        // No payload, password, connection string or SQL exception detail is logged/returned.
        h.Response.StatusCode=status;
        var body=new Dictionary<string,object?>{{"type","about:blank"},{"title",code},{"status",status},{"code",code},{"operationStatus",status>=500?"unknown":"not_applied"},{"traceId",h.TraceIdentifier}};
        if(fault?.Detail is not null) body["detail"]=fault.Detail;
        if(fault?.Nearby is not null) body["nearby"]=fault.Nearby;
        await h.Response.WriteAsJsonAsync(body,options:Database.Json,contentType:"application/problem+json",cancellationToken:h.RequestAborted);
    }
});
app.UseAuthentication();
app.Use(async (h,next)=>{
    if(!h.Request.Path.StartsWithSegments("/api/v1")){await next(h);return;}
    if(h.Request.Path=="/api/v1/auth/csrf" || h.Request.Path=="/api/v1/auth/login") { await next(h);return; }
    if(h.User.Identity?.IsAuthenticated!=true || !Guid.TryParse(h.User.FindFirstValue(ClaimTypes.NameIdentifier),out var id) || h.User.FindFirstValue("sid") is not string sid) throw new ApiFault(401,"AUTHENTICATION_REQUIRED");
    await using var c=await h.RequestServices.GetRequiredService<Database>().Open(h.RequestAborted);
    var users=await Database.Query(c,null,"SELECT u.id,u.username,u.full_name,u.role,u.is_active,u.version,u.password_hash,u.security_version FROM app_user u JOIN auth_session s ON s.user_id=u.id WHERE u.id=@id AND s.ticket_hash=@ticket AND u.is_active AND NOT s.revoked AND s.security_version=u.security_version AND s.idle_expires_at>now() AND s.absolute_expires_at>now()",Database.User,h.RequestAborted,("id",id),("ticket",Database.Digest(sid)));
    if(users.Count!=1) throw new ApiFault(401,"AUTHENTICATION_REQUIRED");
    h.Items["actor"]=users[0];
    await Database.Exec(c,null,"UPDATE auth_session SET idle_expires_at=LEAST(now()+interval '30 minutes',absolute_expires_at) WHERE ticket_hash=@ticket",h.RequestAborted,("ticket",Database.Digest(sid)));
    await next(h);
});
app.Use(async(h,next)=>{
    if(h.Request.Path.StartsWithSegments("/api/v1") && h.Request.Method is not ("GET" or "HEAD" or "OPTIONS"))
    { try {await h.RequestServices.GetRequiredService<IAntiforgery>().ValidateRequestAsync(h);} catch(AntiforgeryValidationException){throw new ApiFault(400,"INVALID_INPUT","CSRF token required or invalid.");} }
    await next(h);
});
app.UseAuthorization();app.UseRateLimiter();
app.MapGet("/health/live",()=>Results.Ok(new{status="live"}));
app.MapGet("/health/ready",async(Database db,CancellationToken ct)=>{await using var c=await db.Open(ct);var count=await Database.Scalar(c,null,"SELECT count(*) FROM boundary_version WHERE active",ct);if(count is not long n || n!=1)throw new ApiFault(503,"BOUNDARY_UNAVAILABLE");var admins=await Database.Scalar(c,null,"SELECT count(*) FROM app_user WHERE is_active AND role='administrator'",ct);if(admins is not long a || a<1)throw new ApiFault(503,"DEPENDENCY_UNAVAILABLE");return Results.Ok(new{status="ready"});});
app.MapGet("/api/v1/auth/csrf",(HttpContext h,IAntiforgery csrf)=>Results.Ok(new{token=csrf.GetAndStoreTokens(h).RequestToken}));
var absentUser=new IdentityAccount{Id=Guid.Empty};
var absentUserHasher=new PasswordHasher<IdentityAccount>();
var absentUserHash=absentUserHasher.HashPassword(absentUser,"Nonaccount timing work only.");
app.MapPost("/api/v1/auth/login",async(LoginWrite input,HttpContext h,Database db,UserManager<IdentityAccount> manager,IdentityTransaction identityTx)=>{
    var username=Rules.Text(input.Username,1,30).ToUpperInvariant(); var password=Rules.Text(input.Password,1,128,false); var ct=h.RequestAborted;
    await using var c=await db.Open(ct);await using var tx=await c.BeginTransactionAsync(ct);
    var users=await Database.Query(c,tx,"SELECT "+Database.UserFields+" FROM app_user WHERE normalized_username=@name FOR UPDATE",Database.User,ct,("name",username));
    var locked=users.Count==0?null:await Database.Scalar(c,tx,"SELECT locked_until>now() FROM app_user WHERE id=@id",ct,("id",users[0].Id));
    // Managed UserManager verifies and upgrades supported Identity hashes within
    // the same locked transaction, without stale role/session state.
    identityTx.Connection=c;identityTx.Transaction=tx;
    var user=users.FirstOrDefault();
    var account=user is null?null:IdentityAccount.From(user);
    var verified=account is null
        ?absentUserHasher.VerifyHashedPassword(absentUser,absentUserHash,password)!=PasswordVerificationResult.Failed
        :await manager.CheckPasswordAsync(account,password);
    if(user is not null && account is not null)user=user with{Version=account.Version,SecurityVersion=account.SecurityVersion};
    if(user is null || !verified || !user.IsActive || locked is true)
    {
        if(user is not null) await Database.Exec(c,tx,"UPDATE app_user SET failed_attempts=failed_attempts+1,locked_until=CASE WHEN failed_attempts+1>=5 THEN now()+interval '15 minutes' ELSE locked_until END WHERE id=@id",ct,("id",user.Id));
        await tx.CommitAsync(ct);throw new ApiFault(401,"INVALID_CREDENTIALS");
    }
    var session=Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    await Database.Exec(c,tx,"UPDATE app_user SET failed_attempts=0,locked_until=NULL WHERE id=@id",ct,("id",user.Id));
    await Database.Exec(c,tx,"INSERT INTO auth_session(ticket_hash,user_id,security_version,idle_expires_at,absolute_expires_at) VALUES(@ticket,@id,@sv,now()+interval '30 minutes',now()+interval '8 hours')",ct,("ticket",Database.Digest(session)),("id",user.Id),("sv",user.SecurityVersion));
    await tx.CommitAsync(ct);
    await h.SignInAsync(CookieAuthenticationDefaults.AuthenticationScheme,new ClaimsPrincipal(new ClaimsIdentity([new(ClaimTypes.NameIdentifier,user.Id.ToString()),new("sid",session)],CookieAuthenticationDefaults.AuthenticationScheme)),new AuthenticationProperties{ExpiresUtc=DateTimeOffset.UtcNow.AddHours(8),IsPersistent=false});
    h.Response.Headers.ETag=$"\"v{user.Version}\"";return Results.Ok(user);
}).RequireRateLimiting("login");
app.MapGet("/api/v1/auth/session",(HttpContext h)=>{var u=(AppUser)h.Items["actor"]!;h.Response.Headers.ETag=$"\"v{u.Version}\"";return Results.Ok(u);});
app.MapPost("/api/v1/auth/logout",async(HttpContext h,Database db)=>{
    _=Mutations.Key(h);await using var c=await db.Open(h.RequestAborted);
    await Database.Exec(c,null,"UPDATE auth_session SET revoked=true WHERE ticket_hash=@ticket",h.RequestAborted,("ticket",Database.Digest(h.User.FindFirstValue("sid")!)));
    await h.SignOutAsync();return Results.NoContent();
});
Endpoints.Map(app);
app.MapFallback("/api/{**path}",()=>Results.Json(new{type="about:blank",title="Route unavailable",status=404,code="INVALID_INPUT",operationStatus="not_applied",traceId="route"},statusCode:404));
await app.RunAsync();
public partial class Program { }
