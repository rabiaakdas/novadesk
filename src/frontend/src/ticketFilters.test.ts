import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { canFilterAssignment, ticketListQuery, updateTicketFilters, type TicketFilters } from './ticketFilters.ts';
import type { Role } from './api.ts';

const initial: TicketFilters = { search: '', status: '', priority: '', assignment: '', page: 1 };
const staffId = 'c2ae77a8-679f-46e0-809d-9bce847db9c2';
const choices = ['', 'unassigned', 'assignedToMe', staffId];
const roles: (Role | undefined)[] = ['Admin', 'SupportAgent', 'Customer', undefined];
const paramsOf = (path: string) => new URLSearchParams(path.split('?')[1]);

for (const role of roles) {
  test(`assignment visibility/query enablement policy for ${role}`, () => {
    assert.equal(canFilterAssignment(role), role === 'Admin' || role === 'SupportAgent');
  });
  for (const assignment of choices) {
    test(`assignment query for ${role}: ${assignment || 'all'}`, () => {
      const params = paramsOf(ticketListQuery({ ...initial, assignment }, false, role).path);
      const allowed = role === 'Admin' || role === 'SupportAgent';
      assert.equal(params.get('assignment'), allowed && ['unassigned', 'assignedToMe'].includes(assignment) ? assignment : null);
      assert.equal(params.get('assignedToUserId'), allowed && assignment === staffId ? staffId : null);
      assert.equal(params.has('assignment') && params.has('assignedToUserId'), false);
    });
  }
}

for (const mine of [false, true]) {
  for (const assignment of choices) {
    test(`combines existing filters and preserves mine=${mine}, assignment=${assignment}`, () => {
      const params = paramsOf(ticketListQuery({ search: 'erişim & destek', status: 'Open', priority: 'High', assignment, page: 3 }, mine, 'Admin').path);
      assert.equal(params.get('mine'), String(mine));
      assert.equal(params.get('search'), 'erişim & destek');
      assert.equal(params.get('status'), 'Open');
      assert.equal(params.get('priority'), 'High');
      assert.equal(params.get('page'), '3');
      assert.equal(params.get('pageSize'), '10');
    });
  }
}

test('assignment changes reset pagination without losing existing filters or mutating state', () => {
  let filters: TicketFilters = { search: 'test', status: 'Open', priority: 'High', assignment: '', page: 4 };
  for (const assignment of [...choices, '']) {
    const previous = Object.freeze({ ...filters, page: 4 });
    filters = updateTicketFilters(previous, { assignment });
    assert.deepEqual(filters, { search: 'test', status: 'Open', priority: 'High', assignment, page: 1 });
    assert.equal(previous.page, 4);
    const params = paramsOf(ticketListQuery(filters, true, 'SupportAgent').path);
    assert.equal(params.get('page'), '1');
    assert.equal(params.has('assignment') && params.has('assignedToUserId'), false);
  }
});

test('query keys distinguish assignment, mine, search, status, priority and pagination', () => {
  const variants = choices.map(assignment => ticketListQuery({ ...initial, assignment }, false, 'Admin'));
  variants.push(ticketListQuery(initial, true, 'Admin'));
  for (const change of [{ search: 'test' }, { status: 'Open' }, { priority: 'High' }, { page: 2 }]) {
    variants.push(ticketListQuery({ ...initial, ...change }, false, 'Admin'));
  }
  assert.equal(new Set(variants.map(v => JSON.stringify(v.queryKey))).size, variants.length);
});

test('existing tickets prefix invalidation reaches all assignment variants', async () => {
  const client = new QueryClient();
  try {
    const keys = choices.map(assignment => ticketListQuery({ ...initial, assignment }, false, 'Admin').queryKey);
    for (const key of keys) client.setQueryData(key, { items: [] });
    await client.invalidateQueries({ queryKey: ['tickets'] });
    for (const key of keys) assert.equal(client.getQueryState(key)?.isInvalidated, true);
  } finally { client.clear(); }
});

