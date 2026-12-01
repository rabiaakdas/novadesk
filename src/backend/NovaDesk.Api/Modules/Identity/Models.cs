using Microsoft.AspNetCore.Identity;
using NovaDesk.Api.Modules.Tenancy;

namespace NovaDesk.Api.Modules.Identity;

public static class Roles
{
    public const string Admin = "Admin";
    public const string Agent = "SupportAgent";
    public const string Customer = "Customer";
    public const string Staff = Admin + "," + Agent;
    public static readonly string[] All = [Admin, Agent, Customer];
}

public sealed class ApplicationUser : IdentityUser<Guid>, ITenantEntity
{
    public Guid TenantId { get; set; }
    public string DisplayName { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class AuthSession : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid UserId { get; set; }
    public string RefreshHash { get; set; } = "";
    public string SecurityStamp { get; set; } = "";
    public DateTimeOffset ExpiresAt { get; set; }
    public bool Revoked { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
}
