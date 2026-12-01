using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tenancy;

public record SettingsRequest([property: Required, StringLength(160, MinimumLength = 2)] string Name, [property: Required, EmailAddress, MaxLength(254)] string SupportEmail, [property: Required, MaxLength(500)] string WelcomeMessage);

public static class TenantEndpoints
{
    public static void MapTenancy(this WebApplication app)
    {
        app.MapGet("/api/tenant", async (AppDbContext db) => {
            var tenant = await db.Tenants.AsNoTracking().SingleAsync(); var settings = await db.TenantSettings.AsNoTracking().SingleAsync();
            return Results.Ok(new { tenant.Name, tenant.Slug, settings.SupportEmail, settings.WelcomeMessage });
        }).RequireAuthorization();
        app.MapPut("/api/tenant", async (SettingsRequest dto, AppDbContext db) => {
            Input.Validate(dto); var tenant = await db.Tenants.SingleAsync(); var settings = await db.TenantSettings.SingleAsync();
            tenant.Name = dto.Name.Trim(); settings.SupportEmail = dto.SupportEmail; settings.WelcomeMessage = dto.WelcomeMessage.Trim();
            await db.SaveChangesAsync(); return Results.NoContent();
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin));
    }
}
