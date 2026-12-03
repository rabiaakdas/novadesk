import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { api, ApiError, type Role, type Status } from './api.ts';
import { canManageTags, canUseTags, canEditTicketTags, selectTag, tagsChanged, validTagName, invalidateTagViews, tagQueryKey } from './tags.ts';
import { ticketListQuery, updateTicketFilters, reconcileTagFilter, type TicketFilters } from './ticketFilters.ts';

const filters: TicketFilters = { search: 'ödeme & destek', status: 'Open', priority: 'High', assignment: 'assignedToMe', tagId: 'tag-a', page: 4 };
for (const role of ['Admin', 'SupportAgent', 'Customer', undefined] satisfies (Role | undefined)[]) {
  test(`tag role policies: ${role}`, () => {
    assert.equal(canManageTags(role), role === 'Admin');
    assert.equal(canUseTags(role), role === 'Admin' || role === 'SupportAgent');
    for (const status of ['Open', 'InProgress', 'Resolved', 'Closed'] satisfies Status[]) {
      assert.equal(canEditTicketTags(role, status), (role === 'Admin' || role === 'SupportAgent') && status !== 'Closed');
    }
  });
  test(`tag query role: ${role}`, () => {
    const params = new URLSearchParams(ticketListQuery(filters, false, role).path.split('?')[1]);
    assert.equal(params.get('tagId'), canUseTags(role) ? 'tag-a' : null);
  });
}
for (const mine of [false, true]) for (const assignment of ['', 'unassigned', 'assignedToMe', 'person-id']) {
  test(`tag combines mine=${mine} assignment=${assignment}`, () => {
    const params = new URLSearchParams(ticketListQuery({ ...filters, assignment }, mine, 'Admin').path.split('?')[1]);
    assert.equal(params.get('tagId'), 'tag-a'); assert.equal(params.get('mine'), String(mine));
    assert.equal(params.get('search'), filters.search); assert.equal(params.get('status'), 'Open'); assert.equal(params.get('priority'), 'High'); assert.equal(params.get('page'), '4');
    assert.equal(params.get('assignment'), assignment === 'unassigned' || assignment === 'assignedToMe' ? assignment : null);
    assert.equal(params.get('assignedToUserId'), assignment === 'person-id' ? assignment : null);
  });
}
test('tag change/clear resets pagination and removes query param', () => {
  const next = updateTicketFilters(filters, { tagId: 'tag-b' });
  assert.deepEqual(next, { ...filters, tagId: 'tag-b', page: 1 }); assert.equal(filters.page, 4);
  const cleared = updateTicketFilters(next, { tagId: '' });
  assert.equal(new URLSearchParams(ticketListQuery(cleared, false, 'Admin').path.split('?')[1]).has('tagId'), false);
});
test('tag keys distinguish filters and mine', () => {
  const keys = [undefined, '', 'tag-a', 'tag-b'].flatMap(tagId => [false, true].map(mine => ticketListQuery({ ...filters, tagId }, mine, 'Admin').queryKey));
  assert.equal(new Set(keys.map(k => JSON.stringify(k))).size, 6);
  assert.deepEqual(ticketListQuery(filters, false, 'Customer').queryKey, ticketListQuery({ ...filters, tagId: '' }, false, 'Customer').queryKey);
});
test('catalog reconciliation only clears confirmed absent filters', () => {
  assert.equal(reconcileTagFilter(filters, undefined), filters);
  assert.equal(reconcileTagFilter(filters, [{ id: 'tag-a', name: 'Renamed' }]), filters);
  assert.deepEqual(reconcileTagFilter(filters, []), { ...filters, tagId: '', page: 1 });
});
test('selection prevents duplicates and does not mutate input', () => {
  const initial = Object.freeze(['a']);
  assert.deepEqual(selectTag(initial, 'a', true), ['a']);
  assert.deepEqual(selectTag(initial, 'b', true), ['a', 'b']);
  assert.deepEqual(selectTag(['a', 'a'], 'b', true), ['a', 'b']);
  assert.deepEqual(initial, ['a']);
});
test('selection enforces 20 and supports removal at limit', () => {
  const full = Array.from({ length: 20 }, (_, i) => String(i));
  assert.deepEqual(selectTag(full, 'extra', true), full);
  assert.equal(selectTag(full, '0', false).length, 19);
  assert.equal(selectTag(full.slice(0, 19), 'extra', true).length, 20);
});
test('empty selection removes all and changes are set based', () => {
  assert.deepEqual(selectTag(['a'], 'a', false), []);
  assert.equal(tagsChanged(['a'], []), true);
  assert.equal(tagsChanged([], []), false);
  assert.equal(tagsChanged(['a', 'b'], ['b', 'a']), false);
  assert.equal(tagsChanged(['a'], ['a', 'a']), false);
  assert.equal(tagsChanged(['a'], ['b']), true);
});
for (const name of ['', '   ', 'x'.repeat(65), 'bad\nname', 'bad\u007fname', 'bad\u0085name']) test(`invalid tag name ${JSON.stringify(name)}`, () => assert.equal(validTagName(name), false));
for (const name of ['Ödeme', ' Ödeme ', 'x'.repeat(64), '<b>Etiket</b>']) test(`valid tag name ${name}`, () => assert.equal(validTagName(name), true));
for (const catalog of [false, true]) test(`cache invalidation catalog=${catalog}`, async () => {
  const client = new QueryClient();
  try {
    const affected = [['ticket', 'one'], ['ticket', 'two'], ['dashboard'], ['tickets', 'recent'], ...['a', 'b', ''].map(tagId => ticketListQuery({ ...filters, tagId }, false, 'Admin').queryKey)];
    for (const key of [...affected, tagQueryKey, ['users']]) client.setQueryData(key, []);
    await invalidateTagViews(client, catalog);
    for (const key of affected) assert.equal(client.getQueryState(key)?.isInvalidated, true);
    assert.equal(client.getQueryState(tagQueryKey)?.isInvalidated, catalog);
    assert.equal(client.getQueryState(['users'])?.isInvalidated, false);
  } finally { client.clear(); }
});
test('API error retains HTTP status and server message for conflict handling', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(JSON.stringify({ title: 'Talep değişti.' }), { status: 409 });
    await assert.rejects(api('/tickets/test/tags', 'PUT', { tagIds: [], version: 'test' }), error => error instanceof ApiError && error.status === 409 && error.message === 'Talep değişti.');
  } finally { globalThis.fetch = original; }
});
