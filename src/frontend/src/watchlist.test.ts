import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { auth, ApiError, type User, type Session } from './api.ts';
import { canWatch, watchScope, watchQuery, watchedTicketsQuery, watchedListKey, watchKey, setWatching, invalidateWatch, validWatchPage } from './watchlist.ts';
import { ticketListQuery, updateTicketFilters, type TicketFilters } from './ticketFilters.ts';
const user: User={id:'a',tenantId:'atlas',role:'Admin',displayName:'Test',email:'test@example.test'};
const filters: TicketFilters={search:'talep',status:'Closed',priority:'High',assignment:'assignedToMe',tagId:'tag',page:3};
function login(u=user): Session { const s={user:u,accessToken:'synthetic',expiresAt:'2099-01-01T00:00:00Z'};auth.set(s);return s; }
for(const role of ['Admin','SupportAgent','Customer',undefined] as const)test('watch role '+role,()=>assert.equal(canWatch(role),role==='Admin'||role==='SupportAgent'));
for(const role of ['Admin','SupportAgent'] as const)for(const method of ['GET','PUT','DELETE'] as const)test(role+' watch '+method,async()=>{
  const original=fetch;login({...user,role});const scope=watchScope(auth.get()!.user);
  globalThis.fetch=async(url,init)=>{assert.equal(url,'/api/tickets/id/watch');assert.equal(init?.method,method);assert.equal(init?.body,undefined);assert.equal(new Headers(init?.headers).has('Content-Type'),false);return method==='GET'?Response.json({isWatching:true}):new Response(null,{status:204});};
  try{if(method==='GET')assert.deepEqual(await watchQuery(scope,'id').queryFn(),{isWatching:true});else assert.equal(await setWatching(scope,'id',method==='PUT'),undefined);}finally{globalThis.fetch=original;auth.set(null);}
});
for(const logged of [false,true])test('unauthorized request guard '+logged,async()=>{
  const original=fetch;let calls=0;if(logged)login({...user,role:'Customer'});else auth.set(null);const scope=watchScope({...user,role:'Customer'});globalThis.fetch=async()=>{calls++;return Response.json({});};
  try{await assert.rejects(watchQuery(scope,'id').queryFn());await assert.rejects(setWatching(scope,'id',true));await assert.rejects(watchedTicketsQuery(scope,filters).queryFn());assert.equal(calls,0);}finally{globalThis.fetch=original;auth.set(null);}
});
test('watched URL preserves filters without changing normal list or mine',async()=>{
  const original=fetch;login();const scope=watchScope(user);
  globalThis.fetch=async url=>{const p=new URL(String(url),'https://example.test').searchParams;for(const [k,v] of Object.entries({watched:'true',mine:'false',search:'talep',status:'Closed',priority:'High',assignment:'assignedToMe',tagId:'tag',page:'3',pageSize:'10'}))assert.equal(p.get(k),v);return Response.json({items:[],total:0,page:3,pageSize:10});};
  try{await watchedTicketsQuery(scope,filters).queryFn();assert.equal(new URLSearchParams(ticketListQuery(filters,true,'Admin').path.split('?')[1]).has('watched'),false);assert.equal(new URLSearchParams(ticketListQuery(filters,true,'Admin').path.split('?')[1]).get('mine'),'true');assert.equal(updateTicketFilters(filters,{search:'new'}).page,1);}finally{globalThis.fetch=original;auth.set(null);}
});
test('watch caches isolate tenant user role ticket page and ordinary lists',()=>{
  const client=new QueryClient();login();const scope=watchScope(user);const keys=[watchKey(scope,'a'),watchKey(scope,'b'),watchedTicketsQuery(scope,filters).queryKey,watchedTicketsQuery(scope,{...filters,page:1}).queryKey,ticketListQuery(filters,false,'Admin').queryKey];
  for(const u of [{...user,id:'b'},{...user,tenantId:'poyraz'},{...user,role:'SupportAgent' as const}])keys.push(watchKey(watchScope(u),'a'),watchedTicketsQuery(watchScope(u),filters).queryKey);
  try{keys.forEach((k,i)=>client.setQueryData(k,i));keys.forEach((k,i)=>assert.equal(client.getQueryData(k),i));client.clear();keys.forEach(k=>assert.equal(client.getQueryData(k),undefined));}finally{client.clear();auth.set(null);}
});
test('targeted invalidation touches own watch state and lists only',async()=>{
  login();const client=new QueryClient();const scope=watchScope(user);const own=[watchKey(scope,'a'),watchedTicketsQuery(scope,filters).queryKey,watchedTicketsQuery(scope,{...filters,page:1}).queryKey];const other=[watchKey(scope,'b'),watchedListKey(watchScope({...user,id:'other'})),['tickets','list'],['ticket','a'],['dashboard'],['ticket','a','history'],['internal-notes']];
  try{[...own,...other].forEach(k=>client.setQueryData(k,{}));await invalidateWatch(client,scope,'a');own.forEach(k=>assert.equal(client.getQueryState(k)?.isInvalidated,true));other.forEach(k=>assert.equal(client.getQueryState(k)?.isInvalidated,false));}finally{client.clear();auth.set(null);}
});
for(const status of [400,401,403,404,500])for(const method of ['GET','PUT'] as const)test(method+' error '+status,async()=>{
  login();const scope=watchScope(user);const original=fetch;globalThis.fetch=async()=>Response.json({title:'İstek reddedildi'},{status});
  try{await assert.rejects(method==='GET'?watchQuery(scope,'id').queryFn():setWatching(scope,'id',true),e=>e instanceof ApiError&&e.status===status);}finally{globalThis.fetch=original;auth.set(null);}
});
for(const mode of ['other-user','other-tenant','other-role','logout-login'] as const)test('in-flight response and callbacks ignore changed scope '+mode,async()=>{
  login();const scope=watchScope(user);const original=fetch;let finish!: (r:Response)=>void;globalThis.fetch=()=>new Promise(resolve=>{finish=resolve;});
  const pending=watchQuery(scope,'id').queryFn();const client=new QueryClient();
  try{if(mode==='logout-login'){auth.set(null);login();}else login({...user,...(mode==='other-user'?{id:'b'}:mode==='other-tenant'?{tenantId:'other'}:{role:'Customer' as const})});
    const newKey=watchedTicketsQuery(watchScope(auth.get()!.user),filters).queryKey;client.setQueryData(newKey,{});finish(Response.json({isWatching:true}));await assert.rejects(pending);await invalidateWatch(client,scope,'id');assert.equal(client.getQueryState(newKey)?.isInvalidated,false);await assert.rejects(setWatching(scope,'id',true));
  }finally{globalThis.fetch=original;client.clear();auth.set(null);}
});
test('refresh cannot restore an old session over a new login',async()=>{
  const old=login();const scope=watchScope(user);const original=fetch;let finish!: (r:Response)=>void;let started!:()=>void;const ready=new Promise<void>(r=>{started=r;});
  globalThis.fetch=async url=>{if(url==='/api/auth/refresh'){started();return new Promise(resolve=>{finish=resolve;});}return Response.json({title:'Expired'},{status:401});};
  try{const pending=watchQuery(scope,'id').queryFn();await ready;const next=login({...user,id:'new'});finish(Response.json(old));await assert.rejects(pending);assert.equal(auth.get(),next);}finally{globalThis.fetch=original;auth.set(null);}
});
for(const [page,total,expected] of [[1,0,1],[3,10,1],[3,20,2],[2,21,2],[4,31,4]])test(`page repair ${page}/${total}`,()=>assert.equal(validWatchPage(page,total),expected));

