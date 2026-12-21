import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { api, auth, authTransitions, loginSession, logoutSession, RefreshError, refresh, retryQuery, ApiError, SessionScopeError, type Session, type User } from './api.ts';
import { createInternalNote } from './internalNotes.ts';
import { isCurrentWatchScope, watchScope } from './watchlist.ts';

const user: User = { id: 'a', tenantId: 'atlas', role: 'Admin', displayName: 'Test', email: 'test@example.test' };
const makeSession = (changes: Partial<User> = {}, token = 'token-a'): Session => ({ user: { ...user, ...changes }, accessToken: token, expiresAt: '2099-01-01T00:00:00Z' });
const login = (changes: Partial<User> = {}, token = 'token-a') => { const value = makeSession(changes, token); auth.set(value); return value; };
function deferred<T>() { let resolve!: (value: T) => void; let reject!: (error: Error) => void; const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
const tick = () => new Promise<void>(resolve => setImmediate(resolve));
const originalFetch = globalThis.fetch;
type Call = { url: string; method: string | undefined; token: string | null; body: BodyInit | null | undefined };
function stub(handler: (call: Call, index: number) => Promise<Response> | Response) {
  const calls: Call[] = [];
  globalThis.fetch = async (url, init) => {
    assert.equal(init?.credentials, 'include');
    const call = { url: String(url), method: init?.method, token: new Headers(init?.headers).get('Authorization'), body: init?.body };
    calls.push(call); return handler(call, calls.length);
  };
  return calls;
}
const expired = () => Response.json({ title: 'Expired' }, { status: 401 });
afterEach(async () => { globalThis.fetch = async () => new Response(null, { status: 204 }); await logoutSession(); globalThis.fetch = originalFetch; });

test('explicit login logout and same-user relogin invalidate central scopes and notify subscribers', () => {
  let notifications = 0; const stop = auth.subscribe(() => { notifications++; });
  try { login(); const first = auth.scope(); const watch = watchScope(user); login(); assert.equal(auth.isCurrent(first), false); assert.equal(isCurrentWatchScope(watch), false); const second = auth.scope(); auth.set(null); login(); assert.equal(auth.isCurrent(second), false); assert.equal(notifications, 4); } finally { stop(); }
});

test('simultaneous 401 responses share one refresh; retries retain method body and renewed token', async () => {
  login(); const scope = auth.scope(); const watch = watchScope(user); const gate = deferred<Response>();
  const calls = stub(call => call.url === '/api/auth/refresh' ? gate.promise : call.token === 'Bearer token-a' ? expired() : Response.json({ ok: true }));
  const first = api('/tickets', 'POST', { title: 'A' }); const second = api('/tickets/id', 'PUT', { title: 'B' });
  await tick(); assert.equal(calls.length, 3); assert.equal(calls.filter(c => c.url === '/api/auth/refresh').length, 1);
  gate.resolve(Response.json(makeSession({}, 'token-renewed'))); await Promise.all([first, second]);
  assert.equal(calls.length, 5); assert.equal(auth.isCurrent(scope), true); assert.equal(isCurrentWatchScope(watch), true);
  assert.deepEqual(calls.slice(3).map(c => [c.method, c.token, c.body]), [['POST', 'Bearer token-renewed', '{"title":"A"}'], ['PUT', 'Bearer token-renewed', '{"title":"B"}']]);
  assert.equal(calls[2].token, null); assert.equal(calls[2].body, undefined);
});

test('late 401 reuses already renewed token without another refresh', async () => {
  login(); const gate = deferred<Response>();
  const calls = stub((call, index) => index === 1 ? gate.promise : call.url === '/api/auth/refresh' ? Response.json(makeSession({}, 'renewed')) : Response.json({ ok: true }));
  const old = api('/tickets'); await refresh(); gate.resolve(expired()); await old;
  assert.equal(calls.length, 3); assert.equal(calls[2].token, 'Bearer renewed'); assert.equal(calls[2].method, 'GET'); assert.equal(calls[2].body, undefined);
});

for (const method of ['GET', 'POST', 'PUT', 'DELETE']) test('old '+method+' is never replayed under another user', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const body = method === 'POST' || method === 'PUT' ? { title: 'Original' } : undefined;
  const pending = api('/tickets/id', method, body); login({ id: 'b' }, 'token-b'); gate.resolve(expired());
  await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1); assert.equal(calls[0].token, 'Bearer token-a'); assert.equal(calls[0].method, method); assert.equal(calls[0].body, body ? JSON.stringify(body) : undefined);
});

for (const change of [{ tenantId: 'poyraz' }, { role: 'Customer' as const }]) test('pending success rejected after scope change '+JSON.stringify(change), async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = api('/tickets'); login(change); gate.resolve(Response.json({ old: true })); await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1);
});

