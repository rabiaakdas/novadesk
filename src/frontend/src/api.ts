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
let generation = 0;
export type SessionScope = Readonly<{ generation: number; identity: string }>;
const identity = (value: Session | null) => value ? [value.user.tenantId, value.user.id, value.user.role].join('/') : '';
let refreshFlight: { scope: SessionScope; promise: Promise<Session | null> } | null = null;
// A cross-generation response can still change the browser's HttpOnly cookie.
let refreshCookieUncertain = false;
const listeners = new Set<(value: Session | null) => void>();
function publish(value: Session | null) { session = value; listeners.forEach(fn => fn(value)); }
function endSession() { generation++; publish(null); }
export const auth = {
  get: () => session,
  scope: (): SessionScope => ({ generation, identity: identity(session) }),
  isCurrent: (scope: SessionScope) => generation === scope.generation && identity(session) === scope.identity,
  subscribe: (fn: (value: Session | null) => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  // Explicit login/logout always starts a new generation, including same-user login.
  set: (value: Session | null) => {
    if (refreshFlight) refreshCookieUncertain = true;
    else if (value) refreshCookieUncertain = false;
    generation++; publish(value);
  },
};
export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) { super(message); this.name = 'ApiError'; this.status = status; }
}
export class SessionScopeError extends ApiError {
  constructor(message = 'Oturum değişti. İşlem yeniden gönderilmedi; güncel oturumda tekrar deneyin.') {
    super(message, 401); this.name = 'SessionScopeError';
  }
}
export function requireSessionScope(scope: SessionScope) {
  if (!auth.isCurrent(scope)) throw new SessionScopeError();
}
export const retryQuery = (failureCount: number, error: Error) => !(error instanceof SessionScopeError) && failureCount < 1;
export async function refresh(scope: SessionScope = auth.scope()): Promise<Session | null> {
  requireSessionScope(scope);
  if (refreshCookieUncertain || (refreshFlight && refreshFlight.scope.generation !== scope.generation)) {
    throw new SessionScopeError('Oturum yenileme sırası doğrulanamadı. Önceki yenileme tamamlandıktan sonra çıkış yapıp yeniden giriş yapın.');
  }
  if (refreshFlight) return refreshFlight.promise;
  const flight: { scope: SessionScope; promise: Promise<Session | null> } = { scope, promise: Promise.resolve(null) };
  refreshFlight = flight;
  flight.promise = Promise.resolve().then(async () => {
    requireSessionScope(scope);
    const response = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
    requireSessionScope(scope);
    const value: Session | null = response.ok ? await response.json() : null;
    requireSessionScope(scope);
    if (value && scope.identity && identity(value) !== scope.identity) {
      refreshCookieUncertain = true;
      endSession();
      throw new SessionScopeError('Yenilenen oturumun kimliği değişti. Yeniden giriş yapın.');
    }
    if (!value) endSession();
    else {
      if (!scope.identity) generation++; // Initial cookie-based bootstrap establishes a session.
      publish(value);
    }
    return value;
  }).catch(error => {
    if (error instanceof SessionScopeError) throw error;
    requireSessionScope(scope);
    endSession(); // Preserve the existing refresh network-error policy.
    return null;
  }).finally(() => { if (refreshFlight === flight) refreshFlight = null; });
  return flight.promise;
}
export async function api<T>(path: string, method = 'GET', body?: unknown, retry = true, guard?: () => void): Promise<T> {
  const authTransition = ['/auth/login', '/auth/logout', '/auth/refresh'].includes(path);
  const scope = authTransition ? undefined : auth.scope();
  const check = () => { if (scope) requireSessionScope(scope); guard?.(); };
  async function send(canRetry: boolean): Promise<T> {
    check();
    const token = session?.accessToken;
    let response: Response;
    try {
      response = await fetch(`/api${path}`, { method, credentials: 'include', headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}),
      }, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch (error) { check(); throw error; }
    check();
    if (response.status === 401 && canRetry && !path.startsWith('/auth/')) {
      // A late 401 may refer to the token another request has already refreshed.
      if (session && session.accessToken !== token) return send(false);
      check();
      const renewed = await refresh(scope);
      check();
      if (renewed) return send(false);
    }
    if (!response.ok) {
      const error = await response.json().catch(() => null);
      check();
      throw new ApiError(error?.title ?? (response.status === 403 ? 'Bu işlem için yetkiniz yok.' : response.status === 401 ? 'Oturum açmanız gerekiyor veya giriş bilgileri hatalı.' : 'İşlem tamamlanamadı. Lütfen tekrar deneyin.'), response.status);
    }
    if (response.status === 204) return undefined as T;
    let value: T;
    try { value = await response.json() as T; } catch (error) { check(); throw error; }
    check(); return value;
  }
  return send(retry);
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
