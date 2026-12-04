import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export async function checkHistoryFiltering({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB, password }) {
  const request = (path, session = adminA, options = {}) => call(path, { session, ...options });
  const create = async (session, categoryId) => {
    const r = await request('/api/tickets', session, { method: 'POST', body: { title: 'ND009 History filtering', description: 'Sentetik geçmiş filtreleme kabul testi.', categoryId, priority: 'Normal' } });
    assert.equal(r.status, 201); return r.data;
  };
  const ticket = await create(customerA, catA[0].id);
  const foreign = await create(customerB, catB[0].id);
  const path = `/api/tickets/${ticket.id}/history`;
  const pass = (name, actual, expected) => { assert.deepEqual(actual, expected, name); check(`ND009 ${name}`, true, true); };
  const list = async (query = '', session = adminA) => { const r = await request(path + query, session); assert.equal(r.status, 200); return r.data; };
  for (let i = 0; i < 22; i++) assert.equal((await request(`/api/tickets/${ticket.id}/comments`, i % 2 ? agentA : customerA, { method: 'POST', body: { body: `ND009 comment ${i}` } })).status, 204);
  const all = await list('?pageSize=100');
  pass('default page', (await list()).items.length, 20);
  pass('pagination and total', [(await list('?page=2')).items.length, all.totalCount], [3, 23]);
  pass('out of range page', await list('?page=100000&pageSize=100'), { items: [], totalCount: 23, page: 100000, pageSize: 100 });
  for (const action of ['Created', 'Commented']) pass(`action ${action}`, (await list(`?action=${action}&pageSize=100`)).items, all.items.filter(h => h.action === action));
  for (const actor of [agentA.user.id, customerA.user.id, randomUUID(), adminB.user.id]) pass(`actor ${actor}`, (await list(`?actorId=${actor}&pageSize=100`)).items, all.items.filter(h => h.actorId === actor));
  pass('AND unmatched filters', (await list('?action=Created&field=Title')).totalCount, 0);
  const detailBefore = (await request(`/api/tickets/${ticket.id}`)).data;
  const stripActorId = ({ actorId, ...rest }) => rest;
  const byId = rows => rows.toSorted((a, b) => a.id.localeCompare(b.id));
  pass('detail contract unchanged', byId(all.items.map(stripActorId)), byId(detailBefore.history));
  const opts = (await request(path + '/filter-options')).data;
  pass('options unique actions', opts.actions, ['Commented', 'Created']);
  pass('options null fields omitted', opts.fields, []);
  pass('options relevant actors only', opts.actors.map(a => a.id).sort(), [agentA.user.id, customerA.user.id].sort());
  pass('options minimal actor data', opts.actors.every(a => Object.keys(a).sort().join(',') === 'displayName,id'), true);
  pass('options ignore active filters and pagination', (await request(path + '/filter-options?action=Created&field=Tag&page=100000')).data, opts);
  for (const suffix of ['', '/filter-options']) {
    for (const session of [adminA, agentA, customerA]) pass(`role ${session.user.role} ${suffix}`, (await request(path + suffix, session)).status, 200);
    for (const session of [customerA2, adminB, customerB]) pass(`access denied ${session.user.role} ${suffix}`, (await request(path + suffix, session)).status, 404);
    pass(`reverse isolation ${suffix}`, (await request(`/api/tickets/${foreign.id}/history${suffix}`, adminA)).status, 404);
    pass(`Poyraz owner ${suffix}`, (await request(`/api/tickets/${foreign.id}/history${suffix}`, customerB)).status, 200);
    pass(`anonymous ${suffix}`, (await request(path + suffix, null)).status, 401);
    pass(`invalid token ${suffix}`, (await request(path + suffix, { accessToken: 'invalid' })).status, 401);
    pass(`missing ticket ${suffix}`, (await request(`/api/tickets/${randomUUID()}/history${suffix}`)).status, 404);
    pass(`authorization precedes validation ${suffix}`, (await request(path + suffix + '?page=bad', adminB)).status, 404);
    const invalid = ['action=', 'action=Unknown', 'action=created', 'field=', 'field=Unknown', 'actorId=', 'actorId=no', 'actorId=00000000-0000-0000-0000-000000000000', 'from=', 'from=2026-01-01', 'from=2026-01-01T00:00:00', 'from=2026-02-30T00:00:00Z', 'to=bad', 'from=2026-01-02T00:00:00Z&to=2026-01-02T00:00:00Z', 'from=2026-01-03T00:00:00Z&to=2026-01-02T00:00:00Z', 'page=', 'page=0', 'page=-1', 'page=1.5', 'page=2147483647', 'pageSize=0', 'pageSize=101', 'tenantId=x', ...['action=Created', 'field=Title', `actorId=${adminA.user.id}`, 'from=2026-01-01T00:00:00Z', 'to=2026-01-02T00:00:00Z', 'page=1', 'pageSize=20'].map(s => `${s}&${s}`)];
    for (const q of invalid) { const r = await request(path + suffix + '?' + q); pass(`invalid ${suffix} ${q}`, r.status, 400); assert.equal(r.data.status, 400); assert.ok(r.data.traceId); }
  }
  pass('reads preserve existing detail', (await request(`/api/tickets/${ticket.id}`)).data, detailBefore);
  if (process.env.HISTORY_DB_CHECKS !== '1') { console.log('SKIP ND009 PostgreSQL fixtures (set HISTORY_DB_CHECKS=1)'); return; }
  const sql = statement => execFileSync('docker', ['compose', '-p', 'novadesk', 'exec', '-T', 'postgres', 'psql', '-U', 'novadesk', '-d', 'novadesk', '-v', 'ON_ERROR_STOP=1', '-At'], { input: statement, encoding: 'utf8' }).trim();
  const uuid = value => { assert.match(value, /^[0-9a-f-]{36}$/i); return `'${value}'::uuid`; };
  assert.equal(sql(`SELECT "Version" FROM "Tickets" WHERE "Id"=${uuid(ticket.id)} AND "TenantId"=${uuid(adminA.user.tenantId)};`), detailBefore.ticket.version);
  const user = await request('/api/users', adminA, { method: 'POST', body: { displayName: 'ND009 Pasif Personel', email: `nd009-${randomUUID()}@atlas.example`, password, role: 'SupportAgent' } });
  assert.equal(user.status, 201);
  assert.equal((await request(`/api/users/${user.data.id}`, adminA, { method: 'PUT', body: { displayName: 'ND009 Pasif Personel', role: 'SupportAgent', isActive: false } })).status, 204);
  const fixtures = [
    ['Edited', null, null, null, '2026-01-02T00:00:00Z'],
    ['Edited', 'Title', 'Eski', 'Yeni', '2026-01-02T03:00:00.123456Z'],
    ['Edited', 'Priority', 'Normal', 'High', '2026-01-02T03:00:00.123456Z'],
    ['Edited', 'Category', 'A', 'B', '2026-01-03T00:00:00Z'],
    ['Edited', 'Description', null, null, '2026-01-03T00:00:01Z'],
    ['StatusChanged', 'Status', 'Open', 'InProgress', '2026-01-03T00:00:02Z'],
    ['Assigned', 'Assignment', null, 'Personel', '2026-01-03T00:00:03Z'],
    ['TagAdded', 'Tag', null, 'Etiket', '2026-01-03T00:00:04Z'],
    ['TagRemoved', 'Tag', 'Etiket', null, '2026-01-03T00:00:05Z']
  ].map(([action, field, oldValue, newValue, time]) => ({ id: randomUUID(), action, field, oldValue, newValue, time }));
  const literal = value => value === null ? 'NULL' : `'${value.replaceAll("'", "''")}'`;
  sql('INSERT INTO "History" ("Id","TenantId","TicketId","ActorId","Action","Detail","Field","OldValue","NewValue","CreatedAt") VALUES ' + fixtures.map(h => `(${uuid(h.id)},${uuid(adminA.user.tenantId)},${uuid(ticket.id)},${uuid(user.data.id)},${literal(h.action)},'ND009 sentetik geçmiş',${literal(h.field)},${literal(h.oldValue)},${literal(h.newValue)},${literal(h.time)})`).join(',') + ';');
  const fingerprint = () => sql('SELECT md5(string_agg(row_to_json(h)::text,\'\' ORDER BY "Id")) FROM "History" h;');
  const beforeHash = fingerprint();
  const actual = await list('?pageSize=100');
  const ordered = JSON.parse(sql(`SELECT json_agg(x."Id") FROM (SELECT "Id" FROM "History" WHERE "TicketId"=${uuid(ticket.id)} ORDER BY "CreatedAt" DESC,"Id" DESC) x;`));
  pass('PostgreSQL deterministic order including equal timestamps', actual.items.map(h => h.id), ordered);
  for (let page = 1; page <= Math.ceil(actual.totalCount / 2); page++) pass(`stable page ${page}`, (await list(`?page=${page}&pageSize=2`)).items.map(h => h.id), ordered.slice((page - 1) * 2, page * 2));
  for (const action of [...new Set(actual.items.map(h => h.action))]) pass(`all action ${action}`, (await list('?pageSize=100&action=' + action)).items, actual.items.filter(h => h.action === action));
  for (const field of [...new Set(fixtures.map(h => h.field).filter(Boolean))]) pass(`field ${field}`, (await list('?pageSize=100&field=' + field)).items, actual.items.filter(h => h.field === field));
  const ids = rows => rows.map(h => h.id).sort();
  const query = params => '?' + new URLSearchParams(params);
  for (const [from, to] of [['2026-01-02T00:00:00Z', '2026-01-03T00:00:00Z'], ['2026-01-02T03:00:00+03:00', '2026-01-02T19:00:00-05:00']]) pass('UTC/offset inclusive exclusive range ' + from, ids((await list(query({ from, to }))).items), ids(fixtures.slice(0, 3)));
  pass('microsecond inclusive boundary', ids((await list(query({ from: fixtures[1].time, to: fixtures[3].time }))).items), ids(fixtures.slice(1, 3)));
  pass('microsecond exclusive boundary', ids((await list(query({ from: fixtures[0].time, to: fixtures[1].time }))).items), ids(fixtures.slice(0, 1)));
  pass('to only', (await list(query({ to: fixtures[0].time }))).totalCount, 0);
  pass('from only', (await list(query({ from: fixtures[0].time }))).totalCount, actual.totalCount);
  pass('combined all filters', ids((await list(query({ action: 'Edited', field: 'Title', actorId: user.data.id, from: fixtures[0].time, to: fixtures[3].time, page: '1', pageSize: '1' }))).items), [fixtures[1].id]);
  pass('legacy nullable values', actual.items.filter(h => h.id === fixtures[0].id).map(h => [h.field, h.oldValue, h.newValue]), [[null, null, null]]);
  pass('inactive actor records', (await list('?actorId=' + user.data.id)).items.every(h => h.actor === 'ND009 Pasif Personel'), true);
  const fullOptions = (await request(path + '/filter-options', customerA)).data;
  pass('complete unique action options', fullOptions.actions.toSorted(), [...new Set(actual.items.map(h => h.action))].sort());
  pass('complete unique field options', fullOptions.fields.toSorted(), [...new Set(actual.items.map(h => h.field).filter(Boolean))].sort());
  pass('inactive actor option', fullOptions.actors.filter(a => a.id === user.data.id), [{ id: user.data.id, displayName: 'ND009 Pasif Personel' }]);
  pass('all history unchanged by reads', fingerprint(), beforeHash);
  const emptyId = randomUUID();
  sql(`INSERT INTO "Tickets" ("Id","TenantId","Title","Description","Status","Priority","CategoryId","CreatedByUserId","CreatedAt","UpdatedAt","Version") SELECT ${uuid(emptyId)},"TenantId",'ND009 empty history fixture',"Description","Status","Priority","CategoryId","CreatedByUserId","CreatedAt","UpdatedAt",${uuid(randomUUID())} FROM "Tickets" WHERE "Id"=${uuid(ticket.id)};`);
  pass('empty history', (await request(`/api/tickets/${emptyId}/history`, customerA)).data, { items: [], totalCount: 0, page: 1, pageSize: 20 });
  pass('empty options', (await request(`/api/tickets/${emptyId}/history/filter-options`, customerA)).data, { actions: [], fields: [], actors: [] });
}

