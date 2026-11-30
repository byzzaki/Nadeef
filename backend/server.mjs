/**
 * NADEEF OS V3 — optional, localhost-only MOCK API reference implementation.
 * NO production authentication, NO persistent DB, NO real payments/messages/uploads.
 * The GitHub Pages UI intentionally runs independently and uses localStorage.
 * Start: cd backend && npm start    (Node 20+)
 * Set DEMO_MUTATIONS=1 for in-memory POST/PATCH testing in LOCAL DEVELOPMENT ONLY.
 */
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {dirname,join} from 'node:path';
const here=dirname(fileURLToPath(import.meta.url));
const seeded=JSON.parse(readFileSync(join(here,'demoData.json'),'utf8'));
const db=structuredClone(seeded);
const port=Number(process.env.PORT||4100);
const writeMode=process.env.DEMO_MUTATIONS==='1';
const allowedOrigin=process.env.ALLOWED_ORIGIN||'http://localhost:8000';
const paths={users:'users',teams:'teams',bookings:'bookings',inventory:'catalog',conversations:'conversations',leads:'leads',contracts:'contracts',content:'content',collaborations:'collaborations',marketing:'monthlyMarketing',handovers:'handovers',approvals:'approvals',notifications:'notifications',expenses:'expenses',purchases:'purchasing',movements:'stockMovements',payroll_advances:'advances',payroll_deductions:'deductions',payroll_bonuses:'bonuses',attendance:'attendances',issues:'issues',audit:'audit'};
const statusCodes={confirmed:'مثبت',enroute:'بالطريق',arrived:'وصل',progress:'جارٍ التنفيذ',completed:'منجز',cancelled:'ملغي'};
function respond(res,code,payload){res.writeHead(code,{'content-type':'application/json; charset=utf-8','cache-control':'no-store','access-control-allow-origin':allowedOrigin,'access-control-allow-headers':'content-type, x-demo-actor-id','access-control-allow-methods':'GET,POST,PATCH,OPTIONS'});res.end(JSON.stringify(payload))}
async function bodyOf(req){let text='';for await(const chunk of req){text+=chunk;if(text.length>1_000_000)throw new Error('body too large')}try{return JSON.parse(text||'{}')}catch{throw new Error('Invalid JSON')}}
const safeUsers=()=>db.users.map(({password,...u})=>u);
const today=()=>new Date().toISOString().slice(0,10);
const event=(type,actor,entity,before,after)=>{db.audit.unshift({id:randomUUID(),type,actor,entity,before,after,at:new Date().toISOString()})};
function emit(role,group,title,body){db.notifications.unshift({id:randomUUID(),role,group,title,body,read:false,date:today()})}
function allowDemoWrites(res){if(writeMode)return true;respond(res,403,{error:'read_only_demo',message:'Set DEMO_MUTATIONS=1 locally to enable ephemeral demo requests. This is NOT safe for public deployment.'});return false}
function getList(name,params){let data= name==='users'?safeUsers():db[paths[name]];if(!Array.isArray(data))return [];
 const filters=['status','date','teamId','role','type','kind','owner','client','phone'];for(const key of filters)if(params.has(key))data=data.filter(x=>String(x[key]??'')===params.get(key));
 const page=Math.max(1,Number(params.get('page')||1)),size=Math.min(200,Math.max(1,Number(params.get('pageSize')||50)));
 return {items:data.slice((page-1)*size,page*size),total:data.length,page,pageSize:size};
}
const api=createServer(async(req,res)=>{
 try{
  if(req.method==='OPTIONS')return respond(res,204,{});
  const url=new URL(req.url,'http://localhost:'+port),route=url.pathname;
  if(route==='/api/health')return respond(res,200,{ok:true,project:'NADEEF OS V3',backend:'MOCK_ONLY',storage:'in-memory',writesEnabled:writeMode,security:'NOT_FOR_PRODUCTION'});
  if(route==='/api/v1/contracts/schema')return respond(res,200,{version:'v1',entities:Object.keys(paths),lifecycles:['booking','handover','approval','inventory','payroll','content','sales'],auth:'TODO_REAL_SERVER_AUTH'});
  if(route==='/api/v1/demo/test-scenarios')return respond(res,200,{scenarios:['booking_reschedule','booking_cancel_repeat','cash_to_ops_to_accountant','team_to_accountant_transfer','stock_purchase_dynamic_price','content_approval','sales_lead_handoff','salary_advance','notifications_priority'],users:'see docs/DEMO_ACCOUNTS.md'});
  if(route.startsWith('/api/v1/')){
   const [, , , name, itemId]=route.split('/');
   if(name==='demo'&&route==='/api/v1/demo/reset'&&req.method==='POST'){if(!allowDemoWrites(res))return;for(const k of Object.keys(db))delete db[k];Object.assign(db,structuredClone(seeded));return respond(res,200,{ok:true})}
   if(!paths[name])return respond(res,404,{error:'unknown_endpoint',name});
   if(req.method==='GET'){
    if(itemId){let list=name==='users'?safeUsers():db[paths[name]];return respond(res,200,list.find(x=>x.id===itemId)||{error:'not_found'})}
    return respond(res,200,getList(name,url.searchParams));
   }
   if(!['POST','PATCH'].includes(req.method))return respond(res,405,{error:'method_not_allowed'});
   if(!allowDemoWrites(res))return;
   const payload=await bodyOf(req);
   const actor=req.headers['x-demo-actor-id']||'demo-unknown';
   const list=db[paths[name]];if(!Array.isArray(list))return respond(res,404,{error:'not_a_collection'});
   if(name==='users')return respond(res,403,{error:'users_require_real_auth',message:'User creation, credentials, and permissions must be implemented in production with server-side RBAC.'});
   if(req.method==='POST'){
    const entry={...payload,id:randomUUID(),createdAt:new Date().toISOString()};
    if(name==='bookings'){
     for(const key of ['customer','phone','zone','date','time','teamId','service'])if(!entry[key])return respond(res,422,{error:'required',field:key});
     if(list.some(b=>b.status!=='cancelled'&&b.date===entry.date&&b.time===entry.time&&b.teamId===entry.teamId))return respond(res,409,{error:'slot_conflict'});
     entry.status='confirmed';emit('operations','الحجوزات','حجز جديد',entry.customer);emit('leader','الحجوزات','حجز جديد',entry.customer)
    }
    if(name==='handovers'){
     if(!entry.amount||entry.amount<=0)return respond(res,422,{error:'invalid_amount'});
     if(entry.to==='accountant'&&!entry.receipt)return respond(res,422,{error:'receipt_required'});
     entry.status='pending';emit(entry.to==='operations'?'operations':'accountant','العهد','حوالة تنتظر التأكيد',String(entry.amount));
    }
    if(name==='approvals')entry.status='pending';
    if(name==='purchases'){if(!entry.itemId||!entry.qty||entry.unitPrice===undefined)return respond(res,422,{error:'purchase_requires_item_qty_price'});const stock=db.catalog.find(i=>i.id===entry.itemId);if(!stock)return respond(res,404,{error:'stock_not_found'});stock.priceHistory.push({date:today(),qty:Number(entry.qty),unitPrice:Number(entry.unitPrice)});stock.qty+=Number(entry.qty);stock.cost=Number(entry.unitPrice);entry.total=Number(entry.qty)*Number(entry.unitPrice);emit('accountant','المخزن','مشتريات مخزن',String(entry.total))}
    if(name==='notifications')entry.read=false;
    list.unshift(entry);event(name+'.create',actor,entry.id,null,entry);return respond(res,201,entry)
   }
   const entity=list.find(x=>x.id===itemId);if(!entity)return respond(res,404,{error:'not_found'});
   const before=structuredClone(entity);
   if(name==='handovers'&&payload.status==='confirmed'){
    if(entity.status!=='pending')return respond(res,409,{error:'handover_not_pending'});
    if(!payload.confirmedBy)return respond(res,422,{error:'confirmed_by_required'});
    entity.status='confirmed';entity.confirmedBy=payload.confirmedBy;entity.confirmedAt=new Date().toISOString();emit('operations','العهد','تم تأكيد وصول العهدة',entity.id);
   }else if(name==='approvals'&&['approved','rejected'].includes(payload.status)){
    if(entity.status!=='pending')return respond(res,409,{error:'not_pending'});
    entity.status=payload.status;entity.decidedBy=actor;emit(entity.source,'الموافقات','قرار جديد',entity.title);
   }else if(name==='bookings'&&payload.status==='cancelled'){
    if(!payload.cancelReason)return respond(res,422,{error:'cancel_reason_required'});entity.status='cancelled';entity.cancelReason=payload.cancelReason;entity.cancelledAt=new Date().toISOString();emit('leader','عاجل','إلغاء حجز',entity.id);emit('operations','الحجوزات','إلغاء حجز',entity.id);
   }else Object.assign(entity,payload);
   event(name+'.update',actor,entity.id,before,entity);return respond(res,200,entity);
  }
  return respond(res,404,{error:'not_found'});
 }catch(err){console.error(err);return respond(res,400,{error:'bad_request',message:String(err.message||err)})}
});
api.listen(port,'127.0.0.1',()=>console.log(`Nadeef mock API (LOCAL DEVELOPMENT ONLY): http://127.0.0.1:${port}/api/health`));