test('same-scope token refresh preserves guarded request behavior',async()=>{
  login();const scope=watchScope(user);const original=fetch;let calls=0;
  globalThis.fetch=async url=>{if(url==='/api/auth/refresh')return Response.json({user,accessToken:'renewed',expiresAt:'2099-01-01T00:00:00Z'});calls++;return calls===1?Response.json({title:'Expired'},{status:401}):Response.json({isWatching:false});};
  try{assert.deepEqual(await watchQuery(scope,'id').queryFn(),{isWatching:false});assert.equal(calls,2);}finally{globalThis.fetch=original;auth.set(null);}
});

test('watched category request and cache key preserve personal scope and other filters', async () => {
  const original = fetch; login(); const scope = watchScope(user);
  const categoryId = 'c2ae77a8-679f-46e0-809d-9bce847db9c3';
  const selected = watchedTicketsQuery(scope, { ...filters, categoryId });
  assert.notDeepEqual(selected.queryKey, watchedTicketsQuery(scope, filters).queryKey);
  globalThis.fetch = async url => {
    const params = new URL(String(url), 'https://example.test').searchParams;
    for (const [key, value] of Object.entries({ categoryId, watched: 'true', mine: 'false', search: 'talep', status: 'Closed', priority: 'High', assignment: 'assignedToMe', tagId: 'tag' })) assert.equal(params.get(key), value);
    return Response.json({ items: [], total: 0 });
  };
  try { await selected.queryFn(); } finally { globalThis.fetch = original; auth.set(null); }
});