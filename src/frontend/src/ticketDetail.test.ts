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
  const states: unknown[] = []; const submissions: unknown[] = []; let cursor = 0; let ticketId = 'a'; let serverTicket: Record<string, unknown> = {}; let assignee: unknown; let agents: unknown[] = []; const queryStates: Record<string, Record<string, unknown>> = {}; const queries: { queryKey: string[]; enabled?: boolean }[] = []; const retries: string[] = [];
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
    './main': { Loading: function Loading() {}, ErrorState: function ErrorState() {} },
    './TicketInternalNotesPanel': { TicketInternalNotesPanel: function TicketInternalNotesPanel() {} },
    './TicketHistoryPanel': { TicketHistoryPanel: function TicketHistoryPanel() {} },
    './TagPanels': { TicketTagsPanel: function TicketTagsPanel() {} },
    '@tanstack/react-query': {
      useQueryClient: () => ({ invalidateQueries() {} }),
      useQuery: (query: { queryKey: string[]; enabled?: boolean }) => { queries.push(query); const key = query.queryKey[0]; return { data: key === 'ticket' ? { ticket: serverTicket, comments: [], tags: [], creator: 'Demo', assignee } : key === 'agents' ? agents : [], isPending: false, refetch: () => { retries.push(key); }, ...queryStates[key] }; },
    },
    './useSessionMutation': { useSessionMutation: () => ({ isPending: false, error: null, mutate(body: unknown) { submissions.push(body); } }) },
    'react-router-dom': { useParams: () => ({ id: ticketId }) },
    './internalNotes': { canReadInternalNotes: () => true, internalNoteScope: () => ['tenant', 'user'] },
  };
  // Export the local edit form only in the test VM.
  vm.runInNewContext(code + (file === './pages.tsx' ? '\nmodule.exports.TestEditForm = TicketEditForm; module.exports.TestDetailContent = TicketDetailContent;' : ''), { module, exports: module.exports, require: (id: string) => deps[id] ?? {} });
  return { states, submissions, queries, retries, setQuery: (key: string, state: Record<string, unknown>) => { queryStates[key] = state; }, setAssignee: (value: unknown) => { assignee = value; }, setAgents: (value: unknown[]) => { agents = value; }, setServerTicket: (ticket: Record<string, unknown>) => { serverTicket = ticket; }, setTicket: (id: string) => { ticketId = id; }, render: (name: string, props: Record<string, unknown> = {}) => { cursor = 0; return module.exports[name](props); } };
}
const editTicket = { id: 'a', title: 'Original title', description: 'Original description', categoryId: 'cat-a', priority: 'Normal', version: 'v1' };
function editFields(tree: Element) { return ((tree.props.children as Element[])[0].props.children as Element); }
for (const [field, value] of Object.entries({ title: 'Draft title', description: 'Draft description', categoryId: 'cat-b', priority: 'High' })) {
  test('dirty '+field+' and original version survive refetch', () => {
    const h = draftHarness(); const saved: Record<string, unknown>[] = [];
    const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, categoriesAvailable: true, onSave: (body: Record<string, unknown>) => saved.push(body) };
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
  const h = draftHarness(); const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, categoriesAvailable: true, onSave() {} };
  h.render('TestEditForm', props);
  const tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, title: 'New title', version: 'v2' } });
  assert.equal((editFields(tree).props.ticket as typeof editTicket).title, 'New title');
  assert.equal((editFields(tree).props.ticket as typeof editTicket).version, 'v2');
});
test('pending edit cannot submit again and failed edit retains its draft', () => {
  const h = draftHarness(); let sends = 0;
  const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, categoriesAvailable: true, onSave() { sends++; } };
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
  const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, categoriesAvailable: true, onSave: (body: unknown) => saved.push(body) };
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
function detailSession(role: Role = 'Admin') {
  auth.set({ accessToken: 'synthetic', expiresAt: '', user: { id: 'u', tenantId: 't', displayName: 'Demo', email: 'demo@example.test', role } });
}
const auxiliaryTicket = { ...editTicket, status: 'Open', assignedToUserId: 'staff', createdAt: '2026-12-28T00:00:00Z', updatedAt: '2026-12-28T00:00:00Z' };
function named(nodes: Element[], name: string) { return nodes.find(n => typeof n.type === 'function' && n.type.name === name); }
for (const query of ['categories', 'agents']) for (const state of ['pending', 'error', 'cached-error', 'refetch']) test('auxiliary '+query+'/'+state+' keeps detail and independent operations', () => {
  detailSession();
  try {
    const h = draftHarness(); h.states[0] = true; h.setServerTicket(auxiliaryTicket);
    h.setAssignee({ id: 'staff', displayName: 'Atanmış Personel', isActive: false });
    const cached = state === 'cached-error' || state === 'refetch';
    h.setQuery(query, { data: cached ? [] : undefined, isPending: state === 'pending', error: state.includes('error') ? new Error('failure') : null, isFetching: state === 'refetch' });
    const tree = h.render('TestDetailContent', { id: 'a' }); const nodes = elements(tree);
    assert.notEqual(typeof tree.type === 'function' ? tree.type.name : '', 'Loading');
    assert.ok(named(nodes, 'TicketInternalNotesPanel')); assert.ok(named(nodes, 'TicketHistoryPanel')); assert.ok(named(nodes, 'TicketTagsPanel'));
    const form = named(nodes, 'TicketEditForm')!;
    assert.ok(form);
    assert.equal(form.props.categoriesAvailable, query !== 'categories' || state === 'refetch');
    (form.props.onSave as (body: object) => void)({ title: 'Draft', version: 'v1' });
    assert.equal(h.submissions.length, query === 'categories' && state !== 'refetch' ? 0 : 1);
    const assignment = nodes.find(n => n.props['aria-label'] === 'Destek personeli atama')!;
    assert.equal(assignment.props.disabled, query === 'agents' && state !== 'refetch');
    h.submissions.length = 0;
    (assignment.props.onChange as (e: object) => void)({ target: { value: 'staff' } });
    assert.equal(h.submissions.length, query === 'agents' && state !== 'refetch' ? 0 : 1);
    assert.ok(nodes.some(n => n.type === 'dd' && n.props.children === 'Atanmış Personel (Pasif)'));
    const comment = nodes.find(n => n.type === 'textarea' && n.props.placeholder === 'Talep hakkında bir güncelleme paylaşın…')!;
    assert.equal(comment.props.disabled, false);
    const status = nodes.find(n => n.type === 'button' && n.props.children === 'İşleme al')!;
    assert.equal(status.props.disabled, false);
    if (state.includes('error')) {
      const retry = nodes.find(n => n.type === 'button' && n.props.children === (query === 'categories' ? 'Kategorileri tekrar yükle' : 'Personelleri tekrar yükle'))!;
      assert.ok(retry); (retry.props.onClick as () => void)(); assert.equal(h.retries[0], query);
    } else assert.ok(nodes.some(n => n.props.role === 'status'));
  } finally { auth.set(null); }
});
for (const role of ['Customer', 'SupportAgent', 'Admin'] as const) test('detail agents query role policy '+role, () => {
  detailSession(role);
  try {
    const h = draftHarness(); h.setServerTicket(auxiliaryTicket);
    h.setQuery('agents', { data: undefined, isPending: true });
    const nodes = elements(h.render('TestDetailContent', { id: 'a' }));
    assert.equal(h.queries.find(q => q.queryKey[0] === 'agents')?.enabled, role !== 'Customer');
    if (role === 'Customer') {
      assert.equal(nodes.some(n => n.props.children === 'Personel listesi yükleniyor…'), false);
      assert.equal(nodes.some(n => n.props['aria-label'] === 'Destek personeli atama'), false);
    }
  } finally { auth.set(null); }
});
test('category error and recovery preserve dirty draft and original version on the same form', () => {
  const h = draftHarness(); const saved: unknown[] = [];
  const props = { ticket: editTicket, categories: [], pending: false, canEdit: true, categoriesAvailable: true, onSave: (body: unknown) => saved.push(body) };
  let tree = h.render('TestEditForm', props);
  (editFields(tree).props.onChange as (patch: object) => void)({ title: 'Keep across outage' });
  for (const available of [false, false, true]) {
    tree = h.render('TestEditForm', { ...props, ticket: { ...editTicket, version: 'v2' }, categoriesAvailable: available });
    assert.equal((editFields(tree).props.ticket as typeof editTicket).title, 'Keep across outage');
    assert.equal((editFields(tree).props.ticket as typeof editTicket).version, 'v1');
    (tree.props.onSubmit as (e: object) => void)({ preventDefault() {} });
  }
  assert.equal(saved.length, 1); assert.equal((saved[0] as typeof editTicket).version, 'v1');
});
test('auxiliary recovery keeps edit component identity and background ticket error keeps detail', () => {
  detailSession();
  try {
    const h = draftHarness(); h.states[0] = true; h.setServerTicket(auxiliaryTicket);
    const first = named(elements(h.render('TestDetailContent', { id: 'a' })), 'TicketEditForm')!;
    for (const state of [{ data: undefined, isPending: true }, { data: undefined, error: new Error('failure') }, { data: [], isFetching: true }, { data: [] }]) {
      h.setQuery('categories', state); h.setQuery('agents', state);
      h.setQuery('ticket', { error: new Error('background failure'), isPending: false });
      const form = named(elements(h.render('TestDetailContent', { id: 'a' })), 'TicketEditForm')!;
      assert.ok(form); assert.equal(form.type, first.type); assert.equal(form.key, first.key);
    }
  } finally { auth.set(null); }
});
for (const pending of [true, false]) test('only missing main data yields full-screen '+(pending ? 'loading' : 'error'), () => {
  detailSession();
  try {
    const h = draftHarness(); h.setQuery('ticket', { data: undefined, isPending: pending, error: pending ? null : new Error('missing') });
    const tree = h.render('TestDetailContent', { id: 'a' });
    assert.equal(typeof tree.type === 'function' && tree.type.name, pending ? 'Loading' : 'ErrorState');
  } finally { auth.set(null); }
});
test('cached agents background error renders only one disabled current assignee option', () => {
  detailSession();
  try {
    const h = draftHarness(); h.setServerTicket(auxiliaryTicket);
    h.setAssignee({ id: 'staff', displayName: 'Atanmış Personel', isActive: true });
    const cachedAgents = [{ id: 'staff', displayName: 'Atanmış Personel' }, { id: 'other', displayName: 'Diğer Personel' }];
    h.setQuery('agents', { data: cachedAgents, isPending: false, error: new Error('background refetch failed') });
    const nodes = elements(h.render('TestDetailContent', { id: 'a' }));
    const select = nodes.find(n => n.props['aria-label'] === 'Destek personeli atama')!;
    const options = elements(select).filter(n => n.type === 'option');
    assert.equal(select.props.disabled, true);
    assert.equal(options.length, 2);
    const current = options.filter(n => n.props.value === 'staff');
    assert.equal(current.length, 1);
    assert.equal(current[0].props.disabled, true);
    assert.deepEqual(Array.from(current[0].props.children as string[]), ['Atanmış Personel', ' — atama seçenekleri kullanılamıyor']);
    assert.equal(options.some(n => n.props.value === 'other'), false);
    assert.ok(nodes.some(n => n.type === 'dd' && n.props.children === 'Atanmış Personel'));
    h.setQuery('agents', { data: cachedAgents, isPending: false, error: null });
    const recovered = elements(h.render('TestDetailContent', { id: 'a' })).find(n => n.props['aria-label'] === 'Destek personeli atama')!;
    const recoveredOptions = elements(recovered).filter(n => n.type === 'option');
    assert.equal(recovered.props.disabled, false);
    assert.equal(recoveredOptions.filter(n => n.props.value === 'staff').length, 1);
    assert.equal(recoveredOptions.some(n => n.props.value === 'other'), true);
  } finally { auth.set(null); }
});

