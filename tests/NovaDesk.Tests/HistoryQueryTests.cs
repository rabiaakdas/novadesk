using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.WebUtilities;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class HistoryQueryTests
{
    private static TicketHistoryQuery Parse(string query) => TicketHistoryQuery.Parse(new QueryCollection(QueryHelpers.ParseQuery(query)));

    [Fact]
    public void Defaults_and_maximum_skip_are_bounded()
    {
        var defaults = Parse(""); Assert.Equal(1, defaults.Page); Assert.Equal(20, defaults.PageSize); Assert.Equal(0, defaults.Skip);
        var max = Parse("?page=100000&pageSize=100"); Assert.Equal(9999900, max.Skip);
    }

    [Theory]
    [InlineData("Created")]
    [InlineData("Edited")]
    [InlineData("StatusChanged")]
    [InlineData("Assigned")]
    [InlineData("Commented")]
    [InlineData("TagAdded")]
    [InlineData("TagRemoved")]
    public void Existing_actions_are_accepted(string action) => Assert.Equal(action, Parse("?action=" + action).Action);

    [Theory]
    [InlineData("Title")]
    [InlineData("Priority")]
    [InlineData("Category")]
    [InlineData("Description")]
    [InlineData("Status")]
    [InlineData("Assignment")]
    [InlineData("Tag")]
    public void Existing_fields_are_accepted(string field) => Assert.Equal(field, Parse("?field=" + field).Field);

    [Theory]
    [InlineData("2026-12-04T12:00:00Z")]
    [InlineData("2026-12-04T15:00:00+03:00")]
    [InlineData("2026-12-04T07:00:00-05:00")]
    public void Explicit_offsets_are_normalized_to_utc(string timestamp)
    {
        var value = Parse("?from=" + Uri.EscapeDataString(timestamp)).From;
        Assert.Equal(new DateTimeOffset(2026, 12, 4, 12, 0, 0, TimeSpan.Zero), value);
        Assert.Equal(TimeSpan.Zero, value!.Value.Offset);
    }

    [Fact]
    public void Fractional_seconds_and_single_bounds_are_preserved()
    {
        Assert.Equal(1234567, Parse("?to=2026-12-04T12:00:00.1234567Z").To!.Value.Ticks % TimeSpan.TicksPerSecond);
        Assert.Null(Parse("?from=2026-12-04T12:00:00Z").To);
    }

    [Theory]
    [InlineData("action=")]
    [InlineData("action=created")]
    [InlineData("action=Updated")]
    [InlineData("action=%20Created")]
    [InlineData("field=")]
    [InlineData("field=null")]
    [InlineData("field=Unknown")]
    [InlineData("actorId=")]
    [InlineData("actorId=bad")]
    [InlineData("actorId=00000000-0000-0000-0000-000000000000")]
    [InlineData("from=")]
    [InlineData("to=%20")]
    [InlineData("from=2026-12-04")]
    [InlineData("from=2026-12-04T12:00:00")]
    [InlineData("from=2026-12-04%2012:00:00Z")]
    [InlineData("from=2026-02-30T12:00:00Z")]
    [InlineData("from=2026-12-04T12:00:00%2B15:00")]
    [InlineData("from=2026-12-04T12:00:00.12345678Z")]
    [InlineData("from=0001-01-01T00:00:00%2B01:00")]
    [InlineData("to=9999-12-31T23:59:59-01:00")]
    [InlineData("from=2026-12-04T12:00:00Z&to=2026-12-04T12:00:00Z")]
    [InlineData("from=2026-12-04T12:00:00Z&to=2026-12-04T13:00:00%2B03:00")]
    [InlineData("page=")]
    [InlineData("page=0")]
    [InlineData("page=-1")]
    [InlineData("page=1.5")]
    [InlineData("page=100001")]
    [InlineData("page=2147483648")]
    [InlineData("pageSize=")]
    [InlineData("pageSize=0")]
    [InlineData("pageSize=101")]
    [InlineData("pageSize=1e2")]
    [InlineData("tenantId=ignored")]
    public void Invalid_input_is_a_controlled_400(string query) => Assert.Equal(400, Assert.Throws<AppException>(() => Parse("?" + query)).Status);

    [Theory]
    [InlineData("action", "Created")]
    [InlineData("field", "Title")]
    [InlineData("actorId", "00000000-0000-0000-0000-000000000001")]
    [InlineData("from", "2026-12-04T00:00:00Z")]
    [InlineData("to", "2026-12-04T00:00:00Z")]
    [InlineData("page", "1")]
    [InlineData("pageSize", "20")]
    public void Duplicate_parameters_are_rejected(string key, string value) => Assert.Equal(400, Assert.Throws<AppException>(() => Parse($"?{key}={value}&{key}={value}")).Status);
}
