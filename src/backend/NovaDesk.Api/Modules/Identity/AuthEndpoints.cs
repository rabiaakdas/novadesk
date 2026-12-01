using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using NovaDesk.Api.Infrastructure;

namespace NovaDesk.Api.Modules.Identity;

public record LoginRequest([property: Required, MaxLength(80)] string Tenant, [property: Required, EmailAddress] string Email, [property: Required, MaxLength(128)] string Password);
public record PasswordRequest([property: Required] string CurrentPassword, [property: Required, MinLength(12), MaxLength(128)] string NewPassword);

public sealed class TokenService(IConfiguration config, IWebHostEnvironment env)
{
    public static string Hash(string value) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(value)));
    public string Rotate(AuthSession session, HttpResponse response)
    {
        var refresh = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48));
        session.RefreshHash = Hash(refresh);
        session.Version = Guid.NewGuid();
        response.Cookies.Append("nd_refresh", refresh, new CookieOptions {
            HttpOnly = true, Secure = !env.IsDevelopment(), SameSite = SameSiteMode.Strict,
            Path = "/api/auth", Expires = session.ExpiresAt
        });
        return refresh;
    }
    public object Result(ApplicationUser user, AuthSession session, string role)
    {
        var expires = DateTime.UtcNow.AddMinutes(10);
        var jwt = new JwtSecurityToken(config["Jwt:Issuer"], config["Jwt:Audience"], [
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()), new Claim("tenant_id", user.TenantId.ToString()),
            new Claim(ClaimTypes.Role, role), new Claim("sid", session.Id.ToString())
        ], expires: expires, signingCredentials: new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(config["Jwt:Key"]!)), SecurityAlgorithms.HmacSha256));
        return new { accessToken = new JwtSecurityTokenHandler().WriteToken(jwt), expiresAt = expires,
            user = new { user.Id, user.DisplayName, user.Email, user.TenantId, role } };
    }
}

public static class AuthEndpoints
{
    public static void MapAuth(this WebApplication app)
    {
        var group = app.MapGroup("/api/auth").WithTags("Authentication").RequireRateLimiting("auth");
        group.MapPost("/login", async (LoginRequest dto, AppDbContext db, UserManager<ApplicationUser> users, CurrentUser current, TokenService tokens, HttpContext http) => {
            Input.Validate(dto);
            var tenant = await db.Tenants.IgnoreQueryFilters().SingleOrDefaultAsync(t => t.Slug == dto.Tenant.ToLower() && t.IsActive);
            if (tenant is null) throw new AppException(401, "Firma, e-posta veya parola hatalı.");
            current.SeedTenantId = tenant.Id;
            var normalized = users.NormalizeEmail(dto.Email);
            var user = await db.Users.SingleOrDefaultAsync(u => u.NormalizedEmail == normalized && u.IsActive);
            if (user is null || await users.IsLockedOutAsync(user)) throw new AppException(401, "Firma, e-posta veya parola hatalı.");
            if (!await users.CheckPasswordAsync(user, dto.Password)) {
                await users.AccessFailedAsync(user);
                throw new AppException(401, "Firma, e-posta veya parola hatalı.");
            }
            await users.ResetAccessFailedCountAsync(user);
            var session = new AuthSession { TenantId = user.TenantId, UserId = user.Id, SecurityStamp = user.SecurityStamp!, ExpiresAt = DateTimeOffset.UtcNow.AddDays(7) };
            tokens.Rotate(session, http.Response); db.Sessions.Add(session); await db.SaveChangesAsync();
            return Results.Ok(tokens.Result(user, session, (await users.GetRolesAsync(user)).Single()));
        });
        group.MapPost("/refresh", async (HttpContext http, AppDbContext db, CurrentUser current, UserManager<ApplicationUser> users, TokenService tokens) => {
            var raw = http.Request.Cookies["nd_refresh"];
            if (string.IsNullOrEmpty(raw)) return Results.Unauthorized();
            var hash = TokenService.Hash(raw);
            var session = await db.Sessions.IgnoreQueryFilters().SingleOrDefaultAsync(s => s.RefreshHash == hash && !s.Revoked && s.ExpiresAt > DateTimeOffset.UtcNow);
            if (session is null) return Results.Unauthorized();
            current.SeedTenantId = session.TenantId;
            var user = await db.Users.SingleOrDefaultAsync(u => u.Id == session.UserId && u.IsActive);
            if (user is null || user.SecurityStamp != session.SecurityStamp || !await db.Tenants.AnyAsync(t => t.IsActive)) return Results.Unauthorized();
            tokens.Rotate(session, http.Response); await db.SaveChangesAsync();
            return Results.Ok(tokens.Result(user, session, (await users.GetRolesAsync(user)).Single()));
        });
        group.MapPost("/logout", async (HttpContext http, AppDbContext db, CurrentUser current) => {
            var raw = http.Request.Cookies["nd_refresh"];
            if (raw is not null) {
                var hash = TokenService.Hash(raw);
                var session = await db.Sessions.IgnoreQueryFilters().SingleOrDefaultAsync(s => s.RefreshHash == hash);
                if (session is not null) { current.SeedTenantId = session.TenantId; session.Revoked = true; await db.SaveChangesAsync(); }
            }
            http.Response.Cookies.Delete("nd_refresh", new CookieOptions { Path = "/api/auth" });
            return Results.NoContent();
        });
        group.MapGet("/me", async (AppDbContext db, CurrentUser current, UserManager<ApplicationUser> users) => {
            var user = await db.Users.SingleAsync(u => u.Id == current.UserId);
            return Results.Ok(new { user.Id, user.DisplayName, user.Email, user.TenantId, role = (await users.GetRolesAsync(user)).Single() });
        }).RequireAuthorization();
        group.MapPost("/password", async (PasswordRequest dto, AppDbContext db, CurrentUser current, UserManager<ApplicationUser> users) => {
            Input.Validate(dto);
            var user = await db.Users.SingleAsync(u => u.Id == current.UserId);
            var result = await users.ChangePasswordAsync(user, dto.CurrentPassword, dto.NewPassword);
            if (!result.Succeeded) throw new AppException(400, string.Join(" ", result.Errors.Select(e => e.Description)));
            return Results.NoContent();
        }).RequireAuthorization();
    }
}
