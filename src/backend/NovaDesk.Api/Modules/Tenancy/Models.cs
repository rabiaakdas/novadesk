namespace NovaDesk.Api.Modules.Tenancy;

public sealed class Tenant
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = "";
    public string Slug { get; set; } = "";
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public interface ITenantEntity { Guid TenantId { get; set; } }

public sealed class TenantSettings : ITenantEntity
{
    public Guid TenantId { get; set; }
    public string SupportEmail { get; set; } = "";
    public string WelcomeMessage { get; set; } = "Destek ekibiniz yanınızda.";
}
