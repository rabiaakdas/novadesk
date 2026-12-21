import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import { api, auth, authTransitions, loginSession, logoutSession, refresh, SessionScopeError, subscribeSessionCache, subscribeSessionChanges, type SessionChange, type Session } from './api.ts';
import { connectSessionBroadcast } from './sessionBroadcast.ts';
import { captureMutation, sessionMutationOptions } from './sessionMutation.ts';
import { isCurrentWatchScope, watchScope } from './watchlist.ts';

const value: Session = { accessToken: 'private-token', expiresAt: '2099-01-01T00:00:00Z', user: { id: 'user', tenantId: 'tenant', role: 'Admin', email: 'private@example.test', displayName: 'Private' } };
const remote = '12345678-1234-1234-1234-123456789abc';
class Port {
  onmessage: ((event: MessageEvent) => void) | null = null;
  sent: unknown[] = [];
  closed = false;
  postMessage(message: unknown) { this.sent.push(message); }
  close() { this.closed = true; }
  deliver(message: unknown) { this.onmessage?.({ data: message } as MessageEvent); }
  change(sequence = 1, change: SessionChange = 'login') { this.deliver({ version: 1, source: remote, sequence, change }); }
}
const cleanups: (() => void)[] = [];
function connect(port = new Port()) { cleanups.push(connectSessionBroadcast(() => port)); return port; }
function deferred<T>() { let resolve!: (value: T) => void; const promise = new Promise<T>(yes => { resolve = yes; }); return { promise, resolve }; }
const tick = () => new Promise<void>(resolve => setImmediate(resolve));
const originalFetch = globalThis.fetch;
afterEach(async () => {
  cleanups.splice(0).forEach(stop => stop());
  globalThis.fetch = async () => new Response(null, { status: 204 });
  await logoutSession(); globalThis.fetch = originalFetch;
});

test('confirmed login/logout and explicit identity changes broadcast only an opaque versioned notice', async () => {
  const port = connect(); const gate = deferred<Response>();
  globalThis.fetch = async () => gate.promise;
  const pending = loginSession({ password: 'private-password' }); await tick(); assert.equal(port.sent.length, 0);
  gate.resolve(Response.json(value)); await pending;
  auth.set(value); // Same-user relogin still changes generation.
  globalThis.fetch = async () => new Response(null, { status: 204 }); await logoutSession();
  assert.deepEqual(port.sent.map(m => (m as { change: string }).change), ['login', 'session-changed', 'logout']);
  for (const item of port.sent) assert.deepEqual(Object.keys(item as object).sort(), ['change', 'sequence', 'source', 'version']);
  assert.doesNotMatch(JSON.stringify(port.sent), /private|accessToken|cookie|password|tenant|user/i);
});

test('failed login/logout do not broadcast success', async () => {
  const port = connect(); globalThis.fetch = async () => new Response(null, { status: 401 });
  await assert.rejects(loginSession({})); await assert.rejects(logoutSession()); assert.equal(port.sent.length, 0);
});

test('normal refresh and cookie bootstrap do not broadcast and cause tab ping-pong', async () => {
  auth.set(null); const port = connect(); globalThis.fetch = async () => Response.json(value);
  await refresh(); const scope = auth.scope(); await refresh(); assert.equal(auth.isCurrent(scope), true); assert.equal(port.sent.length, 0);
});

test('refresh session expiration broadcasts a session change', async () => {
  auth.set(value); const port = connect(); globalThis.fetch = async () => new Response(null, { status: 401 });
  await refresh(); assert.equal(port.sent.length, 1); assert.equal(auth.get(), null);
});

for (const event of ['login', 'logout', 'session-changed'] as const) test(`remote ${event} clears real QueryClient, session and Watchlist scope without echo or fetch`, () => {
  auth.set(value); const port = connect(); const client = new QueryClient(); cleanups.push(subscribeSessionCache(() => client.clear()));
  client.setQueryData(['private'], 'secret'); const scope = auth.scope(); const watch = watchScope(value.user);
  globalThis.fetch = async () => { assert.fail('remote event must not send requests'); };
  port.change(1, event); assert.equal(auth.get(), null); assert.equal(auth.isCurrent(scope), false); assert.equal(isCurrentWatchScope(watch), false);
  assert.equal(client.getQueryData(['private']), undefined); assert.equal(port.sent.length, 0); client.clear();
});

