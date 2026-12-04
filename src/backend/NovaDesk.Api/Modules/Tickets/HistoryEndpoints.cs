using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;

namespace NovaDesk.Api.Modules.Tickets;

public static partial class TicketEndpoints
{
    public static void MapTicketHistory(this WebApplication app)
    {
        var g = app.MapGroup("/api/tickets/{id:guid}/history").RequireAuthorization().WithTags("Tickets");
        g.MapGet("/", async (Guid id, AppDbContext db, HttpContext http, IAuthorizationService auth) => {
            await Find(id, db, http, auth);
            var filter = TicketHistoryQuery.Parse(http.Request.Query);
            var q = db.History.AsNoTracking().Where(h => h.TicketId == id);
            if (filter.Action is not null) q = q.Where(h => h.Action == filter.Action);
            if (filter.Field is not null) q = q.Where(h => h.Field == filter.Field);
            if (filter.ActorId.HasValue) q = q.Where(h => h.ActorId == filter.ActorId.Value);
            if (filter.From.HasValue) q = q.Where(h => h.CreatedAt >= filter.From.Value);
            if (filter.To.HasValue) q = q.Where(h => h.CreatedAt < filter.To.Value);
            var totalCount = await q.CountAsync();
            var items = await q.OrderByDescending(h => h.CreatedAt).ThenByDescending(h => h.Id)
                .Skip(filter.Skip).Take(filter.PageSize)
                .Select(h => new { h.Id, h.Action, h.Detail, h.Field, h.OldValue, h.NewValue, h.CreatedAt, h.ActorId,
                    actor = db.Users.Where(u => u.Id == h.ActorId).Select(u => u.DisplayName).First() }).ToListAsync();
            return Results.Ok(new { items, totalCount, page = filter.Page, pageSize = filter.PageSize });
        }).WithDescription("Optional action, field, actorId, from (inclusive ISO 8601), to (exclusive ISO 8601), page=1, pageSize=20 (max 100).");
        g.MapGet("/filter-options", async (Guid id, AppDbContext db, HttpContext http, IAuthorizationService auth) => {
            await Find(id, db, http, auth);
            // Validate supplied parameters, but options always describe the whole accessible ticket history.
            TicketHistoryQuery.Parse(http.Request.Query);
            var history = db.History.AsNoTracking().Where(h => h.TicketId == id);
            var actions = await history.Select(h => h.Action).Distinct().OrderBy(a => a).ToListAsync();
            var fields = await history.Where(h => h.Field != null).Select(h => h.Field).Distinct().OrderBy(f => f).ToListAsync();
            var actors = await db.Users.AsNoTracking().Where(u => history.Any(h => h.ActorId == u.Id))
                .OrderBy(u => u.DisplayName).ThenBy(u => u.Id).Select(u => new { u.Id, u.DisplayName }).ToListAsync();
            return Results.Ok(new { actions, fields, actors });
        });
    }
}
