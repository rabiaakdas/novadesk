import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { api, auth, authTransitions, invalidateRemoteSession, loginSession, logoutSession, refresh, RefreshError,
  retryQuery, SessionScopeError, subscribeSessionCache, type RefreshFailure, type Session } from './api.ts';

const session: Session = { accessToken: 'synthetic-token', expiresAt: '2099-01-01T00:00:00Z',
  user: { id: 'a', tenantId: 'atlas', displayName: 'Agent', email: 'agent@example.test', role: 'Admin' } };
const originalFetch = globalThis.fetch;
const ok = () => new Response(null, { status: 204 });
function deferred<T>() { let resolve!: (v: T) => void; let reject!: (error: Error) => void; const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }
const tick = () => new Promise<void>(resolve => setImmediate(resolve));
afterEach(async () => { globalThis.fetch = async () => ok(); await logoutSession(); globalThis.fetch = originalFetch; });

const failures: [string, RefreshFailure, () => Response | Promise<Response>][] = [
  ['403', 'policy-rejection', () => Response.json({ title: 'raw-secret' }, { status: 403 })],
  ['429', 'rate-limit', () => new Response(null, { status: 429, headers: { 'Retry-After': '1' } })],
  ['500', 'server-error', () => Response.json({ title: 'raw-secret' }, { status: 500 })],
  ['503', 'server-error', () => new Response(null, { status: 503 })],
  ['network', 'transport-error', () => { throw new TypeError('raw-secret'); }],
  ['broken JSON', 'invalid-response', () => new Response('raw-secret', { status: 200 })],
  ['empty 204', 'invalid-response', ok],
];
for (const bootstrap of [true, false]) {
  for (const [label, kind, response] of failures) test(`${bootstrap ? 'bootstrap' : 'active'} ${label} blocks, clears cache, invalidates scope and never retries`, async () => {
    auth.set(bootstrap ? null : session); const scope = auth.scope(); const client = new QueryClient();
    const stop = subscribeSessionCache(() => client.clear()); client.setQueryData(['private'], 'old'); let calls = 0;
    globalThis.fetch = async (_url, init) => { calls++; assert.equal(init?.credentials, 'include'); return response(); };
    try {
      await assert.rejects(refresh(), error => error instanceof RefreshError && error.kind === kind);
      const state = authTransitions.get(); assert.equal(state.phase, 'blocked'); assert.equal(auth.get(), null);
      assert.equal(auth.isCurrent(scope), false); assert.equal(client.getQueryData(['private']), undefined);
      assert.match(state.error!.message, /Güvenli çıkışı/); assert.doesNotMatch(state.error!.message, /raw-secret|synthetic-token/);
      assert.equal(retryQuery(0, state.error!), false);
      await assert.rejects(api('/tickets', 'POST', { title: 'must not send' }), SessionScopeError);
      await assert.rejects(loginSession({}), SessionScopeError); await assert.rejects(refresh(), SessionScopeError); assert.equal(calls, 1);
    } finally { stop(); client.clear(); }
  });
  test(`${bootstrap ? 'bootstrap' : 'active'} 401 ends only the local session and permits explicit login`, async () => {
    auth.set(bootstrap ? null : session); const scope = auth.scope(); let calls = 0;
    globalThis.fetch = async () => { calls++; return calls === 1 ? new Response(null, { status: 401 }) : Response.json(session); };
    assert.equal(await refresh(), null); assert.equal(auth.get(), null); assert.equal(auth.isCurrent(scope), false);
    assert.equal(authTransitions.get().phase, 'idle'); const error = authTransitions.get().error;
    assert.ok(error instanceof RefreshError); assert.equal(error.kind, 'credential-rejection'); assert.equal(error.status, 401);
    assert.match(error.message, /iptal edildiği anlamına gelmez/); assert.equal(retryQuery(0, error), false);
    await loginSession({}); assert.equal(calls, 2); assert.equal(auth.get()?.user.id, 'a');
  });
}

const invalid: [string, unknown][] = [
  ['null', null], ['array', []], ['empty object', {}], ['boolean', false],
  ['token missing', { expiresAt: session.expiresAt, user: session.user }],
  ['token empty', { ...session, accessToken: ' ' }], ['token wrong type', { ...session, accessToken: 7 }],
  ['expiry empty', { ...session, expiresAt: '' }], ['expiry invalid', { ...session, expiresAt: 'not-a-date' }],
  ['user null', { ...session, user: null }], ['user array', { ...session, user: [] }],
  ...['id', 'tenantId', 'displayName', 'email'].map(field => [field+' missing', { ...session, user: { ...session.user, [field]: undefined } }] as [string, unknown]),
  ['role unknown', { ...session, user: { ...session.user, role: 'Owner' } }],
];
for (const [label, body] of invalid) test(`invalid schema ${label} is never published during bootstrap`, async () => {
  auth.set(null); let published = 0; const stop = auth.subscribe(value => { if (value) published++; });
  globalThis.fetch = async () => Response.json(body);
  try { await assert.rejects(refresh(), error => error instanceof RefreshError && error.kind === 'invalid-response'); assert.equal(published, 0); assert.equal(auth.get(), null); assert.equal(authTransitions.get().phase, 'blocked'); } finally { stop(); }
});