const categoryId = 'c2ae77a8-679f-46e0-809d-9bce847db9c3';
for (const role of ['Admin', 'SupportAgent', 'Customer'] as const) for (const mine of [false, true]) test('category combines filters for '+role+' mine='+mine, () => {
  const p = paramsOf(ticketListQuery({ ...initial, categoryId, search: 'a & b', status: 'Open', priority: 'High', assignment: 'assignedToMe', tagId: 'tag', page: 2 }, mine, role).path);
  for (const [key, value] of Object.entries({ categoryId, search: 'a & b', status: 'Open', priority: 'High', mine: String(mine), page: '2' })) assert.equal(p.get(key), value);
  assert.equal(p.get('assignment'), role === 'Customer' ? null : 'assignedToMe');
  assert.equal(p.get('tagId'), role === 'Customer' ? null : 'tag');
  assert.equal(p.has('watched'), false);
});
test('all categories omits parameter and resets page without losing other filters', () => {
  const previous = Object.freeze({ ...initial, categoryId, search: 'keep', tagId: 'tag', page: 4 });
  const cleared = updateTicketFilters(previous, { categoryId: '' });
  assert.equal(cleared.page, 1); assert.equal(cleared.search, 'keep'); assert.equal(cleared.tagId, 'tag');
  assert.equal(previous.page, 4);
  assert.equal(paramsOf(ticketListQuery(cleared, false, 'Admin').path).has('categoryId'), false);
  assert.equal(paramsOf(ticketListQuery(initial, false, 'Admin').path).has('categoryId'), false);
  assert.equal(updateTicketFilters(previous, { categoryId: 'other' }).page, 1);
});
test('category query keys are distinct and existing prefix invalidation reaches them', async () => {
  const client = new QueryClient();
  const keys = ['', categoryId, 'other'].map(categoryId => ticketListQuery({ ...initial, categoryId }, false, 'Admin').queryKey);
  try {
    assert.equal(new Set(keys.map(k => JSON.stringify(k))).size, 3);
    keys.forEach((key, i) => client.setQueryData(key, i));
    await client.invalidateQueries({ queryKey: ['tickets'] });
    keys.forEach(key => assert.equal(client.getQueryState(key)?.isInvalidated, true));
  } finally { client.clear(); }
});

