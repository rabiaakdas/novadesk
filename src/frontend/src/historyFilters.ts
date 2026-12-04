export type HistoryFilters = { action: string; field: string; actorId: string; from: string; to: string };
export const emptyHistoryFilters: HistoryFilters = { action: '', field: '', actorId: '', from: '', to: '' };
export const historyPageSize = 20;

function localDay(raw: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new Error('Geçerli bir tarih seçin.');
  const [year, month, day] = raw.split('-').map(Number);
  const value = new Date(0);
  value.setFullYear(year, month - 1, day); value.setHours(0, 0, 0, 0);
  if (year < 1 || value.getFullYear() !== year || value.getMonth() !== month - 1 || value.getDate() !== day) throw new Error('Geçerli bir tarih seçin.');
  return value;
}
export function historyDateRange(filters: Pick<HistoryFilters, 'from' | 'to'>) {
  const start = filters.from ? localDay(filters.from) : undefined;
  const end = filters.to ? localDay(filters.to) : undefined;
  if (start && end && start > end) throw new Error('Başlangıç tarihi bitiş tarihinden sonra olamaz.');
  if (end) end.setDate(end.getDate() + 1);
  const from = start?.toISOString(); const to = end?.toISOString();
  if ([from, to].some(value => value && !/^\d{4}-/.test(value))) throw new Error('Tarih desteklenen aralığın dışında.');
  return { from, to };
}
export type AppliedHistory = { filters: HistoryFilters; page: number };
export function applyHistoryFilters(draft: HistoryFilters): AppliedHistory {
  historyDateRange(draft);
  return { filters: { ...draft }, page: 1 };
}
export function historyQuery(ticketId: string, state: AppliedHistory, pageSize = historyPageSize) {
  const { from, to } = historyDateRange(state.filters);
  const params = new URLSearchParams({ page: String(state.page), pageSize: String(pageSize) });
  for (const [key, value] of Object.entries({ action: state.filters.action, field: state.filters.field, actorId: state.filters.actorId, from, to })) if (value) params.set(key, value);
  return { queryKey: ['ticket', ticketId, 'history', params.toString()] as const, path: `/tickets/${encodeURIComponent(ticketId)}/history?${params}` };
}
export function historyOptionsQuery(ticketId: string) {
  return { queryKey: ['ticket', ticketId, 'history-options'] as const, path: `/tickets/${encodeURIComponent(ticketId)}/history/filter-options` };
}
export function historyPagination(page: number, totalCount: number, pageSize = historyPageSize) {
  const pages = Math.max(1, Math.min(100000, Math.ceil(totalCount / pageSize)));
  return { pages, previous: page > 1, next: page < pages, outOfRange: page > pages };
}
