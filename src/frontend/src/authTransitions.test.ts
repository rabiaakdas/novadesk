import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { api, auth, authTransitions, loginSession, logoutSession, refresh, subscribeSessionCache, retryQuery,
  ApiError, SessionScopeError, AUTH_TRANSITION_TIMEOUT_MS, type Session, type User } from './api.ts';

import { captureMutation, sessionMutationOptions } from './sessionMutation.ts';

const user: User = { id: 'a', tenantId: 'atlas', role: 'SupportAgent', displayName: 'Agent', email: 'agent@example.test' };
const session = (changes: Partial<User> = {}, token = 'token-a'): Session => ({ user: { ...user, ...changes }, accessToken: token, expiresAt: '2099-01-01T00:00:00Z' });
const ok = () => new Response(null, { status: 204 });
function deferred<T>() { let resolve!: (value: T) => void; let reject!: (error: Error) => void; const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
const tick = () => new Promise<void>(resolve => setImmediate(resolve));
const originalFetch = globalThis.fetch;
type Call = { url: string; method?: string; body?: BodyInit | null; token: string | null };
function stub(handler: (call: Call, index: number) => Response | Promise<Response>) {
  const calls: Call[] = [];
  globalThis.fetch = async (url, init) => {
    assert.equal(init?.credentials, 'include');
    const call = { url: String(url), method: init?.method, body: init?.body, token: new Headers(init?.headers).get('Authorization') };
    calls.push(call); return handler(call, calls.length);
  };
  return calls;
}
afterEach(async () => { globalThis.fetch = async () => ok(); await logoutSession(); globalThis.fetch = originalFetch; });

test('normal logout clears session and real QueryClient through generation subscription only after confirmed response', async () => {
  auth.set(session()); const client = new QueryClient(); const stop = subscribeSessionCache(() => client.clear());
  const gate = deferred<Response>(); const calls = stub(() => gate.promise); const initial = auth.scope();
  client.setQueryData(['private'], 'old'); const pending = logoutSession();
  assert.equal(auth.isCurrent(initial), false); assert.equal(client.getQueryData(['private']), undefined);
  assert.equal(auth.get()?.user.id, 'a'); assert.equal(authTransitions.get().phase, 'logout');
  await tick(); assert.deepEqual(calls, [{ url: '/api/auth/logout', method: 'POST', body: undefined, token: null }]);
  gate.resolve(ok()); await pending; assert.equal(auth.get(), null); assert.equal(authTransitions.get().phase, 'idle'); stop(); client.clear();
});

for (const count of [2, 8]) test(`concurrent ${count} logout calls share operation and one fetch`, async () => {
  auth.set(session()); const gate = deferred<Response>(); const calls = stub(() => gate.promise);
  const pending = Array.from({ length: count }, () => logoutSession());
  for (const promise of pending) assert.equal(promise, pending[0]);
  await tick(); assert.equal(calls.length, 1); gate.resolve(ok()); await Promise.all(pending); assert.equal(auth.get(), null);
});

for (const action of ['login', 'refresh', 'GET', 'POST', 'PUT', 'DELETE']) test(`logout blocks new ${action} without fetch or body replay`, async () => {
  auth.set(session()); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = logoutSession();
  const attempt = action === 'login' ? loginSession({ email: 'other@example.test' }) : action === 'refresh' ? refresh() : api('/tickets/id', action, action === 'GET' ? undefined : { title: 'old' });
  await assert.rejects(attempt, SessionScopeError); await tick(); assert.equal(calls.length, 1); assert.equal(calls[0].body, undefined);
  gate.resolve(ok()); await pending;
});

test('logout waits for refresh transport and rejects its late publication before sending logout', async () => {
  auth.set(session()); const gate = deferred<Response>(); const calls = stub(call => call.url.endsWith('/refresh') ? gate.promise : ok());
  const renewing = refresh(); const rejected = assert.rejects(renewing, SessionScopeError); await tick(); const pending = logoutSession();
  await tick(); assert.equal(calls.length, 1); assert.equal(auth.get()?.accessToken, 'token-a');
  gate.resolve(Response.json(session({}, 'late-token'))); await rejected; await pending;
  assert.deepEqual(calls.map(c => c.url), ['/api/auth/refresh', '/api/auth/logout']); assert.equal(auth.get(), null);
});

test('logout invalidates an API awaiting refresh and never retries its old POST', async () => {
  auth.set(session()); const gate = deferred<Response>();
  const calls = stub(call => call.url.endsWith('/refresh') ? gate.promise : call.url.endsWith('/logout') ? ok() : new Response(null, { status: 401 }));
  const request = api('/tickets', 'POST', { title: 'original' }); const rejected = assert.rejects(request, SessionScopeError); await tick();
  const pending = logoutSession(); gate.resolve(Response.json(session({}, 'late'))); await rejected; await pending;
  assert.equal(calls.length, 3); assert.equal(calls[0].token, 'Bearer token-a'); assert.equal(calls[0].body, '{"title":"original"}');
});

for (const change of [{ id: 'b' }, {}, { tenantId: 'poyraz' }, { role: 'Admin' as const }]) test('old logout cannot clear replacement identity/cache '+JSON.stringify(change), async () => {
  auth.set(session()); const client = new QueryClient(); const stop = subscribeSessionCache(() => client.clear());
  const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = logoutSession(); const rejected = assert.rejects(pending, SessionScopeError); await tick();
  auth.set(null); const newer = session(change, 'new-token'); auth.set(newer); client.setQueryData(['private'], 'new-user'); const scope = auth.scope();
  gate.resolve(ok()); await rejected;
  assert.equal(auth.get(), newer); assert.equal(auth.isCurrent(scope), true); assert.equal(client.getQueryData(['private']), 'new-user');
  assert.equal(calls.length, 1); stop(); client.clear();
});

test('stale operation error cannot publish error into replacement session', async () => {
  auth.set(session()); const gate = deferred<Response>(); stub(() => gate.promise); const pending = logoutSession(); const rejected = assert.rejects(pending, SessionScopeError);
  await tick(); auth.set(session({ id: 'b' })); gate.resolve(new Response(null, { status: 500 })); await rejected;
  assert.equal(authTransitions.get().error, null); assert.equal(auth.get()?.user.id, 'b');
});

test('old finally does not clear a new operation started by auth publication', async () => {
  auth.set(session()); const loginGate = deferred<Response>(); const calls = stub(call => call.url.endsWith('/login') ? loginGate.promise : ok());
  let next: Promise<void> | undefined; let started = false;
  const stop = auth.subscribe(value => { if (!value && !started) { started = true; next = loginSession({ tenant: 'atlas', email: 'agent@example.test', password: 'synthetic' }); } });
  await logoutSession(); stop(); await tick(); assert.equal(authTransitions.get().phase, 'login'); assert.equal(calls.length, 2);
  loginGate.resolve(Response.json(session())); await next; assert.equal(authTransitions.get().phase, 'idle');
});

for (const status of [401, 403, 429, 500, 200]) test(`logout HTTP ${status} is not revocation success; retry is safe`, async () => {
  auth.set(session()); const calls = stub((_, index) => index === 1 ? new Response(null, { status }) : ok()); const scope = auth.scope();
  await assert.rejects(logoutSession(), error => error instanceof ApiError && error.status === status);
  assert.equal(authTransitions.get().phase, 'blocked'); assert.match(authTransitions.get().error!.message, new RegExp(String(status)));
  assert.equal(auth.get()?.user.id, 'a'); assert.equal(auth.isCurrent(scope), false);
  await assert.rejects(api('/tickets'), SessionScopeError); await assert.rejects(loginSession({}), SessionScopeError); await assert.rejects(refresh(), SessionScopeError);
  assert.equal(calls.length, 1); await logoutSession(); assert.equal(calls.length, 2); assert.equal(auth.get(), null);
});

for (const error of [new TypeError('Network'), new DOMException('Timeout', 'TimeoutError')]) test(`logout ${error.name} blocks protected work until confirmed retry`, async () => {
  auth.set(session()); const calls = stub((_, index) => { if (index === 1) throw error; return ok(); });
  await assert.rejects(logoutSession(), error); assert.equal(authTransitions.get().phase, 'blocked'); assert.match(authTransitions.get().error!.message, /kesin değildir/);
  await assert.rejects(loginSession({}), SessionScopeError); await assert.rejects(api('/tickets'), SessionScopeError); assert.equal(calls.length, 1);
  await logoutSession(); assert.equal(auth.get(), null); assert.equal(calls.length, 2);
});

test('timeout warning retains transport ownership: no parallel retry or login; late 204 is confirmed', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); auth.set(session()); const gate = deferred<Response>(); const calls = stub(() => gate.promise);
  const pending = logoutSession(); await tick(); t.mock.timers.tick(AUTH_TRANSITION_TIMEOUT_MS);
  assert.match(authTransitions.get().error!.message, /zaman aşımı/); assert.equal(authTransitions.get().phase, 'logout');
  assert.equal(logoutSession(), pending); await assert.rejects(loginSession({}), SessionScopeError); assert.equal(calls.length, 1);
  gate.resolve(ok()); await pending; assert.equal(auth.get(), null); assert.equal(authTransitions.get().error, null);
});

