/** Local mock API smoke test; server is intentionally NOT a production backend. Node >=20. */
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const server=spawn(process.execPath,['server.mjs'],{cwd:new URL('../backend/',import.meta.url),env:{...process.env,PORT:'4199',DEMO_MUTATIONS:'1'}});
let n=0;const base='http://127.0.0.1:4199';
async function wait(){for(let i=0;i<35;i++){try{const r=await fetch(base+'/api/health');if(r.ok)return}catch{}await new Promise(r=>setTimeout(r,100))}throw Error('mock API failed to start')}
async function req(path,opts){const r=await fetch(base+path,{...opts,headers:{'content-type':'application/json','x-demo-actor-id':'test-only',...opts?.headers}});return {code:r.status,body:await r.json()}}
const test=async(name,cb)=>{await cb();n++;console.log('✓',name)};
try{
 await wait();
 await test('server health explicitly not production',async()=>{const r=await req('/api/health');assert.equal(r.code,200);assert.equal(r.body.security,'NOT_FOR_PRODUCTION')});
 await test('GET page/filter booking fixtures',async()=>{const r=await req('/api/v1/bookings?page=1&pageSize=3');assert.equal(r.code,200);assert.ok(r.body.total>100);assert.equal(r.body.items.length,3)});
 await test('users never expose demo password in API response',async()=>{const r=await req('/api/v1/users?pageSize=4');assert.ok(r.body.items.every(u=>!('password' in u)))});
 await test('reject booking if core fields missing',async()=>{const r=await req('/api/v1/bookings',{method:'POST',body:JSON.stringify({customer:'تجربة'})});assert.equal(r.code,422)});
 const booking={customer:'زبون تجريبي API',phone:'07700000001',zone:'كرخ 1',date:'2027-02-10',time:'08:00',teamId:'T1',service:'clean',duration:1,qty:1};
 await test('create one demo booking',async()=>{const r=await req('/api/v1/bookings',{method:'POST',body:JSON.stringify(booking)});assert.equal(r.code,201)});
 await test('reject same team slot on subsequent demo request',async()=>{const r=await req('/api/v1/bookings',{method:'POST',body:JSON.stringify(booking)});assert.equal(r.code,409)});
 await test('cash handover accountant requires a receipt',async()=>{const r=await req('/api/v1/handovers',{method:'POST',body:JSON.stringify({amount:59000,to:'accountant',from:'leader1'})});assert.equal(r.code,422)});
 let handoverId;
 await test('bank handover starts pending',async()=>{const r=await req('/api/v1/handovers',{method:'POST',body:JSON.stringify({amount:59000,to:'accountant',from:'leader1',receipt:'synthetic.jpg'})});assert.equal(r.code,201);assert.equal(r.body.status,'pending');handoverId=r.body.id});
 await test('accountant confirms handover only once in mock',async()=>{let r=await req(`/api/v1/handovers/${handoverId}`,{method:'PATCH',body:JSON.stringify({status:'confirmed',confirmedBy:'accountant'})});assert.equal(r.code,200);r=await req(`/api/v1/handovers/${handoverId}`,{method:'PATCH',body:JSON.stringify({status:'confirmed',confirmedBy:'accountant'})});assert.equal(r.code,409)});
 await test('no server-side real auth exists and docs explicitly say so',async()=>{const r=await req('/api/v1/contracts/schema');assert.match(r.body.auth,/TODO/)});
 console.log(`\n${n} local API mock checks passed`);
}finally{server.kill('SIGTERM')}
