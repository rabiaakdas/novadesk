using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class TagTests
{
    [Theory]
    [InlineData(false, EntityState.Added)]
    [InlineData(false, EntityState.Modified)]
    [InlineData(false, EntityState.Deleted)]
    [InlineData(true, EntityState.Added)]
    [InlineData(true, EntityState.Modified)]
    [InlineData(true, EntityState.Deleted)]
    public async Task Tag_entities_cannot_be_written_outside_current_tenant(bool link, EntityState state)
    {
        var accessor = new HttpContextAccessor { HttpContext = new DefaultHttpContext() };
        accessor.HttpContext.User = new ClaimsPrincipal(new ClaimsIdentity([new Claim("tenant_id", Guid.NewGuid().ToString())], "test"));
        await using var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseNpgsql("Host=localhost;Database=unused").Options, new CurrentUser(accessor));
        object entity = link ? new TicketTag { TenantId = Guid.NewGuid(), TicketId = Guid.NewGuid(), TagId = Guid.NewGuid() } : new Tag { TenantId = Guid.NewGuid(), Name = "Demo", NormalizedName = "DEMO" };
        db.Entry(entity).State = state;
        var error = await Assert.ThrowsAsync<AppException>(() => db.SaveChangesAsync());
        Assert.Equal(403, error.Status);
    }

    [Fact]
    public void Null_target_set_is_not_an_empty_set() => Assert.Throws<AppException>(() => Input.Validate(new TicketTagsRequest(null, Guid.NewGuid())));
    [Fact]
    public void Empty_target_set_is_valid() => Input.Validate(new TicketTagsRequest([], Guid.NewGuid()));
    [Fact]
    public void More_than_twenty_tags_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new TicketTagsRequest(Enumerable.Range(0, 21).Select(_ => Guid.NewGuid()).ToArray(), Guid.NewGuid())));
}
