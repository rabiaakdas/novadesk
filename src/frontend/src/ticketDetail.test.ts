import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryObserver } from '@tanstack/react-query';
import { api, ApiError, auth, ticketDetailQuery, type Role } from './api.ts';
import { applyHistoryFilters, emptyHistoryFilters, historyOptionsQuery, historyQuery } from './historyFilters.ts';
import { invalidateTagViews } from './tags.ts';

const detail = { ticket: { id: 'a', title: 'Talep', version: 'v1' }, comments: [{ id: 'c', body: 'Yorum' }], tags: [{ id: 'tag', name: 'Etiket' }], creator: 'Müşteri', history: [] };
for (const role of ['Customer', 'SupportAgent', 'Admin'] satisfies Role[]) test('optimized detail request and empty history for ' + role, async () => {
  const original = globalThis.fetch;
  auth.set({ accessToken: 'synthetic-test-token', expiresAt: '', user: { id: 'user', tenantId: 'tenant', email: 'test@example.test', displayName: 'Test', role } });
  try {
    globalThis.fetch = async (url, init) => {
      assert.equal(url, '/api/tickets/a?includeHistory=false');
      assert.equal(init?.method, 'GET'); assert.equal(init?.credentials, 'include');
      assert.equal(new Headers(init?.headers).get('Authorization'), 'Bearer synthetic-test-token');
      return Response.json(detail);
    };
    assert.deepEqual(await ticketDetailQuery('a').queryFn(), detail);
  } finally { globalThis.fetch = original; auth.set(null); }
});
test('detail, history, options and other ticket caches remain distinct', () => {
  const client = new QueryClient();
  try {
    const keys = [ticketDetailQuery('a').queryKey, ticketDetailQuery('b').queryKey, historyQuery('a', applyHistoryFilters(emptyHistoryFilters)).queryKey, historyOptionsQuery('a').queryKey];
    keys.forEach((key, i) => client.setQueryData(key, i));
    keys.forEach((key, i) => assert.equal(client.getQueryData(key), i));
    assert.deepEqual(ticketDetailQuery('a').queryKey, ['ticket', 'a']);
  } finally { client.clear(); }
});
for (const change of ['ticket mutation', 'tag mutation']) test(change + ' refreshes active detail and separate filtered history/options', async () => {
  const original = globalThis.fetch; const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  const history = historyQuery('a', { filters: { ...emptyHistoryFilters, action: 'Edited' }, page: 2 });
  const options = historyOptionsQuery('a'); let revision = 1; const requests: string[] = [];
  globalThis.fetch = async url => {
    requests.push(String(url));
    if (url === '/api/tickets/a?includeHistory=false') return Response.json({ ...detail, ticket: { ...detail.ticket, version: String(revision) } });
    if (url === '/api' + history.path) return Response.json({ items: [{ id: String(revision) }], totalCount: 21, page: 2, pageSize: 20 });
    if (url === '/api' + options.path) return Response.json({ actions: ['Edited'], fields: ['Title'], actors: [{ id: String(revision), displayName: 'Personel' }] });
    throw new Error('Unexpected request: ' + url);
  };
  const queries: { queryKey: readonly unknown[]; queryFn: () => Promise<unknown> }[] = [ticketDetailQuery('a'), { queryKey: history.queryKey, queryFn: () => api(history.path) }, { queryKey: options.queryKey, queryFn: () => api(options.path) }];
  const unsubscribers = queries.map(query => new QueryObserver(client, query).subscribe(() => {}));
  try {
    await Promise.all(queries.map(query => client.fetchQuery(query))); requests.length = 0; revision = 2;
    if (change === 'tag mutation') await invalidateTagViews(client);
    else await client.invalidateQueries({ queryKey: ['ticket', 'a'] });
    assert.deepEqual([...requests].sort(), ['/api/tickets/a?includeHistory=false', '/api' + history.path, '/api' + options.path].sort());
    assert.equal(client.getQueryData<{ ticket: { version: string } }>(ticketDetailQuery('a').queryKey)?.ticket.version, '2');
    assert.equal(client.getQueryData<{ items: { id: string }[] }>(history.queryKey)?.items[0].id, '2');
    assert.equal(client.getQueryData<{ actors: { id: string }[] }>(options.queryKey)?.actors[0].id, '2');
    assert.deepEqual(new URLSearchParams(history.path.split('?')[1]).getAll('action'), ['Edited']);
    assert.equal(new URLSearchParams(history.path.split('?')[1]).get('page'), '2');
  } finally { unsubscribers.forEach(unsubscribe => unsubscribe()); client.clear(); globalThis.fetch = original; }
});
test('optimized detail preserves resource access error', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ title: 'Talep bulunamadı.' }, { status: 404 });
    await assert.rejects(ticketDetailQuery('a').queryFn(), error => error instanceof ApiError && error.status === 404 && error.message === 'Talep bulunamadı.');
  } finally { globalThis.fetch = original; }
});
