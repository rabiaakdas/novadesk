using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tickets;

public record TagRequest([property: Required, StringLength(64)] string Name);
public record TicketTagsRequest([property: Required, MaxLength(20)] Guid[]? TagIds, Guid Version);

public static partial class TicketEndpoints
{
    private static string TagName(TagRequest dto)
    {
        Input.Validate(dto);
        var name = dto.Name.Trim();
        if (name.Length == 0 || name.Any(char.IsControl)) throw new AppException(400, "Geçerli bir etiket adı girin.");
        return name;
    }

    public static void MapTags(this WebApplication app)
    {
        var tags = app.MapGroup("/api/tags").RequireAuthorization(p => p.RequireRole(Roles.Admin, Roles.Agent)).WithTags("Tickets");
        tags.MapGet("/", async (AppDbContext db) => await db.Tags.AsNoTracking().OrderBy(t => t.NormalizedName).ThenBy(t => t.Id).Select(t => new { t.Id, t.Name }).ToListAsync());
        tags.MapPost("/", async (TagRequest dto, AppDbContext db, CurrentUser current) => {
            var name = TagName(dto); var normalized = name.ToUpperInvariant();
            if (await db.Tags.AnyAsync(t => t.NormalizedName == normalized)) throw new AppException(409, "Bu isimde bir etiket zaten mevcut.");
            var tag = new Tag { TenantId = current.TenantId, Name = name, NormalizedName = normalized };
            db.Tags.Add(tag); await db.SaveChangesAsync();
            return Results.Created($"/api/tags/{tag.Id}", new { tag.Id, tag.Name });
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin));
        tags.MapPut("/{id:guid}", async (Guid id, TagRequest dto, AppDbContext db) => {
            var name = TagName(dto); var normalized = name.ToUpperInvariant();
            var tag = await db.Tags.SingleOrDefaultAsync(t => t.Id == id) ?? throw new AppException(404, "Etiket bulunamadı.");
            if (await db.Tags.AnyAsync(t => t.Id != id && t.NormalizedName == normalized)) throw new AppException(409, "Bu isimde bir etiket zaten mevcut.");
            tag.Name = name; tag.NormalizedName = normalized; await db.SaveChangesAsync();
            return Results.Ok(new { tag.Id, tag.Name });
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin));
        tags.MapDelete("/{id:guid}", async (Guid id, AppDbContext db) => {
            var tag = await db.Tags.SingleOrDefaultAsync(t => t.Id == id) ?? throw new AppException(404, "Etiket bulunamadı.");
            if (await db.TicketTags.AnyAsync(t => t.TagId == id)) throw new AppException(409, "Kullanımdaki etiket silinemez.");
            db.Tags.Remove(tag); await db.SaveChangesAsync(); return Results.NoContent();
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin));
        app.MapPut("/api/tickets/{id:guid}/tags", async (Guid id, TicketTagsRequest dto, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            Input.Validate(dto);
            var ids = dto.TagIds!;
            if (ids.Any(x => x == Guid.Empty) || ids.Distinct().Count() != ids.Length) throw new AppException(400, "Geçersiz veya tekrarlanan etiket kimliği.");
            var ticket = await Find(id, db, http, auth);
            if (ticket.Status == TicketStatus.Closed) throw new AppException(400, "Kapalı talebin etiketleri değiştirilemez.");
            CheckVersion(ticket, dto.Version);
            var target = await db.Tags.Where(t => ids.Contains(t.Id)).ToListAsync();
            if (target.Count != ids.Length) throw new AppException(400, "Geçerli etiketler seçin.");
            var links = await db.TicketTags.Where(t => t.TicketId == id).ToListAsync();
            var added = target.Where(t => links.All(link => link.TagId != t.Id)).ToList();
            var removed = links.Where(link => !ids.Contains(link.TagId)).ToList();
            if (added.Count == 0 && removed.Count == 0) return Results.Ok(ticket);
            var removedIds = removed.Select(link => link.TagId).ToArray();
            var previous = await db.Tags.Where(t => removedIds.Contains(t.Id)).ToDictionaryAsync(t => t.Id, t => t.Name);
            if (previous.Count != removed.Count) throw new AppException(409, "Talep etiketleri başka bir işlemde değişti.");
            Version(ticket, dto.Version);
            foreach (var tag in added) {
                db.TicketTags.Add(new TicketTag { TenantId = current.TenantId, TicketId = id, TagId = tag.Id });
                History(db, ticket, current, "TagAdded", $"Etiket eklendi: {tag.Name}", "Tag", null, tag.Name);
            }
            foreach (var link in removed) {
                db.TicketTags.Remove(link);
                History(db, ticket, current, "TagRemoved", $"Etiket kaldırıldı: {previous[link.TagId]}", "Tag", previous[link.TagId], null);
            }
            await db.SaveChangesAsync(); return Results.Ok(ticket);
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin, Roles.Agent)).WithTags("Tickets");
    }
}
