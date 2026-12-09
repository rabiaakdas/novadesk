using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tickets;

public static partial class TicketEndpoints
{
    public static bool? Watched(IQueryCollection query)
    {
        if (!query.TryGetValue("watched", out var values)) return null;
        if (values.Count != 1 || values[0] is not ("true" or "false"))
            throw new AppException(400, "watched yalnızca true veya false olmalıdır ve bir kez gönderilmelidir.");
        return values[0] == "true";
    }

    public static void MapTicketWatch(this WebApplication app)
    {
        var g = app.MapGroup("/api/tickets/{id:guid}/watch")
            .RequireAuthorization(p => p.RequireRole(Roles.Admin, Roles.Agent)).WithTags("Tickets");
        g.MapGet("/", async (Guid id, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            await Find(id, db, http, auth);
            return Results.Ok(new { isWatching = await db.Watchers.AnyAsync(w => w.TicketId == id && w.UserId == current.UserId) });
        });
        g.MapPut("/", async (Guid id, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            await Find(id, db, http, auth);
            // Raw SQL bypasses EF filters/write guards: scope comes only from authenticated context.
            await db.Database.ExecuteSqlInterpolatedAsync($"INSERT INTO \"Watchers\" (\"TenantId\", \"TicketId\", \"UserId\", \"CreatedAt\") VALUES ({current.TenantId}, {id}, {current.UserId}, {DateTimeOffset.UtcNow}) ON CONFLICT (\"TenantId\", \"TicketId\", \"UserId\") DO NOTHING");
            return Results.NoContent();
        });
        g.MapDelete("/", async (Guid id, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            await Find(id, db, http, auth);
            // ExecuteDelete keeps query filters but bypasses SaveChanges; scope is explicit as well.
            await db.Watchers.Where(w => w.TenantId == current.TenantId && w.TicketId == id && w.UserId == current.UserId).ExecuteDeleteAsync();
            return Results.NoContent();
        });
    }
}
