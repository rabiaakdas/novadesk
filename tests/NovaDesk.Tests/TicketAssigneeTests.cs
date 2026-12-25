using System.Security.Claims;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class TicketAssigneeTests
{
    private static readonly Guid TenantA = Guid.Parse("00000000-0000-0000-0000-000000000001");
    private static readonly Guid TenantB = Guid.Parse("00000000-0000-0000-0000-000000000002");
    private static readonly Guid UserId = Guid.Parse("00000000-0000-0000-0000-000000000003");

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Current_assignment_does_not_require_active_status_or_role_catalog(bool active)
    {
        // No UserRoles/eligible agents list participates in resolving an existing assignment.
        var users = new[] { new ApplicationUser { Id = UserId, TenantId = TenantA, DisplayName = "Destek", IsActive = active } }.AsQueryable();
        var result = TicketEndpoints.CurrentAssignee(users, TenantA, UserId).Single();
        Assert.Equal(new TicketAssigneeResponse(UserId, "Destek", active), result);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Missing_or_unassigned_user_returns_no_details(bool unassigned)
    {
        var users = new[] { new ApplicationUser { Id = UserId, TenantId = TenantA, DisplayName = "Destek" } }.AsQueryable();
        Assert.Empty(TicketEndpoints.CurrentAssignee(users, TenantA, unassigned ? null : Guid.NewGuid()));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Lookup_is_tenant_scoped_in_both_directions(bool reverse)
    {
        var owner = reverse ? TenantB : TenantA;
        var other = reverse ? TenantA : TenantB;
        var users = new[] { new ApplicationUser { Id = UserId, TenantId = owner, DisplayName = "Private" } }.AsQueryable();
        Assert.Empty(TicketEndpoints.CurrentAssignee(users, other, UserId));
    }

    [Fact]
    public void Projection_exposes_only_identity_display_name_and_active_flag()
    {
        var users = new[] { new ApplicationUser { Id = UserId, TenantId = TenantA, DisplayName = "Destek", Email = "private@example.test", PasswordHash = "not-for-response" } }.AsQueryable();
        var result = TicketEndpoints.CurrentAssignee(users, TenantA, UserId).Single();
        using var json = JsonDocument.Parse(JsonSerializer.Serialize(result, new JsonSerializerOptions(JsonSerializerDefaults.Web)));
        Assert.Equal(new[] { "displayName", "id", "isActive" }, json.RootElement.EnumerateObject().Select(p => p.Name).OrderBy(n => n));
    }

    [Fact]
    public void Postgresql_translation_keeps_tenant_filter_without_active_or_role_restrictions()
    {
        var http = new HttpContextAccessor { HttpContext = new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim("tenant_id", TenantA.ToString()) })) } };
        using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseNpgsql("Host=localhost;Database=unused").Options, new CurrentUser(http));
        var sql = TicketEndpoints.CurrentAssignee(db.Users.AsNoTracking(), TenantA, UserId).ToQueryString();
        Assert.Contains(TenantA.ToString(), sql);
        Assert.Contains("TenantId", sql);
        Assert.Contains("DisplayName", sql);
        Assert.DoesNotContain("AspNetUserRoles", sql);
        Assert.DoesNotContain("Email", sql);
        Assert.DoesNotContain("IsActive", sql[(sql.IndexOf("WHERE", StringComparison.Ordinal))..]);
    }
}
