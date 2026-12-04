using System.Globalization;
using System.Text.RegularExpressions;
using NovaDesk.Api.Infrastructure;

namespace NovaDesk.Api.Modules.Tickets;

public sealed record TicketHistoryQuery(string? Action, string? Field, Guid? ActorId, DateTimeOffset? From, DateTimeOffset? To, int Page, int PageSize)
{
    private static readonly Regex Timestamp = new(@"\A[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(?:\.[0-9]{1,7})?(?:Z|[+-][0-9]{2}:[0-9]{2})\z", RegexOptions.CultureInvariant | RegexOptions.NonBacktracking);
    public int Skip => checked((Page - 1) * PageSize);

    public static TicketHistoryQuery Parse(IQueryCollection query)
    {
        foreach (var (key, values) in query) {
            if (key is not ("action" or "field" or "actorId" or "from" or "to" or "page" or "pageSize") || values.Count != 1 || string.IsNullOrWhiteSpace(values[0]))
                throw new AppException(400, "Geçersiz, boş veya tekrarlanan geçmiş parametresi.");
        }
        string? Get(string key) => query.TryGetValue(key, out var value) ? value[0] : null;
        var action = Get("action"); var field = Get("field");
        if (action is not (null or "Created" or "Edited" or "StatusChanged" or "Assigned" or "Commented" or "TagAdded" or "TagRemoved"))
            throw new AppException(400, "Geçersiz işlem türü.");
        if (field is not (null or "Title" or "Priority" or "Category" or "Description" or "Status" or "Assignment" or "Tag"))
            throw new AppException(400, "Geçersiz geçmiş alanı.");
        Guid? actorId = null;
        if (Get("actorId") is string actor) {
            if (!Guid.TryParse(actor, out var id) || id == Guid.Empty) throw new AppException(400, "Geçersiz işlem sahibi kimliği.");
            actorId = id;
        }
        var from = ParseTime(Get("from")); var to = ParseTime(Get("to"));
        if (from.HasValue && to.HasValue && from >= to) throw new AppException(400, "Başlangıç zamanı bitiş zamanından önce olmalıdır.");
        return new(action, field, actorId, from, to, ParsePage(Get("page"), 1, 100000), ParsePage(Get("pageSize"), 20, 100));
    }

    private static int ParsePage(string? raw, int fallback, int max)
    {
        if (raw is null) return fallback;
        if (!int.TryParse(raw, NumberStyles.None, CultureInfo.InvariantCulture, out var value) || value < 1 || value > max)
            throw new AppException(400, "Geçersiz sayfalama.");
        return value;
    }

    private static DateTimeOffset? ParseTime(string? raw)
    {
        if (raw is null) return null;
        if (raw.Length > 33 || !Timestamp.IsMatch(raw) || !DateTimeOffset.TryParse(raw, CultureInfo.InvariantCulture, DateTimeStyles.None, out var value))
            throw new AppException(400, "Tarih ISO 8601 biçiminde ve açık zaman dilimiyle gönderilmelidir.");
        return value.ToUniversalTime();
    }
}
