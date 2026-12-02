import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export async function checkAssignmentFilters({ call, check, adminA, agentA, customerA, adminB, customerB, catA, catB }) {
  const marker = `ND005-${randomUUID()}`;
  const fixtures = [];
  for (const [admin, customer, categories, staffId] of [
    [adminA, customerA, catA, agentA.user.id],
    [adminB, customerB, catB, adminB.user.id],
  ]) {
    for (let i = 0; i < 5; i++) {
      const creator = i === 0 ? admin : customer;
      const created = await call('/api/tickets', { session: creator, method: 'POST', body: {
        title: `${marker} ticket ${i}`, description: 'Atama filtreleri için sentetik entegrasyon testi.',
        categoryId: categories[i === 4 ? 1 : 0].id, priority: i === 3 ? 'Low' : 'High',
      } });
      check('ND005 fixture created', created.status, 201);
      let ticket = created.data;
      if (i !== 2) {
        const assigned = await call(`/api/tickets/${ticket.id}/assignment`, { session: admin, method: 'POST', body: {
          userId: i === 4 ? admin.user.id : staffId, version: ticket.version,
        } });
        check('ND005 fixture assigned', assigned.status);
        ticket = assigned.data;
      }
      if (i === 3) {
        const changed = await call(`/api/tickets/${ticket.id}/status`, { session: admin, method: 'POST', body: { status: 'InProgress', version: ticket.version } });
        check('ND005 fixture progressed', changed.status);
        ticket = changed.data;
      }
      fixtures.push(ticket);
    }
  }

  async function expectList(name, session, params, expected, page = 1, pageSize = 100) {
    const query = new URLSearchParams({ search: marker, ...params, page: String(page), pageSize: String(pageSize) });
    const response = await call(`/api/tickets?${query}`, { session });
    check(`ND005 ${name} HTTP`, response.status);
    assert.equal(response.data.total, expected.length, `${name}: total`);
    assert.equal(response.data.page, page, `${name}: page`);
    assert.equal(response.data.pageSize, pageSize, `${name}: pageSize`);
    const ordered = [...expected].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id));
    assert.deepEqual(response.data.items.map(t => t.id), ordered.slice((page - 1) * pageSize, page * pageSize).map(t => t.id), `${name}: exact IDs and order`);
    check(`ND005 ${name} exact items, total and pagination`, true, true);
  }

  for (const session of [adminA, agentA, adminB]) {
    const own = fixtures.filter(t => t.tenantId === session.user.tenantId);
    await expectList('no assignment filter', session, {}, own);
    await expectList('unassigned', session, { assignment: 'unassigned' }, own.filter(t => t.assignedToUserId === null));
    await expectList('assigned to me', session, { assignment: 'assignedToMe' }, own.filter(t => t.assignedToUserId === session.user.id));
    await expectList('mine still means creator', session, { mine: 'true' }, own.filter(t => t.createdByUserId === session.user.id));
    await expectList('mine and assignment intersect', session, { mine: 'true', assignment: 'assignedToMe' }, own.filter(t => t.createdByUserId === session.user.id && t.assignedToUserId === session.user.id));
    const target = session === adminB ? adminB.user.id : agentA.user.id;
    const assigned = own.filter(t => t.assignedToUserId === target);
    await expectList('specific staff', session, { assignedToUserId: target }, assigned);
    for (let page = 1; page <= assigned.length + 1; page++) {
      await expectList('assignment pagination', session, { assignedToUserId: target }, assigned, page, 1);
    }
    const categoryId = session === adminB ? catB[0].id : catA[0].id;
    const combined = assigned.filter(t => t.status === 'Open' && t.priority === 'High' && t.categoryId === categoryId);
    await expectList('all filters combined', session, { assignedToUserId: target, status: 'Open', priority: 'High', categoryId }, combined, 2, 1);
    await expectList('foreign staff hidden', session, { assignedToUserId: session === adminB ? agentA.user.id : adminB.user.id }, []);
    await expectList('unknown staff hidden', session, { assignedToUserId: randomUUID() }, []);
  }
  for (const customer of [customerA, customerB]) {
    const own = fixtures.filter(t => t.createdByUserId === customer.user.id);
    await expectList('customer default scope', customer, {}, own);
    await expectList('customer mine scope', customer, { mine: 'true' }, own);
    await expectList('customer mine=false cannot widen scope', customer, { mine: 'false' }, own);
    for (const query of ['assignment=unassigned', 'assignment=assignedToMe', `assignedToUserId=${adminA.user.id}`, `assignedToUserId=${randomUUID()}`]) {
      check('ND005 customer valid filter forbidden', (await call(`/api/tickets?${query}`, { session: customer })).status, 403);
    }
  }
  const invalid = [
    'assignment=', 'assignment', 'assignment=unknown', 'assignment=AssignedToMe', 'assignment=%20',
    'assignedToUserId=', 'assignedToUserId', 'assignedToUserId=invalid', 'assignedToUserId=%20',
    'assignedToUserId=00000000-0000-0000-0000-000000000000',
    `assignment=unassigned&assignedToUserId=${agentA.user.id}`,
    `assignment=assignedToMe&assignedToUserId=${agentA.user.id}`,
    'assignment=unassigned&assignedToUserId=',
    'assignment=unassigned&assignment=assignedToMe',
    `assignedToUserId=${agentA.user.id}&assignedToUserId=${adminA.user.id}`,
  ];
  for (const session of [adminA, agentA, customerA]) {
    for (const query of invalid) {
      check(`ND005 ${session.user.role} invalid query ${query}`, (await call(`/api/tickets?${query}`, { session })).status, 400);
    }
  }
}
