using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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