test('duplicate, reordered, own, malformed and unsupported notices have no additional effects', () => {
  auth.set(value); const port = connect(); auth.set(value); const own = port.sent[0];
  port.change(2); const scope = auth.scope();
  port.change(2); port.change(1); port.deliver(own);
  for (const bad of [null, {}, { version: 2, source: remote, sequence: 3, change: 'login' }, { version: 1, source: remote, sequence: 3, change: 'refresh' }, { version: 1, source: remote, sequence: 3, change: 'login', token: 'forbidden' }, { version: 1, source: remote, sequence: -1, change: 'login' }]) port.deliver(bad);
  assert.equal(auth.isCurrent(scope), true); port.change(3); assert.equal(auth.isCurrent(scope), false);
});

test('two channel peers exchange one notification without broadcast loops', () => {
  const first = new Port(); const second = new Port(); let publish: ((change: SessionChange) => void) | undefined; let receives = 0;
  cleanups.push(connectSessionBroadcast(() => first, () => { receives++; }, listener => { publish = listener; return () => {}; }));
  cleanups.push(connectSessionBroadcast(() => second, () => { receives++; }, () => () => {}));
  publish?.('logout'); second.deliver(first.sent[0]); second.deliver(first.sent[0]);
  assert.equal(receives, 1); assert.equal(second.sent.length, 0);
});

test('unsupported/throwing BroadcastChannel preserves local authentication; disposal detaches listeners', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'BroadcastChannel')!;
  Object.defineProperty(globalThis, 'BroadcastChannel', { configurable: true, value: undefined });
  try { connectSessionBroadcast()(); } finally { Object.defineProperty(globalThis, 'BroadcastChannel', descriptor); }
  connectSessionBroadcast(() => { throw new Error('unavailable'); })();
  const port = new Port(); const stop = connectSessionBroadcast(() => port); stop(); stop(); auth.set(value);
  assert.equal(auth.get(), value); assert.equal(port.sent.length, 0); assert.equal(port.closed, true); assert.equal(port.onmessage, null);
});

test('postMessage failure cannot break confirmed local login', async () => {
  const port = new Port(); port.postMessage = () => { throw new Error('closed channel'); }; connect(port);
  globalThis.fetch = async () => Response.json(value); await loginSession({}); assert.equal(auth.get()?.accessToken, value.accessToken);
});

