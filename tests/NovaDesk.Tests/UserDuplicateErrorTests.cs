using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging.Abstractions;
using NovaDesk.Api.Infrastructure;
using Npgsql;
using Xunit;

namespace NovaDesk.Tests;

public class UserDuplicateErrorTests
{
    [Theory]
    [InlineData("23505", "IX_AspNetUsers_TenantId_NormalizedEmail", true, 409)]
    [InlineData("23505", "UserNameIndex", true, 500)]
    [InlineData("23505", "UnrelatedIndex", true, 500)]
    [InlineData("23503", "IX_AspNetUsers_TenantId_NormalizedEmail", true, 500)]
    [InlineData("23502", "IX_AspNetUsers_TenantId_NormalizedEmail", true, 500)]
    [InlineData("23505", "IX_AspNetUsers_TenantId_NormalizedEmail", false, 500)]
    public async Task Only_exact_wrapped_email_unique_violation_maps_to_conflict(string state, string constraint, bool wrapped, int expected)
    {
        var postgres = new PostgresException("synthetic database detail", "ERROR", "ERROR", state, constraintName: constraint);
        Exception error = wrapped ? new DbUpdateException("synthetic", postgres) : postgres;
        await AssertResponse(error, expected, expected == 409 ? "Bu e-posta firmada kayıtlı." : "İşlem tamamlanamadı. Lütfen tekrar deneyin.");
    }

    [Fact]
    public Task Existing_duplicate_precheck_response_is_preserved() =>
        AssertResponse(new AppException(409, "Bu e-posta firmada kayıtlı."), 409, "Bu e-posta firmada kayıtlı.");

    [Fact]
    public Task Unrelated_database_exception_is_not_hidden() =>
        AssertResponse(new DbUpdateException("synthetic"), 500, "İşlem tamamlanamadı. Lütfen tekrar deneyin.");

    private static async Task AssertResponse(Exception error, int status, string title)
    {
        var context = new DefaultHttpContext { TraceIdentifier = "synthetic-trace" };
        context.Response.Body = new MemoryStream();
        var handler = new ApiExceptionHandler(NullLogger<ApiExceptionHandler>.Instance);
        Assert.True(await handler.TryHandleAsync(context, error, CancellationToken.None));
        Assert.Equal(status, context.Response.StatusCode);
        context.Response.Body.Position = 0;
        using var json = await JsonDocument.ParseAsync(context.Response.Body);
        Assert.Equal(status, json.RootElement.GetProperty("status").GetInt32());
        Assert.Equal(title, json.RootElement.GetProperty("title").GetString());
        Assert.Equal("synthetic-trace", json.RootElement.GetProperty("traceId").GetString());
        Assert.DoesNotContain("synthetic database detail", json.RootElement.ToString());
    }
}
