import { checkAuthRotation } from './auth-rotation.mjs';
import { checkWatchlist } from './watchlist.mjs';
import { checkInternalNotes } from './internal-notes.mjs';
import { checkDetailOptimization } from './detail-optimization.mjs';
import { checkHistoryFiltering } from './history-filtering.mjs';
import { checkTagging } from './tagging.mjs';
import { checkDetailedHistory } from './detailed-history.mjs';
import { checkAssignmentFilters } from './assignment-filters.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const env = fs.existsSync('.env') ? Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => { const i = l.indexOf('='); return [l.slice(0, i), l.slice(i + 1)]; })) : process.env;
const base = process.env.API_URL ?? `http://localhost:${env.BACKEND_PORT ?? 5085}`;
const password = env.SEED_PASSWORD;
assert.ok(password, 'SEED_PASSWORD required');
const results = [];
async function call(path, { session, method = 'GET', body, cookie, origin } = {}) {
  const response = await fetch(`${base}${path}`, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(session ? { Authorization: `Bearer ${session.accessToken}` } : {}), ...(cookie ? { Cookie: cookie } : {}), ...(origin ? { Origin: origin } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await response.text(); let data; try { data = JSON.parse(text); } catch { data = text; }
  return { status: response.status, data, cookie: response.headers.get('set-cookie')?.split(';')[0] };
}
function check(name, actual, expected = 200) { assert.equal(actual, expected, name); results.push({ name, passed: true }); console.log(`PASS ${name}`); }
async function login(tenant, alias) {
  const result = await call('/api/auth/login', { method: 'POST', body: { tenant, email: `${alias}@${tenant}.example`, password } });
  check(`login ${tenant}/${alias}`, result.status); return { ...result.data, cookie: result.cookie };
}
async function getTicket(id, session) { const result = await call(`/api/tickets/${id}`, { session }); check('ticket detail', result.status); return result.data.ticket; }
try {
  if (process.env.CI) assert.ok(process.env.HISTORY_DB_CHECKS === '1' && process.env.TAG_DB_CHECKS === '1' && process.env.INTERNAL_NOTES_DB_CHECKS === '1' && process.env.WATCHLIST_DB_CHECKS === '1' && process.env.AUTH_DB_CHECKS === '1', 'CI requires HISTORY_DB_CHECKS=1, TAG_DB_CHECKS=1 and INTERNAL_NOTES_DB_CHECKS=1, WATCHLIST_DB_CHECKS=1, AUTH_DB_CHECKS=1');
  check('liveness', (await call('/health/live')).status);
  check('database readiness', (await call('/health/ready')).status);
  check('anonymous access denied', (await call('/api/tickets')).status, 401);
  check('invalid login denied', (await call('/api/auth/login', { method: 'POST', body: { tenant: 'atlas', email: 'customer@atlas.example', password: 'WrongPassword!1' } })).status, 401);
  const adminA = await login('atlas', 'admin'); const agentA = await login('atlas', 'agent'); const customerA = await login('atlas', 'customer'); const customerA2 = await login('atlas', 'customer2');
  const adminB = await login('poyraz', 'admin'); const customerB = await login('poyraz', 'customer'); const adminC = await login('meridyen', 'admin');
  const catA = (await call('/api/categories', { session: customerA })).data;
  const catB = (await call('/api/categories', { session: customerB })).data;
  const agentsA = (await call('/api/agents', { session: adminA })).data;
  const agentsB = (await call('/api/agents', { session: adminB })).data;
  await checkAssignmentFilters({ call, check, adminA, agentA, customerA, adminB, customerB, catA, catB });
  await checkDetailedHistory({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB, password });
  await checkTagging({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB });
  await checkHistoryFiltering({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB, password });
  await checkDetailOptimization({ call, check, adminA, agentA, customerA, customerA2, adminB, customerB, catA, catB });
  await checkInternalNotes({ call, check, adminA, agentA, customerA, adminB, customerB, catA, catB });
  await checkWatchlist({ call, check, adminA, agentA, customerA, adminB, customerB, catA, catB, password });
  for (const session of [adminA, adminB, adminC]) {
    const r = await call('/api/tickets?pageSize=100', { session }); check('tenant seeded tickets', r.data.total >= 12, true);
    const users = await call('/api/users', { session }); check('tenant seeded users', users.data.length >= 5, true);
  }
  const body = { title: `Smoke ${Date.now()} destek talebi`, description: 'Otomatik kabul testi için oluşturulan sentetik talep.', categoryId: catA[0].id, priority: 'High', tenantId: adminB.user.tenantId, createdByUserId: adminB.user.id };
  const created = await call('/api/tickets', { session: customerA, method: 'POST', body }); check('create ticket', created.status, 201);
  let ticket = created.data; const id = ticket.id;
  check('client tenant spoofing ignored', ticket.tenantId, customerA.user.tenantId);
  check('client owner spoofing ignored', ticket.createdByUserId, customerA.user.id);
  check('other customer in same tenant denied', (await call(`/api/tickets/${id}`, { session: customerA2 })).status, 404);
  for (const foreign of [adminB, customerB]) {
    for (const [suffix, method, request] of [ ['', 'GET'], ['', 'PUT', { ...body, version: ticket.version }], ['/comments', 'POST', { body: 'Yetkisiz yorum denemesi' }], ['/status', 'POST', { status: 'InProgress', version: ticket.version }] ]) {
      check(`foreign ${foreign.user.role} denied ${method} ${suffix || 'detail'}`, (await call(`/api/tickets/${id}${suffix}`, { session: foreign, method, body: request })).status, 404);
    }
    const listing = await call('/api/tickets?pageSize=100', { session: foreign }); check('foreign listing excludes ticket', listing.data.items.some(t => t.id === id), false);
  }
  const bTickets = (await call('/api/tickets', { session: adminB })).data.items;
  check('reverse tenant access denied', (await call(`/api/tickets/${bTickets[0].id}`, { session: adminA })).status, 404);
  check('foreign category rejected', (await call('/api/tickets', { session: customerA, method: 'POST', body: { ...body, categoryId: catB[0].id } })).status, 400);
  check('invalid DTO rejected', (await call('/api/tickets', { session: customerA, method: 'POST', body: { ...body, title: '' } })).status, 400);
  check('invalid priority rejected', (await call('/api/tickets', { session: customerA, method: 'POST', body: { ...body, priority: 999 } })).status, 400);
  check('customer admin list denied', (await call('/api/users', { session: customerA })).status, 403);
  check('agent admin list denied', (await call('/api/users', { session: agentA })).status, 403);
  check('customer tenant edit denied', (await call('/api/tenant', { session: customerA, method: 'PUT', body: { name: 'Denied', supportEmail: 'test@example.com', welcomeMessage: 'Denied' } })).status, 403);
  check('customer assignment denied', (await call(`/api/tickets/${id}/assignment`, { session: customerA, method: 'POST', body: { userId: agentsA[0].id, version: ticket.version } })).status, 403);
  check('foreign assignee rejected', (await call(`/api/tickets/${id}/assignment`, { session: agentA, method: 'POST', body: { userId: agentsB[0].id, version: ticket.version } })).status, 400);
  check('customer cannot progress open ticket', (await call(`/api/tickets/${id}/status`, { session: customerA, method: 'POST', body: { status: 'InProgress', version: ticket.version } })).status, 400);
  check('invalid lifecycle edge rejected', (await call(`/api/tickets/${id}/status`, { session: agentA, method: 'POST', body: { status: 'Closed', version: ticket.version } })).status, 400);
  const edited = await call(`/api/tickets/${id}`, { session: customerA, method: 'PUT', body: { ...body, title: `${body.title} güncel`, version: ticket.version } }); check('owner edits open ticket', edited.status); ticket = edited.data;
  const staleVersion = ticket.version;
  const assigned = await call(`/api/tickets/${id}/assignment`, { session: agentA, method: 'POST', body: { userId: agentA.user.id, version: ticket.version } }); check('staff assigns ticket', assigned.status); ticket = assigned.data;
  check('stale edit rejected', (await call(`/api/tickets/${id}`, { session: agentA, method: 'PUT', body: { ...body, version: staleVersion } })).status, 409);
  check('comment created', (await call(`/api/tickets/${id}/comments`, { session: customerA, method: 'POST', body: { body: 'Ek bilgi: adımlar test ortamında tekrarlandı.' } })).status, 204);
  ticket = await getTicket(id, agentA);
  for (const [status, session] of [['InProgress', agentA], ['Resolved', agentA], ['InProgress', customerA], ['Resolved', agentA], ['Closed', adminA]]) {
    const changed = await call(`/api/tickets/${id}/status`, { session, method: 'POST', body: { status, version: ticket.version } }); check(`transition ${ticket.status} to ${status} by ${session.user.role}`, changed.status); ticket = changed.data;
  }
  check('closed comment rejected', (await call(`/api/tickets/${id}/comments`, { session: customerA, method: 'POST', body: { body: 'Kapalı talebe eklenmemeli.' } })).status, 400);
  const detail = (await call(`/api/tickets/${id}`, { session: customerA })).data;
  check('history retained', detail.history.length >= 9, true); check('comments retained', detail.comments.length, 1);
  const filtered = await call('/api/tickets?status=Closed&priority=High&pageSize=1&page=1', { session: customerA }); check('pagination size', filtered.data.items.length, 1); check('status filter', filtered.data.items[0].status, 'Closed');
  check('bad pagination rejected', (await call('/api/tickets?page=0', { session: customerA })).status, 400);
  const ownerList = (await call('/api/tickets?pageSize=100', { session: customerA })).data.items; check('customer sees own only', ownerList.every(t => t.createdByUserId === customerA.user.id), true);
  check('dashboard', (await call('/api/dashboard', { session: customerA })).status);
  const settings = (await call('/api/tenant', { session: adminA })).data;
  check('tenant settings update', (await call('/api/tenant', { session: adminA, method: 'PUT', body: settings })).status, 204);
  check('foreign user update denied', (await call(`/api/users/${adminB.user.id}`, { session: adminA, method: 'PUT', body: { displayName: 'Denied', role: 'Admin', isActive: true } })).status, 404);
  check('last admin protected', (await call(`/api/users/${adminA.user.id}`, { session: adminA, method: 'PUT', body: { displayName: adminA.user.displayName, role: 'Customer', isActive: false } })).status, 400);
  const email = `smoke-${Date.now()}@atlas.example`;
  const newUser = await call('/api/users', { session: adminA, method: 'POST', body: { displayName: 'Smoke Test Kullanıcısı', email, password, role: 'Customer' } }); check('admin creates user', newUser.status, 201);
  const userSession = await call('/api/auth/login', { method: 'POST', body: { tenant: 'atlas', email, password } }); check('new user login', userSession.status);
  check('admin disables user', (await call(`/api/users/${newUser.data.id}`, { session: adminA, method: 'PUT', body: { displayName: 'Smoke Test Kullanıcısı', role: 'Customer', isActive: false } })).status, 204);
  check('disabled user token revoked', (await call('/api/auth/me', { session: userSession.data })).status, 401);
  check('disabled user refresh denied', (await call('/api/auth/refresh', { method: 'POST', cookie: userSession.cookie })).status, 401);
  check('cross-origin refresh blocked', (await call('/api/auth/refresh', { method: 'POST', cookie: customerA.cookie, origin: 'https://untrusted.example' })).status, 403);
  const renewed = await call('/api/auth/refresh', { method: 'POST', cookie: customerA.cookie }); check('refresh token rotation', renewed.status);
  check('old refresh cannot replay', (await call('/api/auth/refresh', { method: 'POST', cookie: customerA.cookie })).status, 401);
  check('logout', (await call('/api/auth/logout', { method: 'POST', cookie: renewed.cookie, session: renewed.data })).status, 204);
  check('logout invalidates access', (await call('/api/auth/me', { session: renewed.data })).status, 401);
  check('logout invalidates refresh', (await call('/api/auth/refresh', { method: 'POST', cookie: renewed.cookie })).status, 401);
  check('tampered JWT rejected', (await call('/api/tickets', { session: { accessToken: adminA.accessToken.slice(0, -8) + 'invalidX' } })).status, 401);
  const foreignUserIds = (await call('/api/users', { session: adminB })).data.map(u => u.id);
  check('admin user list tenant scoped', (await call('/api/users', { session: adminA })).data.every(u => !foreignUserIds.includes(u.id)), true);
  await checkAuthRotation({check,password,base,env});
  console.log(`\n${results.length} checks passed.`);
} catch (error) { console.error(error); results.push({ name: error.message, passed: false }); process.exitCode = 1; }
finally { fs.mkdirSync('TestResults', { recursive: true }); fs.writeFileSync('TestResults/smoke.json', JSON.stringify({ at: new Date().toISOString(), base, results }, null, 2)); }
