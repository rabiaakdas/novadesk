using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tenancy;
using NovaDesk.Api.Modules.Tickets;

namespace NovaDesk.Api.Infrastructure;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options, CurrentUser current)
    : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>(options)
{
    public Guid TenantId => current.TenantId;
    public DbSet<Tenant> Tenants => Set<Tenant>();
    public DbSet<TenantSettings> TenantSettings => Set<TenantSettings>();
    public DbSet<Ticket> Tickets => Set<Ticket>();
    public DbSet<TicketCategory> Categories => Set<TicketCategory>();
    public DbSet<TicketComment> Comments => Set<TicketComment>();
    public DbSet<TicketInternalNote> InternalNotes => Set<TicketInternalNote>();
    public DbSet<TicketHistory> History => Set<TicketHistory>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<TicketWatcher> Watchers => Set<TicketWatcher>();
    public DbSet<TicketTag> TicketTags => Set<TicketTag>();
    public DbSet<AuthSession> Sessions => Set<AuthSession>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        base.OnModelCreating(b);
        b.Entity<Tenant>(e => {
            e.HasIndex(x => x.Slug).IsUnique(); e.Property(x => x.Slug).HasMaxLength(80);
            e.Property(x => x.Name).HasMaxLength(160); e.HasQueryFilter(x => x.Id == TenantId);
        });
        b.Entity<ApplicationUser>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.HasAlternateKey(x => new { x.TenantId, x.Id });
            e.HasIndex(x => new { x.TenantId, x.NormalizedEmail }).IsUnique();
            e.Property(x => x.DisplayName).HasMaxLength(120);
            e.HasOne<Tenant>().WithMany().HasForeignKey(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TenantSettings>(e => {
            e.HasKey(x => x.TenantId); e.HasQueryFilter(x => x.TenantId == TenantId);
            e.Property(x => x.SupportEmail).HasMaxLength(254); e.Property(x => x.WelcomeMessage).HasMaxLength(500);
            e.HasOne<Tenant>().WithOne().HasForeignKey<TenantSettings>(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TicketCategory>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.HasAlternateKey(x => new { x.TenantId, x.Id });
            e.Property(x => x.Name).HasMaxLength(100); e.HasIndex(x => new { x.TenantId, x.Name }).IsUnique();
            e.HasOne<Tenant>().WithMany().HasForeignKey(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<Tag>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.HasAlternateKey(x => new { x.TenantId, x.Id });
            e.Property(x => x.Name).HasMaxLength(64); e.Property(x => x.NormalizedName).HasMaxLength(64);
            e.HasIndex(x => new { x.TenantId, x.NormalizedName }).IsUnique().HasDatabaseName("UX_Tags_Tenant_Name");
            e.HasOne<Tenant>().WithMany().HasForeignKey(x => x.TenantId).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TicketWatcher>(e => {
            e.HasKey(x => new { x.TenantId, x.TicketId, x.UserId });
            e.HasQueryFilter(x => x.TenantId == TenantId);
            e.HasIndex(x => new { x.TenantId, x.UserId, x.TicketId });
            e.HasOne<Ticket>().WithMany().HasForeignKey(x => new { x.TenantId, x.TicketId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.UserId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TicketTag>(e => {
            e.HasKey(x => new { x.TenantId, x.TicketId, x.TagId }); e.HasQueryFilter(x => x.TenantId == TenantId);
            e.HasIndex(x => new { x.TenantId, x.TagId, x.TicketId });
            e.HasOne<Ticket>().WithMany().HasForeignKey(x => new { x.TenantId, x.TicketId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict).HasConstraintName("FK_TicketTags_Ticket");
            e.HasOne<Tag>().WithMany().HasForeignKey(x => new { x.TenantId, x.TagId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict).HasConstraintName("FK_TicketTags_Tag");
        });
        b.Entity<Ticket>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.HasAlternateKey(x => new { x.TenantId, x.Id });
            e.Property(x => x.Title).HasMaxLength(200); e.Property(x => x.Description).HasMaxLength(10000);
            e.Property(x => x.Version).IsConcurrencyToken();
            e.HasIndex(x => new { x.TenantId, x.Status, x.CreatedAt });
            e.HasIndex(x => new { x.TenantId, x.CreatedByUserId, x.CreatedAt });
            e.HasOne<TicketCategory>().WithMany().HasForeignKey(x => new { x.TenantId, x.CategoryId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.CreatedByUserId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.AssignedToUserId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TicketComment>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.Property(x => x.Body).HasMaxLength(4000);
            e.HasIndex(x => new { x.TenantId, x.TicketId, x.CreatedAt });
            e.HasOne<Ticket>().WithMany().HasForeignKey(x => new { x.TenantId, x.TicketId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.AuthorId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TicketInternalNote>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.Property(x => x.Body).HasMaxLength(4000);
            e.HasIndex(x => new { x.TenantId, x.TicketId, x.CreatedAt });
            e.HasOne<Ticket>().WithMany().HasForeignKey(x => new { x.TenantId, x.TicketId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.AuthorId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<TicketHistory>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.Property(x => x.Action).HasMaxLength(50); e.Property(x => x.Detail).HasMaxLength(1000);
            e.Property(x => x.Field).HasMaxLength(32);
            e.Property(x => x.OldValue).HasMaxLength(200); e.Property(x => x.NewValue).HasMaxLength(200);
            e.HasIndex(x => new { x.TenantId, x.TicketId, x.CreatedAt });
            e.HasOne<Ticket>().WithMany().HasForeignKey(x => new { x.TenantId, x.TicketId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.ActorId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        });
        b.Entity<AuthSession>(e => {
            e.HasQueryFilter(x => x.TenantId == TenantId); e.HasIndex(x => x.RefreshHash).IsUnique();
            e.Property(x => x.RefreshHash).HasMaxLength(64); e.Property(x => x.SecurityStamp).HasMaxLength(128); e.Property(x => x.Version).IsConcurrencyToken();
            e.HasOne<ApplicationUser>().WithMany().HasForeignKey(x => new { x.TenantId, x.UserId }).HasPrincipalKey(x => new { x.TenantId, x.Id }).OnDelete(DeleteBehavior.Restrict);
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        foreach (var entry in ChangeTracker.Entries<ITenantEntity>().Where(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted))
        {
            if (TenantId == Guid.Empty || entry.Entity.TenantId != TenantId ||
                (entry.State == EntityState.Modified && entry.Property(nameof(ITenantEntity.TenantId)).IsModified))
                throw new AppException(403, "Firma kapsamı dışında işlem yapılamaz.");
        }
        return base.SaveChangesAsync(cancellationToken);
    }
}
