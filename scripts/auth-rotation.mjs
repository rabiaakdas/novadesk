import assert from 'node:assert/strict';
import { createHmac, createHash, randomBytes } from 'node:crypto';
import { execFile, execFileSync, spawn } from 'node:child_process';
const args=['compose','-p','novadesk','exec','-T','postgres','psql','-U','novadesk','-d','novadesk','-X','-qAt','-v','ON_ERROR_STOP=1'];
const sql=input=>execFileSync('docker',args,{input,encoding:'utf8',timeout:15000}).trim();
const sqlAsync=input=>new Promise((resolve,reject)=>{const child=execFile('docker',args,{encoding:'utf8',timeout:15000},(error,stdout)=>error?reject(new Error('Auth barrier PostgreSQL probe failed')):resolve(stdout.trim()));child.stdin.end(input);});
const guid=id=>{assert.match(id,/^[a-f0-9-]{36}$/i);return `'${id}'::uuid`;};
export async function checkAuthRotation({check,password,base,env}) {
  if(process.env.AUTH_DB_CHECKS!=='1'){console.log('SKIP ND017 DB checks: AUTH_DB_CHECKS is not enabled');return;}
  const verify=(name,a,b)=>check('ND017 '+name,a,b);
  const ids=[];let budget=0;
  // Auth rate limit is production policy. Wait for its window, never use timing to order DB races.
  async function window(){console.log('ND017 waiting for auth rate-limit window');await new Promise(r=>setTimeout(r,61000));budget=0;}
  await window();
  async function request(path,{cookies={},token,body,origin}={}) {
    if(path!=='me')budget++;
    const r=await fetch(base+'/api/auth/'+path,{method:path==='me'?'GET':'POST',headers:{
      ...(Object.keys(cookies).length?{Cookie:Object.entries(cookies).map(([k,v])=>`${k}=${v}`).join('; ')}:{}),
      ...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...(origin?{Origin:origin}:{})
    },body:body?JSON.stringify(body):undefined});
    const headers=r.headers.getSetCookie();const values=Object.fromEntries(headers.map(v=>{const pair=v.split(';')[0];const i=pair.indexOf('=');return[pair.slice(0,i),pair.slice(i+1)];}));
    return{status:r.status,data:await r.json().catch(()=>null),cookies:values,headers};
  }
  const claims=token=>JSON.parse(Buffer.from(token.split('.')[1],'base64url'));
  const sign=(token,changes={},headerChanges={})=>{const [h]=token.split('.');const header={...JSON.parse(Buffer.from(h,'base64url')),...headerChanges};const payload={...claims(token),...changes};const text=[header,payload].map(v=>Buffer.from(JSON.stringify(v)).toString('base64url')).join('.');return text+'.'+createHmac('sha256',env.JWT_KEY).update(text).digest('base64url');};
  async function login(tenant='atlas') {const r=await request('login',{body:{tenant,email:`agent2@${tenant}.example`,password}});verify('login '+tenant,r.status,200);r.sid=claims(r.data.accessToken).sid;guid(r.sid);ids.push(r.sid);return r;}
  const state=s=>sql(`SELECT "Revoked"::text || ':' || "Version"::text FROM "Sessions" WHERE "Id"=${guid(s.sid)};`);
  async function lock(id) {
    const p=spawn('docker',args,{stdio:['pipe','pipe','pipe']});let text='';let readyPid;
    // Return the lock owner PID, never tokens or SQL parameter values.
    p.stderr.on('data',()=>{});
    const ready=new Promise((resolve,reject)=>{
      p.stdout.on('data',b=>{text+=b;const match=text.match(/READY:(\d+)\r?\n/);if(match){readyPid=Number(match[1]);resolve(readyPid);}});
      p.on('error',()=>reject(new Error('Auth locker process failed')));
      p.on('exit',code=>{if(!readyPid)reject(new Error('Auth locker exited before ready: '+code));});
    });
    p.stdin.write(`BEGIN;SELECT 1 FROM "Sessions" WHERE "Id"=${guid(id)} FOR UPDATE;SELECT 'READY:' || pg_backend_pid();\n`);
    const pid=await ready;
    return {pid,release:async()=>{const closed=new Promise(resolve=>p.on('close',resolve));p.stdin.end('ROLLBACK;\n');await closed;}};
  }
  function observe(promise,operation) {
    const request={operation,state:'pending',status:null,promise:null};
    request.promise=promise.then(result=>{request.state='completed';request.status=result.status;return result;},error=>{request.state='network-error';throw error;});
    // The barrier may fail first; cleanup below still drains both HTTP operations.
    request.promise.catch(()=>{});
    return request;
  }
  async function barrier(count,locker,requests,order) {
    const until=performance.now()+20000;let polls=0;let snapshot=[];
    const summary=()=>JSON.stringify({order,expected:count,polls,requests:requests.map(({operation,state,status})=>({operation,state,status})),database:snapshot});
    while(performance.now()<until) {
      // Awaiting the child process lets fetch connect/write/read on the Node event loop.
      // Follow indirect blockers as the second UPDATE can queue behind the first.
      snapshot=JSON.parse(await sqlAsync(`WITH RECURSIVE blocked(pid) AS (
        SELECT pid FROM pg_stat_activity WHERE ${locker.pid}=ANY(pg_blocking_pids(pid))
        UNION SELECT a.pid FROM pg_stat_activity a JOIN blocked b ON b.pid=ANY(pg_blocking_pids(a.pid))
      ) SELECT coalesce(json_agg(json_build_object('pid',a.pid,'state',a.state,
        'waitType',a.wait_event_type,'waitEvent',a.wait_event,'blockers',pg_blocking_pids(a.pid),
        'sessionUpdate',a.query LIKE '%UPDATE "Sessions"%',
        'blockedByTest',a.pid IN (SELECT pid FROM blocked))), '[]'::json)
        FROM pg_stat_activity a WHERE a.datname='novadesk' AND a.backend_type='client backend' AND a.pid<>pg_backend_pid();`));
      polls++;
      if(requests.some(r=>r.state!=='pending'))throw new Error('Auth UPDATE request completed before lock barrier: '+summary());
      if(snapshot.filter(a=>a.waitType==='Lock'&&a.sessionUpdate&&a.blockedByTest).length>=count)return;
    }
    throw new Error('Auth UPDATE lock barrier timed out: '+summary());
  }
  try {
    const a=await login(),b=await login(),foreign=await login('poyraz');
    verify('both login cookies',Object.keys(a.cookies).sort().join(','),'nd_logout,nd_refresh');
    verify('cookie flags',a.headers.every(h=>/httponly/i.test(h)&&/samesite=strict/i.test(h)&&/path=\/api\/auth/i.test(h)),true);
    const rotated=await request('refresh',{cookies:a.cookies});verify('normal refresh',rotated.status,200);
    verify('stable logout cookie not rewritten',Object.hasOwn(rotated.cookies,'nd_logout'),false);
    const rawOld=a.cookies.nd_refresh,proof=a.cookies.nd_logout;
    const mismatch=await request('logout',{cookies:{nd_refresh:b.cookies.nd_refresh,nd_logout:proof}});verify('mixed device cookies rejected',mismatch.status,401);verify('mixed failure no cookies',mismatch.headers.length,0);
    verify('other tenant cookies rejected',(await request('logout',{cookies:{nd_refresh:foreign.cookies.nd_refresh,nd_logout:proof}})).status,401);
    for(const [name,value] of [['bare sid',a.sid],['broken',proof.slice(0,-8)+'invalid!'],['expired',sign(proof,{exp:1})],['wrong purpose',sign(proof,{purpose:'refresh'})],['wrong user',sign(proof,{uid:foreign.data.user.id})],['wrong tenant',sign(proof,{tid:foreign.data.user.tenantId})],['access as proof',a.data.accessToken]]) {
      const r=await request('logout',{cookies:{nd_refresh:rotated.cookies.nd_refresh,nd_logout:value}});verify(name,r.status,401);verify(name+' no fallback/cookie',r.headers.length,0);
    }
    verify('proof cannot authenticate API',(await request('me',{token:proof})).status,401);
    verify('proof cannot refresh',(await request('refresh',{cookies:{nd_refresh:proof}})).status,401);
    const before=state(a);
    const out=await request('logout',{cookies:{nd_refresh:rawOld,nd_logout:proof},token:sign(a.data.accessToken,{exp:1})});verify('stale refresh plus proof and expired access logout',out.status,204);
    verify('deletes both cookies',out.headers.length,2);verify('delete paths',out.headers.every(h=>/path=\/api\/auth/i.test(h)),true);
    verify('revocation changes version',state(a)!==before,true);
    for(const token of [a.data.accessToken,rotated.data.accessToken])verify('old/new access revoked',(await request('me',{token})).status,401);
    const fail=await request('refresh',{cookies:{nd_refresh:rotated.cookies.nd_refresh,nd_logout:proof}});verify('revoked refresh',fail.status,401);verify('failed refresh emits no cookie',fail.headers.length,0);
    const revoked=state(a);verify('repeat logout',(await request('logout',{cookies:{nd_logout:proof}})).status,204);verify('repeat keeps version',state(a),revoked);
    verify('second device unaffected',(await request('me',{token:b.data.accessToken})).status,200);
    await window();
    verify('foreign Origin logout',(await request('logout',{cookies:b.cookies,origin:'https://untrusted.example'})).status,403);
    verify('foreign Origin refresh',(await request('refresh',{cookies:b.cookies,origin:'https://untrusted.example'})).status,403);
    const legacy=await login();const legacyRaw=randomBytes(48).toString('base64');const legacyHash=createHash('sha256').update(legacyRaw).digest('hex').toUpperCase();
    sql(`UPDATE "Sessions" SET "RefreshHash"='${legacyHash}' WHERE "Id"=${guid(legacy.sid)};`);
    const upgraded=await request('refresh',{cookies:{nd_refresh:legacyRaw}});verify('legacy refresh succeeds',upgraded.status,200);verify('legacy gains logout proof',!!upgraded.cookies.nd_logout,true);
    verify('legacy stale without proof rejected',(await request('logout',{cookies:{nd_refresh:legacyRaw}})).status,401);
    verify('legacy upgraded logout',(await request('logout',{cookies:upgraded.cookies})).status,204);
    const legacy2=await login();verify('legacy current cookie logout',(await request('logout',{cookies:{nd_refresh:legacy2.cookies.nd_refresh}})).status,204);
    for(const order of ['refresh-first','logout-first','two-logouts','two-refreshes']) {
      if(budget>18)await window();
      const x=await login();const locker=await lock(x.sid);let first,second;
      try {
        const firstKind=order==='logout-first'||order==='two-logouts'?'logout':'refresh';
        first=observe(request(firstKind,{cookies:x.cookies}),firstKind);await barrier(1,locker,[first],order);
        const secondKind=order==='refresh-first'||order==='two-logouts'?'logout':'refresh';
        second=observe(request(secondKind,{cookies:x.cookies}),secondKind);await barrier(2,locker,[first,second],order);
      } finally {await locker.release();await Promise.allSettled([first,second].filter(Boolean).map(r=>r.promise));}
      const [one,two]=await Promise.all([first.promise,second.promise]);
      if(order==='refresh-first'){verify('refresh first',one.status,200);verify('logout after refresh',two.status,204);verify('delayed access unusable',(await request('me',{token:one.data.accessToken})).status,401);verify('delayed cookie unusable',(await request('refresh',{cookies:{...x.cookies,...one.cookies}})).status,401);}
      if(order==='logout-first'){verify('logout first',one.status,204);verify('refresh loses to logout',two.status,401);verify('losing refresh no Set-Cookie',two.headers.length,0);}
      if(order==='two-logouts'){verify('parallel logout first',one.status,204);verify('parallel logout second',two.status,204);}
      if(order==='two-refreshes'){verify('one rotation wins',one.status,200);verify('second rotation rejected',two.status,401);verify('failed rotation no cookie',two.headers.length,0);}
    }
  } finally {for(const id of ids)sql(`UPDATE "Sessions" SET "Revoked"=true, "Version"=gen_random_uuid() WHERE "Id"=${guid(id)} AND NOT "Revoked";`);}
}
