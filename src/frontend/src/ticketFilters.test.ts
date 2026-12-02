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
