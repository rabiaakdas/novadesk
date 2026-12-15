using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace NovaDesk.Api.Modules.Identity;

public static class AuthCookies
{
    public const string LogoutName = "nd_logout";
    public static CookieOptions Options(IWebHostEnvironment env, DateTimeOffset? expires = null) => new() {
        HttpOnly = true, Secure = !env.IsDevelopment(), SameSite = SameSiteMode.Strict, Path = "/api/auth", Expires = expires
    };
}

public sealed record LogoutProof(Guid SessionId, Guid UserId, Guid TenantId, long ExpiresAt);

public sealed class LogoutCredentialService(IConfiguration config, IWebHostEnvironment env)
{
    public const string Purpose = "novadesk.session.logout.v1";
    public const string TokenType = "novadesk-logout+jwt";
    private string Audience => config["Jwt:Audience"] + ":logout";
    private SymmetricSecurityKey Key => new(Encoding.UTF8.GetBytes(config["Jwt:Key"]!));

    public string Create(AuthSession session)
    {
        var token = new JwtSecurityToken(config["Jwt:Issuer"], Audience, [
            new Claim("sid", session.Id.ToString()), new Claim("uid", session.UserId.ToString()),
            new Claim("tid", session.TenantId.ToString()), new Claim("purpose", Purpose)
        ], expires: session.ExpiresAt.UtcDateTime, signingCredentials: new SigningCredentials(Key, SecurityAlgorithms.HmacSha256));
        token.Header["typ"] = TokenType;
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
    public LogoutProof? Validate(string value)
    {
        try {
            var handler = new JwtSecurityTokenHandler { MapInboundClaims = false, MaximumTokenSizeInBytes = 4096 };
            var principal = handler.ValidateToken(value, new TokenValidationParameters {
                ValidateIssuer = true, ValidIssuer = config["Jwt:Issuer"], ValidateAudience = true, ValidAudience = Audience,
                ValidateIssuerSigningKey = true, IssuerSigningKey = Key, RequireSignedTokens = true,
                ValidateLifetime = true, RequireExpirationTime = true, ClockSkew = TimeSpan.Zero,
                ValidAlgorithms = [SecurityAlgorithms.HmacSha256], ValidTypes = [TokenType]
            }, out var validated);
            if (principal.FindFirstValue("purpose") != Purpose ||
                !Guid.TryParse(principal.FindFirstValue("sid"), out var sid) || sid == Guid.Empty ||
                !Guid.TryParse(principal.FindFirstValue("uid"), out var uid) || uid == Guid.Empty ||
                !Guid.TryParse(principal.FindFirstValue("tid"), out var tid) || tid == Guid.Empty) return null;
            return new(sid, uid, tid, new DateTimeOffset(validated.ValidTo, TimeSpan.Zero).ToUnixTimeSeconds());
        } catch (Exception e) when (e is SecurityTokenException or ArgumentException) { return null; }
    }
    public bool Matches(string value, AuthSession session) => Validate(value) is { } proof &&
        proof.SessionId == session.Id && proof.UserId == session.UserId && proof.TenantId == session.TenantId &&
        proof.ExpiresAt == session.ExpiresAt.ToUnixTimeSeconds();
    public void SetCookie(AuthSession session, HttpResponse response) =>
        response.Cookies.Append(AuthCookies.LogoutName, Create(session), AuthCookies.Options(env, session.ExpiresAt));

    // The prefix is only a consistency hint. Only the signed logout proof authorizes revocation.
    public static bool HasSessionPrefix(string refresh, Guid sessionId) =>
        refresh.Length > 33 && refresh[32] == '.' && Guid.TryParseExact(refresh[..32], "N", out var id) && id == sessionId;
}
