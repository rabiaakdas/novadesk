import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import ts from 'typescript';
import { MutationCache, MutationObserver, QueryClient } from '@tanstack/react-query';
import * as apiModule from './api.ts';
import { auth, ApiError, SessionScopeError, type User } from './api.ts';
import { captureMutation, sessionMutationOptions, type SessionMutationOptions } from './sessionMutation.ts';
import * as notes from './internalNotes.ts';
import * as watches from './watchlist.ts';
import * as tags from './tags.ts';

const user: User = { id: 'a', tenantId: 'atlas', role: 'Admin', displayName: 'Demo', email: 'demo@example.test' };
function login(change: Partial<User> = {}) { auth.set({ user: { ...user, ...change }, accessToken: 'token-'+(change.id ?? 'a'), expiresAt: '2099-01-01T00:00:00Z' }); }
function deferred<T>() { let resolve!: (v: T) => void; const promise = new Promise<T>(r => { resolve = r; }); return { promise, resolve }; }
const changes = { user: () => login({ id: 'b' }), tenant: () => login({ tenantId: 'poyraz' }), role: () => login({ role: 'SupportAgent' }), relogin: () => { auth.set(null); login(); } };

for (const [name, change] of Object.entries(changes)) test('mutation callbacks reject changed '+name, async () => {
  login(); const gate = deferred<string>(); let effects = 0; let cleanup = 0; const client = new QueryClient();
  const observer = new MutationObserver(client, sessionMutationOptions<string, string>());
  const op = captureMutation({ mutationFn: () => gate.promise, onSuccess: () => { effects++; }, onError: () => { effects++; }, onSettled: () => { effects++; }, cleanup: () => { cleanup++; } }, 'body');
  const pending = observer.mutate(op); await Promise.resolve(); change(); gate.resolve('ok');
  await assert.rejects(pending, SessionScopeError); assert.equal(effects, 0); assert.equal(cleanup, 1); client.clear();
});
test('scope captured before mutationFn starts; no fetch under next user', async () => {
  login(); let calls = 0; const original = fetch; globalThis.fetch = async () => { calls++; return Response.json({}); };
  const client = new QueryClient(); const observer = new MutationObserver(client, sessionMutationOptions<unknown, { title: string }>());
  const operation = captureMutation({ mutationFn: (body, c) => c.request('/tickets', 'POST', body) }, { title: 'Old' });
  login({ id: 'b' });
  try { await assert.rejects(observer.mutate(operation), SessionScopeError); assert.equal(calls, 0); } finally { globalThis.fetch = original; client.clear(); }
});
test('successful API then session change before hook callback', async () => {
  login(); let effects = 0;
  const client = new QueryClient({ mutationCache: new MutationCache({ onSuccess: () => { login({ id: 'b' }); } }) });
  const observer = new MutationObserver(client, sessionMutationOptions<string, null>());
  await observer.mutate(captureMutation({ mutationFn: async () => 'ok', onSuccess: () => { effects++; }, onSettled: () => { effects++; } }, null));
  assert.equal(effects, 0); client.clear();
});
test('await inside callback rechecks before next effect', async () => {
  login(); const gate = deferred<void>(); const entered = deferred<void>(); let effects = 0; const client = new QueryClient();
  const observer = new MutationObserver(client, sessionMutationOptions<string, null>());
  const pending = observer.mutate(captureMutation({ mutationFn: async () => 'ok', onSuccess: async (_, _v, c) => { entered.resolve(); await gate.promise; c.effect(() => { effects++; }); } }, null));
  await entered.promise; login({ id: 'b' }); gate.resolve(); await pending; assert.equal(effects, 0); client.clear();
});
test('clear and observer detach cannot revive old callbacks', async () => {
  login(); const gate = deferred<string>(); let effects = 0; let cleaned = 0; const client = new QueryClient();
  const observer = new MutationObserver(client, sessionMutationOptions<string, null>()); const unsubscribe = observer.subscribe(() => {});
  const pending = observer.mutate(captureMutation({ mutationFn: () => gate.promise, onSuccess: () => { effects++; }, onError: () => { effects++; }, cleanup: () => { cleaned++; } }, null));
  await Promise.resolve(); unsubscribe(); client.clear(); login(); client.setQueryData(['tags'], ['new']); gate.resolve('old');
  await assert.rejects(pending, SessionScopeError); assert.equal(effects, 0); assert.equal(cleaned, 1); assert.deepEqual(client.getQueryData(['tags']), ['new']); client.clear();
});
test('variables and callback resource closure are captured at submission', async () => {
  login(); const body = { ids: ['first'] }; let value = ''; const options: SessionMutationOptions<string, typeof body> = { mutationFn: async v => v.ids.join(), onSuccess: data => { value = 'old/'+data; } };
  const operation = captureMutation(options, body); body.ids.push('second'); options.onSuccess = () => { value = 'new'; };
  const client = new QueryClient(); await new MutationObserver(client, sessionMutationOptions<string, typeof body>()).mutate(operation);
  assert.equal(value, 'old/first'); client.clear();
});
test('normal refresh keeps mutation and original body in current generation', async () => {
  login(); const scope = auth.scope(); const original = fetch; const calls: {url: string; token: string | null; body: unknown}[] = [];
  globalThis.fetch = async (url, init) => { calls.push({url: String(url), token: new Headers(init?.headers).get('Authorization'), body: init?.body}); if (String(url).endsWith('/refresh')) return Response.json({ user, accessToken: 'renewed', expiresAt: '2099-01-01T00:00:00Z' }); return calls.length === 1 ? new Response(null, {status:401}) : new Response(null,{status:204}); };
  let success = 0; const client = new QueryClient();
  try { await new MutationObserver(client, sessionMutationOptions<void, { title: string }>()).mutate(captureMutation({mutationFn:(body,c)=>c.request('/tickets/a','PUT',body),onSuccess:()=>{success++;}}, {title:'Keep'})); assert.equal(success,1); assert.ok(auth.isCurrent(scope)); assert.equal(calls.length,3); assert.equal(calls[2].token,'Bearer renewed'); assert.equal(calls[0].body,calls[2].body); } finally {globalThis.fetch=original;client.clear();}
});

