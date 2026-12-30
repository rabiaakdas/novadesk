import assert from 'node:assert/strict';
import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import { execFile, spawn } from 'node:child_process';

// Standalone targeted API/PG regression; only synthetic users from this run are removed.
const env = fs.existsSync('.env') ? Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => { const i=l.indexOf('='); return [l.slice(0,i),l.slice(i+1)]; })) : process.env;
const base=process.env.API_URL ?? 'http://localhost:'+(env.BACKEND_PORT ?? 5085);
assert.ok(env.SEED_PASSWORD, 'SEED_PASSWORD required');
const args=['compose','-p','novadesk','exec','-T','postgres','psql','-U','novadesk','-d','novadesk','-X','-qAt','-v','ON_ERROR_STOP=1'];
const sql=input=>new Promise((resolve,reject)=>{
  const child=execFile('docker',args,{encoding:'utf8',timeout:15000},(error,stdout)=>error?reject(new Error('User test PostgreSQL command failed')):resolve(stdout.trim()));
  child.stdin.end(input);
});
const quote=value=>"'"+value.replaceAll("'","''")+"'";
let checks=0;
const cleanupErrors=[];
async function cleanup(step,action) {
  try { await action(); }
  catch {
    // Only fixed step names are logged; never raw SQL, cookies, credentials or response bodies.
    const error=new Error('Cleanup failed: '+step);
    cleanupErrors.push(error);console.error(error.message);
  }
}
const check=(name,actual,expected)=>{assert.deepEqual(actual,expected,name);checks++;console.log('PASS '+name);};
async function call(path,session,body) {
  const r=await fetch(base+path,{method:'POST',signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session.accessToken}: {})},body:JSON.stringify(body)});
  const text=await r.text();let data;try{data=JSON.parse(text);}catch{data=null;}
  return {status:r.status,data,cookies:r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ')};
}
const sessions=[];
async function login(tenant) {
  const r=await call('/api/auth/login',null,{tenant,email:'admin@'+tenant+'.example',password:env.SEED_PASSWORD});
  check('admin login '+tenant,r.status,200);sessions.push(r);return r.data;
}
async function lock() {
  const child=spawn('docker',args,{stdio:['pipe','pipe','pipe']});let buffer='';
  child.stderr.on('data',()=>{});
  const closed=new Promise(resolve=>child.on('close',resolve));
  try {
    const pid=await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('User locker readiness timeout')),15000);
      child.on('error',()=>{clearTimeout(timer);reject(new Error('User locker failed'));});
      child.on('close',()=>{clearTimeout(timer);reject(new Error('User locker exited before ready'));});
      child.stdout.on('data',b=>{buffer+=b;const m=buffer.match(/READY:(\d+)/);if(m){clearTimeout(timer);resolve(Number(m[1]));}});
      child.stdin.write('BEGIN; SET LOCAL idle_in_transaction_session_timeout = \'30s\'; LOCK TABLE "AspNetUsers" IN SHARE MODE; SELECT \'READY:\' || pg_backend_pid();\n');
    });
    return {pid,async release(){child.stdin.end('ROLLBACK;\n');await closed;}};
  } catch(error) {await cleanup('locker initialization rollback',async()=>{child.stdin.end('ROLLBACK;\n');await closed;});throw error;}
}
function observe(promise) {
  const r={state:'pending',status:null};
  r.promise=promise.then(value=>{r.state='completed';r.status=value.status;return value;},()=>{r.state='failed';throw new Error('User API request failed');});
  r.promise.catch(()=>{});return r;
}
async function barrier(locker,requests) {
  const deadline=performance.now()+20000;let snapshot=[];
  while(performance.now()<deadline) {
    snapshot=JSON.parse(await sql('WITH RECURSIVE blocked(pid) AS (SELECT pid FROM pg_stat_activity WHERE '+locker.pid+'=ANY(pg_blocking_pids(pid)) UNION SELECT a.pid FROM pg_stat_activity a JOIN blocked b ON b.pid=ANY(pg_blocking_pids(a.pid))) SELECT coalesce(json_agg(json_build_object(\'pid\',a.pid,\'waitType\',a.wait_event_type,\'blockers\',pg_blocking_pids(a.pid),\'userInsert\',a.query LIKE \'%INSERT INTO "AspNetUsers"%\',\'blockedByTest\',a.pid IN (SELECT pid FROM blocked))),\'[]\'::json) FROM pg_stat_activity a WHERE a.datname=\'novadesk\' AND a.backend_type=\'client backend\' AND a.pid<>pg_backend_pid();'));
    if(requests.some(r=>r.state!=='pending'))break;
    if(snapshot.filter(r=>r.userInsert&&r.waitType==='Lock'&&r.blockedByTest).length===2) {check('both user INSERTs wait on test lock',true,true);return;}
  }
  throw new Error('User INSERT barrier failed: '+JSON.stringify({requests:requests.map(({state,status})=>({state,status})),database:snapshot}));
}
const prefix='nd030-'+randomUUID();
const emails=[prefix+'-same@example.test',prefix+'-case@example.test'];
const created=[];
let testError;
try {
  const index=JSON.parse(await sql("SELECT json_build_object('unique',i.indisunique,'valid',i.indisvalid,'definition',pg_get_indexdef(i.indexrelid)) FROM pg_index i JOIN pg_class c ON c.oid=i.indexrelid WHERE c.relname='IX_AspNetUsers_TenantId_NormalizedEmail';"));
  check('live email index unique and valid',[index.unique,index.valid],[true,true]);
  assert.match(index.definition,/UNIQUE INDEX.*ON.*"AspNetUsers".*\("TenantId", "NormalizedEmail"\)/);checks++;console.log('PASS live index tenant/email columns');
  const a=await login('atlas'),b=await login('poyraz');
  const body=email=>({displayName:'ND030 Synthetic',email,password:env.SEED_PASSWORD,role:'Customer'});
  for(const [n,email] of emails.entries()) {
    const locker=await lock();let requests=[];
    try {
      requests=[observe(call('/api/users',a,body(email))),observe(call('/api/users',a,body(n?email.toUpperCase():email)))];
      await barrier(locker,requests);
    } finally {
      await cleanup('race '+n+' lock release',()=>locker.release());
      // Drain both bounded HTTP requests even if releasing the lock failed.
      await Promise.allSettled(requests.map(r=>r.promise));
    }
    const results=await Promise.all(requests.map(r=>r.promise));
    console.log('Concurrent HTTP statuses: '+results.map(r=>r.status).sort().join(','));
    check('race '+n+' returns one create and one conflict',results.map(r=>r.status).sort(),[201,409]);
    check('race '+n+' duplicate message',results.find(r=>r.status===409).data.title,'Bu e-posta firmada kayıtlı.');
    created.push(results.find(r=>r.status===201).data.id);
    const rows=JSON.parse(await sql('SELECT coalesce(json_agg(json_build_object(\'id\',u."Id",\'tenant\',u."TenantId",\'role\',r."Name")),\'[]\'::json) FROM "AspNetUsers" u LEFT JOIN "AspNetUserRoles" ur ON ur."UserId"=u."Id" LEFT JOIN "AspNetRoles" r ON r."Id"=ur."RoleId" WHERE u."NormalizedEmail"='+quote(email.toUpperCase())+';'));
    check('race '+n+' exactly one user with correct role',rows,[{id:created.at(-1),tenant:a.user.tenantId,role:'Customer'}]);
  }
  const duplicate=await call('/api/users',a,body(emails[0]));
  check('normal duplicate status',duplicate.status,409);
  check('normal duplicate message',duplicate.data.title,'Bu e-posta firmada kayıtlı.');
  const foreign=await call('/api/users',b,body(emails[0].toUpperCase()));
  check('same email in other tenant creates',foreign.status,201);
  const tenants=JSON.parse(await sql('SELECT json_agg("TenantId" ORDER BY "TenantId") FROM "AspNetUsers" WHERE "NormalizedEmail"='+quote(emails[0].toUpperCase())+';'));
  check('same normalized email has two tenant records',tenants.sort(),[a.user.tenantId,b.user.tenantId].sort());
  console.log('PASS '+checks+' targeted API/PostgreSQL checks');
} catch(error) {
  testError=error;
} finally {
  // Exact randomized emails, including rows from a failed baseline run; never reset existing data.
  const where='"NormalizedEmail" IN ('+emails.map(e=>quote(e.toUpperCase())).join(',')+')';
  await cleanup('synthetic users and roles',()=>sql('BEGIN; DELETE FROM "AspNetUserRoles" WHERE "UserId" IN (SELECT "Id" FROM "AspNetUsers" WHERE '+where+'); DELETE FROM "AspNetUsers" WHERE '+where+'; COMMIT;'));
  for(const [index,session] of sessions.entries()) {
    await cleanup('admin session '+index+' logout',async()=>{
      const r=await fetch(base+'/api/auth/logout',{method:'POST',headers:{Cookie:session.cookies},signal:AbortSignal.timeout(30000)});
      assert.equal(r.status,204,'test admin session cleanup');
    });
  }
  if(!cleanupErrors.length)console.log('Synthetic users/roles removed; test admin sessions logged out.');
}
if(testError)throw testError;
if(cleanupErrors.length)throw new AggregateError(cleanupErrors,'User creation test cleanup failed');
