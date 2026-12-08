import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient } from '@tanstack/react-query';
import { auth, ApiError, type User } from './api.ts';
import { canReadInternalNotes, createInternalNote, internalNotesQuery, invalidateInternalNotes, validInternalNote } from './internalNotes.ts';
const id='00000000-0000-0000-0000-000000000001';
const admin: User={ id:'admin',tenantId:'atlas',role:'Admin',displayName:'Demo',email:'demo@example.test' };
function login(user: User) { auth.set({ user, accessToken:'synthetic', expiresAt:'' }); }
for(const role of ['Admin','SupportAgent','Customer'] as const) test('role permission '+role,()=>assert.equal(canReadInternalNotes({...admin,role}),role!=='Customer'));
for(const [body,valid] of [['',false],['  \n',false],['x',true],[' x ',true],['x'.repeat(4000),true],['x'.repeat(4001),false]] as const) test('body length '+body.length,()=>assert.equal(validInternalNote(body),valid));
test('query key separates ticket, page, user, tenant and role',()=>{
  const client=new QueryClient();try {
    const keys=[internalNotesQuery(admin,id,1),internalNotesQuery(admin,id,2),internalNotesQuery(admin,id.replace(/1$/,'2'),1),internalNotesQuery({...admin,id:'other'},id,1),internalNotesQuery({...admin,tenantId:'poyraz'},id,1),internalNotesQuery({...admin,role:'SupportAgent'},id,1)].map(q=>q.queryKey);
    keys.forEach((k,i)=>client.setQueryData(k,i));keys.forEach((k,i)=>assert.equal(client.getQueryData(k),i));
    client.clear();keys.forEach(k=>assert.equal(client.getQueryData(k),undefined));
  }finally{client.clear();}
});
for(const ticketId of ['', 'invalid']) test('invalid ticket disables fetching '+ticketId,()=>assert.equal(internalNotesQuery(admin,ticketId,1).enabled,false));
test('customer cannot fetch or post even when queryFn is called directly',async()=>{
  const original=globalThis.fetch;let requests=0;const user: User={...admin,role:'Customer'};login(user);
  globalThis.fetch=async()=>{requests++;return Response.json({});};
  try {const q=internalNotesQuery(user,id,1);assert.equal(q.enabled,false);assert.throws(q.queryFn);await assert.rejects(createInternalNote(user,id,'secret'));assert.equal(requests,0);}
  finally{globalThis.fetch=original;auth.set(null);}
});
for(const role of ['Admin','SupportAgent'] as const) test('GET and POST use API client '+role,async()=>{
  const original=globalThis.fetch;const user={...admin,role};login(user);
  const note={id,body:'Private',author:'Demo',createdAt:'2026-12-08T12:00:00Z'};
  globalThis.fetch=async(url,init)=>{
    assert.equal(init?.credentials,'include');assert.equal(new Headers(init?.headers).get('Authorization'),'Bearer synthetic');
    if(init?.method==='POST'){assert.equal(url,`/api/tickets/${id}/internal-notes`);assert.deepEqual(JSON.parse(String(init.body)),{body:'Private'});return Response.json(note,{status:201});}
    assert.equal(url,`/api/tickets/${id}/internal-notes?page=2&pageSize=20`);return Response.json({items:[note],total:21,page:2,pageSize:20});
  };
  try{assert.equal((await internalNotesQuery(user,id,2).queryFn()).total,21);assert.deepEqual(await createInternalNote(user,id,' Private '),note);}
  finally{globalThis.fetch=original;auth.set(null);}
});
for(const status of [400,401,403,404]) test('API error preserved '+status,async()=>{
  const original=globalThis.fetch;login(admin);globalThis.fetch=async()=>Response.json({title:'İşlem reddedildi.'},{status});
  try{await assert.rejects(createInternalNote(admin,id,'Keep draft'),e=>e instanceof ApiError&&e.status===status);}
  finally{globalThis.fetch=original;auth.set(null);}
});
for(const user of [null,{...admin,id:'other'},{...admin,tenantId:'poyraz'},{...admin,role:'Customer' as const}]) test('stale session query prevented '+JSON.stringify(user?.role)+user?.id+user?.tenantId,async()=>{
  login(admin);const q=internalNotesQuery(admin,id,1);if(user)login(user);else auth.set(null);
  assert.throws(q.queryFn);await assert.rejects(createInternalNote(admin,id,'secret'));auth.set(null);
});
test('invalidation affects only current user ticket notes on all pages',async()=>{
  const client=new QueryClient();const target=[internalNotesQuery(admin,id,1).queryKey,internalNotesQuery(admin,id,2).queryKey];
  const other=[['ticket',id],['ticket',id,'history'],['dashboard'],['tickets'],internalNotesQuery({...admin,id:'other'},id,1).queryKey,internalNotesQuery(admin,id.replace(/1$/,'2'),1).queryKey];
  try{[...target,...other].forEach(k=>client.setQueryData(k,{}));await invalidateInternalNotes(client,admin,id);target.forEach(k=>assert.equal(client.getQueryState(k)?.isInvalidated,true));other.forEach(k=>assert.equal(client.getQueryState(k)?.isInvalidated,false));}finally{client.clear();}
});