test('timeout also covers waiting for a prior refresh without deadlock', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] }); auth.set(session()); const gate = deferred<Response>(); const calls = stub(call => call.url.endsWith('/refresh') ? gate.promise : ok());
  const renewing = refresh(); const rejected = assert.rejects(renewing, SessionScopeError); await tick(); const pending = logoutSession();
  t.mock.timers.tick(AUTH_TRANSITION_TIMEOUT_MS); assert.match(authTransitions.get().error!.message, /bekleniyor/); assert.equal(calls.length, 1);
  gate.resolve(Response.json(session())); await rejected; await pending; assert.equal(calls.length, 2);
});

test('confirmed logout permits fresh login and captures credential body before asynchronous dispatch', async () => {
  auth.set(session()); const credentials = { tenant: 'atlas', email: 'agent@example.test', password: 'synthetic' };
  const calls = stub(call => call.url.endsWith('/logout') ? ok() : Response.json(session())); const old = auth.scope();
  await logoutSession(); const pending = loginSession(credentials); credentials.email = 'changed@example.test'; await pending;
  assert.equal(auth.isCurrent(old), false); assert.equal(auth.get()?.user.id, 'a'); assert.equal(calls.length, 2);
  assert.equal(calls[1].body, '{"tenant":"atlas","email":"agent@example.test","password":"synthetic"}'); assert.equal(calls[1].token, null);
});

