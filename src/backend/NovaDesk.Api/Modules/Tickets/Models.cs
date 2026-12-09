using NovaDesk.Api.Modules.Tenancy;

namespace NovaDesk.Api.Modules.Tickets;

public enum TicketStatus { Open, InProgress, Resolved, Closed }
public enum TicketPriority { Low, Normal, High, Urgent }

public sealed class TicketCategory : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public string Name { get; set; } = "";
}

public sealed class Ticket : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public string Title { get; set; } = "";
    public string Description { get; set; } = "";
    public TicketStatus Status { get; set; }
    public TicketPriority Priority { get; set; } = TicketPriority.Normal;
    public Guid CategoryId { get; set; }
    public Guid CreatedByUserId { get; set; }
    public Guid? AssignedToUserId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ResolvedAt { get; set; }
    public DateTimeOffset? ClosedAt { get; set; }
    public Guid Version { get; set; } = Guid.NewGuid();
}

public sealed class TicketComment : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid TicketId { get; set; }
    public Guid AuthorId { get; set; }
    public string Body { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class TicketHistory : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid TicketId { get; set; }
    public Guid ActorId { get; set; }
    public string Action { get; set; } = "";
    public string Detail { get; set; } = "";
    public string? Field { get; set; }
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public static class TicketWorkflow
{
    public static bool CanTransition(TicketStatus from, TicketStatus to, bool customer) => customer
        ? from == TicketStatus.Resolved && to == TicketStatus.InProgress
        : (from, to) is (TicketStatus.Open, TicketStatus.InProgress)
            or (TicketStatus.InProgress, TicketStatus.Resolved)
            or (TicketStatus.Resolved, TicketStatus.Closed)
            or (TicketStatus.Resolved, TicketStatus.InProgress);

    public static void Transition(Ticket ticket, TicketStatus target, bool customer)
    {
        if (!CanTransition(ticket.Status, target, customer))
            throw new Infrastructure.AppException(400, "Bu durum geçişine izin verilmiyor.");
        if (target == TicketStatus.Resolved && ticket.AssignedToUserId is null)
            throw new Infrastructure.AppException(400, "Çözmeden önce bir destek personeli atayın.");
        ticket.Status = target;
        ticket.ResolvedAt = target is TicketStatus.Resolved or TicketStatus.Closed ? ticket.ResolvedAt ?? DateTimeOffset.UtcNow : null;
        ticket.ClosedAt = target == TicketStatus.Closed ? DateTimeOffset.UtcNow : null;
    }
}

public sealed class Tag : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public string Name { get; set; } = "";
    public string NormalizedName { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class TicketTag : ITenantEntity
{
    public Guid TenantId { get; set; }
    public Guid TicketId { get; set; }
    public Guid TagId { get; set; }
}

public sealed class TicketInternalNote : ITenantEntity
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public Guid TenantId { get; set; }
    public Guid TicketId { get; set; }
    public Guid AuthorId { get; set; }
    public string Body { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class TicketWatcher : ITenantEntity
{
    public Guid TenantId { get; set; }
    public Guid TicketId { get; set; }
    public Guid UserId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