// Evaluate the actual production components without pretending to render a DOM.
const require = createRequire(import.meta.url);
function production(name: string, client: QueryClient, ticketId = 'ticket-a') {
  const options: SessionMutationOptions<unknown, unknown>[] = []; const effects: string[] = [];
  const react = { useState: (value: unknown) => [value, () => effects.push(value === false ? 'editing' : value === '' ? 'comment' : 'form/message')], useRef: (value: unknown) => ({current:value}), useSyncExternalStore: (_s: unknown,get:()=>unknown)=>get() };
  const hook = (value: SessionMutationOptions<unknown,unknown>) => { options.push(value); return {mutate:()=>{},reset:()=>{},isPending:false,error:null,isSuccess:false}; };
  const jsx = (type: unknown, props: unknown) => ({type,props});
  const code=ts.transpileModule(readFileSync(new URL(name,import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  const module={exports:{} as Record<string,(props?:unknown)=>unknown>};
  const dependencies: Record<string,unknown>={react, 'react/jsx-runtime':{jsx,jsxs:jsx}, '@tanstack/react-query':{useQueryClient:()=>client,useQuery:(query:{queryKey:string[]})=>({isPending:true,data:query.queryKey[0]==='ticket'?undefined:{isWatching:false}}),useIsFetching:()=>0},'react-router-dom':{useNavigate:()=>()=>effects.push('navigation'),useParams:()=>({id:ticketId}),Link:()=>null},'./useSessionMutation':{useSessionMutation:hook},'./api':apiModule,'./internalNotes':notes,'./watchlist':watches,'./tags':tags};
  vm.runInNewContext(code,{module,exports:module.exports,require:(id:string)=>id in dependencies?dependencies[id]:id==='lucide-react'?new Proxy({},{get:()=>()=>null}):id.startsWith('./')?{}:require(id)});
  return {options,effects,components:module.exports};
}
const cases=[['./pages.tsx','CreateTicket',{title:'new'}],['./pages.tsx','TicketDetailPage',{path:'/comments',body:{body:'comment'}}],['./pages.tsx','UserManagement',{body:{displayName:'name'}}],['./pages.tsx','TenantSettings',{name:'tenant'}],['./pages.tsx','Profile',{currentPassword:'synthetic',newPassword:'synthetic-new'}],['./TagPanels.tsx','TagManagement',{method:'POST',name:'tag'}],['./TagPanels.tsx','TicketTagsPanel',{ids:[],version:'v'}],['./TicketInternalNotesPanel.tsx','TicketInternalNotesPanel','note'],['./TicketWatchButton.tsx','TicketWatchButton',true]] as const;
function getProduction(file:string,name:string,client:QueryClient,ticketId = 'ticket-a') {
  const p=production(file,client,ticketId); const tree=p.components[name]({ticket:{id:'00000000-0000-0000-0000-000000000001',status:'Open',version:'v'},ticketId:'ticket-a',tags:[]});
  if (!p.options.length) { const child=tree as {type:(props:unknown)=>unknown;props:unknown};child.type(child.props); }
  assert.equal(p.options.length,1,name);return p;
}
for (const [file,name,variables] of cases) {
  test('production '+name+' suppresses stale success and UI/cache effects',async()=>{
    login();const client=new QueryClient();const p=getProduction(file,name,client);const original=fetch;const gate=deferred<Response>();let count=0;let sentToken:string|null=null;
    globalThis.fetch=async(_url,init)=>{count++;sentToken=new Headers(init?.headers).get('Authorization');return gate.promise;};
    const pending=new MutationObserver(client,sessionMutationOptions<unknown,unknown>()).mutate(captureMutation<unknown, unknown>(p.options[0],variables));
    await Promise.resolve();await Promise.resolve();login({id:'b'});client.setQueryData(['tags'],['new']);gate.resolve(Response.json({id:'created'}));
    try {await assert.rejects(pending,SessionScopeError);assert.equal(count,1);assert.equal(sentToken,'Bearer token-a');assert.equal(p.effects.length,0);assert.equal(client.getQueryState(['tags'])?.isInvalidated,false);}finally{globalThis.fetch=original;client.clear();}
  });
  test('production '+name+' current success preserves callbacks',async()=>{
    login();const client=new QueryClient();const p=getProduction(file,name,client);const original=fetch;let calls=0;
    for(const key of [['tags'],['tickets'],['dashboard'],['users'],['tenant']])client.setQueryData(key,{});
    globalThis.fetch=async()=>{calls++;return Response.json({id:'created'});};
    try{await new MutationObserver(client,sessionMutationOptions<unknown,unknown>()).mutate(captureMutation<unknown, unknown>(p.options[0],variables));assert.equal(calls,1);assert.ok(p.effects.length>0||client.getQueryState(['tenant'])?.isInvalidated);}
    finally{globalThis.fetch=original;client.clear();}
  });
}
for(const status of [400,409])test('production TicketTags current '+status+' and targeted invalidation',async()=>{
 login();const client=new QueryClient();const p=getProduction('./TagPanels.tsx','TicketTagsPanel',client);for(const key of [['tags'],['tickets'],['ticket','a'],['users']])client.setQueryData(key,{});
 const original=fetch;globalThis.fetch=async()=>Response.json({title:'Rejected'},{status});
 try{await assert.rejects(new MutationObserver(client,sessionMutationOptions<unknown,unknown>()).mutate(captureMutation<unknown, unknown>(p.options[0],{ids:[],version:'v'})),ApiError);assert.equal(client.getQueryState(['users'])?.isInvalidated,false);assert.equal(client.getQueryState(status===409?['tickets']:['tags'])?.isInvalidated,true);assert.equal(p.effects.length,status===409?1:0);}finally{globalThis.fetch=original;client.clear();}
});
test('SessionScopeError never invokes business error or settled effects even in current scope',async()=>{
 login();let effects=0;let cleanup=0;const client=new QueryClient();
 await assert.rejects(new MutationObserver(client,sessionMutationOptions<never,null>()).mutate(captureMutation({mutationFn:async()=>{throw new SessionScopeError();},onError:()=>{effects++;},onSettled:()=>{effects++;},cleanup:()=>{cleanup++;}},null)),SessionScopeError);
 assert.equal(effects,0);assert.equal(cleanup,1);client.clear();
});

test('production hook cleanup cannot unlock newer operation; stale UI state hidden', async () => {
  login(); const client = new QueryClient(); const observer = new MutationObserver(client, sessionMutationOptions<string, string>());
  const active = { current: null as symbol | null }; const pending: Promise<unknown>[] = [];
  const code = ts.transpileModule(readFileSync(new URL('./useSessionMutation.ts',import.meta.url),'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  const module = {exports:{} as {useSessionMutation:(options:SessionMutationOptions<string,string>)=>{mutate:(v:string)=>void;isSuccess:boolean;error:Error|null}}};
  const core = {captureMutation,sessionMutationOptions};
  vm.runInNewContext(code,{module,exports:module.exports,require:(name:string)=>name==='react'?{useRef:()=>active,useSyncExternalStore:(_s:unknown,get:()=>unknown)=>get()}:name==='@tanstack/react-query'?{useMutation:()=>({...observer.getCurrentResult(),mutate:(op:ReturnType<typeof captureMutation<string,string>>)=>{const p=observer.mutate(op);p.catch(()=>{});pending.push(p);}})}:name==='./api'?apiModule:core});
  const first=deferred<string>();const second=deferred<string>();let busy=true;let cleaned=0;
  const options:SessionMutationOptions<string,string>={mutationFn:v=>v==='old'?first.promise:second.promise,cleanup:()=>{busy=false;cleaned++;}};
  module.exports.useSessionMutation(options).mutate('old'); await Promise.resolve();login();
  module.exports.useSessionMutation(options).mutate('new'); await Promise.resolve();first.resolve('old');
  await assert.rejects(pending[0],SessionScopeError);assert.equal(busy,true);assert.equal(cleaned,0);
  second.resolve('new');await pending[1];assert.equal(busy,false);assert.equal(cleaned,1);
  login();const view=module.exports.useSessionMutation(options);assert.equal(view.isSuccess,false);assert.equal(view.error,null);client.clear();
});

for (const [path, expected] of [['/comments', 1], ['', 1], ['/status', 0], ['/assignment', 0]] as const) test('detail success only clears its own form: '+path, async () => {
  login(); const client = new QueryClient(); const p = getProduction('./pages.tsx', 'TicketDetailPage', client);
  try {
    await p.options[0].onSuccess?.({}, { path, body: {} }, captureMutation(p.options[0], {}).context);
    assert.equal(p.effects.length, expected); assert.deepEqual(p.effects, path === '/comments' ? ['comment'] : path === '' ? ['editing'] : []);
  } finally { client.clear(); }
});
test('detail failed mutation preserves form state', async () => {
  login(); const client = new QueryClient(); const p = getProduction('./pages.tsx', 'TicketDetailPage', client);
  const original = fetch; globalThis.fetch = async () => Response.json({ title: 'Çakışma' }, { status: 409 });
  try {
    await assert.rejects(new MutationObserver(client, sessionMutationOptions<unknown, unknown>()).mutate(captureMutation<unknown, unknown>(p.options[0], { method: 'PUT', body: { version: 'v1' } })), ApiError);
    assert.equal(p.effects.length, 0);
  } finally { globalThis.fetch = original; client.clear(); }
});
test('late detail completion keeps the new ticket component state untouched', async () => {
  login(); const client = new QueryClient();
  const oldPage = getProduction('./pages.tsx', 'TicketDetailPage', client);
  const gate = deferred<Response>(); const original = fetch;
  globalThis.fetch = async () => gate.promise;
  const pending = new MutationObserver(client, sessionMutationOptions<unknown, unknown>()).mutate(captureMutation<unknown, unknown>(oldPage.options[0], { path: '/comments', body: { body: 'old comment' } }));
  await Promise.resolve(); await Promise.resolve();
  const newPage = getProduction('./pages.tsx', 'TicketDetailPage', client, 'ticket-b');
  try {
    gate.resolve(Response.json({})); await pending;
    assert.deepEqual(oldPage.effects, ['comment']);
    assert.deepEqual(newPage.effects, []);
  } finally { globalThis.fetch = original; client.clear(); }
});