// Execute the production list with controlled hooks, without claiming browser/DOM coverage.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as apiModule from './api.ts';
import * as filterModule from './ticketFilters.ts';
import * as watchModule from './watchlist.ts';
import * as tagModule from './tags.ts';
type ListElement = { type: unknown; props: Record<string, unknown> };
function listElements(value: unknown): ListElement[] {
  if (Array.isArray(value)) return value.flatMap(listElements);
  if (!value || typeof value !== 'object' || !('props' in value)) return [];
  const node = value as ListElement; return [node, ...listElements(node.props.children)];
}
for (const mode of ['all', 'mine', 'watched']) for (const state of ['success', 'pending', 'error']) test('production category filter '+mode+'/'+state, async () => {
  const user = { id: 'user', tenantId: 'tenant', displayName: 'Demo', email: 'demo@example.test', role: 'Admin' as const };
  apiModule.auth.set({ user, accessToken: 'synthetic', expiresAt: '' });
  let filters: TicketFilters = { ...initial, page: 4 };
  let categoryQuery: { queryFn: () => Promise<unknown> } | undefined; let retries = 0;
  const jsx = (type: unknown, props: Record<string, unknown>) => ({ type, props });
  const deps: Record<string, unknown> = {
    react: { useState: (value: unknown) => typeof value === 'function' ? [value(), () => {}] : [filters, (update: (old: TicketFilters) => TicketFilters) => { filters = update(filters); }] },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    './api': apiModule, './ticketFilters': filterModule, './watchlist': watchModule, './tags': tagModule,
    '@tanstack/react-query': { useQuery: (query: { queryKey: string[]; queryFn: () => Promise<unknown> }) => {
      if (query.queryKey[0] === 'categories') {
        categoryQuery = query;
        return { data: state === 'success' ? [{ id: categoryId, name: 'Teknik destek' }] : undefined, isPending: state === 'pending', isError: state === 'error', error: state === 'error' ? new Error('failure') : null, refetch: () => { retries++; } };
      }
      if (query.queryKey[0] === 'tickets') return { data: { items: [{ id: 'ticket' }], total: 50 }, isPending: false, isFetching: false };
      return { data: [], isSuccess: true };
    } },
  };
  const source = ts.transpileModule(readFileSync(new URL('./pages.tsx', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const module = { exports: {} as { list: (props: object) => unknown } };
  vm.runInNewContext(source + '\nmodule.exports.list = TicketListContent;', { module, exports: module.exports, require: (name: string) => deps[name] ?? {} });
  const original = globalThis.fetch;
  try {
    const nodes = listElements(module.exports.list({ mine: mode === 'mine', watched: mode === 'watched', user }));
    const select = nodes.find(n => n.props['aria-label'] === 'Kategoriye göre filtrele')!;
    assert.ok(select); assert.equal(select.props.value, '');
    assert.equal(select.props.disabled, state !== 'success');
    assert.ok(listElements(select).some(n => n.props.children === 'Tüm kategoriler'));
    assert.ok(nodes.some(n => typeof n.type === 'function' && n.type.name === 'TicketTable'));
    globalThis.fetch = async url => { assert.equal(url, '/api/categories'); return Response.json([{ id: categoryId, name: 'Teknik destek' }]); };
    assert.deepEqual(await categoryQuery!.queryFn(), [{ id: categoryId, name: 'Teknik destek' }]);
    if (state === 'success') {
      assert.ok(listElements(select).some(n => n.props.value === categoryId && n.props.children === 'Teknik destek'));
      (select.props.onChange as (event: object) => void)({ target: { value: categoryId } });
      assert.equal(filters.categoryId, categoryId); assert.equal(filters.page, 1);
    }
    if (state === 'error') {
      const alert = nodes.find(n => n.props.role === 'alert')!;
      const buttons = listElements(alert).filter(n => n.type === 'button');
      (buttons[0].props.onClick as () => void)(); assert.equal(retries, 1);
      filters = { ...filters, categoryId, page: 4 };
      (buttons[1].props.onClick as () => void)(); assert.equal(filters.categoryId, ''); assert.equal(filters.page, 1);
    }
  } finally { globalThis.fetch = original; apiModule.auth.set(null); }
});

import * as historyFiltersModule from './historyFilters.ts';
import * as internalNotesModule from './internalNotes.ts';
for (const mode of ['all', 'mine', 'watched', 'history', 'notes']) {
  for (const scenario of ['shrink', 'empty', 'valid', 'pending', 'error', 'refetch']) {
    test('production pagination '+mode+'/'+scenario+' preserves state and settles', () => {
      const user = { id: 'user', tenantId: 'tenant', displayName: 'Demo', email: 'demo@example.test', role: 'Admin' as const };
      apiModule.auth.set({ user, accessToken: 'synthetic', expiresAt: '' });
      try {
        const filters = { ...initial, search: 'keep', status: 'Open', priority: 'High', assignment: 'assignedToMe', categoryId: 'category', tagId: 'tag', page: 4 };
        const historyFilters = { ...historyFiltersModule.emptyHistoryFilters, action: 'StatusChanged' };
        const states: unknown[] = mode === 'history'
          ? [{ ...historyFilters }, { filters: { ...historyFilters }, page: 4 }, '']
          : mode === 'notes' ? [4, 'Unsaved note', false] : [watchModule.watchScope(user), { ...filters }];
        let cursor = 0; let updates = 0;
        const jsx = (type: unknown, props: Record<string, unknown>) => ({ type, props });
        const total = scenario === 'valid' ? 80 : scenario === 'shrink' ? 21 : 0;
        const result = { data: scenario === 'pending' ? undefined : { items: [], total, totalCount: total },
          isSuccess: !['pending', 'error'].includes(scenario), isPending: scenario === 'pending',
          isFetching: scenario === 'pending' || scenario === 'refetch', error: scenario === 'error' ? new Error('failed') : null };
        const deps: Record<string, unknown> = {
          react: {
            useState: () => { const index = cursor++; return [states[index], (next: unknown) => {
              states[index] = typeof next === 'function' ? next(states[index]) : next; updates++;
            }]; },
            useRef: () => ({ current: false }),
          },
          'react/jsx-runtime': { jsx, jsxs: jsx }, './api': apiModule,
          './ticketFilters': filterModule, './watchlist': watchModule, './tags': tagModule,
          './historyFilters': historyFiltersModule, './internalNotes': internalNotesModule,
          './useSessionMutation': { useSessionMutation: () => ({ isPending: false }) },
          '@tanstack/react-query': {
            useQueryClient: () => ({}),
            useQuery: (q: { queryKey: readonly unknown[] }) => {
              if (['categories', 'agents', 'tags'].includes(String(q.queryKey[0]))) return { data: [{ id: 'tag', name: 'Tag' }], isSuccess: true };
              if (q.queryKey.includes('history-options')) return { data: { actions: [], fields: [], actors: [] } };
              return result;
            },
          },
        };
        const file = mode === 'history' ? './TicketHistoryPanel.tsx' : mode === 'notes' ? './TicketInternalNotesPanel.tsx' : './pages.tsx';
        const name = mode === 'history' ? 'TicketHistoryPanel' : mode === 'notes' ? 'InternalNotes' : 'TicketListContent';
        const source = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
        const module = { exports: {} as { render: (props: object) => unknown } };
        vm.runInNewContext(source + '\nmodule.exports.render = '+name+';', { module, exports: module.exports, require: (key: string) => deps[key] ?? {} });
        const props = { mine: mode === 'mine', watched: mode === 'watched', user, ticketId: 'ticket', ticket: { id: 'ticket', status: 'Open' } };
        const render = () => { cursor = 0; module.exports.render(props); };
        render();
        const repaired = scenario === 'shrink' || scenario === 'empty';
        const expected = scenario === 'empty' ? 1 : mode === 'history' || mode === 'notes' ? 2 : 3;
        const page = mode === 'notes' ? states[0] : (states[1] as { page: number }).page;
        assert.equal(page, repaired ? expected : 4);
        assert.equal(updates, repaired ? 1 : 0);
        if (mode === 'notes') assert.equal(states[1], 'Unsaved note');
        else if (mode === 'history') {
          assert.deepEqual((states[1] as { filters: unknown }).filters, historyFilters);
          assert.deepEqual(states[0], historyFilters);
        } else assert.deepEqual({ ...(states[1] as TicketFilters) }, { ...filters, page });
        render();
        assert.equal(updates, repaired ? 1 : 0, 'settled data must not trigger repeated page updates');
      } finally { apiModule.auth.set(null); }
    });
  }
}
