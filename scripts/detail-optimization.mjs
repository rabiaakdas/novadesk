import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';

export async function checkDetailOptimization({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB }) {
  const pass = (name, actual, expected) => { assert.deepEqual(actual, expected, name); check('ND011 ' + name, true, true); };
  async function create(session, categoryId) {
    const r = await call('/api/tickets', { session, method: 'POST', body: { title: 'ND011 isolated detail fixture', description: 'Sentetik detay sözleşmesi ve sorgu testi.', categoryId, priority: 'Normal' } });
    assert.equal(r.status, 201); return r.data;
  }
  const ticket = await create(customerA, catA[0].id), foreign = await create(customerB, catB[0].id);
  const path = `/api/tickets/${ticket.id}`;
  assert.equal((await call(path + '/comments', { session: agentA, method: 'POST', body: { body: 'ND011 retained comment' } })).status, 204);
  const tag = await call('/api/tags', { session: adminA, method: 'POST', body: { name: `ND011-${randomUUID()}` } }); assert.equal(tag.status, 201);
  const version = (await call(path, { session: adminA })).data.ticket.version;
  assert.equal((await call(path + '/tags', { session: agentA, method: 'PUT', body: { tagIds: [tag.data.id], version } })).status, 200);
  const before = (await call(path, { session: customerA })).data;
  for (const session of [customerA, agentA, adminA]) {
    for (const suffix of ['', '?includeHistory=true', '?includeHistory=false']) {
      const r = await call(path + suffix, { session }); pass(`${session.user.role} ${suffix || 'default'} HTTP`, r.status, 200);
      pass(`${session.user.role} ${suffix || 'default'} response`, r.data, suffix.endsWith('false') ? { ...before, history: [] } : before);
    }
  }
  for (const suffix of ['', '?includeHistory=true', '?includeHistory=false', '?includeHistory=invalid']) {
    for (const session of [customerA2, adminB, customerB]) pass(`ownership/isolation ${session.user.role} ${suffix}`, (await call(path + suffix, { session })).status, 404);
    for (const session of [adminA, customerA]) pass(`reverse isolation ${session.user.role} ${suffix}`, (await call(`/api/tickets/${foreign.id}${suffix}`, { session })).status, 404);
    pass(`anonymous ${suffix}`, (await call(path + suffix)).status, 401);
    pass(`missing ${suffix}`, (await call(`/api/tickets/${randomUUID()}${suffix}`, { session: adminA })).status, 404);
  }
  for (const query of ['includeHistory', 'includeHistory=', 'includeHistory=no', 'includeHistory=1', 'includeHistory=True', 'includeHistory=%20false%20', 'includeHistory=true&includeHistory=false', 'includeHistory=false&includeHistory=false', 'includeHistory=true&IncludeHistory=true']) {
    const r = await call(path + '?' + query, { session: customerA }); pass(`invalid ${query}`, r.status, 400); assert.equal(r.data.status, 400); assert.ok(r.data.traceId);
  }
  pass('detail preserved after invalid reads', (await call(path, { session: adminA })).data, before);
  pass('paged history still complete', (await call(path + '/history', { session: customerA })).data.totalCount, before.history.length);
  pass('history options still complete', (await call(path + '/history/filter-options', { session: customerA })).data.actions.toSorted(), [...new Set(before.history.map(h => h.action))].sort());
  if (process.env.HISTORY_DB_CHECKS !== '1') { console.log('SKIP ND011 PostgreSQL query execution checks (set HISTORY_DB_CHECKS=1)'); return; }
  const args = ['compose', '-p', 'novadesk', 'exec', '-T', 'postgres', 'psql', '-U', 'novadesk', '-d', 'novadesk', '-v', 'ON_ERROR_STOP=1', '-At'];
  const sql = statement => execFileSync('docker', args, { input: statement, encoding: 'utf8' }).trim();
  const uuid = value => { assert.match(value, /^[0-9a-f-]{36}$/i); return `'${value}'::uuid`; };
  assert.equal(sql(`SELECT "TenantId" FROM "Tickets" WHERE "Id"=${uuid(ticket.id)};`), customerA.user.tenantId);
  const emptyId = randomUUID();
  sql(`INSERT INTO "Tickets" ("Id","TenantId","Title","Description","Status","Priority","CategoryId","CreatedByUserId","CreatedAt","UpdatedAt","Version") SELECT ${uuid(emptyId)},"TenantId",'ND011 empty history fixture',"Description","Status","Priority","CategoryId","CreatedByUserId","CreatedAt","UpdatedAt",${uuid(randomUUID())} FROM "Tickets" WHERE "Id"=${uuid(ticket.id)};`);
  for (const suffix of ['', '?includeHistory=true', '?includeHistory=false']) pass('empty history ' + suffix, (await call(`/api/tickets/${emptyId}${suffix}`, { session: customerA })).data.history, []);
  // A short transaction lock is only used in the isolated development/CI database.
  // The true request must wait on History; false must finish while the same lock is held.
  const locker = spawn('docker', args, { stdio: ['pipe', 'pipe', 'pipe'] });
  let output = '', errors = ''; locker.stdout.on('data', b => { output += b; }); locker.stderr.on('data', b => { errors += b; });
  const closed = new Promise(resolve => locker.on('close', resolve));
  const pending = [];
  const waitingSql = `SELECT a.query FROM pg_locks l JOIN pg_stat_activity a ON a.pid=l.pid WHERE l.relation='"History"'::regclass AND NOT l.granted AND a.datname=current_database();`;
  try {
    locker.stdin.write("SET lock_timeout='2s'; SET idle_in_transaction_session_timeout='15s'; BEGIN; LOCK TABLE \"History\" IN ACCESS EXCLUSIVE MODE; SELECT 'ND011_LOCKED';\n");
    for (let i=0; i<40 && !output.includes('ND011_LOCKED'); i++) await new Promise(r => setTimeout(r, 100));
    assert.ok(output.includes('ND011_LOCKED'), 'History lock acquired: ' + errors);
    pending.push(call(path + '?includeHistory=true', { session: customerA }));
    let query=''; for(let i=0;i<20&&!query;i++){ query=sql(waitingSql); if(!query) await new Promise(r=>setTimeout(r,100)); }
    assert.match(query, /FROM "History"/);
    pass('true executes actual PostgreSQL History SELECT', true, true);
    const omitted = await call(path + '?includeHistory=false', { session: customerA });
    pass('false succeeds while History reads are blocked', omitted.status, 200);
    pass('false preserves data without history query', omitted.data, { ...before, history: [] });
    assert.match(sql(waitingSql), /FROM "History"/);
    pass('positive-control History SELECT remains blocked after false completes', true, true);
    fs.mkdirSync('TestResults', { recursive:true }); fs.writeFileSync('TestResults/nd011-sql.json', JSON.stringify({method:'History transaction lock positive-control, pg_stat_activity SELECT captured; false completed while true remained blocked',query},null,2));
  } finally {
    locker.stdin.end('ROLLBACK;\n\\q\n'); await closed;
    const results = await Promise.all(pending); for(const r of results) assert.equal(r.status,200);
  }
  pass('History lock released and reads restored', (await call(path, { session: customerA })).data, before);
}
