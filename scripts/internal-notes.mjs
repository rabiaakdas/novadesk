import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as sleep } from 'node:timers/promises';
const sql = input => execFileSync('docker', ['compose','-p','novadesk','exec','-T','postgres','psql','-U','novadesk','-d','novadesk','-v','ON_ERROR_STOP=1','-At'], { input, encoding:'utf8' }).trim();
const uuid = value => { assert.match(value, /^[0-9a-f-]{36}$/i); return `'${value}'::uuid`; };
export async function checkInternalNotes({call,check,adminA,agentA,customerA,adminB,customerB,catA,catB}) {
  const verify = (name, actual, expected = 200) => check(`internal notes: ${name}`, actual, expected);
  const create = async (session, category) => {
    const r=await call('/api/tickets',{session,method:'POST',body:{title:`ND012 ${randomUUID()}`,description:'Sentetik özel not kabul testi',priority:'Normal',categoryId:category.id}});
    verify('fixture created',r.status,201); return r.data;
  };
  const a=await create(customerA,catA[0]), b=await create(customerB,catB[0]);
  const path=id=>`/api/tickets/${id}/internal-notes`;
  const post=(id,session,body)=>call(path(id),{session,method:'POST',body});
  for(const session of [undefined,customerA,customerB]) for(const method of ['GET','POST']) verify(`${session?.user.role??'anonymous'} ${method}`, (await call(path(a.id),{session,method,body:method==='POST'?{body:'private'}:undefined})).status,session?403:401);
  for(const [id,session] of [[a.id,adminB],[b.id,adminA],[randomUUID(),agentA]]) for(const method of ['GET','POST']) verify(`foreign/missing ${method}`,(await call(path(id),{session,method,body:method==='POST'?{body:'private'}:undefined})).status,404);
  const empty=await call(path(a.id),{session:agentA}); verify('empty total',empty.data.total,0); verify('empty items',empty.data.items.length,0);
  const publicPaths=[`/api/tickets/${a.id}`,`/api/tickets/${a.id}?includeHistory=false`,'/api/tickets?pageSize=100','/api/dashboard',`/api/tickets/${a.id}/history`,`/api/tickets/${a.id}/history/filter-options`];
  const snapshot=async()=>Promise.all(publicPaths.map(async p=>(await call(p,{session:customerA})).data));
  const before=await snapshot(); const marker=`ND012-private-${randomUUID()}`; const since=new Date().toISOString();
  const first=await post(a.id,adminA,{body:`  ${marker}  `,tenantId:adminB.user.tenantId,authorId:adminB.user.id,createdAt:'2000-01-01T00:00:00Z'});
  verify('admin creates',first.status,201); verify('trim',first.data.body,marker); verify('server author',first.data.author,adminA.user.displayName); verify('server time',Date.parse(first.data.createdAt)>=Date.parse(since),true);
  const second=await post(a.id,agentA,{body:'x'.repeat(4000)}); verify('agent boundary creates',second.status,201);
  verify('minimum length',(await post(a.id,agentA,{body:'x'})).status,201);
  for(const body of [{},{body:null},{body:''},{body:'   '},{body:'\t\n'},{body:'x'.repeat(4001)},{body:42}]) verify('invalid body',(await post(a.id,adminA,body)).status,400);
  for(const suffix of ['?page=0','?page=100001','?pageSize=0','?pageSize=101','?page=','?page=abc','?page=1&page=2','?pageSize=1&pageSize=2']) verify('invalid pagination',(await call(path(a.id)+suffix,{session:agentA})).status,400);
  const list=await call(path(a.id)+'?pageSize=1',{session:agentA}); verify('pagination total',list.data.total,3); verify('pagination length',list.data.items.length,1);
  const next=await call(path(a.id)+'?pageSize=1&page=2',{session:adminA}); verify('second page author',next.data.items[0].author,agentA.user.displayName);
  verify('page beyond end',(await call(path(a.id)+'?page=100000',{session:agentA})).data.items.length,0);
  const all=(await call(path(a.id),{session:agentA})).data; verify('shared staff visibility',all.items.some(n=>n.id===first.data.id),true);
  assert.deepEqual(await snapshot(),before); verify('all customer responses unchanged',true,true);
  verify('normal comment preserved',(await call(`/api/tickets/${a.id}/comments`,{session:customerA,method:'POST',body:{body:'Normal yorum'}})).status,204);
  verify('normal comment visible',(await call(`/api/tickets/${a.id}`,{session:customerA})).data.comments.length,1);
  if(process.env.INTERNAL_NOTES_DB_CHECKS!=='1') { console.log('SKIP internal notes PostgreSQL checks (INTERNAL_NOTES_DB_CHECKS=1 required)'); return; }
  const row=JSON.parse(sql(`SELECT row_to_json(n) FROM "InternalNotes" n WHERE "Id"=${uuid(first.data.id)};`));
  verify('stored tenant',row.TenantId,adminA.user.tenantId); verify('stored author',row.AuthorId,adminA.user.id);
  sql(`UPDATE "InternalNotes" SET "CreatedAt"='2026-01-01T00:00:00Z' WHERE "TicketId"=${uuid(a.id)};`);
  const ordered=sql(`SELECT "Id" FROM "InternalNotes" WHERE "TicketId"=${uuid(a.id)} ORDER BY "CreatedAt" DESC,"Id" DESC;`).split('\n');
  assert.deepEqual((await call(path(a.id),{session:adminA})).data.items.map(n=>n.id),ordered); verify('equal timestamp deterministic order',true,true);
  for(const [tenant,ticket,author] of [[adminA.user.tenantId,b.id,adminA.user.id],[adminB.user.tenantId,a.id,adminB.user.id],[adminA.user.tenantId,a.id,adminB.user.id],[adminB.user.tenantId,b.id,adminA.user.id]]) {
    sql(`DO $$ BEGIN BEGIN INSERT INTO "InternalNotes" VALUES (${uuid(randomUUID())},${uuid(tenant)},${uuid(ticket)},${uuid(author)},'test',now()); RAISE EXCEPTION 'FK not enforced'; EXCEPTION WHEN foreign_key_violation THEN NULL; END; END $$;`); verify('composite FK enforced',true,true);
  }
  sql(`DO $$ BEGIN BEGIN DELETE FROM "Tickets" WHERE "Id"=${uuid(a.id)}; RAISE EXCEPTION 'Restrict not enforced'; EXCEPTION WHEN foreign_key_violation THEN NULL; END; END $$;`); verify('restrict delete',true,true);
  const resolved=async()=>{
    let t=await create(customerA,catA[0]);
    for(const [suffix,body] of [['assignment',{userId:agentA.user.id}],['status',{status:'InProgress'}],['status',{status:'Resolved'}]]) { const r=await call(`/api/tickets/${t.id}/${suffix}`,{session:agentA,method:'POST',body:{...body,version:t.version}});verify('prepare resolved',r.status);t=r.data; } return t;
  };
  const waitSleep=async()=>{for(let i=0;i<30;i++){if(sql("SELECT count(*) FROM pg_stat_activity WHERE application_name <> 'psql' AND wait_event='PgSleep';")!=='0')return;await sleep(100);}throw new Error('Controlled database sleep not observed');};
  const trigger=async(table,condition,body,work,deferred=false)=>{
    try {sql(`CREATE FUNCTION nd012_test_hook() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF ${condition} THEN ${body}; END IF; RETURN NEW; END $$; CREATE ${deferred?'CONSTRAINT ':''}TRIGGER nd012_test_hook AFTER ${table==='Tickets'?'UPDATE':'INSERT'} ON "${table}" ${deferred?'DEFERRABLE INITIALLY DEFERRED ':''}FOR EACH ROW EXECUTE FUNCTION nd012_test_hook();`);await work();}
    finally{sql(`DROP TRIGGER IF EXISTS nd012_test_hook ON "${table}"; DROP FUNCTION IF EXISTS nd012_test_hook();`);}
  };
  const closing=await resolved();
  await trigger('Tickets',`NEW."Id"=${uuid(closing.id)} AND NEW."Status"=3`,'PERFORM pg_sleep(4)',async()=>{
    const close=call(`/api/tickets/${closing.id}/status`,{session:adminA,method:'POST',body:{status:'Closed',version:closing.version}});
    await waitSleep(); const note=post(closing.id,agentA,{body:'Must not insert'});
    verify('close wins',(await close).status);verify('note after concurrent close rejected',(await note).status,400);
  });
  verify('closed empty list',(await call(path(closing.id),{session:agentA})).data.total,0);
  const noting=await resolved();
  await trigger('InternalNotes',`NEW."TicketId"=${uuid(noting.id)}`,'PERFORM pg_sleep(4)',async()=>{
    const note=post(noting.id,agentA,{body:'Before close'});await waitSleep();
    const close=call(`/api/tickets/${noting.id}/status`,{session:adminA,method:'POST',body:{status:'Closed',version:noting.version}});
    verify('note wins',(await note).status,201);verify('close waits and succeeds',(await close).status);
  });
  verify('closed notes readable',(await call(path(noting.id),{session:adminA})).data.total,1);
  verify('closed write rejected',(await post(noting.id,adminA,{body:'Denied'})).status,400);
  const rollback=await create(customerA,catA[0]); const unchanged=(await call(`/api/tickets/${rollback.id}`,{session:customerA})).data;
  await trigger('InternalNotes',`NEW."TicketId"=${uuid(rollback.id)}`,"RAISE EXCEPTION 'ND012 controlled commit failure'",async()=>{
    const r=await post(rollback.id,adminA,{body:marker}); verify('controlled commit failure',r.status,500);verify('error hides content',JSON.stringify(r.data).includes(marker),false);
  },true);
  verify('failed insert rolled back',(await call(path(rollback.id),{session:agentA})).data.total,0);
  assert.deepEqual((await call(`/api/tickets/${rollback.id}`,{session:customerA})).data,unchanged);verify('failure preserves ticket and history',true,true);
  const logs=execFileSync('docker',['compose','-p','novadesk','logs','--since',since,'backend'],{encoding:'utf8',maxBuffer:8*1024*1024});verify('logs hide note content',logs.includes(marker),false);
}
