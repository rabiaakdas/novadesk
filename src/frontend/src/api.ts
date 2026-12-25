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
export type TicketAssignee = { id: string; displayName: string; isActive: boolean };
export type TicketDetail = { assignee?: TicketAssignee | null; tags: Tag[]; ticket: Ticket; creator: string; comments: { id: string; body: string; author: string; createdAt: string }[]; history: HistoryEntry[] };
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
export type SessionChange = 'login' | 'logout' | 'session-changed';
const sessionChangeListeners = new Set<(change: SessionChange) => void>();
export function subscribeSessionChanges(listener: (change: SessionChange) => void) {
  sessionChangeListeners.add(listener); return () => { sessionChangeListeners.delete(listener); };
}
function notifySessionChange(change: SessionChange) { sessionChangeListeners.forEach(fn => fn(change)); }
function endSession() { generation++; notifySessionChange('session-changed'); publish(null); }
export const auth = {
  get: () => session,
  scope: (): SessionScope => ({ generation, identity: identity(session) }),
  isCurrent: (scope: SessionScope) => generation === scope.generation && identity(session) === scope.identity,
  subscribe: (fn: (value: Session | null) => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
  // Explicit login/logout always starts a new generation, including same-user login.
  set: (value: Session | null) => {
    if (refreshFlight) refreshCookieUncertain = true;
    else if (value) refreshCookieUncertain = false;
    generation++; notifySessionChange('session-changed'); publish(value);
  },
};
export class ApiError extends Error {
  readonly status: number;
  constructor(message: string, status: number) { super(message); this.name = 'ApiError'; this.status = status; }
}
export class SessionScopeError extends ApiError {
  constructor(message = 'Oturum değişti. İşlem yeniden gönderilmedi; güncel oturumda tekrar deneyin.', status = 401) {
    super(message, status); this.name = 'SessionScopeError';
  }
}
export type RefreshFailure = 'credential-rejection' | 'policy-rejection' | 'rate-limit' | 'server-error' | 'transport-error' | 'invalid-response';
export class RefreshError extends SessionScopeError {
  readonly kind: RefreshFailure;
  constructor(kind: RefreshFailure, status = 0) {
    const reason: Record<RefreshFailure, string> = {
      'credential-rejection': 'Oturum yenileme bilgileri kabul edilmedi. Yeniden giriş yapın. Bu, sunucudaki oturumun iptal edildiği anlamına gelmez.',
      'policy-rejection': 'Oturum yenileme isteğine izin verilmedi.',
      'rate-limit': 'Çok fazla oturum yenileme isteği gönderildi. Bir süre bekleyin.',
      'server-error': 'Sunucu oturum yenileme işlemini tamamlayamadı.',
      'transport-error': 'Bağlantı kesildi veya yenileme yanıtı alınamadı.',
      'invalid-response': 'Oturum yenileme yanıtı doğrulanamadı.',
    };
    super(reason[kind] + (kind === 'credential-rejection' ? '' : ' Oturumun sunucudaki durumu belirsizdir. Güvenli çıkışı yeniden deneyin; yalnızca çıkış doğrulandıktan sonra giriş yapabilirsiniz. Sorun sürerse yöneticinize başvurun.'), status);
    this.name = 'RefreshError'; this.kind = kind;
  }
}
function isSession(value: unknown): value is Session {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const nonEmpty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
  if (!nonEmpty(record.accessToken) || !nonEmpty(record.expiresAt)
    || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,7})?(?:Z|[+-]\d{2}:\d{2})$/.test(record.expiresAt)
    || !Number.isFinite(Date.parse(record.expiresAt))) return false;
  if (!record.user || typeof record.user !== 'object' || Array.isArray(record.user)) return false;
  const user = record.user as Record<string, unknown>;
  return nonEmpty(user.id) && nonEmpty(user.tenantId) && nonEmpty(user.displayName) && nonEmpty(user.email)
    && (user.role === 'Admin' || user.role === 'SupportAgent' || user.role === 'Customer');
}
export function requireSessionScope(scope: SessionScope) {
  if (!auth.isCurrent(scope)) throw new SessionScopeError();
}
export type AuthTransition = Readonly<{ phase: 'idle' | 'login' | 'logout' | 'blocked'; error: Error | null }>;
let transition: AuthTransition = { phase: 'idle', error: null };
const transitionListeners = new Set<() => void>();
type AuthOperation = { kind: 'login' | 'logout'; scope: SessionScope; promise: Promise<void>; remotelyInvalidated?: boolean };
let authOperation: AuthOperation | null = null;
function transitionTo(phase: AuthTransition['phase'], error: Error | null = null) {
  transition = { phase, error }; transitionListeners.forEach(fn => fn());
}
export const authTransitions = {
  get: () => transition,
  subscribe: (fn: () => void) => { transitionListeners.add(fn); return () => { transitionListeners.delete(fn); }; },
};
// Remote events invalidate local work; they never authenticate a user or trigger refresh.
export function invalidateRemoteSession() {
  const pendingCookieWrite = !!authOperation || !!refreshFlight;
  if (authOperation) authOperation.remotelyInvalidated = true;
  if (pendingCookieWrite) refreshCookieUncertain = true;
  generation++;
  transitionTo(pendingCookieWrite || refreshCookieUncertain || transition.phase === 'blocked' ? 'blocked' : 'idle',
    new SessionScopeError('Oturum başka bir sekmede değişti. Devam eden işlem varsa güvenli çıkışı tamamlayın; ardından yeniden giriş yapın.'));
  publish(null);
}
function requireIdleTransition() {
  if (authOperation || transition.phase === 'blocked') throw new SessionScopeError('Oturum geçişi tamamlanmadı. Güvenli çıkışı yeniden deneyin.');
}
function owns(operation: AuthOperation) { return authOperation === operation && auth.isCurrent(operation.scope); }
function checkOperation(operation: AuthOperation) { if (!owns(operation)) throw new SessionScopeError(); }
export const AUTH_TRANSITION_TIMEOUT_MS = 30000;
function logoutFailure(status: number) {
  const reason = status === 401 ? 'Oturum iptal kanıtı geçersiz veya eksik.'
    : status === 403 ? 'İsteğin kaynağına izin verilmedi.'
    : status === 429 ? 'Çok fazla istek gönderildi. Bir süre bekleyin.'
    : status >= 500 ? 'Sunucu işlemi tamamlayamadı.' : 'Beklenen çıkış onayı alınamadı.';
  return new ApiError(`${reason} Çıkış doğrulanmadı (HTTP ${status}). Güvenli çıkışı yeniden deneyin; sorun sürerse yöneticinize başvurun.`, status);
}
async function transitionRequest(operation: AuthOperation, body?: unknown) {
  checkOperation(operation);
  const response = await fetch(`/api/auth/${operation.kind}`, {
    method: 'POST', credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  checkOperation(operation);
  if (operation.kind === 'logout') {
    if (response.status !== 204) throw logoutFailure(response.status);
    return null;
  }
  if (!response.ok) {
    const problem = await response.json().catch(() => null); checkOperation(operation);
    throw new ApiError(problem?.title ?? 'Giriş yapılamadı.', response.status);
  }
  const value: Session = await response.json(); checkOperation(operation); return value;
}
function startAuthTransition(kind: AuthOperation['kind'], body?: unknown): Promise<void> {
  if (authOperation) {
    if (kind === 'logout' && authOperation.kind === kind && owns(authOperation)) return authOperation.promise;
    return Promise.reject(new SessionScopeError('Devam eden oturum işlemini bekleyin.'));
  }
  if (kind === 'login' && (transition.phase === 'blocked' || refreshCookieUncertain))
    return Promise.reject(new SessionScopeError('Önce güvenli çıkışı tamamlayın. Önceki oturumun iptali doğrulanamadı.'));
  const previousRefresh = refreshFlight?.promise;
  const payload = body === undefined ? undefined : structuredClone(body);
  // Invalidates outstanding API/mutation callbacks, including same-user relogin.
  generation++;
  const operation: AuthOperation = { kind, scope: auth.scope(), promise: Promise.resolve() };
  authOperation = operation;
  const timer = setTimeout(() => {
    if (owns(operation)) transitionTo(kind, new Error('Oturum işlemi zaman aşımı sınırını aştı. Önceki isteğin tamamlanması bekleniyor; yeni giriş ve korumalı işlemler kapalı. Sunucudaki iptal henüz doğrulanmadı.'));
  }, AUTH_TRANSITION_TIMEOUT_MS);
  operation.promise = Promise.resolve().then(async () => {
    // Do not abort or race this wait: fetch cancellation cannot undo Set-Cookie.
    if (previousRefresh) await previousRefresh.catch(() => null);
    checkOperation(operation);
    if (kind === 'login' && refreshCookieUncertain) throw new Error('Önceki cookie işleminin sonucu belirsiz.');
    const result = await transitionRequest(operation, payload);
    checkOperation(operation);
    refreshCookieUncertain = false;
    // All ownership cleanup precedes publication; there is no trailing UI callback.
    authOperation = null;
    transition = { phase: 'idle', error: null };
    generation++; notifySessionChange(kind); publish(result);
    transitionListeners.forEach(fn => fn());
  }).catch(error => {
    if (owns(operation)) {
      const uncertain = !(error instanceof ApiError);
      if (uncertain) refreshCookieUncertain = true;
      const failure = error instanceof ApiError ? error : new Error(
        `${error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError') ? 'İşlem zaman aşımına uğradı.' : 'Bağlantı sonucu doğrulanamadı.'} Sunucudaki iptal kesin değildir. Güvenli çıkışı yeniden deneyin.`);
      transitionTo(kind === 'logout' || uncertain ? 'blocked' : 'idle', failure);
    }
    throw error;
  }).finally(() => {
    clearTimeout(timer);
    if (authOperation === operation) {
      authOperation = null;
      if (!auth.isCurrent(operation.scope) && !operation.remotelyInvalidated) transitionTo('idle');
    }
  });
  transitionTo(kind);
  publish(session);
  return operation.promise;
}
export const loginSession = (body: unknown) => startAuthTransition('login', body);
export const logoutSession = () => startAuthTransition('logout');
// Used by the application and tested with a real QueryClient. Normal refresh keeps the cache.
export function subscribeSessionCache(clear: () => void) {
  let observedGeneration = generation;
  return auth.subscribe(() => {
    if (generation !== observedGeneration) { observedGeneration = generation; clear(); }
  });
}
export const retryQuery = (failureCount: number, error: Error) => !(error instanceof SessionScopeError) && failureCount < 1;
export async function refresh(scope: SessionScope = auth.scope()): Promise<Session | null> {
  requireIdleTransition();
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
    if (!response.ok) {
      const kind: RefreshFailure = response.status === 401 ? 'credential-rejection'
        : response.status === 403 ? 'policy-rejection' : response.status === 429 ? 'rate-limit'
        : response.status >= 500 ? 'server-error' : 'invalid-response';
      throw new RefreshError(kind, response.status);
    }
    let value: unknown;
    try { value = await response.json(); } catch { throw new RefreshError('invalid-response', response.status); }
    requireSessionScope(scope);
    if (!isSession(value) || (scope.identity && identity(value) !== scope.identity))
      throw new RefreshError('invalid-response', response.status);
    if (!scope.identity) generation++; // Initial cookie-based bootstrap establishes a session.
    publish(value);
    return value;
  }).catch(error => {
    if (error instanceof SessionScopeError && !(error instanceof RefreshError)) throw error;
    // Preserve the ND-017 cookie uncertainty signal for a transition waiting on this transport.
    if (authOperation) refreshCookieUncertain = true;
    requireSessionScope(scope);
    const failure = error instanceof RefreshError ? error : new RefreshError('transport-error');
    if (failure.kind === 'credential-rejection') {
      transitionTo('idle', failure);
      endSession();
      return null;
    }
    refreshCookieUncertain = true;
    transitionTo('blocked', failure);
    endSession();
    throw failure;
  }).finally(() => { if (refreshFlight === flight) refreshFlight = null; });
  return flight.promise;
}
export async function api<T>(path: string, method = 'GET', body?: unknown, retry = true, guard?: () => void): Promise<T> {
  if (['/auth/login', '/auth/logout', '/auth/refresh'].includes(path))
    throw new SessionScopeError('Oturum işlemi için merkezi loginSession, logoutSession veya refresh kullanın.');
  const scope = auth.scope();
  const check = () => { requireIdleTransition(); requireSessionScope(scope); guard?.(); };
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
