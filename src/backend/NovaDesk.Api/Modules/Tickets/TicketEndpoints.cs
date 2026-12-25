using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tickets;

public record CreateTicketRequest([property: Required(ErrorMessage = "Talep başlığı zorunludur."), StringLength(200, MinimumLength = 5, ErrorMessage = "Talep başlığı 5 ile 200 karakter arasında olmalıdır.")] string Title, [property: Required(ErrorMessage = "Talep açıklaması zorunludur."), StringLength(10000, MinimumLength = 10, ErrorMessage = "Talep açıklaması 10 ile 10.000 karakter arasında olmalıdır.")] string Description, Guid CategoryId, [property: EnumDataType(typeof(TicketPriority), ErrorMessage = "Geçerli bir talep önceliği seçin.")] TicketPriority Priority)
{
    public CreateTicketRequest Normalize()
    {
        Input.Validate(this);
        var normalized = this with { Title = Title.Trim(), Description = Description.Trim() };
        Input.Validate(normalized);
        return normalized;
    }
}
public record EditTicketRequest([property: Required(ErrorMessage = "Talep başlığı zorunludur."), StringLength(200, MinimumLength = 5, ErrorMessage = "Talep başlığı 5 ile 200 karakter arasında olmalıdır.")] string Title, [property: Required(ErrorMessage = "Talep açıklaması zorunludur."), StringLength(10000, MinimumLength = 10, ErrorMessage = "Talep açıklaması 10 ile 10.000 karakter arasında olmalıdır.")] string Description, Guid CategoryId, [property: EnumDataType(typeof(TicketPriority), ErrorMessage = "Geçerli bir talep önceliği seçin.")] TicketPriority Priority, Guid Version)
{
    public EditTicketRequest Normalize()
    {
        Input.Validate(this);
        var normalized = this with { Title = Title.Trim(), Description = Description.Trim() };
        Input.Validate(normalized);
        return normalized;
    }
}
public record StatusRequest([property: EnumDataType(typeof(TicketStatus))] TicketStatus Status, Guid Version);
public record AssignRequest(Guid? UserId, Guid Version);
public record CommentRequest([property: Required, StringLength(4000, MinimumLength = 1)] string Body);

public record TicketAssigneeResponse(Guid Id, string DisplayName, bool IsActive);

public static partial class TicketEndpoints
{
    public static IQueryable<TicketAssigneeResponse> CurrentAssignee(IQueryable<ApplicationUser> users, Guid tenantId, Guid? userId) =>
        users.Where(u => u.TenantId == tenantId && u.Id == userId)
            .Select(u => new TicketAssigneeResponse(u.Id, u.DisplayName, u.IsActive));

    public static bool IncludeHistory(IQueryCollection query)
    {
        if (!query.TryGetValue("includeHistory", out var values)) return true;
        if (values.Count != 1 || values[0] is not ("true" or "false"))
            throw new AppException(400, "includeHistory yalnızca true veya false olmalıdır ve bir kez gönderilmelidir.");
        return values[0] == "true";
    }

    private static IQueryable<Ticket> Visible(AppDbContext db, CurrentUser current, HttpContext http) =>
        http.User.IsInRole(Roles.Customer) ? db.Tickets.Where(t => t.CreatedByUserId == current.UserId) : db.Tickets;

    private static async Task<Ticket> Find(Guid id, AppDbContext db, HttpContext http, IAuthorizationService auth)
    {
        var ticket = await db.Tickets.SingleOrDefaultAsync(t => t.Id == id);
        if (ticket is null || !(await auth.AuthorizeAsync(http.User, ticket, "TicketAccess")).Succeeded)
            throw new AppException(404, "Talep bulunamadı.");
        return ticket;
    }
    private static void CheckVersion(Ticket ticket, Guid version)
    {
        if (ticket.Version != version) throw new AppException(409, "Talep değişti. Sayfayı yenileyin.");
    }
    private static void Version(Ticket ticket, Guid version)
    {
        CheckVersion(ticket, version);
        ticket.Version = Guid.NewGuid(); ticket.UpdatedAt = DateTimeOffset.UtcNow;
    }
    private static void History(AppDbContext db, Ticket t, CurrentUser user, string action, string detail, string? field = null, string? oldValue = null, string? newValue = null) =>
        db.History.Add(new TicketHistory { TenantId = user.TenantId, TicketId = t.Id, ActorId = user.UserId, Action = action, Detail = detail, Field = field, OldValue = oldValue, NewValue = newValue });

