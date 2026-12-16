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
    public static string NewRefresh(AuthSession session) => $"{session.Id:N}.{Convert.ToBase64String(RandomNumberGenerator.GetBytes(48))}";
    public void SetRefresh(AuthSession session, string refresh, HttpResponse response) =>
        response.Cookies.Append("nd_refresh", refresh, AuthCookies.Options(env, session.ExpiresAt));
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
        group.MapPost("/login", async (LoginRequest dto, AppDbContext db, UserManager<ApplicationUser> users, CurrentUser current, TokenService tokens, LogoutCredentialService logoutTokens, HttpContext http) => {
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
            var refresh = TokenService.NewRefresh(session); session.RefreshHash = TokenService.Hash(refresh);
            var role = (await users.GetRolesAsync(user)).Single();
            db.Sessions.Add(session); await db.SaveChangesAsync();
            var result = tokens.Result(user, session, role);
            tokens.SetRefresh(session, refresh, http.Response);
            logoutTokens.SetCookie(session, http.Response);
            return Results.Ok(result);
        });
        group.MapPost("/refresh", async (HttpContext http, AppDbContext db, CurrentUser current, UserManager<ApplicationUser> users, TokenService tokens, LogoutCredentialService logoutTokens) => {
            var raw = http.Request.Cookies["nd_refresh"];
            if (string.IsNullOrEmpty(raw)) return Results.Unauthorized();
            var hash = TokenService.Hash(raw);
            var session = await db.Sessions.IgnoreQueryFilters().SingleOrDefaultAsync(s => s.RefreshHash == hash && !s.Revoked && s.ExpiresAt > DateTimeOffset.UtcNow);
            if (session is null) return Results.Unauthorized();
            current.SeedTenantId = session.TenantId;
            var user = await db.Users.SingleOrDefaultAsync(u => u.Id == session.UserId && u.IsActive);
            if (user is null || user.SecurityStamp != session.SecurityStamp || !await db.Tenants.AnyAsync(t => t.IsActive)) return Results.Unauthorized();
            var credential = http.Request.Cookies[AuthCookies.LogoutName];
            if (credential is not null && !logoutTokens.Matches(credential, session)) return Results.Unauthorized();
            var role = (await users.GetRolesAsync(user)).Single();
            var refresh = TokenService.NewRefresh(session); var newHash = TokenService.Hash(refresh); var version = Guid.NewGuid();
            // ExecuteUpdate bypasses SaveChanges guards: identity, tenant and expected state are explicit.
            var changed = await db.Sessions.IgnoreQueryFilters()
                .Where(s => s.Id == session.Id && s.UserId == session.UserId && s.TenantId == session.TenantId
                    && !s.Revoked && s.ExpiresAt > DateTimeOffset.UtcNow && s.RefreshHash == hash && s.Version == session.Version)
                .ExecuteUpdateAsync(setters => setters.SetProperty(s => s.RefreshHash, newHash).SetProperty(s => s.Version, version));
            if (changed != 1) return Results.Unauthorized();
            var result = tokens.Result(user, session, role);
            tokens.SetRefresh(session, refresh, http.Response);
            if (credential is null) logoutTokens.SetCookie(session, http.Response);
            return Results.Ok(result);
        });
        group.MapPost("/logout", async (HttpContext http, AppDbContext db, LogoutCredentialService logoutTokens) => {
            var raw = http.Request.Cookies["nd_refresh"];
            var credential = http.Request.Cookies[AuthCookies.LogoutName];
            AuthSession? session;
            if (credential is not null) {
                var proof = logoutTokens.Validate(credential);
                if (proof is null) return Results.Unauthorized();
                session = await db.Sessions.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(s =>
                    s.Id == proof.SessionId && s.UserId == proof.UserId && s.TenantId == proof.TenantId);
                if (session is null || !logoutTokens.Matches(credential, session)) return Results.Unauthorized();
                if (raw is not null) {
                    var hash = TokenService.Hash(raw);
                    var cookieSession = await db.Sessions.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(s => s.RefreshHash == hash);
                    if (cookieSession is not null ? cookieSession.Id != session.Id : !LogoutCredentialService.HasSessionPrefix(raw, session.Id))
                        return Results.Unauthorized();
                }
            } else {
                if (string.IsNullOrEmpty(raw)) return Results.Unauthorized();
                var hash = TokenService.Hash(raw);
                session = await db.Sessions.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(s => s.RefreshHash == hash);
                if (session is null) return Results.Unauthorized();
            }
            if (session.ExpiresAt <= DateTimeOffset.UtcNow) return Results.Unauthorized();
            // Stable, proven identity; no expected Version, so repeated/concurrent revocation is idempotent.
            await db.Sessions.IgnoreQueryFilters().Where(s => s.Id == session.Id && s.UserId == session.UserId
                && s.TenantId == session.TenantId && !s.Revoked)
                .ExecuteUpdateAsync(setters => setters.SetProperty(s => s.Revoked, true).SetProperty(s => s.Version, Guid.NewGuid()));
            http.Response.Cookies.Delete("nd_refresh", AuthCookies.Options(app.Environment));
            http.Response.Cookies.Delete(AuthCookies.LogoutName, AuthCookies.Options(app.Environment));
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