test('login blocks parallel login, logout and protected calls until completed', async () => {
  auth.set(null); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = loginSession({});
  await assert.rejects(loginSession({}), SessionScopeError); await assert.rejects(logoutSession(), SessionScopeError); await assert.rejects(api('/tickets'), SessionScopeError);
  gate.resolve(Response.json(session())); await pending; assert.equal(calls.length, 1);
});

test('failed login preserves retry without claiming revocation', async () => {
  auth.set(null); const calls = stub((_, index) => index === 1 ? Response.json({ title: 'Giriş hatalı' }, { status: 401 }) : Response.json(session()));
  await assert.rejects(loginSession({}), ApiError); assert.equal(authTransitions.get().phase, 'idle'); assert.equal(authTransitions.get().error!.message, 'Giriş hatalı');
  await loginSession({}); assert.equal(auth.get()?.user.id, 'a'); assert.equal(calls.length, 2);
});

test('login awaiting refresh fails closed if that transport fails; logout remains recovery path', async () => {
  auth.set(null); const gate = deferred<Response>(); const calls = stub(call => call.url.endsWith('/refresh') ? gate.promise : ok());
  const renewing = refresh(); const rejected = assert.rejects(renewing, SessionScopeError); await tick(); const pending = loginSession({}); const loginRejected = assert.rejects(pending);
  gate.reject(new TypeError('Network')); await rejected; await loginRejected; assert.equal(calls.length, 1); assert.equal(authTransitions.get().phase, 'blocked');
  await logoutSession(); assert.equal(calls.length, 2);
});

