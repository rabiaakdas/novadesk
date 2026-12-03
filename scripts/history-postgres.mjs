import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';

function sql(statement) {
  return execFileSync('docker', ['compose', '-p', 'novadesk', 'exec', '-T', 'postgres', 'psql', '-U', 'novadesk', '-d', 'novadesk', '-v', 'ON_ERROR_STOP=1', '-At'], { input: statement, encoding: 'utf8' }).trim();
}
function uuid(value) {
  assert.match(value, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
  return `'${value}'::uuid`;
}

export async function checkHistoryPostgres({ call, check, adminA, agentA, catA, password, create, read, editBody, auditExpectations }) {
  const t = await create(adminA, catA[0].id);
  const id = uuid(t.id);
  assert.equal(sql(`SELECT "Version" FROM "Tickets" WHERE "Id"=${id} AND "TenantId"=${uuid(adminA.user.tenantId)};`), t.version, 'API must use this NovaDesk database');
  for (const expected of auditExpectations) {
    const actual = JSON.parse(sql(`SELECT json_build_object('actorId', "ActorId", 'tenantId', "TenantId") FROM "History" WHERE "Id"=${uuid(expected.id)};`));
    assert.deepEqual(actual, { actorId: expected.actorId, tenantId: expected.tenantId });
  }
  check('ND006 PostgreSQL ActorId/TenantId match authenticated actors', true, true);
  const legacy = JSON.parse(sql(`SELECT json_build_object('ticketId', "TicketId", 'id', "Id", 'detail', "Detail") FROM "History" WHERE "TenantId"=${uuid(adminA.user.tenantId)} AND "Field" IS NULL AND "Action" IN ('Edited','StatusChanged','Assigned') ORDER BY "CreatedAt" LIMIT 1;`));
  const legacyResponse = (await read(legacy.ticketId)).history.find(h => h.id === legacy.id);
  assert.ok(legacyResponse);
  assert.deepEqual([legacyResponse.detail, legacyResponse.field, legacyResponse.oldValue, legacyResponse.newValue], [legacy.detail, null, null, null]);
  check('ND006 legacy persisted history readable with null new fields', true, true);

  const suffix = randomUUID().replaceAll('-', '');
  const fn = `nd006_history_${suffix}`;
  const trigger = `nd006_${suffix}`;
  try {
    sql(`CREATE FUNCTION ${fn}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW."TicketId"=${id} THEN RAISE EXCEPTION 'ND006 controlled history failure'; END IF; RETURN NEW; END $$;
CREATE CONSTRAINT TRIGGER ${trigger} AFTER INSERT ON "History" DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ${fn}();`);
    const before = await read(t.id);
    const failed = await call(`/api/tickets/${t.id}`, { session: adminA, method: 'PUT', body: { ...editBody(t), title: 'Atomicity must roll back' } });
    check('ND006 controlled PostgreSQL commit failure HTTP', failed.status, 500);
    assert.deepEqual(await read(t.id), before);
    check('ND006 deferred commit failure rolls back ticket and all audit writes', true, true);

    sql(`CREATE OR REPLACE FUNCTION ${fn}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW."TicketId"=${id} THEN PERFORM pg_sleep(2); END IF; RETURN NEW; END $$;`);
    const concurrent = await Promise.all(['Concurrent title one', 'Concurrent title two'].map(title => call(`/api/tickets/${t.id}`, { session: adminA, method: 'PUT', body: { ...editBody(t), title } })));
    assert.deepEqual(concurrent.map(r => r.status).sort(), [200, 409]);
    const after = await read(t.id);
    const added = after.history.filter(h => !before.history.some(old => old.id === h.id));
    assert.equal(added.length, 1);
    assert.equal(added[0].field, 'Title');
    assert.equal(added[0].oldValue, t.title);
    assert.equal(added[0].newValue, after.ticket.title);
    assert.equal(after.ticket.title, concurrent.find(r => r.status === 200).data.title);
    check('ND006 competing saves: one success, one conflict, only winner audited', true, true);
  } finally {
    sql(`DROP TRIGGER IF EXISTS ${trigger} ON "History"; DROP FUNCTION IF EXISTS ${fn}();`);
  }
  assert.equal(sql(`SELECT count(*) FROM pg_trigger WHERE tgname='${trigger}';`), '0');
  check('ND006 controlled failure trigger removed', true, true);

  const user = await call('/api/users', { session: adminA, method: 'POST', body: { displayName: 'ND006 Pasif Eski Personel', email: `nd006-${suffix}@atlas.example`, password, role: 'SupportAgent' } });
  check('ND006 isolated legacy staff fixture created', user.status, 201);
  const passiveTicket = await create(adminA, catA[0].id);
  const assigned = await call(`/api/tickets/${passiveTicket.id}/assignment`, { session: adminA, method: 'POST', body: { userId: user.data.id, version: passiveTicket.version } });
  assert.equal(assigned.status, 200);
  try {
    sql(`UPDATE "AspNetUsers" SET "IsActive"=false WHERE "Id"=${uuid(user.data.id)} AND "TenantId"=${uuid(adminA.user.tenantId)};`);
    const before = await read(passiveTicket.id);
    const invalid = await call(`/api/tickets/${passiveTicket.id}/assignment`, { session: adminA, method: 'POST', body: { userId: user.data.id, version: assigned.data.version } });
    assert.equal(invalid.status, 400);
    assert.deepEqual(await read(passiveTicket.id), before);
    check('ND006 no-op does not bypass inactive new assignee validation', true, true);
    const changed = await call(`/api/tickets/${passiveTicket.id}/assignment`, { session: adminA, method: 'POST', body: { userId: agentA.user.id, version: assigned.data.version } });
    assert.equal(changed.status, 200);
    const added = (await read(passiveTicket.id)).history.filter(h => !before.history.some(old => old.id === h.id));
    assert.deepEqual(added.map(h => [h.field, h.oldValue, h.newValue]), [['Assignment', 'ND006 Pasif Eski Personel', agentA.user.displayName]]);
    check('ND006 inactive former staff display name is retained', true, true);
  } finally {
    sql(`UPDATE "AspNetUsers" SET "IsActive"=true WHERE "Id"=${uuid(user.data.id)} AND "TenantId"=${uuid(adminA.user.tenantId)};`);
  }
}
