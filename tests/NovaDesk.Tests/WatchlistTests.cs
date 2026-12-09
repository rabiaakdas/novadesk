using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Primitives;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;
public class WatchlistTests
{
    private static AppDbContext Context(Guid tenant)
    {
        var http = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
        http.HttpContext.User = new ClaimsPrincipal(new ClaimsIdentity([new Claim("tenant_id", tenant.ToString())], "test"));
        return new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseNpgsql("Host=localhost;Database=unused").Options, new CurrentUser(http));
    }
    [Fact]
    public void Absent_filter_preserves_default() => Assert.Null(TicketEndpoints.Watched(new QueryCollection()));
    [Theory]
    [InlineData("true", true)]
    [InlineData("false", false)]
    public void Valid_filter(string value, bool expected) => Assert.Equal(expected, TicketEndpoints.Watched(new QueryCollection(new Dictionary<string, StringValues> { ["watched"] = value })));
    [Theory]
    [InlineData("")]
    [InlineData("True")]
    [InlineData("False")]
    [InlineData("1")]
    [InlineData(" true")]
    [InlineData("true,false")]
    public void Invalid_filter(string value) => Assert.Equal(400, Assert.Throws<AppException>(() => TicketEndpoints.Watched(new QueryCollection(new Dictionary<string, StringValues> { ["watched"] = value }))).Status);
    [Theory]
    [InlineData("true", "true")]
    [InlineData("true", "false")]
    public void Duplicate_filter(string first, string second) => Assert.Throws<AppException>(() => TicketEndpoints.Watched(new QueryCollection(new Dictionary<string, StringValues> { ["watched"] = new StringValues([first, second]) })));
    [Theory]
    [InlineData(EntityState.Added)]
    [InlineData(EntityState.Modified)]
    [InlineData(EntityState.Deleted)]
    public async Task Foreign_tenant_write_rejected(EntityState state)
    {
        await using var db = Context(Guid.NewGuid());
        db.Entry(new TicketWatcher { TenantId = Guid.NewGuid(), TicketId = Guid.NewGuid(), UserId = Guid.NewGuid() }).State = state;
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => db.SaveChangesAsync())).Status);
    }
    [Fact]
    public async Task Missing_tenant_write_rejected()
    {
        await using var db = Context(Guid.Empty); db.Watchers.Add(new TicketWatcher());
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => db.SaveChangesAsync())).Status);
    }
    [Fact]
    public void Model_has_composite_keys_filters_and_no_redundant_index()
    {
        using var db = Context(Guid.NewGuid()); var e = db.Model.FindEntityType(typeof(TicketWatcher))!;
        Assert.Null(e.FindProperty("Id"));
        Assert.Equal(new[] { "TenantId", "TicketId", "UserId" }, e.FindPrimaryKey()!.Properties.Select(p => p.Name));
        Assert.NotEmpty(e.GetDeclaredQueryFilters());
        Assert.Equal(new[] { "TenantId", "UserId", "TicketId" }, Assert.Single(e.GetIndexes()).Properties.Select(p => p.Name));
        Assert.Equal(2, e.GetForeignKeys().Count());
        Assert.All(e.GetForeignKeys(), fk => { Assert.Equal(DeleteBehavior.Restrict, fk.DeleteBehavior); Assert.Equal("TenantId", fk.Properties[0].Name); Assert.Equal(2, fk.Properties.Count); });
        var user = Guid.NewGuid();
        var sql = db.Tickets.Where(t => db.Watchers.Any(w => w.TicketId == t.Id && w.UserId == user)).ToQueryString();
        Assert.Contains("EXISTS", sql); Assert.Contains("TenantId", sql); Assert.Contains("UserId", sql);
    }
}
