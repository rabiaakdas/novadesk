import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { checkTagPostgres } from './tagging-postgres.mjs';

export async function checkTagging({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB }) {
  const marker = `ND007-${randomUUID()}`;
  const request = (path, session = adminA, method = 'GET', body) => call(path, { session, method, body });
  async function tag(name, session = adminA) {
    const r = await request('/api/tags', session, 'POST', { name, tenantId: adminB.user.tenantId });
    check('ND007 create tag', r.status, 201); assert.deepEqual(Object.keys(r.data).sort(), ['id', 'name']); return r.data;
  }
  async function ticket(session = customerA, categoryId = catA[0].id) {
    const r = await request('/api/tickets', session, 'POST', { title: marker, description: 'Sentetik etiket kabul testi açıklaması.', categoryId, priority: 'High' });
    check('ND007 create ticket', r.status, 201); return r.data;
  }
  async function read(t, session = adminA) {
    const r = await request(`/api/tickets/${t.id}`, session); assert.equal(r.status, 200);
    r.data.history.sort((a, b) => a.id.localeCompare(b.id)); return r.data;
  }
  const update = (t, ids, session = adminA, extra = {}) => request(`/api/tickets/${t.id}/tags`, session, 'PUT', { tagIds: ids, version: t.version, ...extra });
  const a = await tag(` ${marker} Alpha `), b = await tag(`${marker} Beta`), foreign = await tag(a.name, adminB);
  check('ND007 trim and independent tenant namespace', a.name, `${marker} Alpha`);
  for (const name of [a.name.toLowerCase(), ` ${a.name.toUpperCase()} `]) check('ND007 normalized duplicate', (await request('/api/tags', adminA, 'POST', { name })).status, 409);
  for (const body of [{}, { name: null }, { name: '' }, { name: '  ' }, { name: 'A'.repeat(65) }, { name: 'bad\nname' }]) check('ND007 invalid tag name', (await request('/api/tags', adminA, 'POST', body)).status, 400);
  const maxName = await tag('M'.repeat(28) + randomUUID());
  check('ND007 maximum name length', maxName.name.length, 64);
  check('ND007 delete unused', (await request(`/api/tags/${maxName.id}`, adminA, 'DELETE')).status, 204);
  for (const session of [adminA, agentA]) {
    const r = await request('/api/tags', session); check('ND007 staff list tags', r.status);
    assert.ok(r.data.some(t => t.id === a.id)); assert.ok(!r.data.some(t => t.id === foreign.id));
  }
  check('ND007 customer list denied', (await request('/api/tags', customerA)).status, 403);
  check('ND007 anonymous list denied', (await call('/api/tags')).status, 401);
  for (const session of [agentA, customerA]) for (const [path, method, body] of [['/api/tags', 'POST', { name: marker }], [`/api/tags/${a.id}`, 'PUT', { name: marker }], [`/api/tags/${a.id}`, 'DELETE']]) {
    check(`ND007 ${session.user.role} ${method} denied`, (await request(path, session, method, body)).status, 403);
  }
  for (const [session, id] of [[adminA, foreign.id], [adminB, a.id], [adminA, randomUUID()]]) for (const method of ['PUT', 'DELETE']) check('ND007 foreign or absent tag hidden', (await request(`/api/tags/${id}`, session, method, method === 'PUT' ? { name: marker } : undefined)).status, 404);
  check('ND007 duplicate rename', (await request(`/api/tags/${b.id}`, adminA, 'PUT', { name: a.name.toLowerCase() })).status, 409);
  let t = await ticket(); const t2 = await ticket(adminA); const foreignTicket = await ticket(customerB, catB[0].id);
  assert.deepEqual((await read(t)).tags, []); check('ND007 empty tags response', true, true);
  async function rejected(name, body, status, session = adminA, target = t, owner = adminA) {
    const before = await read(target, owner);
    check(`ND007 ${name}`, (await request(`/api/tickets/${target.id}/tags`, session, 'PUT', body)).status, status);
    assert.deepEqual(await read(target, owner), before); check(`ND007 ${name} no writes`, true, true);
  }
  for (const body of [{ version: t.version }, { tagIds: null, version: t.version }, { tagIds: ['bad'], version: t.version }, { tagIds: ['00000000-0000-0000-0000-000000000000'], version: t.version }, { tagIds: [a.id, a.id], version: t.version }, { tagIds: Array.from({ length: 21 }, () => randomUUID()), version: t.version }, { tagIds: [a.id] }]) await rejected('invalid target set', body, body.version ? 400 : 409);
  await rejected('oversized body', { tagIds: [], version: t.version, padding: 'x'.repeat(9000) }, 413);
  await rejected('missing tag', { tagIds: [randomUUID()], version: t.version }, 400);
  await rejected('foreign tag', { tagIds: [foreign.id], version: t.version }, 400);
  await rejected('customer mutation', { tagIds: [a.id], version: t.version }, 403, customerA);
  await rejected('foreign ticket A', { tagIds: [foreign.id], version: t.version }, 404, adminB);
  await rejected('foreign ticket B', { tagIds: [a.id], version: foreignTicket.version }, 404, adminA, foreignTicket, adminB);
  await rejected('stale no-op', { tagIds: [], version: randomUUID() }, 409);
  let before = await read(t);
  check('ND007 empty no-op', (await update(t, [])).status); assert.deepEqual(await read(t), before);
  const start = Date.now();
  const result = await update(t, [b.id, a.id], agentA, { tenantId: adminB.user.tenantId, actorId: adminB.user.id }); check('ND007 agent set tags', result.status); t = result.data;
  let after = await read(t); assert.deepEqual(after.tags, [a, b]);
  const added = after.history.filter(h => !before.history.some(x => x.id === h.id));
  assert.deepEqual(added.map(h => [h.action, h.field, h.oldValue, h.newValue]).sort(), [a, b].map(x => ['TagAdded', 'Tag', null, x.name]).sort());
  assert.ok(added.every(h => h.actor === agentA.user.displayName && Date.parse(h.createdAt) >= start - 2000 && h.detail === `Etiket eklendi: ${h.newValue}`));
  assert.notEqual(t.version, before.ticket.version); check('ND007 separate additions metadata and deterministic order', true, true);
  check('ND007 used tag deletion blocked', (await request(`/api/tags/${a.id}`, adminA, 'DELETE')).status, 409);
  before = await read(t); check('ND007 reordered no-op', (await update(t, [a.id, b.id])).status); assert.deepEqual(await read(t), before);
  check('ND007 authorized customer reads tags', JSON.stringify((await read(t, customerA)).tags), JSON.stringify([a, b]));
  check('ND007 other customer cannot read tagged ticket', (await request(`/api/tickets/${t.id}`, customerA2)).status, 404);
  const assigned2 = await update(t2, [a.id]); check('ND007 many tickets same tag', assigned2.status);
  const renamed = { ...a, name: `${marker} Renamed` };
  check('ND007 rename', (await request(`/api/tags/${a.id}`, adminA, 'PUT', { name: renamed.name })).status);
  assert.deepEqual((await read(t)).history, before.history); check('ND007 rename preserves historical snapshots', true, true);
  const filtered = await request(`/api/tickets?tagId=${a.id}&search=${marker}&status=Open&priority=High&categoryId=${catA[0].id}&assignment=unassigned&pageSize=1`, agentA);
  check('ND007 combined filters total', filtered.data.total, 2); check('ND007 page size', filtered.data.items.length, 1); assert.ok(filtered.data.items[0].tags.some(x => x.id === a.id));
  const page2 = await request(`/api/tickets?tagId=${a.id}&search=${marker}&pageSize=1&page=2`); assert.notEqual(filtered.data.items[0].id, page2.data.items[0].id); check('ND007 second page', page2.data.page, 2);
  check('ND007 mine preserved', (await request(`/api/tickets?tagId=${a.id}&search=${marker}&mine=true`)).data.total, 1);
  for (const [session, id] of [[adminA, foreign.id], [adminB, a.id], [adminA, randomUUID()]]) check('ND007 foreign/missing filter empty', (await request(`/api/tickets?tagId=${id}`, session)).data.total, 0);
  for (const query of ['tagId=', 'tagId=bad', 'tagId=00000000-0000-0000-0000-000000000000', `tagId=${a.id}&tagId=${a.id}`]) check('ND007 invalid filter', (await request(`/api/tickets?${query}`)).status, 400);
  check('ND007 customer filter forbidden', (await request(`/api/tickets?tagId=${a.id}`, customerA)).status, 403);
  check('ND007 no filter customer listing retained', (await request(`/api/tickets?search=${marker}`, customerA)).data.total, 1);
  const subset = await update(t, [a.id]); check('ND007 subset remove', subset.status); t = subset.data;
  const removal = (await read(t)).history.filter(h => h.action === 'TagRemoved'); assert.deepEqual(removal.map(h => [h.field, h.oldValue, h.newValue, h.detail]), [['Tag', b.name, null, `Etiket kaldırıldı: ${b.name}`]]);
  check('ND007 removal snapshot', true, true);
  const clear = await update(t, []); check('ND007 clear', clear.status); t = clear.data; assert.deepEqual((await read(t)).tags, []);
  check('ND007 delete freed tag', (await request(`/api/tags/${b.id}`, adminA, 'DELETE')).status, 204);
  const boundaryTags = [];
  for (let i = 0; i < 20; i++) boundaryTags.push(await tag(marker + '-limit-' + i));
  const boundary = await update(t, boundaryTags.map(x => x.id)); check('ND007 exactly twenty tags accepted', boundary.status); t = boundary.data;
  assert.equal((await read(t)).tags.length, 20);
  const emptied = await update(t, []); check('ND007 twenty tags cleared', emptied.status); t = emptied.data;
  for (const [suffix, body] of [['assignment', { userId: agentA.user.id }], ['status', { status: 'InProgress' }], ['status', { status: 'Resolved' }], ['status', { status: 'Closed' }]]) { const r = await request(`/api/tickets/${t.id}/${suffix}`, adminA, 'POST', { ...body, version: t.version }); assert.equal(r.status, 200); t = r.data; }
  await rejected('closed ticket even no-op', { tagIds: [], version: t.version }, 400);
  if (process.env.TAG_DB_CHECKS === '1') await checkTagPostgres({ call, check, request, tag, ticket, read, update, adminA, agentA, adminB, a: renamed, foreign, foreignTicket });
  else console.log('SKIP ND007 PostgreSQL controlled checks (TAG_DB_CHECKS=1)');
}
