import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';

const sql = statement => execFileSync('docker', ['compose', '-p', 'novadesk', 'exec', '-T', 'postgres', 'psql', '-U', 'novadesk', '-d', 'novadesk', '-v', 'ON_ERROR_STOP=1', '-At'], { input: statement, encoding: 'utf8' }).trim();
const quote = value => `'${value.replaceAll("'", "''")}'`;
function uuid(value) { assert.match(value, /^[0-9a-f-]{36}$/i); return `${quote(value)}::uuid`; }
function expectConstraint(statement, name, code) {
  sql(`DO $$ DECLARE actual text; BEGIN BEGIN ${statement}; RAISE EXCEPTION 'Expected constraint was not enforced'; EXCEPTION WHEN SQLSTATE '${code}' THEN GET STACKED DIAGNOSTICS actual = CONSTRAINT_NAME; IF actual <> '${name}' THEN RAISE EXCEPTION 'Unexpected constraint %', actual; END IF; END; END $$;`);
}
function trigger(table, event, condition, body, deferred = false) {
  const name = `nd007_${randomUUID().replaceAll('-', '')}`;
  sql(`CREATE FUNCTION ${name}() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF ${condition} THEN ${body}; END IF; RETURN ${event === 'DELETE' ? 'OLD' : 'NEW'}; END $$;
CREATE ${deferred ? 'CONSTRAINT ' : ''}TRIGGER ${name} ${deferred ? 'AFTER' : 'BEFORE'} ${event} ON "${table}" ${deferred ? 'DEFERRABLE INITIALLY DEFERRED' : ''} FOR EACH ROW EXECUTE FUNCTION ${name}();`);
  return () => sql(`DROP TRIGGER IF EXISTS ${name} ON "${table}"; DROP FUNCTION IF EXISTS ${name}();`);
}
async function waitForDelay() {
  for (let i = 0; i < 50; i++) { await sleep(100); if (Number(sql("SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND wait_event='PgSleep';")) > 0) return; }
  throw Error('Controlled request never entered trigger delay');
}