for (const status of [401, 403]) test(`logout ${status} cannot unlock ambiguous refresh; only 204 permits login`, async () => {
  auth.set(session); let calls = 0;
  globalThis.fetch = async () => { calls++; throw new TypeError('lost rotation response'); };
  await assert.rejects(refresh(), RefreshError);
  globalThis.fetch = async () => { calls++; return new Response(null, { status }); };
  await assert.rejects(logoutSession()); assert.equal(authTransitions.get().phase, 'blocked');
  await assert.rejects(loginSession({}), SessionScopeError); assert.equal(calls, 2);
  globalThis.fetch = async url => { calls++; return String(url).endsWith('/logout') ? ok() : Response.json(session); };
  await logoutSession(); assert.equal(authTransitions.get().phase, 'idle'); await loginSession({}); assert.equal(calls, 4);
});

test('simulated committed rotation with lost response fails closed with one shared fetch', async () => {
  auth.set(session); let rotations = 0; const gate = deferred<Response>();
  globalThis.fetch = async () => { rotations++; return gate.promise; };
  const a = refresh(); const b = refresh(); const rejected = Promise.all([assert.rejects(a, RefreshError), assert.rejects(b, RefreshError)]);
  await tick(); assert.equal(rotations, 1); gate.reject(new TypeError('response lost after simulated server write')); await rejected;
  assert.equal(authTransitions.get().phase, 'blocked'); await assert.rejects(refresh(), SessionScopeError); assert.equal(rotations, 1);
});

for (const outcome of ['401', '403', '500', 'network', 'invalid'] as const) test(`old refresh ${outcome} cannot overwrite replacement session or recovery state`, async () => {
  auth.set(session); const gate = deferred<Response>(); globalThis.fetch = async () => gate.promise;
  const pending = refresh(); const rejected = assert.rejects(pending, SessionScopeError); await tick();
  const next = { ...session, user: { ...session.user, id: 'b' } }; auth.set(next); const scope = auth.scope(); const transition = authTransitions.get();
  if (outcome === 'network') gate.reject(new TypeError('old failure'));
  else gate.resolve(outcome === 'invalid' ? Response.json({}) : new Response(null, { status: Number(outcome) }));
  await rejected; assert.equal(auth.get(), next); assert.equal(auth.isCurrent(scope), true); assert.equal(authTransitions.get(), transition);
});

test('old JSON failure preserves newer remote blocked state', async () => {
  auth.set(session); const gate = deferred<unknown>(); const started = deferred<void>(); const response = Response.json({});
  response.json = () => { started.resolve(); return gate.promise; }; globalThis.fetch = async () => response;
  const pending = refresh(); const rejected = assert.rejects(pending, SessionScopeError); await started.promise;
  invalidateRemoteSession(); const transition = authTransitions.get(); const scope = auth.scope();
  gate.reject(new SyntaxError('old invalid body')); await rejected;
  assert.equal(authTransitions.get(), transition); assert.equal(authTransitions.get().phase, 'blocked'); assert.equal(auth.isCurrent(scope), true);
});

for (const [label, , response] of failures) test(`real QueryClient does not retry refresh ${label}`, async () => {
  auth.set(session); let calls = 0;
  globalThis.fetch = async () => { calls++; return response(); };
  const client = new QueryClient({ defaultOptions: { queries: { retry: retryQuery, retryDelay: 0 } } });
  try { await assert.rejects(client.fetchQuery({ queryKey: ['refresh'], queryFn: () => refresh() }), RefreshError); assert.equal(calls, 1); }
  finally { client.clear(); }
});

test('API 401 followed by refresh 503 never replays original mutation', async () => {
  auth.set(session); const calls: { path: string; token: string | null; body: BodyInit | null | undefined }[] = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ path: String(url), token: new Headers(init?.headers).get('Authorization'), body: init?.body });
    return new Response(null, { status: String(url).endsWith('/refresh') ? 503 : 401 });
  };
  await assert.rejects(api('/tickets', 'POST', { title: 'original' }), RefreshError);
  assert.deepEqual(calls, [
    { path: '/api/tickets', token: 'Bearer synthetic-token', body: '{"title":"original"}' },
    { path: '/api/auth/refresh', token: null, body: undefined },
  ]);
});

test('late refresh 401 cannot bypass logout ownership or its rejection', async () => {
  auth.set(session); const gate = deferred<Response>(); let calls = 0;
  globalThis.fetch = async url => { calls++; return String(url).endsWith('/refresh') ? gate.promise : new Response(null, { status: 403 }); };
  const renewing = refresh(); const rejected = assert.rejects(renewing, SessionScopeError); await tick();
  const ending = logoutSession(); const logoutRejected = assert.rejects(ending);
  gate.resolve(new Response(null, { status: 401 })); await rejected; await logoutRejected;
  assert.equal(calls, 2); assert.equal(authTransitions.get().phase, 'blocked'); await assert.rejects(loginSession({}), SessionScopeError);
});

for (const expiresAt of ['1', '2099-01-01T00:00:00']) test(`active session rejects ambiguous expiry ${expiresAt}`, async () => {
  auth.set(session); globalThis.fetch = async () => Response.json({ ...session, expiresAt });
  await assert.rejects(refresh(), error => error instanceof RefreshError && error.kind === 'invalid-response');
  assert.equal(auth.get(), null); assert.equal(authTransitions.get().phase, 'blocked');
});
