using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class AuthorizationTests
{
    [Theory]
    [InlineData(Roles.Admin, true, false, true)]
    [InlineData(Roles.Agent, true, false, true)]
    [InlineData(Roles.Customer, true, true, true)]
    [InlineData(Roles.Customer, true, false, false)]
    [InlineData(Roles.Admin, false, false, false)]
    [InlineData(Roles.Agent, false, false, false)]
    [InlineData(Roles.Customer, false, true, false)]
    public async Task Resource_access_requires_tenant_and_role_or_ownership(string role, bool sameTenant, bool owner, bool allowed)
    {
        var tenant = Guid.NewGuid(); var user = Guid.NewGuid();
        var ticket = new Ticket { TenantId = tenant, CreatedByUserId = owner ? user : Guid.NewGuid() };
        var principal = new ClaimsPrincipal(new ClaimsIdentity([new Claim("tenant_id", (sameTenant ? tenant : Guid.NewGuid()).ToString()), new Claim(ClaimTypes.NameIdentifier, user.ToString()), new Claim(ClaimTypes.Role, role)], "test"));
        var requirement = new TicketAccessRequirement(); var context = new AuthorizationHandlerContext([requirement], principal, ticket);
        await new TicketAccessHandler().HandleAsync(context); Assert.Equal(allowed, context.HasSucceeded);
    }
    [Fact]
    public async Task Tenant_write_guard_rejects_foreign_entity_before_database_access()
    {
        var accessor = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
        accessor.HttpContext.User = new ClaimsPrincipal(new ClaimsIdentity([new Claim("tenant_id", Guid.NewGuid().ToString())], "test"));
        await using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseNpgsql("Host=localhost;Database=unused").Options, new CurrentUser(accessor));
        db.Tickets.Add(new Ticket { TenantId = Guid.NewGuid() });
        var error = await Assert.ThrowsAsync<AppException>(() => db.SaveChangesAsync()); Assert.Equal(403, error.Status);
    }
}