export async function checkTagPostgres({ check, request, tag, ticket, read, update, adminA, agentA, adminB, a, foreign, foreignTicket }) {
  let t = await ticket(); const id = uuid(t.id), tenant = uuid(adminA.user.tenantId);
  assert.equal(sql(`SELECT "Version" FROM "Tickets" WHERE "Id"=${id} AND "TenantId"=${tenant}`), t.version);
  const set = await update(t, [a.id]); assert.equal(set.status, 200); t = set.data;
  const insert = (tid, ticketId, tagId) => `INSERT INTO "TicketTags" ("TenantId","TicketId","TagId") VALUES (${uuid(tid)},${uuid(ticketId)},${uuid(tagId)})`;
  expectConstraint(insert(adminA.user.tenantId, t.id, a.id), 'PK_TicketTags', '23505'); check('ND007 DB composite primary key', true, true);
  expectConstraint(insert(adminA.user.tenantId, t.id, foreign.id), 'FK_TicketTags_Tag', '23503');
  expectConstraint(insert(adminB.user.tenantId, t.id, foreign.id), 'FK_TicketTags_Ticket', '23503');
  expectConstraint(insert(adminB.user.tenantId, foreignTicket.id, a.id), 'FK_TicketTags_Tag', '23503');
  check('ND007 DB bidirectional composite FK isolation', true, true);
  expectConstraint(`DELETE FROM "Tags" WHERE "Id"=${uuid(a.id)}`, 'FK_TicketTags_Tag', '23503'); check('ND007 DB restrict delete', true, true);
  const metadata = JSON.parse(sql(`SELECT json_build_object('tenant',"TenantId",'actor',"ActorId") FROM "History" WHERE "TicketId"=${id} AND "Action"='TagAdded' LIMIT 1;`));
  assert.deepEqual(metadata, { tenant: adminA.user.tenantId, actor: adminA.user.id }); check('ND007 DB trusted audit context', true, true);
  const b = await tag(`ND007-${randomUUID()} rollback`);
  const retainedVersion = sql('SELECT xmin::text FROM "TicketTags" WHERE "TicketId"=' + id + ' AND "TagId"=' + uuid(a.id));
  const expanded = await update(t, [a.id, b.id]); assert.equal(expanded.status, 200); t = expanded.data;
  assert.equal(sql('SELECT xmin::text FROM "TicketTags" WHERE "TicketId"=' + id + ' AND "TagId"=' + uuid(a.id)), retainedVersion);
  const reduced = await update(t, [a.id]); assert.equal(reduced.status, 200); t = reduced.data;
  assert.equal(sql('SELECT xmin::text FROM "TicketTags" WHERE "TicketId"=' + id + ' AND "TagId"=' + uuid(a.id)), retainedVersion);
  check('ND007 set difference preserves unchanged join row xmin', true, true);
  let before = await read(t);
  let cleanup = trigger('History', 'INSERT', `NEW."TicketId"=${id}`, "RAISE EXCEPTION 'ND007 controlled commit failure'", true);
  try {
    check('ND007 unrelated DB error remains 500', (await update(t, [b.id])).status, 500);
    assert.deepEqual(await read(t), before); check('ND007 commit rollback ticket links and histories', true, true);
  } finally { cleanup(); }
  cleanup = trigger('History', 'INSERT', `NEW."TicketId"=${id}`, 'PERFORM pg_sleep(2)', true);
  try {
    const results = await Promise.all([update(t, [b.id]), update(t, [], agentA)]);
    assert.deepEqual(results.map(r => r.status).sort(), [200, 409]);
    const after = await read(t), winner = results.find(r => r.status === 200);
    assert.equal(after.ticket.version, winner.data.version);
    const added = after.history.filter(h => !before.history.some(x => x.id === h.id));
    assert.equal(added.length, after.tags.length === 1 ? 2 : 1);
    assert.ok(added.some(h => h.action === 'TagRemoved' && h.oldValue === a.name));
    t = after.ticket; check('ND007 concurrent set one winner only audited', true, true);
  } finally { cleanup(); }
  const duplicateName = `ND007-${randomUUID()}`;
  cleanup = trigger('Tags', 'INSERT', `NEW."Name"=${quote(duplicateName)}`, 'PERFORM pg_sleep(2)');
  try {
    const results = await Promise.all([request('/api/tags', adminA, 'POST', { name: duplicateName }), request('/api/tags', adminA, 'POST', { name: duplicateName })]);
    assert.deepEqual(results.map(r => r.status).sort(), [201, 409]); check('ND007 concurrent duplicate create controlled 409', true, true);
  } finally { cleanup(); }
  const renameA = await tag(`ND007-${randomUUID()} A`), renameB = await tag(`ND007-${randomUUID()} B`), renamed = `ND007-${randomUUID()}`;
  cleanup = trigger('Tags', 'UPDATE', `NEW."Name"=${quote(renamed)}`, 'PERFORM pg_sleep(2)');
  try {
    const results = await Promise.all([renameA, renameB].map(x => request(`/api/tags/${x.id}`, adminA, 'PUT', { name: renamed })));
    assert.deepEqual(results.map(r => r.status).sort(), [200, 409]); check('ND007 concurrent duplicate rename controlled 409', true, true);
  } finally { cleanup(); }
  // Both lock orderings are exercised only on newly created fixtures.
  for (const deletionFirst of [false, true]) {
    const raceTag = await tag(`ND007-${randomUUID()} race`), raceTicket = await ticket();
    cleanup = deletionFirst
      ? trigger('Tags', 'DELETE', `OLD."Id"=${uuid(raceTag.id)}`, 'PERFORM pg_sleep(3)')
      : trigger('TicketTags', 'INSERT', `NEW."TicketId"=${uuid(raceTicket.id)}`, 'PERFORM pg_sleep(3)', true);
    let first;
    try {
      first = deletionFirst ? request(`/api/tags/${raceTag.id}`, adminA, 'DELETE') : update(raceTicket, [raceTag.id]);
      await waitForDelay();
      const second = deletionFirst ? update(raceTicket, [raceTag.id]) : request(`/api/tags/${raceTag.id}`, adminA, 'DELETE');
      const [r1, r2] = await Promise.all([first, second]);
      assert.equal(r1.status, deletionFirst ? 204 : 200); assert.equal(r2.status, 409);
      const final = await read(raceTicket);
      assert.equal(final.tags.length, deletionFirst ? 0 : 1);
      assert.equal(final.history.filter(h => h.action === 'TagAdded').length, deletionFirst ? 0 : 1);
      if (deletionFirst) assert.equal(final.ticket.version, raceTicket.version);
      check(`ND007 bind/delete race deletionFirst=${deletionFirst}`, true, true);
    } finally { if (first) await first; cleanup(); }
  }
  assert.equal(sql("SELECT count(*) FROM pg_trigger WHERE tgname LIKE 'nd007_%';"), '0');
  assert.equal(sql("SELECT count(*) FROM pg_proc WHERE proname LIKE 'nd007_%';"), '0');
  check('ND007 temporary DB objects removed', true, true);
}