for (const method of ['GET', 'POST', 'PUT', 'DELETE']) test(`remote invalidation prevents late ${method} 401 retry with shared cookies`, async () => {
  auth.set(value); const port = connect(); const gate = deferred<Response>(); let calls = 0;
  globalThis.fetch = async (_url, init) => { calls++; assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer private-token'); return gate.promise; };
  const pending = api('/tickets', method, method === 'GET' ? undefined : { title: 'old' }); const rejected = assert.rejects(pending, SessionScopeError);
  port.change(); gate.resolve(new Response(null, { status: 401 })); await rejected; assert.equal(calls, 1);
});

for (const kind of ['login', 'logout', 'refresh', 'bootstrap'] as const) test(`remote event fences pending ${kind}, late publication and old cleanup`, async () => {
  auth.set(kind === 'bootstrap' || kind === 'login' ? null : value); const port = connect(); const gate = deferred<Response>(); let calls = 0;
  globalThis.fetch = async () => { calls++; return gate.promise; };
  const pending = kind === 'login' ? loginSession({}) : kind === 'logout' ? logoutSession() : refresh();
  const rejected = assert.rejects(pending, SessionScopeError); await tick(); port.change();
  assert.equal(authTransitions.get().phase, 'blocked');
  await assert.rejects(loginSession({}), SessionScopeError); await assert.rejects(refresh(), SessionScopeError); await assert.rejects(api('/tickets'), SessionScopeError);
  gate.resolve(kind === 'logout' ? new Response(null, { status: 204 }) : Response.json(value)); await rejected;
  assert.equal(calls, 1); assert.equal(auth.get(), null); assert.equal(authTransitions.get().phase, 'blocked'); assert.equal(port.sent.length, 0);
  await assert.rejects(loginSession({}), SessionScopeError);
});

test('remote event during login JSON parsing prevents publication', async () => {
  auth.set(null); const port = connect(); const gate = deferred<unknown>(); const parsing = deferred<void>();
  const response = Response.json(value); response.json = () => { parsing.resolve(); return gate.promise; };
  globalThis.fetch = async () => response; const pending = loginSession({}); const rejected = assert.rejects(pending, SessionScopeError);
  await parsing.promise; port.change(); gate.resolve(value); await rejected; assert.equal(auth.get(), null); assert.equal(authTransitions.get().phase, 'blocked');
});

test('remote event invalidates real mutation callbacks even after QueryClient.clear', async () => {
  auth.set(value); const port = connect(); const client = new QueryClient(); cleanups.push(subscribeSessionCache(() => client.clear()));
  const gate = deferred<void>(); let effects = 0; let cleanup = 0;
  const observer = new MutationObserver(client, sessionMutationOptions<void, null>());
  const operation = captureMutation({ mutationFn: () => gate.promise, onSuccess: () => { effects++; client.setQueryData(['private'], 'stale'); }, onError: () => { effects++; }, cleanup: () => { cleanup++; } }, null);
  const pending = observer.mutate(operation); const rejected = assert.rejects(pending, SessionScopeError); await tick();
  port.change(); gate.resolve(); await rejected; assert.equal(effects, 0); assert.equal(cleanup, 1); assert.equal(client.getQueryData(['private']), undefined); client.clear();
});

test('same-user explicit login after remote invalidation cannot revive prior generation', async () => {
  auth.set(value); const port = connect(); const old = auth.scope(); port.change();
  globalThis.fetch = async () => Response.json(value); await loginSession({});
  assert.equal(auth.isCurrent(old), false); assert.equal(auth.get()?.user.id, value.user.id); assert.equal(authTransitions.get().phase, 'idle');
});

test('remote notification does not clear an existing blocked logout safety state', async () => {
  auth.set(value); const port = connect(); globalThis.fetch = async () => new Response(null, { status: 500 });
  await assert.rejects(logoutSession()); port.change(); assert.equal(authTransitions.get().phase, 'blocked'); await assert.rejects(loginSession({}), SessionScopeError);
});

test('production session events can be unsubscribed without affecting auth subscribers', () => {
  let changes = 0; const stop = subscribeSessionChanges(() => { changes++; }); stop(); auth.set(value); assert.equal(changes, 0);
});

for (const scenario of ['missing crypto', 'missing randomUUID', 'throwing randomUUID', 'throwing close'] as const)
  test(`UUID initialization failure (${scenario}) closes channel without subscribing or breaking local auth`, async () => {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'crypto')!;
    const port = new Port(); let closeCalls = 0; let subscriptions = 0; let receives = 0;
    port.close = () => { closeCalls++; port.closed = true; if (scenario === 'throwing close') throw new Error('close failed'); };
    const unavailableCrypto = scenario === 'missing crypto' ? undefined
      : scenario === 'missing randomUUID' ? {}
      : { randomUUID: () => { throw new Error('UUID unavailable'); } };
    Object.defineProperty(globalThis, 'crypto', { configurable: true, value: unavailableCrypto });
    try {
      const scope = auth.scope();
      const stop = connectSessionBroadcast(() => port, () => { receives++; }, () => { subscriptions++; return () => {}; });
      assert.equal(closeCalls, 1); assert.equal(port.closed, true); assert.equal(subscriptions, 0);
      assert.equal(port.onmessage, null); assert.equal(auth.isCurrent(scope), true);
      port.change(); assert.equal(receives, 0); stop(); stop(); assert.equal(closeCalls, 1);
      const calls: string[] = [];
      globalThis.fetch = async url => {
        calls.push(String(url));
        return String(url).endsWith('/logout') ? new Response(null, { status: 204 }) : Response.json(value);
      };
      await loginSession({}); assert.equal(auth.get()?.accessToken, value.accessToken);
      await refresh(); await logoutSession(); assert.equal(auth.get(), null);
      assert.deepEqual(calls, ['/api/auth/login', '/api/auth/refresh', '/api/auth/logout']);
      assert.equal(port.sent.length, 0);
    } finally { Object.defineProperty(globalThis, 'crypto', descriptor); }
  });
