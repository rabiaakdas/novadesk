using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using NovaDesk.Api.Modules.Identity;

namespace NovaDesk.Api.Modules.Tickets;

public sealed class TicketAccessRequirement : IAuthorizationRequirement;
public sealed class TicketAccessHandler : AuthorizationHandler<TicketAccessRequirement, Ticket>
{
    protected override Task HandleRequirementAsync(AuthorizationHandlerContext context, TicketAccessRequirement requirement, Ticket ticket)
    {
        if (Guid.TryParse(context.User.FindFirstValue("tenant_id"), out var tenant) && tenant == ticket.TenantId &&
            (context.User.IsInRole(Roles.Admin) || context.User.IsInRole(Roles.Agent) ||
             context.User.FindFirstValue(ClaimTypes.NameIdentifier) == ticket.CreatedByUserId.ToString())) context.Succeed(requirement);
        return Task.CompletedTask;
    }
}
