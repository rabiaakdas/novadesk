import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { checkHistoryPostgres } from './history-postgres.mjs';

export async function checkDetailedHistory({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB, password }) {
  const marker = `ND006-${randomUUID()}`;
  const create = async (session, categoryId) => {
    const r = await call('/api/tickets', { session, method: 'POST', body: {
      title: `${marker} initial`, description: 'Sentetik açıklama: geçmişe kopyalanmamalı.', categoryId, priority: 'Normal',
    } });
    check('ND006 create fixture', r.status, 201);
    return r.data;
  };
  const read = async (id, session = adminA) => {
    const r = await call(`/api/tickets/${id}`, { session });
    assert.equal(r.status, 200);
    r.data.history.sort((a, b) => a.id.localeCompare(b.id));
    return r.data;
  };
  const editBody = t => ({ title: t.title, description: t.description, categoryId: t.categoryId, priority: t.priority, version: t.version });
  let t = await create(customerA, catA[0].id);
  const id = t.id;
  const auditExpectations = [];
  async function change(name, suffix, method, body, expected, session = adminA) {
    const before = await read(id);
    const started = Date.now();
    const result = await call(`/api/tickets/${id}${suffix}`, { session, method, body });
    check(`ND006 ${name} HTTP`, result.status);
    const after = await read(id);
    const added = after.history.filter(h => !before.history.some(old => old.id === h.id));
    assert.deepEqual(added.map(h => [h.action, h.field, h.oldValue, h.newValue]).sort(), [...expected].sort(), name);
    for (const h of added) {
      assert.equal(h.actor, session.user.displayName);
      assert.ok(Date.parse(h.createdAt) >= started - 2000 && Date.parse(h.createdAt) <= Date.now() + 2000);
      auditExpectations.push({ id: h.id, actorId: session.user.id, tenantId: session.user.tenantId });
    }
    if (expected.length) assert.notEqual(after.ticket.version, before.ticket.version);
    else assert.deepEqual(after, before, `${name}: no changes including version/timestamps/history`);
    check(`ND006 ${name} exact history and metadata`, true, true);
    t = after.ticket;
  }
  async function rejected(name, suffix, method, body, status, session = adminA, ticketId = id, owner = adminA) {
    const before = await read(ticketId, owner);
    const r = await call(`/api/tickets/${ticketId}${suffix}`, { session, method, body });
    check(`ND006 ${name} rejected`, r.status, status);
    assert.deepEqual(await read(ticketId, owner), before, `${name}: failure must not write`);
    check(`ND006 ${name} leaves ticket/history unchanged`, true, true);
  }
  const createdHistory = (await read(id)).history;
  assert.deepEqual(createdHistory.map(h => [h.action, h.detail, h.field, h.oldValue, h.newValue]), [['Created', 'Destek talebi oluşturuldu.', null, null, null]]);
  assert.equal(createdHistory[0].actor, customerA.user.displayName);
  auditExpectations.push({ id: createdHistory[0].id, actorId: customerA.user.id, tenantId: customerA.user.tenantId });
  check('ND006 Created compatibility', true, true);
  await change('unchanged edit', '', 'PUT', editBody(t), []);
  await change('trimmed unchanged edit', '', 'PUT', { ...editBody(t), title: `  ${t.title}  `, description: `\n${t.description}  ` }, []);
  const oldTitle = t.title;
  await change('single title with spoofed audit ignored', '', 'PUT', { ...editBody(t), title: ` ${marker} renamed `,
    actorId: adminB.user.id, tenantId: adminB.user.tenantId, field: 'Password', oldValue: 'spoof', newValue: 'spoof', createdAt: '2000-01-01T00:00:00Z',
  }, [['Edited', 'Title', oldTitle, `${marker} renamed`]], customerA);
  await change('priority', '', 'PUT', { ...editBody(t), priority: 'High' }, [['Edited', 'Priority', 'Normal', 'High']]);
  await change('category names', '', 'PUT', { ...editBody(t), categoryId: catA[1].id }, [['Edited', 'Category', catA[0].name, catA[1].name]]);
  await change('description content omitted', '', 'PUT', { ...editBody(t), description: 'Yeni sentetik açıklama, audit değerlerine kopyalanmamalı.' }, [['Edited', 'Description', null, null]]);
  const previousTitle = t.title;
  await change('four changed fields', '', 'PUT', { ...editBody(t), title: `${marker} multi`, description: 'Birden fazla alan değişikliği açıklaması.', priority: 'Urgent', categoryId: catA[0].id }, [
    ['Edited', 'Title', previousTitle, `${marker} multi`], ['Edited', 'Priority', 'High', 'Urgent'],
    ['Edited', 'Category', catA[1].name, catA[0].name], ['Edited', 'Description', null, null],
  ]);
  await rejected('normalized short title', '', 'PUT', { ...editBody(t), title: '  abc  ' }, 400);
  await rejected('normalized short description', '', 'PUT', { ...editBody(t), description: '  short  ' }, 400);
  await rejected('invalid priority', '', 'PUT', { ...editBody(t), priority: 999 }, 400);
  await rejected('foreign category', '', 'PUT', { ...editBody(t), categoryId: catB[0].id }, 400);
  await rejected('missing category', '', 'PUT', { ...editBody(t), categoryId: randomUUID() }, 400);
  await rejected('stale unchanged edit', '', 'PUT', { ...editBody(t), version: randomUUID() }, 409);
  await rejected('stale changed edit', '', 'PUT', { ...editBody(t), title: 'Stale title change', version: randomUUID() }, 409);
  await rejected('same tenant other customer', '', 'PUT', editBody(t), 404, customerA2);
  for (const [suffix, method, body] of [['', 'PUT', editBody(t)], ['/assignment', 'POST', { userId: adminB.user.id, version: t.version }], ['/status', 'POST', { status: 'InProgress', version: t.version }], ['/comments', 'POST', { body: 'Yetkisiz yorum' }]]) {
    await rejected('foreign tenant A target', suffix, method, body, 404, adminB);
  }
  const foreign = await create(customerB, catB[0].id);
  for (const [suffix, method, body] of [['', 'PUT', editBody(foreign)], ['/assignment', 'POST', { userId: adminA.user.id, version: foreign.version }], ['/status', 'POST', { status: 'InProgress', version: foreign.version }], ['/comments', 'POST', { body: 'Yetkisiz yorum' }]]) {
    await rejected('foreign tenant B target', suffix, method, body, 404, adminA, foreign.id, adminB);
  }
  check('ND006 foreign history A denied', (await call(`/api/tickets/${id}`, { session: adminB })).status, 404);
  check('ND006 foreign history B denied', (await call(`/api/tickets/${foreign.id}`, { session: adminA })).status, 404);
  await rejected('customer assignment', '/assignment', 'POST', { userId: agentA.user.id, version: t.version }, 403, customerA);
  await rejected('foreign assignee', '/assignment', 'POST', { userId: adminB.user.id, version: t.version }, 400);
  await rejected('missing assignee', '/assignment', 'POST', { userId: randomUUID(), version: t.version }, 400);
  await change('unassigned no-op', '/assignment', 'POST', { userId: null, version: t.version }, []);
  await change('assign', '/assignment', 'POST', { userId: agentA.user.id, version: t.version }, [['Assigned', 'Assignment', null, agentA.user.displayName]]);
  await change('assignment no-op', '/assignment', 'POST', { userId: agentA.user.id, version: t.version }, []);
  await rejected('stale assignment no-op', '/assignment', 'POST', { userId: agentA.user.id, version: randomUUID() }, 409);
  await change('replace assignee', '/assignment', 'POST', { userId: adminA.user.id, version: t.version }, [['Assigned', 'Assignment', agentA.user.displayName, adminA.user.displayName]]);
  await change('remove assignee', '/assignment', 'POST', { userId: null, version: t.version }, [['Assigned', 'Assignment', adminA.user.displayName, null]]);
  await rejected('same status remains invalid', '/status', 'POST', { status: 'Open', version: t.version }, 400);
  await rejected('customer progression', '/status', 'POST', { status: 'InProgress', version: t.version }, 400, customerA);
  await change('start progress', '/status', 'POST', { status: 'InProgress', version: t.version }, [['StatusChanged', 'Status', 'Open', 'InProgress']], agentA);
  await rejected('resolution needs assignment', '/status', 'POST', { status: 'Resolved', version: t.version }, 400);
  await rejected('stale status', '/status', 'POST', { status: 'Resolved', version: randomUUID() }, 409);
  await change('assign for resolution', '/assignment', 'POST', { userId: agentA.user.id, version: t.version }, [['Assigned', 'Assignment', null, agentA.user.displayName]]);
  await change('resolve', '/status', 'POST', { status: 'Resolved', version: t.version }, [['StatusChanged', 'Status', 'InProgress', 'Resolved']]);
  await change('customer reopen', '/status', 'POST', { status: 'InProgress', version: t.version }, [['StatusChanged', 'Status', 'Resolved', 'InProgress']], customerA);
  const beforeComment = await read(id);
  check('ND006 comment HTTP', (await call(`/api/tickets/${id}/comments`, { session: customerA, method: 'POST', body: { body: 'Sentetik yorum içeriği.' } })).status, 204);
  const afterComment = await read(id);
  const comment = afterComment.history.filter(h => !beforeComment.history.some(old => old.id === h.id));
  assert.deepEqual(comment.map(h => [h.action, h.detail, h.field, h.oldValue, h.newValue]), [['Commented', 'Yorum eklendi.', null, null, null]]);
  assert.equal(comment[0].actor, customerA.user.displayName);
  auditExpectations.push({ id: comment[0].id, actorId: customerA.user.id, tenantId: customerA.user.tenantId });
  check('ND006 Commented compatibility', true, true);
  t = afterComment.ticket;
  await change('resolve again', '/status', 'POST', { status: 'Resolved', version: t.version }, [['StatusChanged', 'Status', 'InProgress', 'Resolved']]);
  await change('close', '/status', 'POST', { status: 'Closed', version: t.version }, [['StatusChanged', 'Status', 'Resolved', 'Closed']]);
  await rejected('closed unchanged edit still forbidden', '', 'PUT', editBody(t), 400);
  await rejected('closed unchanged assignment still forbidden', '/assignment', 'POST', { userId: agentA.user.id, version: t.version }, 400);
  const history = (await read(id)).history;
  assert.ok(history.filter(h => h.field === 'Status').every(h => h.detail === `${h.oldValue} → ${h.newValue}`));
  assert.ok(history.filter(h => h.field === 'Description').every(h => h.detail === 'Talep açıklaması güncellendi.' && h.oldValue === null && h.newValue === null));
  check('ND006 legacy frontend Detail remains readable', true, true);
  if (process.env.HISTORY_DB_CHECKS === '1') {
    await checkHistoryPostgres({ call, check, adminA, agentA, catA, password, create, read, editBody, auditExpectations });
  } else console.log('SKIP ND006 controlled PostgreSQL checks (set HISTORY_DB_CHECKS=1 in isolated NovaDesk Development stack)');
}
