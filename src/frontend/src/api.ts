export type Role = 'Admin' | 'SupportAgent' | 'Customer';
export type User = { id: string; displayName: string; email: string; tenantId: string; role: Role };
export type Session = { accessToken: string; expiresAt: string; user: User };
export type Status = 'Open' | 'InProgress' | 'Resolved' | 'Closed';
export type Priority = 'Low' | 'Normal' | 'High' | 'Urgent';
export const statusLabels: Record<Status, string> = { Open: 'Açık', InProgress: 'İşlemde', Resolved: 'Çözüldü', Closed: 'Kapalı' };
export const priorityLabels: Record<Priority, string> = { Low: 'Düşük', Normal: 'Normal', High: 'Yüksek', Urgent: 'Acil' };
export const roleLabels: Record<Role, string> = { Admin: 'Yönetici', SupportAgent: 'Destek uzmanı', Customer: 'Müşteri' };
export type Tag = { id: string; name: string };
export type Ticket = { id: string; title: string; description: string; status: Status; priority: Priority; categoryId: string; createdByUserId: string; assignedToUserId: string | null; createdAt: string; updatedAt: string; version: string; category?: string; creator?: string; assignee?: string; tags?: Tag[] };
export type TicketPage = { items: Ticket[]; total: number; page: number; pageSize: number };
export type TicketDetail = { tags: Tag[]; ticket: Ticket; creator: string; comments: { id: string; body: string; author: string; createdAt: string }[]; history: HistoryEntry[] };
export type Category = { id: string; name: string };
export type Agent = { id: string; displayName: string };
export type Tenant = { name: string; slug: string; supportEmail: string; welcomeMessage: string };
let session: Session | null = null;
let refreshPromise: Promise<Session | null> | null = null;
const listeners = new Set<(value: Session | null) => void>();
export const auth = {
  get: () => session,
  subscribe: (fn: (value: Session | null) => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  set: (value: Session | null) => { session = value; listeners.forEach(fn => fn(value)); },
};
export async function refresh(): Promise<Session | null> {
  if (!refreshPromise) {
    const startingSession = session;
    refreshPromise = fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' }).then(async r => {
    const value: Session | null = r.ok ? await r.json() : null;
    if (session !== startingSession) return null;
    auth.set(value); return value;
  }).catch(() => { if (session === startingSession) auth.set(null); return null; }).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}
export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) { super(message); this.name = 'ApiError'; this.status = status; }
}
export async function api<T>(path: string, method = 'GET', body?: unknown, retry = true, guard?: () => void): Promise<T> {
  guard?.();
  const response = await fetch(`/api${path}`, { method, credentials: 'include', headers: {
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(session ? { Authorization: `Bearer ${session.accessToken}` } : {}),
  }, body: body === undefined ? undefined : JSON.stringify(body) });
  guard?.();
  if (response.status === 401 && retry && !path.startsWith('/auth/')) {
    if (await refresh()) return api<T>(path, method, body, false, guard);
  }
  if (!response.ok) { const error = await response.json().catch(() => null); throw new ApiError(error?.title ?? (response.status === 403 ? 'Bu işlem için yetkiniz yok.' : response.status === 401 ? 'Oturum açmanız gerekiyor veya giriş bilgileri hatalı.' : 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'), response.status); }
  if (response.status === 204) return undefined as T;
  const value = await response.json() as T; guard?.(); return value;
}
export const date = (value: string) => new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));

export type HistoryEntry = { id: string; action: string; detail: string; field?: string | null; oldValue?: string | null; newValue?: string | null; actor: string; createdAt: string };
export type HistoryPage = { items: (HistoryEntry & { actorId: string })[]; totalCount: number; page: number; pageSize: number };
export type HistoryFilterOptions = { actions: string[]; fields: string[]; actors: { id: string; displayName: string }[] };

export const ticketDetailQuery = (id: string | undefined) => ({
  queryKey: ['ticket', id],
  queryFn: () => api<TicketDetail>(`/tickets/${id}?includeHistory=false`),
});

export type InternalNote = { id: string; body: string; author: string; createdAt: string };
export type InternalNotePage = { items: InternalNote[]; total: number; page: number; pageSize: number };
