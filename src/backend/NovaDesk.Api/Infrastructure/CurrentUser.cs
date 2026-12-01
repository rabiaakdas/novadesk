using System.Security.Claims;

namespace NovaDesk.Api.Infrastructure;

public sealed class CurrentUser(IHttpContextAccessor accessor)
{
    public Guid TenantId => Guid.TryParse(accessor.HttpContext?.User.FindFirstValue("tenant_id"), out var id) ? id : SeedTenantId;
    public Guid UserId => Guid.TryParse(accessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : Guid.Empty;
    internal Guid SeedTenantId { get; set; }
}
