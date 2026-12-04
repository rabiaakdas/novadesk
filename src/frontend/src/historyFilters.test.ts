import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { QueryClient } from '@tanstack/react-query';
import { applyHistoryFilters, emptyHistoryFilters, historyDateRange, historyOptionsQuery, historyPagination, historyQuery } from './historyFilters.ts';
import { historyActionLabel, historyFieldLabel, formatHistoryEntry } from './history.ts';
import { invalidateTagViews } from './tags.ts';

const state = (values = {}) => applyHistoryFilters({ ...emptyHistoryFilters, ...values });
test('defaults and omitted empty parameters', () => {
  assert.deepEqual(state(), { filters: emptyHistoryFilters, page: 1 });
  assert.equal(historyQuery('ticket-a', state()).path, '/tickets/ticket-a/history?page=1&pageSize=20');
});
for (const [key, value] of [['action', 'Edited'], ['field', 'Title'], ['actorId', 'passive-user-id']]) {
  test('single filter ' + key, () => {
    const q = historyQuery('a', state({ [key]: value }));
    const params = new URLSearchParams(q.path.split('?')[1]);
    assert.equal(params.get(key), value); assert.equal([...params].length, 3);
  });
}
test('combined filters encoded once with no duplicates', () => {
  const q = historyQuery('a', state({ action: 'Edited', field: 'Title', actorId: 'a&b' }));
  const params = new URLSearchParams(q.path.split('?')[1]);
  assert.equal(params.get('actorId'), 'a&b'); assert.equal(params.get('action'), 'Edited'); assert.equal(params.get('field'), 'Title');
  assert.equal([...params].length, 5);
});
test('draft is separate, application snapshots and resets page', () => {
  const draft = { ...emptyHistoryFilters, action: 'Created' }; const applied = state(); applied.page = 4;
  assert.equal(applied.filters.action, ''); const next = applyHistoryFilters(draft); draft.action = 'Edited';
  assert.equal(next.filters.action, 'Created'); assert.equal(next.page, 1);
  assert.deepEqual(applyHistoryFilters(emptyHistoryFilters), state());
});
for (const variant of [historyQuery('b', state()), historyQuery('a', state({ action: 'Created' })), historyQuery('a', { ...state(), page: 2 }), historyQuery('a', state(), 10), historyQuery('a', state({ field: 'Title' })), historyQuery('a', state({ actorId: 'passive' })), historyQuery('a', state({ from: '2026-01-01' })), historyQuery('a', state({ to: '2026-01-01' }))]) {
  test('query key differs: ' + variant.path, () => assert.notDeepEqual(variant.queryKey, historyQuery('a', state()).queryKey));
}
test('options key and path ticket-scoped and separate from list', () => {
  assert.notDeepEqual(historyOptionsQuery('a').queryKey, historyOptionsQuery('b').queryKey);
  assert.notDeepEqual(historyOptionsQuery('a').queryKey, historyQuery('a', state()).queryKey);
  assert.equal(historyOptionsQuery('a').path, '/tickets/a/history/filter-options');
});
for (const value of ['2026-02-30', '2025-02-29', 'bad', '2026-13-01', '2026-00-01', '2026-01-00', '0000-01-01', '2026-1-1']) {
  test('invalid calendar date ' + value, () => assert.throws(() => historyDateRange({ from: value, to: '' }), /Geçerli/));
}
test('reverse range rejected, equal range accepted', () => {
  assert.throws(() => state({ from: '2026-02-02', to: '2026-02-01' }), /Başlangıç/);
  assert.doesNotThrow(() => state({ from: '2026-02-02', to: '2026-02-02' }));
});
for (const [tz, from, to, expectedFrom, expectedTo] of [
  ['Europe/Istanbul', '2026-12-04', '2026-12-04', '2026-12-03T21:00:00.000Z', '2026-12-04T21:00:00.000Z'],
  ['UTC', '2026-01-31', '2026-01-31', '2026-01-31T00:00:00.000Z', '2026-02-01T00:00:00.000Z'],
  ['UTC', '2026-12-31', '2026-12-31', '2026-12-31T00:00:00.000Z', '2027-01-01T00:00:00.000Z'],
  ['UTC', '2024-02-29', '2024-02-29', '2024-02-29T00:00:00.000Z', '2024-03-01T00:00:00.000Z'],
  ['America/New_York', '2026-03-08', '2026-03-08', '2026-03-08T05:00:00.000Z', '2026-03-09T04:00:00.000Z'],
  ['America/New_York', '2026-11-01', '2026-11-01', '2026-11-01T04:00:00.000Z', '2026-11-02T05:00:00.000Z'],
  ['Europe/Berlin', '2026-03-29', '2026-03-29', '2026-03-28T23:00:00.000Z', '2026-03-29T22:00:00.000Z'],
  ['Europe/Berlin', '2026-10-25', '2026-10-25', '2026-10-24T22:00:00.000Z', '2026-10-25T23:00:00.000Z'],
]) {
  test('local calendar UTC and DST ' + tz + ' ' + from, () => {
    const script = `import { historyDateRange } from './src/historyFilters.ts'; console.log(JSON.stringify(historyDateRange(${JSON.stringify({ from, to })})));`;
    const result = JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', script], { encoding: 'utf8', env: { ...process.env, TZ: tz } }));
    assert.deepEqual(result, { from: expectedFrom, to: expectedTo });
  });
}
for (const side of ['from', 'to']) test('one-sided date ' + side, () => {
  const params = new URLSearchParams(historyQuery('a', state({ [side]: '2026-01-01' })).path.split('?')[1]);
  assert.ok(params.get(side)?.endsWith('Z')); assert.equal(params.has(side === 'from' ? 'to' : 'from'), false);
});
for (const [value, label] of Object.entries({ Created: 'Talep oluşturuldu', Edited: 'Talep düzenlendi', StatusChanged: 'Durum değiştirildi', Assigned: 'Atama değiştirildi', Commented: 'Yorum eklendi', TagAdded: 'Etiket eklendi', TagRemoved: 'Etiket kaldırıldı' })) test('Turkish action ' + value, () => assert.equal(historyActionLabel(value), label));
for (const [value, label] of Object.entries({ Title: 'Başlık', Priority: 'Öncelik', Category: 'Kategori', Description: 'Açıklama', Status: 'Durum', Assignment: 'Atama', Tag: 'Etiket' })) test('Turkish field ' + value, () => assert.equal(historyFieldLabel(value), label));
for (const value of ['Unknown', '__proto__', 'toString']) test('unknown label safe fallback ' + value, () => { assert.equal(historyActionLabel(value), value); assert.equal(historyFieldLabel(value), value); });
test('legacy nullable history presentation retained', () => assert.deepEqual(formatHistoryEntry({ action: 'StatusChanged', detail: 'Open → InProgress', field: null, oldValue: null, newValue: null }), { title: 'Açık → İşlemde' }));
for (const [page, total, expected] of [[1, 0, { pages: 1, previous: false, next: false, outOfRange: false }], [1, 21, { pages: 2, previous: false, next: true, outOfRange: false }], [2, 21, { pages: 2, previous: true, next: false, outOfRange: false }], [3, 20, { pages: 1, previous: true, next: false, outOfRange: true }]] as const) test('pagination ' + page + '/' + total, () => assert.deepEqual(historyPagination(page, total), expected));
for (const operation of ['edit', 'status', 'assignment', 'comment', 'tags']) test('real QueryClient prefix invalidation ' + operation, async () => {
  const client = new QueryClient();
  const keys = [historyQuery('a', state()).queryKey, historyQuery('a', state({ action: 'Edited' })).queryKey, historyOptionsQuery('a').queryKey];
  for (const key of keys) client.setQueryData(key, {});
  const other = historyQuery('b', state()).queryKey; client.setQueryData(other, {});
  if (operation === 'tags') await invalidateTagViews(client);
  else await client.invalidateQueries({ queryKey: ['ticket', 'a'] });
  for (const key of keys) assert.equal(client.getQueryState(key)?.isInvalidated, true);
  assert.equal(client.getQueryState(other)?.isInvalidated, operation === 'tags'); client.clear();
});
