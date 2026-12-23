using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tenancy;

public record SettingsRequest([property: Required(ErrorMessage = "Firma adı zorunludur."), StringLength(160, MinimumLength = 2, ErrorMessage = "Firma adı 2 ile 160 karakter arasında olmalıdır.")] string Name, [property: Required(ErrorMessage = "Destek e-posta adresi zorunludur."), EmailAddress(ErrorMessage = "Geçerli bir destek e-posta adresi girin."), MaxLength(254, ErrorMessage = "Destek e-posta adresi en fazla 254 karakter olmalıdır.")] string SupportEmail, [property: Required(ErrorMessage = "Karşılama mesajı zorunludur."), MaxLength(500, ErrorMessage = "Karşılama mesajı en fazla 500 karakter olmalıdır.")] string WelcomeMessage)
{
    public SettingsRequest Normalize()
    {
        Input.Validate(this);
        var normalized = this with { Name = Name.Trim() };
        Input.Validate(normalized);
        return normalized;
    }
}

public static class TenantEndpoints
{
    public static void MapTenancy(this WebApplication app)
    {
        app.MapGet("/api/tenant", async (AppDbContext db) => {
            var tenant = await db.Tenants.AsNoTracking().SingleAsync(); var settings = await db.TenantSettings.AsNoTracking().SingleAsync();
            return Results.Ok(new { tenant.Name, tenant.Slug, settings.SupportEmail, settings.WelcomeMessage });
        }).RequireAuthorization();
        app.MapPut("/api/tenant", async (SettingsRequest dto, AppDbContext db) => {
            dto = dto.Normalize(); var tenant = await db.Tenants.SingleAsync(); var settings = await db.TenantSettings.SingleAsync();
            tenant.Name = dto.Name; settings.SupportEmail = dto.SupportEmail; settings.WelcomeMessage = dto.WelcomeMessage.Trim();
            await db.SaveChangesAsync(); return Results.NoContent();
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin));
    }
}
