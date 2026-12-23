using System.Data.Common;
using Microsoft.AspNetCore.Http.Features;
using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using NovaDesk.Api.Infrastructure;
using NovaDesk.Api.Modules.Identity;
using NovaDesk.Api.Modules.Tenancy;
using NovaDesk.Api.Modules.Tickets;
using Xunit;

namespace NovaDesk.Tests;

public class NormalizedInputTests
{
    // Each field is exercised independently in both ticket and user request contracts.
    public static TheoryData<string, int, int> Fields => new()
    {
        { "create-title", 5, 200 }, { "edit-title", 5, 200 },
        { "create-description", 10, 10000 }, { "edit-description", 10, 10000 },
        { "create-user", 2, 120 }, { "update-user", 2, 120 }, { "tenant", 2, 160 }
    };

    private static object Request(string field, string? value) => field switch
    {
        "create-title" => new CreateTicketRequest(value!, "Valid description", Guid.Empty, TicketPriority.Normal),
        "edit-title" => new EditTicketRequest(value!, "Valid description", Guid.Empty, TicketPriority.Normal, Guid.Empty),
        "create-description" => new CreateTicketRequest("Valid title", value!, Guid.Empty, TicketPriority.Normal),
        "edit-description" => new EditTicketRequest("Valid title", value!, Guid.Empty, TicketPriority.Normal, Guid.Empty),
        "create-user" => new CreateUserRequest(value!, "synthetic@example.test", "Synthetic!12345", Roles.Customer),
        "update-user" => new UpdateUserRequest(value!, Roles.Customer, true),
        "tenant" => new SettingsRequest(value!, "support@example.test", "Welcome"),
        _ => throw new ArgumentOutOfRangeException(nameof(field))
    };

    private static object Normalize(object dto) => dto switch
    {
        CreateTicketRequest r => r.Normalize(),
        EditTicketRequest r => r.Normalize(),
        CreateUserRequest r => r.Normalize(),
        UpdateUserRequest r => r.Normalize(),
        SettingsRequest r => r.Normalize(),
        _ => throw new ArgumentOutOfRangeException(nameof(dto))
    };

    private static string Value(object dto, string field) => dto switch
    {
        CreateTicketRequest r => field.EndsWith("title") ? r.Title : r.Description,
        EditTicketRequest r => field.EndsWith("title") ? r.Title : r.Description,
        CreateUserRequest r => r.DisplayName,
        UpdateUserRequest r => r.DisplayName,
        SettingsRequest r => r.Name,
        _ => throw new ArgumentOutOfRangeException(nameof(dto))
    };