for (const role of ['Customer', 'SupportAgent', 'Admin'] as const) for (const empty of [false, true]) test('dashboard labels and unchanged metrics '+role+(empty ? ' empty' : ' populated'), () => {
  detailSession(role);
  try {
    const h = draftHarness();
    const stats = empty
      ? { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0, urgent: 0 }
      : { total: 20, open: 7, inProgress: 5, resolved: 6, closed: 2, urgent: 4 };
    h.setQuery('dashboard', { data: stats });
    h.setQuery('tickets', { data: { items: [] } });
    h.setQuery('tenant', { data: { welcomeMessage: 'Demo' } });
    const nodes = elements(h.render('Dashboard'));
    assert.equal(named(nodes, 'PageHeader')?.props.text, 'Görüntüleme yetkiniz olan taleplerin güncel durum özeti');
    const cards = nodes.filter(n => n.type === 'section' && n.props.className === 'stat');
    const expected = [
      ['Toplam talep', 'Görüntüleme yetkiniz olan tüm talepler', stats.total],
      ['Açık talepler', 'Açık durumundaki talepler', stats.open],
      ['İşlemde', 'İşlemde durumundaki talepler', stats.inProgress],
      ['Çözülen veya kapatılan talepler', 'Çözüldü veya kapatıldı', stats.resolved + stats.closed],
    ];
    assert.equal(cards.length, expected.length);
    cards.forEach((card, index) => {
      const children = elements(card);
      const [label, note, value] = expected[index];
      assert.ok(children.some(n => n.type === 'span' && n.props.children === label));
      assert.equal(children.find(n => n.type === 'small')?.props.children, note);
      assert.equal(children.find(n => n.type === 'strong')?.props.children, value);
    });
    const distributions = nodes.filter(n => n.props.className === 'distribution');
    assert.equal(distributions.length, 4);
    const counts = [stats.open, stats.inProgress, stats.resolved, stats.closed];
    ['Open', 'InProgress', 'Resolved', 'Closed'].forEach((status, index) => {
      const children = elements(distributions[index]);
      assert.equal(named(children, 'StatusBadge')?.props.status, status);
      assert.equal(children.find(n => n.type === 'strong')?.props.children, counts[index]);
      assert.equal((children.find(n => n.type === 'span' && n.props.className === status)?.props.style as { width: string }).width,
        String(stats.total ? counts[index] / stats.total * 100 : 0) + '%');
    });
    const urgent = elements(nodes.find(n => n.props.className === 'urgent-note'));
    assert.deepEqual(Array.from(urgent.find(n => n.type === 'strong')!.props.children as unknown[]), [stats.urgent, ' acil talep']);
    assert.equal(urgent.find(n => n.type === 'p')?.props.children, 'Kapalı olmayan, acil öncelikli kayıtlar.');
    assert.deepEqual(h.queries.map(q => Array.from(q.queryKey)), [['dashboard'], ['tickets', 'recent'], ['tenant']]);
  } finally { auth.set(null); }
});
