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

// Exercise production component state/callbacks with controlled hooks; this is not a DOM test.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as apiModule from './api.ts';
type Element = { type: string | ((props: Record<string, unknown>) => Element); key?: string; props: Record<string, unknown> };
function draftHarness(file = './pages.tsx') {
  const states: unknown[] = []; const submissions: unknown[] = []; let cursor = 0; let ticketId = 'a'; let serverTicket: Record<string, unknown> = {}; let assignee: unknown; let agents: unknown[] = [];
  const react = {
    useState: (initial: unknown) => { const index = cursor++; if (!(index in states)) states[index] = initial; return [states[index], (next: unknown) => { states[index] = typeof next === 'function' ? next(states[index]) : next; }]; },
    useSyncExternalStore: (_subscribe: unknown, get: () => unknown) => get(),
    useRef: (value: unknown) => ({ current: value }),
  };
  const jsx = (type: Element['type'], props: Element['props'], key?: string) => ({ type, props, key });
  const module = { exports: {} as Record<string, (props: Record<string, unknown>) => Element> };
  const code = ts.transpileModule(readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const deps: Record<string, unknown> = {
    react, 'react/jsx-runtime': { jsx, jsxs: jsx }, './api': apiModule,
    '@tanstack/react-query': {
      useQueryClient: () => ({ invalidateQueries() {} }),
      useQuery: ({ queryKey }: { queryKey: string[] }) => ({ data: queryKey[0] === 'ticket' ? { ticket: serverTicket, comments: [], tags: [], creator: 'Demo', assignee } : queryKey[0] === 'agents' ? agents : [], isPending: false }),
    },
    './useSessionMutation': { useSessionMutation: () => ({ isPending: false, error: null, mutate(body: unknown) { submissions.push(body); } }) },
    'react-router-dom': { useParams: () => ({ id: ticketId }) },
    './internalNotes': { canReadInternalNotes: () => true, internalNoteScope: () => ['tenant', 'user'] },
  };
  // Export the local edit form only in the test VM.
  vm.runInNewContext(code + (file === './pages.tsx' ? '\nmodule.exports.TestEditForm = TicketEditForm; module.exports.TestDetailContent = TicketDetailContent;' : ''), { module, exports: module.exports, require: (id: string) => deps[id] ?? {} });
  return { states, submissions, setAssignee: (value: unknown) => { assignee = value; }, setAgents: (value: unknown[]) => { agents = value; }, setServerTicket: (ticket: Record<string, unknown>) => { serverTicket = ticket; }, setTicket: (id: string) => { ticketId = id; }, render: (name: string, props: Record<string, unknown> = {}) => { cursor = 0; return module.exports[name](props); } };
}
const editTicket = { id: 'a', title: 'Original title', description: 'Original description', categoryId: 'cat-a', priority: 'Normal', version: 'v1' };
function editFields(tree: Element) { return ((tree.props.children as Element[])[0].props.children as Element); }
for (const [field, value] of Object.entries({ title: 'Draft title', description: 'Draft description', categoryId: 'cat-b', priority: 'High' })) {
  test('dirty '+field+' and original version survive refetch', () => {
    const h = draftHarness(); const saved: Record<string, unknown>[] = [];
    const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, onSave: (body: Record<string, unknown>) => saved.push(body) };
    let tree = h.render('TestEditForm', props);
    (editFields(tree).props.onChange as (patch: object) => void)({ [field]: value });
    tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, title: 'Server title', version: 'v2' } });
    const shown = editFields(tree).props.ticket as Record<string, unknown>;
    assert.equal(shown[field], value); assert.equal(shown.version, 'v1');
    (tree.props.onSubmit as (e: object) => void)({ preventDefault() {} });
    assert.equal(saved[0][field], value); assert.equal(saved[0].version, 'v1');
  });
}
test('clean edit form uses updated server fields and version', () => {
  const h = draftHarness(); const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, onSave() {} };
  h.render('TestEditForm', props);
  const tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, title: 'New title', version: 'v2' } });
  assert.equal((editFields(tree).props.ticket as typeof editTicket).title, 'New title');
  assert.equal((editFields(tree).props.ticket as typeof editTicket).version, 'v2');
});
test('pending edit cannot submit again and failed edit retains its draft', () => {
  const h = draftHarness(); let sends = 0;
  const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, onSave() { sends++; } };
  let tree = h.render('TestEditForm', props);
  (editFields(tree).props.onChange as (patch: object) => void)({ title: 'Keep draft' });
  tree = h.render('TestEditForm', { ...props, pending: true });
  (tree.props.onSubmit as (e: object) => void)({ preventDefault() {} });
  assert.equal(sends, 0);
  tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, version: 'v2' } });
  assert.equal((editFields(tree).props.ticket as typeof editTicket).title, 'Keep draft');
  assert.equal((editFields(tree).props.ticket as typeof editTicket).version, 'v1');
});
for (const file of ['./pages.tsx', './TicketInternalNotesPanel.tsx']) test(file+' isolates forms by ticket and generation', () => {
  auth.set({ accessToken: 'synthetic', expiresAt: '', user: { id: 'u', tenantId: 't', displayName: 'Demo', email: 'demo@example.test', role: 'Admin' } });
  try {
    const h = draftHarness(file); const name = file === './pages.tsx' ? 'TicketDetailPage' : 'TicketInternalNotesPanel';
    const first = h.render(name, { ticket: editTicket }); h.setTicket('b');
    const second = h.render(name, { ticket: { ...editTicket, id: 'b' } });
    assert.notEqual(first.key, second.key);
    const session = auth.get()!; auth.set(null); auth.set(session);
    assert.notEqual(second.key, h.render(name, { ticket: { ...editTicket, id: 'b' } }).key);
  } finally { auth.set(null); }
});
function elements(value: unknown): Element[] {
  if (Array.isArray(value)) return value.flatMap(elements);
  if (!value || typeof value !== 'object' || !('props' in value) || !('type' in value)) return [];
  const element = value as Element;
  return [element, ...elements(element.props.children)];
}
for (const [role, status, allowed] of [
  ['Customer', 'Open', true], ['Customer', 'InProgress', false],
  ['Customer', 'Resolved', false], ['Customer', 'Closed', false],
  ['SupportAgent', 'Closed', false], ['Admin', 'Closed', false],
  ['SupportAgent', 'InProgress', true], ['Admin', 'Resolved', true],
] as const) test('detail edit permission and cancel remain consistent: '+role+'/'+status, () => {
  auth.set({ accessToken: 'synthetic', expiresAt: '', user: { id: 'u', tenantId: 't', displayName: 'Demo', email: 'demo@example.test', role } });
  try {
    const h = draftHarness(); h.states[0] = true;
    h.setServerTicket({ ...editTicket, status: 'Open', createdAt: '2026-12-23T00:00:00Z', updatedAt: '2026-12-23T00:00:00Z' });
    h.render('TestDetailContent', { id: 'a' });
    h.setServerTicket({ ...editTicket, version: 'v2', status, createdAt: '2026-12-23T00:00:00Z', updatedAt: '2026-12-23T00:00:00Z' });
    const nodes = elements(h.render('TestDetailContent', { id: 'a' }));
    const form = nodes.find(node => typeof node.type === 'function' && node.type.name === 'TicketEditForm')!;
    assert.ok(form); assert.equal(form.props.canEdit, allowed);
    (form.props.onSave as (body: object) => void)({ title: 'Draft', version: 'v1' });
    assert.equal(h.submissions.length, allowed ? 1 : 0);
    const cancel = nodes.find(node => node.type === 'button' && node.props.children === 'Vazgeç')!;
    assert.ok(cancel); assert.equal(cancel.props.disabled, false);
    (cancel.props.onClick as () => void)();
    assert.equal(h.states[0], false);
  } finally { auth.set(null); }
});
test('permission loss locks dirty form without resetting its draft or version', () => {
  const h = draftHarness(); const saved: unknown[] = [];
  const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, onSave: (body: unknown) => saved.push(body) };
  let tree = h.render('TestEditForm', props);
  (editFields(tree).props.onChange as (patch: object) => void)({ title: 'Preserved draft' });
  tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, version: 'v2', status: 'Closed' }, canEdit: false });
  const nodes = elements(tree);
  assert.equal(nodes.find(node => node.type === 'fieldset')?.props.disabled, true);
  assert.equal(nodes.find(node => node.type === 'button')?.props.disabled, true);
  assert.match(String(nodes.find(node => node.props.role === 'status')?.props.children), /Taslağınız korunuyor/);
  (editFields(tree).props.onChange as (patch: object) => void)({ title: 'Forbidden change' });
  (tree.props.onSubmit as (event: object) => void)({ preventDefault() {} });
  assert.equal(saved.length, 0);
  tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, version: 'v3' } });
  assert.equal((editFields(tree).props.ticket as typeof editTicket).title, 'Preserved draft');
  assert.equal((editFields(tree).props.ticket as typeof editTicket).version, 'v1');
  (tree.props.onSubmit as (event: object) => void)({ preventDefault() {} });
  assert.equal((saved[0] as typeof editTicket).version, 'v1');
});
for (const scenario of [
  { name: 'active', id: 'staff', assignee: { id: 'staff', displayName: 'Aktif Personel', isActive: true }, eligible: true, status: 'Open', role: 'Admin', expected: 'Aktif Personel' },
  { name: 'inactive closed', id: 'staff', assignee: { id: 'staff', displayName: 'Eski Personel', isActive: false }, eligible: false, status: 'Closed', role: 'Customer', expected: 'Eski Personel (Pasif)' },
  { name: 'inactive open', id: 'staff', assignee: { id: 'staff', displayName: 'Eski Personel', isActive: false }, eligible: false, status: 'Open', role: 'SupportAgent', expected: 'Eski Personel (Pasif)' },
  { name: 'changed role', id: 'staff', assignee: { id: 'staff', displayName: 'Rolü Değişen', isActive: true }, eligible: false, status: 'Open', role: 'Admin', expected: 'Rolü Değişen' },
  { name: 'unresolved', id: 'staff', assignee: null, eligible: false, status: 'Open', role: 'SupportAgent', expected: 'Atanan personel bilgisi alınamadı' },
  { name: 'legacy response', id: 'staff', assignee: undefined, eligible: false, status: 'Closed', role: 'Admin', expected: 'Atanan personel bilgisi alınamadı' },
  { name: 'mismatched identity', id: 'staff', assignee: { id: 'other', displayName: 'Yanlış kişi', isActive: true }, eligible: false, status: 'Open', role: 'Admin', expected: 'Atanan personel bilgisi alınamadı' },
  { name: 'unassigned', id: null, assignee: null, eligible: false, status: 'Open', role: 'Customer', expected: 'Atama bekliyor' },
] as const) test('detail current assignee independent of eligible catalog: '+scenario.name, () => {
  auth.set({ accessToken: 'synthetic', expiresAt: '', user: { id: 'u', tenantId: 't', displayName: 'Demo', email: 'demo@example.test', role: scenario.role } });
  try {
    const h = draftHarness();
    h.setServerTicket({ ...editTicket, status: scenario.status, assignedToUserId: scenario.id, createdAt: '2026-12-25T00:00:00Z', updatedAt: '2026-12-25T00:00:00Z' });
    h.setAssignee(scenario.assignee);
    h.setAgents(scenario.eligible ? [{ id: 'staff', displayName: 'Catalog name is not the source' }] : []);
    const nodes = elements(h.render('TestDetailContent', { id: 'a' }));
    const details = nodes.find(n => n.type === 'dl')!;
    const children = details.props.children as Element[];
    const labelIndex = children.findIndex(n => n.props.children === 'Atanan kişi');
    assert.equal(children[labelIndex + 1].props.children, scenario.expected);
    const select = nodes.find(n => n.props['aria-label'] === 'Destek personeli atama');
    if (scenario.status === 'Closed' || scenario.role === 'Customer') assert.equal(select, undefined);
    else {
      assert.ok(select);
      const options = elements(select).filter(n => n.type === 'option');
      if (scenario.id && !scenario.eligible) {
        assert.equal(options.find(n => n.props.value === scenario.id)?.props.disabled, true);
        assert.equal(options.filter(n => !n.props.disabled && n.props.value).length, 0);
      }
    }
  } finally { auth.set(null); }
});