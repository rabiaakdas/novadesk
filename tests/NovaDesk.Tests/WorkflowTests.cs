using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class WorkflowTests
{
    public static IEnumerable<object[]> Transitions()
    {
        foreach (var from in Enum.GetValues<TicketStatus>())
        foreach (var to in Enum.GetValues<TicketStatus>())
        foreach (var customer in new[] { true, false })
            yield return [from, to, customer];
    }
    [Theory, MemberData(nameof(Transitions))]
    public void Lifecycle_enforces_allowed_edges(TicketStatus from, TicketStatus to, bool customer)
    {
        var staffEdges = new[] { "Open:InProgress", "InProgress:Resolved", "Resolved:Closed", "Resolved:InProgress" };
        var allowed = customer ? $"{from}:{to}" == "Resolved:InProgress" : staffEdges.Contains($"{from}:{to}");
        var ticket = new Ticket { Status = from, AssignedToUserId = Guid.NewGuid() };
        if (allowed) { TicketWorkflow.Transition(ticket, to, customer); Assert.Equal(to, ticket.Status); }
        else { Assert.Throws<AppException>(() => TicketWorkflow.Transition(ticket, to, customer)); Assert.Equal(from, ticket.Status); }
    }
    [Fact]
    public void Resolution_requires_an_assignee()
    {
        var ticket = new Ticket { Status = TicketStatus.InProgress };
        Assert.Throws<AppException>(() => TicketWorkflow.Transition(ticket, TicketStatus.Resolved, false));
    }
    [Fact]
    public void Reopening_clears_resolution_timestamp()
    {
        var ticket = new Ticket { Status = TicketStatus.Resolved, ResolvedAt = DateTimeOffset.UtcNow };
        TicketWorkflow.Transition(ticket, TicketStatus.InProgress, true);
        Assert.Null(ticket.ResolvedAt); Assert.Null(ticket.ClosedAt);
    }
    [Fact]
    public void Closing_preserves_resolution_timestamp()
    {
        var resolved = DateTimeOffset.UtcNow.AddDays(-1);
        var ticket = new Ticket { Status = TicketStatus.Resolved, ResolvedAt = resolved };
        TicketWorkflow.Transition(ticket, TicketStatus.Closed, false);
        Assert.Equal(resolved, ticket.ResolvedAt); Assert.NotNull(ticket.ClosedAt);
    }
}
