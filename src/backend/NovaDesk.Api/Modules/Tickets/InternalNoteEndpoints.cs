using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tickets;

public record InternalNoteRequest([property: Required, StringLength(4000, MinimumLength = 1)] string Body);

public static partial class TicketEndpoints
{
    public static void MapInternalNotes(this WebApplication app)
    {
        var g = app.MapGroup("/api/tickets/{id:guid}/internal-notes")
            .RequireAuthorization(p => p.RequireRole(Roles.Admin, Roles.Agent)).WithTags("Tickets");
        g.MapGet("/", async (Guid id, AppDbContext db, HttpContext http, IAuthorizationService auth, int page = 1, int pageSize = 20) => {
            await Find(id, db, http, auth);
            if (page < 1 || page > 100000 || pageSize < 1 || pageSize > 100 ||
                http.Request.Query["page"].Count > 1 || http.Request.Query["pageSize"].Count > 1)
                throw new AppException(400, "Geçersiz sayfalama.");
            var q = db.InternalNotes.AsNoTracking().Where(n => n.TicketId == id);
            var total = await q.CountAsync();
            var items = await q.OrderByDescending(n => n.CreatedAt).ThenByDescending(n => n.Id)
                .Skip((page - 1) * pageSize).Take(pageSize)
                .Select(n => new { n.Id, n.Body, n.CreatedAt, author = db.Users.Where(u => u.Id == n.AuthorId).Select(u => u.DisplayName).First() }).ToListAsync();
            return Results.Ok(new { items, total, page, pageSize });
        });
        g.MapPost("/", async (Guid id, InternalNoteRequest dto, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            await Find(id, db, http, auth);
            Input.Validate(dto);
            var body = dto.Body.Trim(); Input.Validate(dto with { Body = body });
            await using var tx = await db.Database.BeginTransactionAsync();
            // Lock without changing customer-visible version/timestamps; concurrent status writes must wait.
            var ticket = await db.Tickets.FromSqlInterpolated($"SELECT * FROM \"Tickets\" WHERE \"Id\" = {id} AND \"TenantId\" = {current.TenantId} FOR UPDATE")
                .AsNoTracking().SingleAsync();
            if (ticket.Status == TicketStatus.Closed) throw new AppException(400, "Kapalı talebe özel not eklenemez.");
            var note = new TicketInternalNote { TenantId = current.TenantId, TicketId = id, AuthorId = current.UserId, Body = body };
            db.InternalNotes.Add(note); await db.SaveChangesAsync(); await tx.CommitAsync();
            var author = await db.Users.Where(u => u.Id == current.UserId).Select(u => u.DisplayName).SingleAsync();
            return Results.Created($"/api/tickets/{id}/internal-notes", new { note.Id, note.Body, note.CreatedAt, author });
        });
    }
}