    public static IEnumerable<object[]> TurkishMessages()
    {
        foreach (var row in Fields)
        {
            var field = (string)row[0]; var min = (int)row[1]; var max = (int)row[2];
            var (name, length) = field switch
            {
                "create-title" or "edit-title" => ("Talep başlığı", "5 ile 200"),
                "create-description" or "edit-description" => ("Talep açıklaması", "10 ile 10.000"),
                "create-user" or "update-user" => ("Görünen ad", "2 ile 120"),
                _ => ("Firma adı", "2 ile 160")
            };
            yield return [Request(field, null), $"{name} zorunludur."];
            yield return [Request(field, "   "), $"{name} zorunludur."];
            yield return [Request(field, " " + new string('x', min - 1) + " "), $"{name} {length} karakter arasında olmalıdır."];
            yield return [Request(field, new string('x', max + 1)), $"{name} {length} karakter arasında olmalıdır."];
        }
        var user = new CreateUserRequest("Agent", "agent@example.test", "Synthetic!12345", Roles.Agent);
        yield return [user with { Email = "" }, "E-posta adresi zorunludur."];
        yield return [user with { Email = "invalid" }, "Geçerli bir e-posta adresi girin."];
        yield return [user with { Email = new string('x', 250) + "@a.test" }, "E-posta adresi en fazla 254 karakter olmalıdır."];
        yield return [user with { Password = "" }, "Parola zorunludur."];
        yield return [user with { Password = "short" }, "Parola en az 12 karakter olmalıdır."];
        yield return [user with { Password = new string('x', 129) }, "Parola en fazla 128 karakter olmalıdır."];
        yield return [user with { Role = "" }, "Kullanıcı rolü zorunludur."];
        yield return [new UpdateUserRequest("Agent", "", true), "Kullanıcı rolü zorunludur."];
        var settings = new SettingsRequest("Company", "support@example.test", "Welcome");
        yield return [settings with { SupportEmail = "" }, "Destek e-posta adresi zorunludur."];
        yield return [settings with { SupportEmail = "invalid" }, "Geçerli bir destek e-posta adresi girin."];
        yield return [settings with { SupportEmail = new string('x', 250) + "@a.test" }, "Destek e-posta adresi en fazla 254 karakter olmalıdır."];
        yield return [settings with { WelcomeMessage = "" }, "Karşılama mesajı zorunludur."];
        yield return [settings with { WelcomeMessage = new string('x', 501) }, "Karşılama mesajı en fazla 500 karakter olmalıdır."];
        yield return [new CreateTicketRequest("Title", "Description", Guid.Empty, (TicketPriority)999), "Geçerli bir talep önceliği seçin."];
        yield return [new EditTicketRequest("Title", "Description", Guid.Empty, (TicketPriority)999, Guid.Empty), "Geçerli bir talep önceliği seçin."];
    }

    [Theory]
    [MemberData(nameof(TurkishMessages))]
    public void Validation_errors_use_exact_Turkish_messages(object request, string expectedMessage)
    {
        var error = Assert.Throws<AppException>(() => Normalize(request));
        Assert.Equal(400, error.Status);
        Assert.Equal(expectedMessage, error.Message);
    }

    public static IEnumerable<object?[]> InvalidInputs()
    {
        foreach (var row in Fields)
        {
            var field = (string)row[0]; var min = (int)row[1]; var max = (int)row[2];
            foreach (var value in new string?[] { null, "", "   ", "\t\r\n", " " + new string('x', min - 1) + " ",
                new string('x', max + 1), " " + new string('x', max) + " ", new string(' ', max) + new string('x', min) })
                yield return [field, value];
        }
    }

    [Theory]
    [MemberData(nameof(InvalidInputs))]
    public void Raw_and_trimmed_invalid_values_are_rejected(string field, string? value)
    {
        Assert.Equal(400, Assert.Throws<AppException>(() => Normalize(Request(field, value))).Status);
    }

    [Theory]
    [MemberData(nameof(Fields))]
    public void Minimum_and_maximum_boundaries_and_valid_padding_are_preserved(string field, int min, int max)
    {
        foreach (var value in new[] { new string('x', min), new string('x', max),
            " " + new string('x', min) + " ", "\t" + new string('x', max - 2) + "\n", "  Valid internal spaces  " })
        {
            var raw = Request(field, value);
            var normalized = Normalize(raw);
            Assert.Equal(value.Trim(), Value(normalized, field));
            Assert.Equal(value, Value(raw, field)); // Immutable request, not a mutated input.
            Input.Validate(normalized);
        }
    }

    [Fact]
    public void Normalization_preserves_other_fields_and_does_not_trim_credentials()
    {
        var category = Guid.NewGuid(); var version = Guid.NewGuid();
        var ticket = new EditTicketRequest("  Title  ", "  Description  ", category, TicketPriority.Urgent, version).Normalize();
        Assert.Equal(category, ticket.CategoryId); Assert.Equal(version, ticket.Version);
        Assert.Equal(TicketPriority.Urgent, ticket.Priority);
        var user = new CreateUserRequest("  Agent  ", "synthetic@example.test", " Password!12345 ", Roles.Agent).Normalize();
        Assert.Equal(" Password!12345 ", user.Password); Assert.Equal("synthetic@example.test", user.Email);
        Assert.Equal(Roles.Agent, user.Role);
        var settings = new SettingsRequest("  Company  ", "support@example.test", " Welcome ").Normalize();
        Assert.Equal(" Welcome ", settings.WelcomeMessage);
    }

