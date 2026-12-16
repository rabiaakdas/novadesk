using System.Security.Claims;
using System.Text;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tenancy;
using NovaDesk.Api.Modules.Tickets;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders(); builder.Logging.AddJsonConsole();
var key = builder.Configuration["Jwt:Key"] ?? throw new InvalidOperationException("Jwt:Key must be provided through environment configuration.");
if (Encoding.UTF8.GetByteCount(key) < 32) throw new InvalidOperationException("Jwt:Key must contain at least 32 bytes.");
builder.Services.AddHttpContextAccessor(); builder.Services.AddScoped<CurrentUser>();
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Default")));
builder.Services.AddIdentityCore<ApplicationUser>(o => {
    o.Password.RequiredLength = 12; o.Password.RequireNonAlphanumeric = true;
    o.Lockout.MaxFailedAccessAttempts = 5; o.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
}).AddRoles<IdentityRole<Guid>>().AddEntityFrameworkStores<AppDbContext>().AddDefaultTokenProviders();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => {
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters {
        ValidateIssuer = true, ValidIssuer = builder.Configuration["Jwt:Issuer"], ValidateAudience = true, ValidAudience = builder.Configuration["Jwt:Audience"],
        ValidateLifetime = true, ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)),
        ClockSkew = TimeSpan.FromSeconds(15), NameClaimType = ClaimTypes.NameIdentifier, RoleClaimType = ClaimTypes.Role
    };
    o.Events = new JwtBearerEvents { OnTokenValidated = async context => {
        if (!Guid.TryParse(context.Principal?.FindFirstValue("sid"), out var sessionId) || !Guid.TryParse(context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier), out var userId) || !Guid.TryParse(context.Principal?.FindFirstValue("tenant_id"), out var tenantId)) { context.Fail("Invalid claims"); return; }
        var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
        var session = await db.Sessions.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(s => s.Id == sessionId && s.UserId == userId && s.TenantId == tenantId && !s.Revoked && s.ExpiresAt > DateTimeOffset.UtcNow);
        var user = await db.Users.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(u => u.Id == userId && u.TenantId == tenantId && u.IsActive);
        if (session is null || user is null || session.SecurityStamp != user.SecurityStamp || !await db.Tenants.IgnoreQueryFilters().AnyAsync(t => t.Id == tenantId && t.IsActive)) context.Fail("Session revoked");
    }};
});
builder.Services.AddAuthorization(o => o.AddPolicy("TicketAccess", p => p.AddRequirements(new TicketAccessRequirement())));
builder.Services.AddScoped<IAuthorizationHandler, TicketAccessHandler>(); builder.Services.AddScoped<TokenService>(); builder.Services.AddScoped<LogoutCredentialService>();
builder.Services.AddExceptionHandler<ApiExceptionHandler>(); builder.Services.AddProblemDetails();
builder.Services.ConfigureHttpJsonOptions(o => o.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddOpenApi();
var origins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));
builder.Services.AddRateLimiter(o => { o.RejectionStatusCode = 429; o.AddPolicy("auth", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress?.ToString() ?? "unknown", _ => new FixedWindowRateLimiterOptions { PermitLimit = 40, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 })); });
var app = builder.Build();
app.UseExceptionHandler();
app.Use(async (http, next) => {
    http.Response.Headers["X-Content-Type-Options"] = "nosniff";
    http.Response.Headers["Referrer-Policy"] = "same-origin";
    if (http.Request.Path.StartsWithSegments("/api")) http.Response.Headers.CacheControl = "no-store";
    if (http.Request.Path.StartsWithSegments("/api/auth") && http.Request.Method == "POST" && http.Request.Headers.TryGetValue("Origin", out var origin) && !origins.Contains(origin.ToString())) { http.Response.StatusCode = 403; return; }
    await next();
});
app.Use(async (http, next) => {
    if (http.Request.Method == "PUT" && http.Request.Path.StartsWithSegments("/api/tickets") && http.Request.Path.Value!.TrimEnd('/').EndsWith("/tags", StringComparison.OrdinalIgnoreCase)) {
        if (http.Request.ContentLength > 8192) throw new AppException(413, "İstek boyutu sınırı aşıldı.");
        var size = http.Features.Get<Microsoft.AspNetCore.Http.Features.IHttpMaxRequestBodySizeFeature>();
        if (size is { IsReadOnly: false }) size.MaxRequestBodySize = 8192;
    }
    await next();
});
app.UseCors(); app.UseRateLimiter(); app.UseAuthentication(); app.UseAuthorization();
app.MapAuth(); app.MapUsers(); app.MapTickets(); app.MapTicketHistory(); app.MapInternalNotes(); app.MapTicketWatch(); app.MapTags(); app.MapTenancy();
app.MapGet("/health/live", () => Results.Ok(new { status = "healthy" })).AllowAnonymous();
app.MapGet("/health/ready", async (AppDbContext db) => await db.Database.CanConnectAsync() ? Results.Ok(new { status = "healthy" }) : Results.StatusCode(503)).AllowAnonymous();
if (app.Environment.IsDevelopment()) app.MapOpenApi();
if (app.Environment.IsDevelopment() && builder.Configuration.GetValue<bool>("Database:Initialize")) await SeedData.Initialize(app.Services, builder.Configuration);
app.Run();

public partial class Program;