test('same-user logout login rejects old request even with identical access token text', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = api('/tickets'); auth.set(null); login(); gate.resolve(expired()); await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1);
});

for (const next of ['logout', 'login']) test('refresh during '+next+' cannot restore old state or retry API', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(call => call.url === '/api/auth/refresh' ? gate.promise : expired());
  const pending = api('/tickets', 'POST', { title: 'Original' }); await tick(); auth.set(null); const expected = next === 'login' ? login({ id: 'b' }, 'token-b') : null;
  gate.resolve(Response.json(makeSession({}, 'old-renewed'))); await assert.rejects(pending, SessionScopeError); assert.equal(auth.get(), expected); assert.equal(calls.length, 2); assert.equal(calls[0].body, '{"title":"Original"}');
});

test('new generation neither shares old Promise nor starts parallel refresh; fresh login recovers after settlement', async () => {
  login(); const firstGate = deferred<Response>(); const nextGate = deferred<Response>();
  const calls = stub((_, index) => index === 1 ? firstGate.promise : nextGate.promise);
  const old = refresh(); await tick(); login({ id: 'b' }, 'token-b');
  await assert.rejects(refresh(), SessionScopeError); assert.equal(calls.length, 1);
  firstGate.resolve(Response.json(makeSession())); await assert.rejects(old, SessionScopeError);
  await assert.rejects(refresh(), SessionScopeError); assert.equal(calls.length, 1);
  login({ id: 'b' }, 'token-b'); const next = refresh(); await tick(); const shared = refresh(); await tick(); assert.equal(calls.length, 2);
  nextGate.resolve(Response.json(makeSession({ id: 'b' }, 'b-renewed'))); const values = await Promise.all([next, shared]); assert.equal(values[0], values[1]); assert.equal(auth.get()?.accessToken, 'b-renewed');
});

for (const change of [{ id: 'b' }, { tenantId: 'poyraz' }, { role: 'Customer' as const }]) test('refresh identity mismatch fails closed '+JSON.stringify(change), async () => {
  login(); const calls = stub(call => call.url === '/api/auth/refresh' ? Response.json(makeSession(change, 'foreign')) : expired());
  await assert.rejects(api('/tickets', 'POST', { title: 'Original' }), SessionScopeError); assert.equal(auth.get(), null); assert.equal(calls.length, 2); assert.equal(calls[0].token, 'Bearer token-a'); assert.equal(calls[0].body, '{"title":"Original"}');
  await assert.rejects(refresh(), SessionScopeError); assert.equal(calls.length, 2);
});

for (const status of [200, 400]) test('session checked after async JSON parse '+status, async () => {
  login(); const gate = deferred<unknown>(); const started = deferred<void>();
  const response = Response.json({}, { status }); response.json = () => { started.resolve(); return gate.promise; };
  const calls = stub(() => response); const pending = api('/tickets'); await started.promise; login({ id: 'b' }); gate.resolve({ title: 'Old', value: 'old' }); await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1);
});

test('refresh JSON parse cannot publish after login', async () => {
  login(); const gate = deferred<unknown>(); const started = deferred<void>(); const response = Response.json({}); response.json = () => { started.resolve(); return gate.promise; };
  const calls = stub(() => response); const pending = refresh(); await started.promise; const next = login({ id: 'b' }); gate.resolve(makeSession()); await assert.rejects(pending, SessionScopeError); assert.equal(auth.get(), next); assert.equal(calls.length, 1);
});

test('old network failure becomes scope error and is not retried by QueryClient', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); let attempts = 0;
  const client = new QueryClient({ defaultOptions: { queries: { retry: retryQuery, retryDelay: 0 } } });
  try { const pending = client.fetchQuery({ queryKey: ['scope-test'], queryFn: () => { attempts++; return api('/tickets'); } }); login({ id: 'b' }); gate.reject(new TypeError('Network')); await assert.rejects(pending, SessionScopeError); assert.equal(attempts, 1); assert.equal(calls.length, 1); } finally { client.clear(); }
});

test('query retry policy keeps one retry for ordinary errors', async () => {
  let attempts = 0; const client = new QueryClient({ defaultOptions: { queries: { retry: retryQuery, retryDelay: 0 } } });
  try { assert.equal(await client.fetchQuery({ queryKey: ['ordinary'], queryFn: () => { if (++attempts === 1) throw new Error('Temporary'); return 'ok'; } }), 'ok'); assert.equal(attempts, 2); assert.equal(retryQuery(0, new SessionScopeError()), false); } finally { client.clear(); }
});