    public static void MapTickets(this WebApplication app)
    {
        var g = app.MapGroup("/api/tickets").RequireAuthorization().WithTags("Tickets");
        g.MapGet("/", async (AppDbContext db, CurrentUser current, HttpContext http, string? search, TicketStatus? status, TicketPriority? priority, Guid? categoryId, bool? mine, string? assignment, string? assignedToUserId, string? tagId, int page = 1, int pageSize = 20) => {
            if (page < 1 || page > 100000 || pageSize < 1 || pageSize > 100 || search?.Length > 200) throw new AppException(400, "Geçersiz arama veya sayfalama.");
            var hasAssignment = http.Request.Query.ContainsKey("assignment");
            var hasAssignee = http.Request.Query.ContainsKey("assignedToUserId");
            var assigneeId = Guid.Empty;
            if ((hasAssignment && (http.Request.Query["assignment"].Count != 1 || assignment is not ("unassigned" or "assignedToMe"))) ||
                (hasAssignee && (http.Request.Query["assignedToUserId"].Count != 1 || !Guid.TryParse(assignedToUserId, out assigneeId) || assigneeId == Guid.Empty)) ||
                (hasAssignment && hasAssignee))
                throw new AppException(400, "Geçersiz veya çelişkili atama filtresi.");
            if ((hasAssignment || hasAssignee) && !http.User.IsInRole(Roles.Admin) && !http.User.IsInRole(Roles.Agent))
                throw new AppException(403, "Atama filtrelerini yalnızca destek personeli kullanabilir.");
            var hasTag = http.Request.Query.ContainsKey("tagId");
            var filterTagId = Guid.Empty;
            if (hasTag && (http.Request.Query["tagId"].Count != 1 || !Guid.TryParse(tagId, out filterTagId) || filterTagId == Guid.Empty))
                throw new AppException(400, "Geçersiz etiket filtresi.");
            if (hasTag && !http.User.IsInRole(Roles.Admin) && !http.User.IsInRole(Roles.Agent))
                throw new AppException(403, "Etiket filtresini yalnızca destek personeli kullanabilir.");
            var watched = Watched(http.Request.Query);
            if (watched.HasValue && !http.User.IsInRole(Roles.Admin) && !http.User.IsInRole(Roles.Agent))
                throw new AppException(403, "Takip filtresini yalnızca destek personeli kullanabilir.");
            var q = Visible(db, current, http).AsNoTracking();
            if (watched == true) q = q.Where(t => db.Watchers.Any(w => w.TicketId == t.Id && w.UserId == current.UserId));
            if (hasTag) q = q.Where(t => db.TicketTags.Any(link => link.TicketId == t.Id && link.TagId == filterTagId));
            if (assignment == "unassigned") q = q.Where(t => t.AssignedToUserId == null);
            if (assignment == "assignedToMe") q = q.Where(t => t.AssignedToUserId == current.UserId);
            if (hasAssignee) q = q.Where(t => t.AssignedToUserId == assigneeId);
            if (mine == true) q = q.Where(t => t.CreatedByUserId == current.UserId);
            if (!string.IsNullOrWhiteSpace(search)) q = q.Where(t => t.Title.ToLower().Contains(search.ToLower()));
            if (status.HasValue) q = q.Where(t => t.Status == status);
            if (priority.HasValue) q = q.Where(t => t.Priority == priority);
            if (categoryId.HasValue) q = q.Where(t => t.CategoryId == categoryId);
            var total = await q.CountAsync();
            var items = await q.OrderByDescending(t => t.UpdatedAt).ThenBy(t => t.Id).Skip((page - 1) * pageSize).Take(pageSize)
                .Select(t => new { t.Id, t.Title, t.Status, t.Priority, t.CreatedAt, t.UpdatedAt, t.CreatedByUserId, t.AssignedToUserId,
                    tags = (from link in db.TicketTags join tag in db.Tags on link.TagId equals tag.Id where link.TicketId == t.Id orderby tag.NormalizedName, tag.Id select new { tag.Id, tag.Name }).ToList(),
                    category = db.Categories.Where(c => c.Id == t.CategoryId).Select(c => c.Name).First(),
                    creator = db.Users.Where(u => u.Id == t.CreatedByUserId).Select(u => u.DisplayName).First(),
                    assignee = db.Users.Where(u => u.Id == t.AssignedToUserId).Select(u => u.DisplayName).FirstOrDefault() }).ToListAsync();
            return Results.Ok(new { items, total, page, pageSize });
        });
        g.MapGet("/{id:guid}", async (Guid id, AppDbContext db, HttpContext http, IAuthorizationService auth) => {
            var ticket = await Find(id, db, http, auth);
            var includeHistory = IncludeHistory(http.Request.Query);
            var comments = await db.Comments.Where(c => c.TicketId == id).OrderBy(c => c.CreatedAt).Select(c => new { c.Id, c.Body, c.CreatedAt, author = db.Users.Where(u => u.Id == c.AuthorId).Select(u => u.DisplayName).First() }).ToListAsync();
            var history = includeHistory ? await db.History.Where(c => c.TicketId == id).OrderByDescending(c => c.CreatedAt).Select(c => new { c.Id, c.Action, c.Detail, c.Field, c.OldValue, c.NewValue, c.CreatedAt, actor = db.Users.Where(u => u.Id == c.ActorId).Select(u => u.DisplayName).First() }).ToListAsync() : [];
            var creator = await db.Users.Where(u => u.Id == ticket.CreatedByUserId).Select(u => u.DisplayName).SingleAsync();
            var tags = await (from link in db.TicketTags join tag in db.Tags on link.TagId equals tag.Id where link.TicketId == id orderby tag.NormalizedName, tag.Id select new { tag.Id, tag.Name }).ToListAsync();
            var assignee = ticket.AssignedToUserId.HasValue
                ? await CurrentAssignee(db.Users.AsNoTracking(), ticket.TenantId, ticket.AssignedToUserId).SingleOrDefaultAsync()
                : null;
            return Results.Ok(new { ticket, comments, history, creator, tags, assignee });
        });
        g.MapPost("/", async (CreateTicketRequest dto, AppDbContext db, CurrentUser current) => {
            dto = dto.Normalize();
            if (!await db.Categories.AnyAsync(c => c.Id == dto.CategoryId)) throw new AppException(400, "Geçerli bir kategori seçin.");
            var t = new Ticket { TenantId = current.TenantId, CreatedByUserId = current.UserId, Title = dto.Title, Description = dto.Description, Priority = dto.Priority, CategoryId = dto.CategoryId };
            db.Tickets.Add(t); History(db, t, current, "Created", "Destek talebi oluşturuldu."); await db.SaveChangesAsync();
            return Results.Created($"/api/tickets/{t.Id}", t);
        });
        g.MapPut("/{id:guid}", async (Guid id, EditTicketRequest dto, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            Input.Validate(dto); var t = await Find(id, db, http, auth);
            if (t.Status == TicketStatus.Closed || (http.User.IsInRole(Roles.Customer) && t.Status != TicketStatus.Open)) throw new AppException(400, "Talep bu durumda düzenlenemez.");
            var category = await db.Categories.SingleOrDefaultAsync(c => c.Id == dto.CategoryId)
                ?? throw new AppException(400, "Geçerli bir kategori seçin.");
            dto = dto.Normalize();
            var title = dto.Title; var description = dto.Description;
            CheckVersion(t, dto.Version);
            var changes = new List<(string Field, string? OldValue, string? NewValue, string Detail)>();
            if (t.Title.Trim() != title) changes.Add(("Title", t.Title.Trim(), title, "Talep başlığı güncellendi."));
            if (t.Priority != dto.Priority) changes.Add(("Priority", t.Priority.ToString(), dto.Priority.ToString(), "Talep önceliği güncellendi."));
            if (t.CategoryId != dto.CategoryId) {
                var oldCategory = await db.Categories.Where(c => c.Id == t.CategoryId).Select(c => c.Name).SingleAsync();
                changes.Add(("Category", oldCategory, category.Name, "Talep kategorisi güncellendi."));
            }
            if (t.Description.Trim() != description) changes.Add(("Description", null, null, "Talep açıklaması güncellendi."));
            if (changes.Count == 0) return Results.Ok(t);
            Version(t, dto.Version);
            t.Title = title; t.Description = description; t.CategoryId = dto.CategoryId; t.Priority = dto.Priority;
            foreach (var change in changes) History(db, t, current, "Edited", change.Detail, change.Field, change.OldValue, change.NewValue);
            await db.SaveChangesAsync(); return Results.Ok(t);
        });
        g.MapPost("/{id:guid}/status", async (Guid id, StatusRequest dto, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            Input.Validate(dto); var t = await Find(id, db, http, auth); var previous = t.Status;
            Version(t, dto.Version); TicketWorkflow.Transition(t, dto.Status, http.User.IsInRole(Roles.Customer));
            History(db, t, current, "StatusChanged", $"{previous} → {t.Status}", "Status", previous.ToString(), t.Status.ToString()); await db.SaveChangesAsync(); return Results.Ok(t);
        });
        g.MapPost("/{id:guid}/assignment", async (Guid id, AssignRequest dto, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            var t = await Find(id, db, http, auth);
            if (t.Status == TicketStatus.Closed) throw new AppException(400, "Kapalı taleplere atama yapılamaz.");
            string? name = null;
            if (dto.UserId.HasValue) {
                var eligible = await (from u in db.Users join ur in db.UserRoles on u.Id equals ur.UserId join r in db.Roles on ur.RoleId equals r.Id
                    where u.Id == dto.UserId && u.IsActive && (r.Name == Roles.Agent || r.Name == Roles.Admin) select u).SingleOrDefaultAsync();
                if (eligible is null) throw new AppException(400, "Geçerli bir destek personeli seçin."); name = eligible.DisplayName;
            }
            CheckVersion(t, dto.Version);
            if (t.AssignedToUserId == dto.UserId) return Results.Ok(t);
            var previousName = t.AssignedToUserId.HasValue
                ? await db.Users.Where(u => u.Id == t.AssignedToUserId).Select(u => u.DisplayName).SingleAsync() : null;
            Version(t, dto.Version); t.AssignedToUserId = dto.UserId;
            History(db, t, current, "Assigned", name ?? "Atama kaldırıldı", "Assignment", previousName, name);
            await db.SaveChangesAsync(); return Results.Ok(t);
        }).RequireAuthorization(p => p.RequireRole(Roles.Admin, Roles.Agent));
        g.MapPost("/{id:guid}/comments", async (Guid id, CommentRequest dto, AppDbContext db, CurrentUser current, HttpContext http, IAuthorizationService auth) => {
            Input.Validate(dto); var t = await Find(id, db, http, auth);
            if (t.Status == TicketStatus.Closed) throw new AppException(400, "Kapalı talebe yorum eklenemez.");
            t.UpdatedAt = DateTimeOffset.UtcNow; t.Version = Guid.NewGuid();
            db.Comments.Add(new TicketComment { TenantId = current.TenantId, TicketId = id, AuthorId = current.UserId, Body = dto.Body.Trim() });
            History(db, t, current, "Commented", "Yorum eklendi."); await db.SaveChangesAsync(); return Results.NoContent();
        });
        app.MapGet("/api/categories", async (AppDbContext db) => await db.Categories.AsNoTracking().OrderBy(c => c.Name).Select(c => new { c.Id, c.Name }).ToListAsync()).RequireAuthorization();
        app.MapGet("/api/agents", async (AppDbContext db) => await (from u in db.Users join ur in db.UserRoles on u.Id equals ur.UserId join r in db.Roles on ur.RoleId equals r.Id
            where u.IsActive && (r.Name == Roles.Admin || r.Name == Roles.Agent) orderby u.DisplayName select new { u.Id, u.DisplayName }).ToListAsync()).RequireAuthorization();
        app.MapGet("/api/dashboard", async (AppDbContext db, CurrentUser current, HttpContext http) => {
            var q = Visible(db, current, http);
            return Results.Ok(new { total = await q.CountAsync(), open = await q.CountAsync(t => t.Status == TicketStatus.Open), inProgress = await q.CountAsync(t => t.Status == TicketStatus.InProgress),
                resolved = await q.CountAsync(t => t.Status == TicketStatus.Resolved), closed = await q.CountAsync(t => t.Status == TicketStatus.Closed), urgent = await q.CountAsync(t => t.Priority == TicketPriority.Urgent && t.Status != TicketStatus.Closed) });
        }).RequireAuthorization();
    }
}
