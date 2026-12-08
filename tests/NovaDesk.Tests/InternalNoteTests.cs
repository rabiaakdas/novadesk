using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;
public class InternalNoteTests
{
    private static AppDbContext Context(Guid tenant)
    {
        var http = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
        http.HttpContext.User = new ClaimsPrincipal(new ClaimsIdentity([new Claim("tenant_id", tenant.ToString())], "test"));
        return new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseNpgsql("Host=localhost;Database=unused").Options, new CurrentUser(http));
    }
    [Theory]
    [InlineData(EntityState.Added)]
    [InlineData(EntityState.Modified)]
    [InlineData(EntityState.Deleted)]
    public async Task Foreign_tenant_writes_are_rejected(EntityState state)
    {
        await using var db = Context(Guid.NewGuid());
        db.Entry(new TicketInternalNote { TenantId = Guid.NewGuid(), Body = "private" }).State = state;
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => db.SaveChangesAsync())).Status);
    }
    [Fact]
    public async Task Tenant_reassignment_is_rejected()
    {
        var tenant = Guid.NewGuid(); await using var db = Context(tenant);
        var n = new TicketInternalNote { TenantId = Guid.NewGuid(), Body = "private" }; db.Attach(n); n.TenantId = tenant;
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => db.SaveChangesAsync())).Status);
    }
    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("\t\n")]
    public void Empty_body_is_invalid(string? body) => Assert.Throws<AppException>(() => Input.Validate(new InternalNoteRequest(body!)));
    [Theory]
    [InlineData(1)]
    [InlineData(4000)]
    public void Valid_length(int length) => Input.Validate(new InternalNoteRequest(new string('x', length)));
    [Fact]
    public void Too_long_body_is_invalid() => Assert.Throws<AppException>(() => Input.Validate(new InternalNoteRequest(new string('x', 4001))));
    [Fact]
    public void Model_contains_tenant_filter_composite_relations_and_limits()
    {
        using var db = Context(Guid.NewGuid()); var entity = db.Model.FindEntityType(typeof(TicketInternalNote))!;
        Assert.Contains("TenantId", db.InternalNotes.ToQueryString());
        Assert.NotEmpty(entity.GetDeclaredQueryFilters()); Assert.Equal(4000, entity.FindProperty("Body")!.GetMaxLength());
        Assert.All(entity.GetForeignKeys(), fk => { Assert.Equal(DeleteBehavior.Restrict, fk.DeleteBehavior); Assert.Equal("TenantId", fk.Properties[0].Name); Assert.Equal(2, fk.Properties.Count); });
        Assert.Equal(2, entity.GetForeignKeys().Count());
    }
}