    [Fact]
    public void Other_raw_validation_rules_remain_active()
    {
        Assert.Equal(400, Assert.Throws<AppException>(() => new CreateUserRequest("Valid", "bad", "short", Roles.Customer).Normalize()).Status);
        Assert.Equal(400, Assert.Throws<AppException>(() => new SettingsRequest("Valid", "bad", "Welcome").Normalize()).Status);
        Assert.Equal(400, Assert.Throws<AppException>(() => new CreateTicketRequest("Title", "Description", Guid.Empty, (TicketPriority)999).Normalize()).Status);
    }

    public static IEnumerable<object?[]> InvalidEndpointInputs() =>
        InvalidInputs().Where(row => !((string)row[0]!).StartsWith("edit-"));

    [Theory]
    [MemberData(nameof(InvalidEndpointInputs))]
    public async Task Invalid_write_requests_fail_before_database_or_history_changes(string field, string? value)
    {
        // Invoke real mapped handlers/binding without starting a server or connecting to a database.
        // Authorization middleware is deliberately not claimed as covered by this focused test.
        var blocker = new RejectDatabaseAccess();
        var builder = WebApplication.CreateBuilder(new WebApplicationOptions { EnvironmentName = "Testing" });
        builder.Logging.ClearProviders();
        builder.Services.AddHttpContextAccessor();
        builder.Services.AddScoped<CurrentUser>();
        builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql("Host=localhost;Database=unused").AddInterceptors(blocker));
        builder.Services.AddIdentityCore<ApplicationUser>().AddRoles<IdentityRole<Guid>>().AddEntityFrameworkStores<AppDbContext>();
        builder.Services.AddAuthorization();
        await using var app = builder.Build();
        app.MapTickets(); app.MapUsers(); app.MapTenancy();
        var method = field is "update-user" or "tenant" ? "PUT" : "POST";
        var route = field switch { "create-user" => "/api/users/", "update-user" => "/api/users/{id:guid}", "tenant" => "/api/tenant", _ => "/api/tickets/" };
        var endpoint = ((IEndpointRouteBuilder)app).DataSources.SelectMany(d => d.Endpoints).OfType<RouteEndpoint>()
            .Single(e => e.RoutePattern.RawText == route && e.Metadata.GetMetadata<HttpMethodMetadata>()!.HttpMethods.Contains(method));
        await using var scope = app.Services.CreateAsyncScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var http = new DefaultHttpContext { RequestServices = scope.ServiceProvider };
        http.SetEndpoint(endpoint);
        http.Features.Set<IHttpRequestBodyDetectionFeature>(new RequestBodyFeature());
        http.Request.Method = method;
        http.Request.RouteValues["id"] = Guid.NewGuid().ToString();
        var json = JsonSerializer.SerializeToUtf8Bytes(Request(field, value));
        http.Request.Body = new MemoryStream(json);
        http.Request.ContentType = "application/json";
        http.Request.ContentLength = json.Length;
        http.Response.Body = new MemoryStream();
        Assert.Equal(400, (await Assert.ThrowsAsync<AppException>(() => endpoint.RequestDelegate!(http))).Status);
        Assert.Equal(0, blocker.Attempts);
        Assert.Empty(db.ChangeTracker.Entries());
    }

    private sealed class RequestBodyFeature : IHttpRequestBodyDetectionFeature { public bool CanHaveBody => true; }

    private sealed class RejectDatabaseAccess : DbConnectionInterceptor
    {
        public int Attempts { get; private set; }
        public override ValueTask<InterceptionResult> ConnectionOpeningAsync(DbConnection connection, ConnectionEventData eventData,
            InterceptionResult result, CancellationToken cancellationToken = default)
        {
            Attempts++;
            throw new InvalidOperationException("Unexpected database access before rejecting invalid input.");
        }
    }
}
