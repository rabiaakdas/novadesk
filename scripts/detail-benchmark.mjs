import assert from 'node:assert/strict';
import fs from 'node:fs';
const env = Object.fromEntries(fs.readFileSync('.env', 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#')).map(l => { const i = l.indexOf('='); return [l.slice(0,i),l.slice(i+1)]; }));
const base = process.env.API_URL ?? `http://localhost:${env.BACKEND_PORT ?? 5085}`;
const login = await fetch(base + '/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({tenant:'atlas',email:'customer@atlas.example',password:env.SEED_PASSWORD}) });
assert.equal(login.status,200); const session=await login.json();
async function request(path, method='GET', body) { const r=await fetch(base+path,{method,headers:{Authorization:`Bearer ${session.accessToken}`,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});assert.ok(r.ok,`HTTP ${r.status}`);return r; }
fs.mkdirSync('TestResults', { recursive: true });
const file='TestResults/nd011-baseline.json'; const phase=process.argv[2];assert.ok(['baseline','after'].includes(phase));
let fixture;
if(phase==='baseline') {
 const categories=await (await request('/api/categories')).json();
 const ticket=await (await request('/api/tickets','POST',{title:'ND011 response benchmark',description:'Sentetik yerel API ölçüm talebi. Gerçek müşteri verisi içermez.',categoryId:categories[0].id,priority:'Normal'})).json();
 for(let i=0;i<30;i++)await request(`/api/tickets/${ticket.id}/comments`,'POST',{body:`ND011 sentetik ölçüm yorumu ${i+1}`});
 fixture={ticketId:ticket.id};
} else fixture=JSON.parse(fs.readFileSync(file,'utf8'));
const variants=phase==='baseline'?['']:['','?includeHistory=true','?includeHistory=false'];const samples=Object.fromEntries(variants.map(v=>[v,[]]));const bodies={};
for(let round=0;round<18;round++)for(const suffix of variants){const start=performance.now();const r=await request(`/api/tickets/${fixture.ticketId}${suffix}`);const buffer=Buffer.from(await r.arrayBuffer());const ms=performance.now()-start;if(round>=3)samples[suffix].push(ms);bodies[suffix]=buffer.toString('utf8');}
const metrics=Object.fromEntries(variants.map(v=>{const times=samples[v].toSorted((a,b)=>a-b);return[v||'default',{bytes:Buffer.byteLength(bodies[v]),historyCount:JSON.parse(bodies[v]).history.length,samples:times.length,medianMs:times[7],p95Ms:times[14],minMs:times[0],maxMs:times[14]}];}));
const result={at:new Date().toISOString(),ticketId:fixture.ticketId,conditions:'Loopback HTTP, customer, sequential/interleaved variants, 3 warmups + 15 samples per variant, UTF-8 JSON body bytes (not headers/TLS)',metrics};
if(phase==='baseline') {result.body=bodies[''];fs.writeFileSync(file,JSON.stringify(result,null,2));}
else {assert.deepEqual(JSON.parse(bodies['']),JSON.parse(fixture.body),'same fixture data as pre-change baseline');assert.deepEqual(JSON.parse(bodies['?includeHistory=true']),JSON.parse(fixture.body));const {history,...rest}=JSON.parse(fixture.body);assert.deepEqual(JSON.parse(bodies['?includeHistory=false']),{...rest,history:[]});result.savedBytes=metrics.default.bytes-metrics['?includeHistory=false'].bytes;result.savedPercent=result.savedBytes/metrics.default.bytes*100;fs.writeFileSync('TestResults/nd011-after.json',JSON.stringify(result,null,2));}
console.log(JSON.stringify({...result,body:undefined},null,2));
