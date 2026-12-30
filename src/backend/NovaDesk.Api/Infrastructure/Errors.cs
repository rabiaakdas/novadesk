using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace NovaDesk.Api.Infrastructure;

public sealed class AppException(int status, string message) : Exception(message)
{
    public int Status { get; } = status;
}

public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
    {
        var (status, detail) = exception switch {
            AppException e => (e.Status, e.Message),
            DbUpdateConcurrencyException => (409, "Kayıt başka bir işlemde değişti. Sayfayı yenileyip tekrar deneyin."),
            DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "IX_AspNetUsers_TenantId_NormalizedEmail" } } => (409, "Bu e-posta firmada kayıtlı."),
            DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "UX_Tags_Tenant_Name" } } => (409, "Bu isimde bir etiket zaten mevcut."),
            DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.UniqueViolation, ConstraintName: "PK_TicketTags" } } => (409, "Talep etiketleri başka bir işlemde değişti."),
            DbUpdateException { InnerException: PostgresException { SqlState: PostgresErrorCodes.ForeignKeyViolation, ConstraintName: "FK_TicketTags_Tag" } } => (409, "Etiket kullanımı değişti. Sayfayı yenileyip tekrar deneyin."),
            BadHttpRequestException { StatusCode: 413 } => (413, "İstek boyutu sınırı aşıldı."),
            BadHttpRequestException => (400, "İstek biçimi geçersiz."),
            _ => (500, "İşlem tamamlanamadı. Lütfen tekrar deneyin.")
        };
        if (status == 500) logger.LogError(exception, "Request failed {TraceId}", context.TraceIdentifier);
        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new ProblemDetails { Status = status, Title = detail, Extensions = { ["traceId"] = context.TraceIdentifier } }, ct);
        return true;
    }
}

public static class Input
{
    public static void Validate(object dto)
    {
        var errors = new List<ValidationResult>();
        if (!Validator.TryValidateObject(dto, new ValidationContext(dto), errors, true))
            throw new AppException(400, string.Join(" ", errors.Select(e => e.ErrorMessage)));
    }
}