test('initial null-session bootstrap is single-flight and establishes session', async () => {
  auth.set(null); const before = auth.scope(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const first = refresh(); const second = refresh(); await tick(); assert.equal(calls.length, 1); gate.resolve(Response.json(makeSession())); const results = await Promise.all([first, second]); assert.equal(results[0], results[1]); assert.equal(auth.get()?.user.id, user.id); assert.equal(auth.isCurrent(before), false); assert.equal(calls[0].token, null); assert.equal(calls[0].body, undefined);
});

test('bootstrap without cookie stays logged out', async () => { auth.set(null); const calls = stub(() => expired()); assert.equal(await refresh(), null); assert.equal(auth.get(), null); assert.equal(calls.length, 1); });

test('refresh network failure ends local session and blocks recovery', async () => { login(); const calls = stub(() => { throw new TypeError('Network'); }); await assert.rejects(refresh(), RefreshError); assert.equal(auth.get(), null); assert.equal(authTransitions.get().phase, 'blocked'); assert.equal(calls.length, 1); });

test('204 and ProblemDetails remain compatible', async () => {
  login(); const calls = stub((_, index) => index === 1 ? new Response(null, { status: 204 }) : Response.json({ title: 'Forbidden' }, { status: 403 }));
  assert.equal(await api('/tickets/id/watch', 'DELETE'), undefined); await assert.rejects(api('/tickets'), error => error instanceof ApiError && error.status === 403 && error.message === 'Forbidden'); assert.equal(calls.length, 2); assert.equal(calls[0].body, undefined);
});

test('auth login remains explicit and never triggers 401 refresh', async () => {
  auth.set(null); const calls = stub(() => expired()); await assert.rejects(loginSession({ email: 'test@example.test' }), error => error instanceof ApiError && !(error instanceof SessionScopeError) && error.status === 401); assert.equal(calls.length, 1); assert.equal(calls[0].body, '{"email":"test@example.test"}');
});

test('guard callback prevents fetch and still runs after JSON parsing', async () => {
  login(); let guards = 0; const calls = stub(() => Response.json({ ok: true })); await assert.rejects(api('/tickets', 'GET', undefined, true, () => { throw new SessionScopeError(); }), SessionScopeError); assert.equal(calls.length, 0);
  await api('/tickets', 'GET', undefined, true, () => { guards++; }); assert.equal(guards, 3); assert.equal(calls.length, 1);
});

test('internal note started by old staff cannot replay under new staff', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = createInternalNote(user, '00000000-0000-0000-0000-000000000001', ' Private '); login({ id: 'b' }, 'token-b'); gate.resolve(expired()); await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1); assert.equal(calls[0].body, '{"body":"Private"}'); assert.equal(calls[0].token, 'Bearer token-a');
});

test('stale explicit refresh scope is rejected before fetch', async () => {
  login(); const scope = auth.scope(); login(); const calls = stub(() => Response.json(makeSession())); await assert.rejects(refresh(scope), SessionScopeError); assert.equal(calls.length, 0);
});

test('logout during null bootstrap invalidates generation even though both sessions are null', async () => {
  auth.set(null); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = refresh(); await tick(); auth.set(null); gate.resolve(Response.json(makeSession())); await assert.rejects(pending, SessionScopeError); assert.equal(auth.get(), null); assert.equal(calls.length, 1);
});

test('old refresh network failure cannot clear a new login', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = refresh(); await tick(); const next = login({ id: 'b' }); gate.reject(new TypeError('Network')); await assert.rejects(pending, SessionScopeError); assert.equal(auth.get(), next); assert.equal(calls.length, 1);
});

test('changed session rejects a delayed 204 response', async () => {
  login(); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = api('/tickets/id/watch', 'DELETE'); login({ id: 'b' }); gate.resolve(new Response(null, { status: 204 })); await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1); assert.equal(calls[0].body, undefined);
});

test('failed retried API request cannot cause a second refresh loop', async () => {
  login(); const calls = stub(call => call.url === '/api/auth/refresh' ? Response.json(makeSession({}, 'renewed')) : expired());
  await assert.rejects(api('/tickets', 'PUT', { title: 'Original' }), error => error instanceof ApiError && error.status === 401);
  assert.equal(calls.length, 3); assert.deepEqual(calls.filter(c => c.url === '/api/tickets').map(c => [c.token, c.body]), [['Bearer token-a', '{"title":"Original"}'], ['Bearer renewed', '{"title":"Original"}']]);
});

test('JSON parse rejection from an old session becomes a non-retryable scope error', async () => {
  login(); const gate = deferred<unknown>(); const started = deferred<void>(); const response = Response.json({}); response.json = () => { started.resolve(); return gate.promise; }; const calls = stub(() => response);
  const pending = api('/tickets'); await started.promise; login({ id: 'b' }); gate.reject(new SyntaxError('Old body')); await assert.rejects(pending, SessionScopeError); assert.equal(calls.length, 1);
});
