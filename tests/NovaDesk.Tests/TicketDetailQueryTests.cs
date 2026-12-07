using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.WebUtilities;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class TicketDetailQueryTests
{
    [Theory]
    [InlineData("", true)]
    [InlineData("?includeHistory=true", true)]
    [InlineData("?includeHistory=false", false)]
    [InlineData("?other=preserved", true)]
    public void Valid_query_preserves_default(string query, bool expected) =>
        Assert.Equal(expected, TicketEndpoints.IncludeHistory(new QueryCollection(QueryHelpers.ParseQuery(query))));

    [Theory]
    [InlineData("?includeHistory")]
    [InlineData("?includeHistory=")]
    [InlineData("?includeHistory=1")]
    [InlineData("?includeHistory=null")]
    [InlineData("?includeHistory=True")]
    [InlineData("?includeHistory=%20false%20")]
    [InlineData("?includeHistory=true&includeHistory=false")]
    [InlineData("?includeHistory=false&includeHistory=false")]
    [InlineData("?includeHistory=true&IncludeHistory=true")]
    public void Invalid_query_is_bad_request(string query)
    {
        var error = Assert.Throws<AppException>(() => TicketEndpoints.IncludeHistory(new QueryCollection(QueryHelpers.ParseQuery(query))));
        Assert.Equal(400, error.Status);
    }
}
