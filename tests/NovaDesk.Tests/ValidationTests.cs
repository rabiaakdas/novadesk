using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tenancy;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class ValidationTests
{
    [Theory]
    [InlineData("")]
    [InlineData("    ")]
    [InlineData("abcd")]
    public void Ticket_title_must_be_valid_on_record_properties(string title)
    {
        Assert.Throws<AppException>(() => Input.Validate(new CreateTicketRequest(title, "Valid description", Guid.NewGuid(), TicketPriority.Normal)));
    }
    [Fact]
    public void Undefined_priority_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new CreateTicketRequest("Valid title", "Valid description", Guid.NewGuid(), (TicketPriority)999)));
    [Fact]
    public void Undefined_status_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new StatusRequest((TicketStatus)999, Guid.NewGuid())));
    [Fact]
    public void Blank_comment_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new CommentRequest("  ")));
    [Fact]
    public void Invalid_email_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new LoginRequest("atlas", "bad-email", "Password!1234")));
    [Fact]
    public void Short_user_password_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new CreateUserRequest("Test User", "test@example.com", "short", Roles.Customer)));
    [Fact]
    public void Invalid_settings_email_is_rejected() => Assert.Throws<AppException>(() => Input.Validate(new SettingsRequest("Test Company", "bad-email", "Welcome")));
}
