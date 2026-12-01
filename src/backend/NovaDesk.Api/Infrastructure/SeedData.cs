using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tenancy;
using NovaDesk.Api.Modules.Tickets;

namespace NovaDesk.Api.Infrastructure;

public static class SeedData
{
    public static async Task Initialize(IServiceProvider services, IConfiguration config)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync();
        var password = config["Seed:Password"] ?? throw new InvalidOperationException("Seed:Password is required for development initialization.");
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var current = scope.ServiceProvider.GetRequiredService<CurrentUser>();
        foreach (var role in Roles.All) if (!await roles.RoleExistsAsync(role)) Ensure(await roles.CreateAsync(new IdentityRole<Guid>(role)));
        var companies = new[] { ("atlas", "Atlas Lojistik"), ("poyraz", "Poyraz Yazılım"), ("meridyen", "Meridyen Enerji") };
        foreach (var (slug, name) in companies) {
            if (await db.Tenants.IgnoreQueryFilters().AnyAsync(t => t.Slug == slug)) continue;
            await using var tx = await db.Database.BeginTransactionAsync();
            var tenant = new Tenant { Slug = slug, Name = name }; current.SeedTenantId = tenant.Id;
            db.Tenants.Add(tenant); db.TenantSettings.Add(new TenantSettings { TenantId = tenant.Id, SupportEmail = $"destek@{slug}.example", WelcomeMessage = $"{name} destek merkezine hoş geldiniz." });
            var categories = new[] { "Hesap ve erişim", "Teknik destek", "Faturalandırma" }.Select(n => new TicketCategory { TenantId = tenant.Id, Name = n }).ToArray();
            db.Categories.AddRange(categories); await db.SaveChangesAsync();
            var members = new List<ApplicationUser>();
            foreach (var (alias, display, role) in new[] { ("admin", "Demo Yönetici", Roles.Admin), ("agent", "Demo Destek Uzmanı", Roles.Agent), ("agent2", "Demo Destek Uzmanı 2", Roles.Agent), ("customer", "Demo Müşteri", Roles.Customer), ("customer2", "Demo Müşteri 2", Roles.Customer) }) {
                var user = new ApplicationUser { Id = Guid.NewGuid(), TenantId = tenant.Id, UserName = $"{tenant.Id}:{alias}@{slug}.example", Email = $"{alias}@{slug}.example", DisplayName = display, EmailConfirmed = true, LockoutEnabled = true };
                Ensure(await users.CreateAsync(user, password)); Ensure(await users.AddToRoleAsync(user, role)); members.Add(user);
            }
            var titles = new[] { "Yönetim paneline giriş yapılamıyor", "Sipariş ekranı yavaş açılıyor", "Fatura adresi güncelleme talebi", "Kullanıcı yetkilerinin kontrolü", "Rapor indirme sırasında hata", "Yeni ekip hesabı açılması", "Abonelik planı hakkında bilgi", "Mobil görünümde tablo sorunu", "Oturum zaman aşımı bildirimi", "Ürün listesinin sıralanması", "Ödeme kaydının kontrol edilmesi", "Hesap doğrulama desteği" };
            for (var i = 0; i < titles.Length; i++) {
                var created = DateTimeOffset.UtcNow.AddDays(-14 + i); var creator = members[3 + i % 2];
                var status = (TicketStatus)(i % 4);
                var ticket = new Ticket { TenantId = tenant.Id, Title = titles[i], Description = $"{name} test ortamında {titles[i].ToLowerInvariant()} konusunda destek rica ediyoruz. İşlem adımlarını kontrol ederek bilgi verebilir misiniz?", CategoryId = categories[i % 3].Id, CreatedByUserId = creator.Id, AssignedToUserId = status == TicketStatus.Open ? null : members[1 + i % 2].Id, Status = status, Priority = (TicketPriority)(i % 4), CreatedAt = created, UpdatedAt = created.AddHours(4), ResolvedAt = status >= TicketStatus.Resolved ? created.AddHours(3) : null, ClosedAt = status == TicketStatus.Closed ? created.AddHours(4) : null };
                db.Tickets.Add(ticket);
                db.History.Add(new TicketHistory { TenantId = tenant.Id, TicketId = ticket.Id, ActorId = creator.Id, Action = "Created", Detail = "Destek talebi oluşturuldu.", CreatedAt = created });
                if (status != TicketStatus.Open) {
                    db.History.Add(new TicketHistory { TenantId = tenant.Id, TicketId = ticket.Id, ActorId = members[0].Id, Action = "Assigned", Detail = members[1 + i % 2].DisplayName, CreatedAt = created.AddMinutes(30) });
                    for (var step = 1; step <= (int)status; step++) db.History.Add(new TicketHistory { TenantId = tenant.Id, TicketId = ticket.Id, ActorId = members[1].Id, Action = "StatusChanged", Detail = $"{(TicketStatus)(step - 1)} → {(TicketStatus)step}", CreatedAt = created.AddHours(step + 1) });
                }
                db.Comments.Add(new TicketComment { TenantId = tenant.Id, TicketId = ticket.Id, AuthorId = members[1].Id, Body = "Talebinizi aldık. İlgili ekranı kontrol ederek bu kayıt üzerinden bilgi paylaşacağız.", CreatedAt = created.AddHours(1) });
                db.History.Add(new TicketHistory { TenantId = tenant.Id, TicketId = ticket.Id, ActorId = members[1].Id, Action = "Commented", Detail = "Yorum eklendi.", CreatedAt = created.AddHours(1) });
            }
            await db.SaveChangesAsync(); await tx.CommitAsync(); db.ChangeTracker.Clear();
        }
    }
    private static void Ensure(IdentityResult result) { if (!result.Succeeded) throw new InvalidOperationException(string.Join("; ", result.Errors.Select(e => e.Description))); }
}
