import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const sql = input => execFileSync('docker',['compose','-p','novadesk','exec','-T','postgres','psql','-U','novadesk','-d','novadesk','-At','-v','ON_ERROR_STOP=1'],{input,encoding:'utf8'}).trim();
const uuid = value => { assert.match(value,/^[0-9a-f-]{36}$/i); return `'${value}'::uuid`; };
export async function checkWatchlist({call,check,adminA,agentA,customerA,adminB,customerB,catA,catB,password}) {
  const verify=(name,a,b=200)=>check(`ND013 ${name}`,a,b);
  const prefix=`ND013-${randomUUID()}`;
  async function create(session,category) { const r=await call('/api/tickets',{session,method:'POST',body:{title:prefix,description:'Sentetik takip listesi kabul testi.',priority:'High',categoryId:category.id}});verify('create fixture',r.status,201);return r.data; }
  const a=await create(customerA,catA[0]), b=await create(customerB,catB[0]), mine=await create(adminA,catA[0]);
  const watch=(ticket,session,method='GET',body)=>call(`/api/tickets/${ticket.id}/watch`,{session,method,body});
  const list=(session,query='')=>call(`/api/tickets?search=${prefix}&${query}`,{session});
  for(const session of [undefined,customerA,customerB])for(const method of ['GET','PUT','DELETE'])verify(`denied ${session?.user.role??'anonymous'} ${method}`,(await watch(a,session,method)).status,session?403:401);
  for(const [ticket,session] of [[a,adminB],[b,adminA],[{id:randomUUID()},agentA]])for(const method of ['GET','PUT','DELETE'])verify(`foreign or missing ${method}`,(await watch(ticket,session,method)).status,404);
  for(const query of ['watched=','watched=True','watched=False','watched=1','watched=%20true','watched=true,false','watched=true&watched=true','watched=true&watched=false'])for(const session of [adminA,customerA])verify('invalid filter',(await list(session,query)).status,400);
  for(const value of ['true','false'])verify('customer valid filter denied',(await list(customerA,`watched=${value}`)).status,403);
  const paths=[`/api/tickets/${a.id}`,`/api/tickets/${a.id}?includeHistory=false`,`/api/tickets/${a.id}/history`,`/api/tickets/${a.id}/history/filter-options`,'/api/dashboard',`/api/tickets?search=${prefix}`];
  const snapshot=async()=>Promise.all(paths.map(async p=>(await call(p,{session:customerA})).data));
  const before=await snapshot();
  verify('initial false',(await watch(a,adminA)).data.isWatching,false);
  verify('first PUT',(await watch(a,adminA,'PUT',{userId:agentA.user.id,tenantId:adminB.user.tenantId})).status,204);
  verify('GET true',(await watch(a,adminA)).data.isWatching,true);
  verify('spoofed user not followed',(await watch(a,agentA)).data.isWatching,false);
  verify('repeat PUT',(await watch(a,adminA,'PUT')).status,204);
  verify('second user PUT',(await watch(a,agentA,'PUT')).status,204);
  verify('own DELETE with foreign body ignored',(await watch(a,adminA,'DELETE',{userId:agentA.user.id})).status,204);
  verify('repeat DELETE',(await watch(a,adminA,'DELETE')).status,204);
  verify('own false',(await watch(a,adminA)).data.isWatching,false);
  verify('other user preserved',(await watch(a,agentA)).data.isWatching,true);
  assert.deepEqual(await snapshot(),before);verify('customer responses unchanged',true,true);
  verify('admin personal empty',(await list(adminA,'watched=true')).data.total,0);
  verify('agent personal total',(await list(agentA,'watched=true')).data.total,1);
  verify('foreign watch',(await watch(b,adminB,'PUT')).status,204);
  for(const [session,foreign] of [[adminA,b],[adminB,a]])verify('filtered tenant exclusion',(await list(session,'watched=true')).data.items.some(t=>t.id===foreign.id),false);
  for(const ticket of [a,mine])verify('admin watches',(await watch(ticket,adminA,'PUT')).status,204);
  const defaultList=(await list(adminA)).data;assert.deepEqual((await list(adminA,'watched=false')).data,defaultList);verify('false equals absent',true,true);
  const page=(await list(adminA,'watched=true&pageSize=1')).data;verify('filtered total',page.total,2);verify('page length',page.items.length,1);
  const page2=(await list(adminA,'watched=true&pageSize=1&page=2')).data;verify('distinct page',page2.items[0].id!==page.items[0].id,true);
  verify('beyond last page',(await list(adminA,'watched=true&page=3&pageSize=1')).data.items.length,0);
  verify('mine preserved',(await list(adminA,'watched=true&mine=true')).data.items[0].id,mine.id);
  verify('mine total',(await list(adminA,'watched=true&mine=true')).data.total,1);
  verify('combined unassigned',(await list(adminA,`watched=true&assignment=unassigned&status=Open&priority=High&categoryId=${catA[0].id}`)).data.total,2);
  const assign=await call(`/api/tickets/${a.id}/assignment`,{session:adminA,method:'POST',body:{userId:agentA.user.id,version:a.version}});verify('assignment fixture',assign.status);let current=assign.data;
  verify('assignedToMe combination',(await list(agentA,'watched=true&assignment=assignedToMe')).data.total,1);
  verify('specific staff combination',(await list(adminA,`watched=true&assignedToUserId=${agentA.user.id}`)).data.total,1);
  verify('remaining unassigned',(await list(adminA,'watched=true&assignment=unassigned')).data.total,1);
  const tag=await call('/api/tags',{session:adminA,method:'POST',body:{name:prefix}});verify('tag fixture',tag.status,201);
  verify('tag assignment',(await call(`/api/tickets/${a.id}/tags`,{session:adminA,method:'PUT',body:{tagIds:[tag.data.id],version:current.version}})).status);
  verify('tag filter combination',(await list(adminA,`watched=true&tagId=${tag.data.id}&priority=High`)).data.total,1);
  current=(await call(`/api/tickets/${a.id}`,{session:adminA})).data.ticket;
  for(const status of ['InProgress','Resolved','Closed']){const r=await call(`/api/tickets/${a.id}/status`,{session:adminA,method:'POST',body:{status,version:current.version}});verify('close fixture',r.status);current=r.data;}
  const closedBefore=(await call(`/api/tickets/${a.id}`,{session:customerA})).data;
  for(const method of ['DELETE','PUT','PUT'])verify('closed '+method,(await watch(a,adminA,method)).status,204);
  verify('closed filter',(await list(adminA,'watched=true&status=Closed')).data.total,1);
  assert.deepEqual((await call(`/api/tickets/${a.id}`,{session:customerA})).data,closedBefore);verify('closed metadata history untouched',true,true);
  // A disposable staff account is demoted without altering existing staff accounts.
  const email=`watch-${randomUUID()}@atlas.example`;
  const newUser=await call('/api/users',{session:adminA,method:'POST',body:{displayName:'Watchlist Test',email,password,role:'SupportAgent'}});verify('create temporary staff',newUser.status,201);
  const login=()=>call('/api/auth/login',{method:'POST',body:{tenant:'atlas',email,password}});
  const staff=(await login()).data;verify('temporary staff follows',(await watch(a,staff,'PUT')).status,204);
  verify('demote staff',(await call(`/api/users/${newUser.data.id}`,{session:adminA,method:'PUT',body:{displayName:'Watchlist Test',role:'Customer',isActive:true}})).status,204);
  verify('old session revoked',(await watch(a,staff)).status,401);
  const demoted=(await login()).data;
  for(const method of ['GET','PUT','DELETE'])verify('demoted customer '+method,(await watch(a,demoted,method)).status,403);
  for(const value of ['true','false'])verify('demoted filter denied',(await list(demoted,'watched='+value)).status,403);
  if(process.env.WATCHLIST_DB_CHECKS!=='1'){console.log('SKIP ND013 PostgreSQL checks: WATCHLIST_DB_CHECKS=1 required');return;}
  const where=(ticket,user)=>`"TenantId"=${uuid(user.user.tenantId)} AND "TicketId"=${uuid(ticket.id)} AND "UserId"=${uuid(user.user.id)}`;
  const count=(ticket,user)=>Number(sql(`SELECT count(*) FROM "Watchers" WHERE ${where(ticket,user)};`));
  const createdAt=sql(`SELECT "CreatedAt" FROM "Watchers" WHERE ${where(a,adminA)};`);
  verify('repeat existing PUT DB',(await watch(a,adminA,'PUT')).status,204);
  verify('CreatedAt preserved',sql(`SELECT "CreatedAt" FROM "Watchers" WHERE ${where(a,adminA)};`),createdAt);
  verify('demoted records retained',count(a,staff),1);
  function constraint(statement,code,name){sql(`DO $$ DECLARE actual text; BEGIN BEGIN ${statement}; RAISE EXCEPTION 'Expected constraint missing'; EXCEPTION WHEN SQLSTATE '${code}' THEN GET STACKED DIAGNOSTICS actual = CONSTRAINT_NAME; IF actual <> '${name}' THEN RAISE EXCEPTION 'Unexpected constraint'; END IF; END; END $$;`);}
  const insert=(tenant,ticket,user)=>`INSERT INTO "Watchers" VALUES (${uuid(tenant)},${uuid(ticket)},${uuid(user)},now())`;
  constraint(insert(adminA.user.tenantId,a.id,adminA.user.id),'23505','PK_Watchers');verify('composite PK',true,true);
  for(const [tenant,ticket,user,fk] of [[adminA.user.tenantId,b.id,adminA.user.id,'Tickets_TenantId_TicketId'],[adminB.user.tenantId,a.id,adminB.user.id,'Tickets_TenantId_TicketId'],[adminA.user.tenantId,a.id,adminB.user.id,'AspNetUsers_TenantId_UserId'],[adminB.user.tenantId,b.id,adminA.user.id,'AspNetUsers_TenantId_UserId']]){constraint(insert(tenant,ticket,user),'23503','FK_Watchers_'+fk);verify('composite FK '+fk,true,true);}
  const race=await create(customerA,catA[0]);const raceBefore=(await call(`/api/tickets/${race.id}`,{session:customerA})).data;
  // Fixture-only delay forces INSERT attempts to overlap before the unique constraint arbitrates.
  try{
    sql(`CREATE FUNCTION nd013_watch_hook() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW."TicketId"=${uuid(race.id)} THEN PERFORM pg_sleep(1); END IF; RETURN NEW; END $$; CREATE TRIGGER nd013_watch_hook BEFORE INSERT ON "Watchers" FOR EACH ROW EXECUTE FUNCTION nd013_watch_hook();`);
    const puts=await Promise.all(Array.from({length:6},()=>watch(race,adminA,'PUT')));puts.forEach(r=>verify('concurrent PUT',r.status,204));verify('one row after concurrent PUT',count(race,adminA),1);
  }finally{sql('DROP TRIGGER IF EXISTS nd013_watch_hook ON "Watchers"; DROP FUNCTION IF EXISTS nd013_watch_hook();');}
  const deletes=await Promise.all(Array.from({length:6},()=>watch(race,adminA,'DELETE')));deletes.forEach(r=>verify('concurrent DELETE',r.status,204));verify('zero rows after DELETE',count(race,adminA),0);
  const mixed=await Promise.all(['PUT','DELETE','PUT','DELETE'].map(m=>watch(race,adminA,m)));mixed.forEach(r=>verify('mixed concurrent operation',r.status,204));verify('mixed final at most one',count(race,adminA)<=1,true);
  assert.deepEqual((await call(`/api/tickets/${race.id}`,{session:customerA})).data,raceBefore);verify('concurrent writes leave ticket unchanged',true,true);
  await watch(race,adminA,'DELETE');
  try{
    sql(`CREATE FUNCTION nd013_watch_hook() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN IF NEW."TicketId"=${uuid(race.id)} THEN RAISE EXCEPTION 'ND013 controlled failure'; END IF; RETURN NEW; END $$; CREATE TRIGGER nd013_watch_hook BEFORE INSERT ON "Watchers" FOR EACH ROW EXECUTE FUNCTION nd013_watch_hook();`);
    verify('unrelated DB error not hidden',(await watch(race,adminA,'PUT')).status,500);verify('failed insert no row',count(race,adminA),0);
  }finally{sql('DROP TRIGGER IF EXISTS nd013_watch_hook ON "Watchers"; DROP FUNCTION IF EXISTS nd013_watch_hook();');}
}
