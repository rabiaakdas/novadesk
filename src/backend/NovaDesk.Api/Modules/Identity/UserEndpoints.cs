using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;

namespace NovaDesk.Api.Modules.Identity;

public record CreateUserRequest([property: Required(ErrorMessage = "Görünen ad zorunludur."), StringLength(120, MinimumLength = 2, ErrorMessage = "Görünen ad 2 ile 120 karakter arasında olmalıdır.")] string DisplayName, [property: Required(ErrorMessage = "E-posta adresi zorunludur."), EmailAddress(ErrorMessage = "Geçerli bir e-posta adresi girin."), MaxLength(254, ErrorMessage = "E-posta adresi en fazla 254 karakter olmalıdır.")] string Email, [property: Required(ErrorMessage = "Parola zorunludur."), MinLength(12, ErrorMessage = "Parola en az 12 karakter olmalıdır."), MaxLength(128, ErrorMessage = "Parola en fazla 128 karakter olmalıdır.")] string Password, [property: Required(ErrorMessage = "Kullanıcı rolü zorunludur.")] string Role)
{
    public CreateUserRequest Normalize()
    {
        Input.Validate(this);
        var normalized = this with { DisplayName = DisplayName.Trim() };
        Input.Validate(normalized);
        return normalized;
    }
}
public record UpdateUserRequest([property: Required(ErrorMessage = "Görünen ad zorunludur."), StringLength(120, MinimumLength = 2, ErrorMessage = "Görünen ad 2 ile 120 karakter arasında olmalıdır.")] string DisplayName, [property: Required(ErrorMessage = "Kullanıcı rolü zorunludur.")] string Role, bool IsActive)
{
    public UpdateUserRequest Normalize()
    {
        Input.Validate(this);
        var normalized = this with { DisplayName = DisplayName.Trim() };
        Input.Validate(normalized);
        return normalized;
    }
}

public static class UserEndpoints
{
    private static void Check(IdentityResult result)
    {
        if (!result.Succeeded) throw new AppException(400, string.Join(" ", result.Errors.Select(e => e.Description)));
    }

    public static void MapUsers(this WebApplication app)
    {
        var g = app.MapGroup("/api/users").RequireAuthorization(p => p.RequireRole(Roles.Admin)).WithTags("Users");
        g.MapGet("/", async (AppDbContext db) => await (from u in db.Users join ur in db.UserRoles on u.Id equals ur.UserId join r in db.Roles on ur.RoleId equals r.Id
            orderby u.DisplayName select new { u.Id, u.DisplayName, u.Email, u.IsActive, role = r.Name, u.CreatedAt }).ToListAsync());
        g.MapPost("/", async (CreateUserRequest dto, AppDbContext db, CurrentUser current, UserManager<ApplicationUser> users) => {
            dto = dto.Normalize(); if (!Roles.All.Contains(dto.Role)) throw new AppException(400, "Geçersiz rol.");
            await using var tx = await db.Database.BeginTransactionAsync();
            var email = users.NormalizeEmail(dto.Email);
            if (await db.Users.AnyAsync(u => u.NormalizedEmail == email)) throw new AppException(409, "Bu e-posta firmada kayıtlı.");
            var user = new ApplicationUser { Id = Guid.NewGuid(), TenantId = current.TenantId, DisplayName = dto.DisplayName, Email = dto.Email, UserName = Guid.NewGuid().ToString("N"), LockoutEnabled = true };
            Check(await users.CreateAsync(user, dto.Password)); Check(await users.AddToRoleAsync(user, dto.Role)); await tx.CommitAsync();
            return Results.Created($"/api/users/{user.Id}", new { user.Id });
        });
        g.MapPut("/{id:guid}", async (Guid id, UpdateUserRequest dto, AppDbContext db, CurrentUser current, UserManager<ApplicationUser> users) => {
            dto = dto.Normalize(); if (!Roles.All.Contains(dto.Role)) throw new AppException(400, "Geçersiz rol.");
            await using var tx = await db.Database.BeginTransactionAsync();
            await db.Database.ExecuteSqlInterpolatedAsync($"SELECT 1 FROM \"Tenants\" WHERE \"Id\" = {current.TenantId} FOR UPDATE");
            var user = await db.Users.SingleOrDefaultAsync(u => u.Id == id) ?? throw new AppException(404, "Kullanıcı bulunamadı.");
            var oldRoles = await users.GetRolesAsync(user);
            if (oldRoles.Contains(Roles.Admin) && (!dto.IsActive || dto.Role != Roles.Admin)) {
                var admins = await (from u in db.Users join ur in db.UserRoles on u.Id equals ur.UserId join r in db.Roles on ur.RoleId equals r.Id where u.IsActive && r.Name == Roles.Admin select u).CountAsync();
                if (user.IsActive && admins <= 1) throw new AppException(400, "Firmanın son aktif yöneticisi değiştirilemez.");
            }
            if ((!dto.IsActive || dto.Role == Roles.Customer) && await db.Tickets.AnyAsync(t => t.AssignedToUserId == id && t.Status != Tickets.TicketStatus.Closed))
                throw new AppException(400, "Önce kullanıcının açık taleplerini başka bir personele atayın.");
            user.DisplayName = dto.DisplayName; user.IsActive = dto.IsActive;
            Check(await users.UpdateAsync(user));
            if (!oldRoles.Contains(dto.Role)) { Check(await users.RemoveFromRolesAsync(user, oldRoles)); Check(await users.AddToRoleAsync(user, dto.Role)); }
            Check(await users.UpdateSecurityStampAsync(user)); await tx.CommitAsync(); return Results.NoContent();
        });
    }
}