test('login JSON parse cannot publish over a replacement generation', async () => {
  auth.set(null); const gate = deferred<unknown>(); const parsing = deferred<void>(); const response = Response.json({}); response.json = () => { parsing.resolve(); return gate.promise; };
  stub(() => response); const pending = loginSession({}); const rejected = assert.rejects(pending, SessionScopeError); await parsing.promise;
  const newer = session({ id: 'b' }); auth.set(newer); gate.resolve(session()); await rejected; assert.equal(auth.get(), newer);
});

test('scope errors from blocked API are not retried by real QueryClient', async () => {
  auth.set(session()); const gate = deferred<Response>(); const calls = stub(() => gate.promise); const pending = logoutSession();
  const client = new QueryClient({ defaultOptions: { queries: { retry: retryQuery, retryDelay: 0 } } }); let attempts = 0;
  await assert.rejects(client.fetchQuery({ queryKey: ['blocked'], queryFn: () => { attempts++; return api('/tickets'); } }), SessionScopeError);
  assert.equal(attempts, 1); assert.equal(calls.length, 1); gate.resolve(ok()); await pending; client.clear();
});

test('normal refresh preserves generation and cache subscription', async () => {
  auth.set(session()); const client = new QueryClient(); const stop = subscribeSessionCache(() => client.clear()); client.setQueryData(['private'], 'kept'); const scope = auth.scope();
  stub(() => Response.json(session({}, 'renewed'))); await refresh(); assert.equal(auth.isCurrent(scope), true); assert.equal(client.getQueryData(['private']), 'kept'); stop(); client.clear();
});

test('production login/logout use coordinator and central state; no trailing auth/cache effects', () => {
  const source = readFileSync(new URL('./main.tsx', import.meta.url), 'utf8');
  assert.match(source, /await loginSession/); assert.match(source, /void logoutSession/); assert.match(source, /disabled=\{logoutPending\}/);
  assert.match(source, /subscribeSessionCache\(\(\) => queryClient.clear\(\)\)/);
  assert.doesNotMatch(source, /api(?:<Session>)?\('\/auth\/(login|logout)/); assert.doesNotMatch(source, /auth.set\(/);
});


test('login serializes after bootstrap refresh without publishing its old result', async () => {
  auth.set(null); const gate = deferred<Response>(); const calls = stub(call => call.url.endsWith('/refresh') ? gate.promise : Response.json(session({ id: 'b' }, 'new')));
  const pendingRefresh = refresh(); const rejected = assert.rejects(pendingRefresh, SessionScopeError); await tick();
  const pendingLogin = loginSession({ email: 'b@example.test' }); await tick(); assert.equal(calls.length, 1);
  gate.resolve(Response.json(session())); await rejected; await pendingLogin;
  assert.deepEqual(calls.map(c => c.url), ['/api/auth/refresh', '/api/auth/login']); assert.equal(auth.get()?.user.id, 'b');
});

test('logout generation invalidates a real ND-016 mutation callback but still performs local cleanup', async () => {
  auth.set(session()); const client = new QueryClient(); const gate = deferred<void>(); let effects = 0; let cleaned = 0;
  const operation = captureMutation({ mutationFn: async () => { await gate.promise; return 'saved'; },
    onSuccess: () => { effects++; client.setQueryData(['private'], 'stale'); },
    onError: () => { effects++; }, onSettled: () => { effects++; }, cleanup: () => { cleaned++; },
  }, undefined);
  const observer = new MutationObserver(client, sessionMutationOptions<string, undefined>());
  const pending = observer.mutate(operation); const rejected = assert.rejects(pending, SessionScopeError); await tick();
  stub(() => ok()); await logoutSession(); auth.set(session({ id: 'b' })); client.setQueryData(['private'], 'new');
  gate.resolve(); await rejected; assert.equal(effects, 0); assert.equal(cleaned, 1); assert.equal(client.getQueryData(['private']), 'new'); client.clear();
});
