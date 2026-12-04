/* NADEEF OS V4 — Booking V6.3.1 + 513 Baghdad areas + Masterclass V2 integration.
 * Browser-only interactive prototype. No production authentication, external messaging,
 * separate server, permanent file storage guarantees or enforceable permissions.
 */
(function (X) {
 'use strict';
 const v=()=>X.d(),U=()=>v().users,B=()=>s.bookings,esc=X.e;
 const ZN={karkh1:'كرخ 1',karkh2:'كرخ 2',rasafa1:'رصافة 1',rasafa2:'رصافة 2'};
 const ZK=Object.fromEntries(Object.entries(ZN).map(([k,n])=>[n,k]));
 const state={areaTerm:'',calMode:'zones',zoneFilter:'all',areaFilter:'all',teamChatId:null,academyTab:'home',academyStage:0,academyLesson:0,academyQuiz:null,academyResult:null,salesDays:[3,10],academyErrorsFilter:'all',activeUser:null};
 X.v4=state;
 const uid=(prefix)=>X.id(prefix),here=()=>today();
 const capNames={
  'booking.create':['إنشاء وتثبيت حجز','الكول سنتر'], 'booking.edit':['تعديل حجز أو نقل موعد','الكول سنتر'],'booking.export':['تصدير حجوزات اليوم JPEG','الكول سنتر'],
  'booking.zone_toggle':['تشغيل وإيقاف أقسام بغداد','الكول سنتر'], 'pricing.edit':['تعديل أسعار قائمة الخدمات','التسعير'], 'booking.area_request':['طلب اعتماد منطقة جديدة','الكول سنتر'],
  'inbox.reply':['الرد على رسائل العملاء','الكول سنتر'], 'inbox.voice':['تسجيل رسائل صوتية','الكول سنتر'],
  'teams.chat':['التواصل مع الفرق','التواصل'], 'operations.areas_manage':['إدارة مناطق وأسماء بغداد','العمليات'],
  'operations.schedule_change':['إعادة ترتيب الزيارات','العمليات'], 'operations.team_manage':['إدارة فرق العمل','العمليات'],
  'sales.aftersales':['تقييمات خدمة ما بعد البيع','المبيعات'], 'sales.staff_manage':['إدارة فريق المبيعات','المبيعات'],
  'sales.contracts':['إضافة وإدارة عقود B2B','المبيعات'], 'sales.leads':['إضافة ومتابعة عملاء المبيعات','المبيعات'],
  'marketing.content':['صناعة ومراجعة المحتوى','التسويق'], 'marketing.collabs':['إدارة التعاونات','التسويق'],
  'finance.expenses':['إدارة الصرفيات','المحاسبة'],'finance.payroll':['الرواتب والسلف','المحاسبة'],
  'warehouse.stock':['حركات المخزن والمشتريات','المخزن'], 'academy.learn':['دخول الكورسات والاختبارات','الأكاديمية'],
  'academy.manage':['إضافة الكورسات وإدارة النتائج','الأكاديمية']
 };
 X.v4CapNames=capNames;
 const defaults=(u)=>{
  const r=u.role,j=u.job||'';let a={};
  for(const k of Object.keys(capNames))a[k]=false;
  const set=(...keys)=>keys.forEach(k=>a[k]=true);
  if(['admin','director'].includes(j)||u.id==='admin'){Object.keys(a).forEach(k=>a[k]=true);return a}
  if(r==='callcenter')set('booking.create','booking.edit','booking.export','booking.area_request','inbox.reply','inbox.voice','teams.chat','academy.learn');
  if(r==='operations')set('pricing.edit','booking.edit','booking.zone_toggle','operations.areas_manage','operations.schedule_change','operations.team_manage','teams.chat','academy.learn');
  if(r==='marketing')set('marketing.content','marketing.collabs','academy.learn','academy.manage');
  if(r==='sales')set('sales.leads','academy.learn',...(j==='sales_manager'?['sales.aftersales','sales.staff_manage','sales.contracts']:[]));
  if(r==='leader')set('teams.chat','operations.schedule_change','academy.learn');
  if(r==='warehouse')set('warehouse.stock','academy.learn');
  if(r==='accountant')set('finance.expenses','finance.payroll','academy.learn');
  return a;
 };
 function upgrade(){
  const d=v();if(!d)return;
  if(!d.roles.includes('academy'))d.roles.push('academy');
  d.areasV6 ||= structuredClone(window.NADEEF_BAGHDAD_AREAS);
  d.learnedAreas ||= [];d.pendingAreas ||= [];
  d.courses ||= [{id:'MASTER-V2',title:'ماستركلاس الكول سنتر',type:'interactive',category:'الكول سنتر',description:'9 مراحل · 36 درس · 56 سؤال تطبيقي · النجاح من 80%',required:true,createdAt:here()}];
  d.academyProgress ||= {};d.trainingNotes ||= [];d.aftersales ||= [];
  d.contractFiles ||= {};
  d.bookingTankLimit ||= 12;
  d.callcenterLayout ||= {zones:true,notes:true,coffee:true};
  for(const u of d.users){
   if(!u.permissions)u.permissions={};
   if(!u.permissions.academy)u.permissions.academy=u.id==='admin'||u.role==='marketing'?'edit':'view';
   u.capabilities={...defaults(u),...(u.capabilities||{})};
   if(u.launcher===undefined)u.launcher=['director','marketing','operations','warehouse'].includes(u.role)||u.id==='admin';
   if(!u.fullName)u.fullName=u.name;
   u.attachments ||= [];
  }
  d.academyProgress['call1'] ||= {completed:{},attempts:[]};
 }
 upgrade();save();
 ROLES.academy={name:'أكاديمية نظيف',person:'',desc:'التطوير والتدريب',icon:'book',tabs:[['home','الرئيسية','home'],['courses','الكورسات','grid'],['learn','دراستي','book'],['insights','التعلم','chart'],['more','المزيد','menu']]};
 X.roleNames.academy='أكاديمية نظيف';
 // Mobile dock tabs remain short; areas and team chat are contextual full screens.
 if(typeof ICON!=='undefined'){ICON.book ||= ICON.grid;ICON.phone ||= ICON.users;}
 ROLES.callcenter.tabs=[['inbox','الوارد','message'],['booking','الحجوزات','calendar'],['pricing','التسعير','calculator'],['coffee','ركن القهوة','chart'],['more','المزيد','menu']];
 ROLES.sales.tabs=[['pipeline','الفرص','chart'],['leads','العملاء','users'],['after','بعد البيع','checkcircle'],['contracts','العقود','receipt'],['team','الفريق','users']];
 const oldPage=X.page,oldLogin=X.login,oldLogout=X.logout,oldChangeRole=X.changeRole,oldAccount=X.accountModal;
 const KEY='nadeef_v4_last_section';
 X.v4Has=(k,u=X.user())=>!!u&&(X.isAdmin()||!!u.capabilities?.[k]);
 X.v4StartHub=()=>!!X.user()?.launcher;
 X.v4Hub=false;
 // Resume a selected section on refresh, but always show hub after a NEW login of eligible accounts.
 X.login=function(email,password){let done=oldLogin(email,password);if(done){upgrade();save();X.v4Hub=X.v4StartHub();sessionStorage.removeItem(KEY);render()}return done};
 X.logout=function(){X.v4Hub=false;sessionStorage.removeItem(KEY);oldLogout()};
 X.changeRole=function(role){X.v4Hub=false;sessionStorage.setItem(KEY,role);oldChangeRole(role)};
 if(X.user()&&X.v4StartHub()&&!sessionStorage.getItem(KEY))X.v4Hub=true;
 X.hubScreen=()=>{let allowed=X.rolesAllowed();return `<main class="page v4-hub"><div class="v4-hub-brand"><img src="${BRAND_LOGO}" alt="نظيف"><span>NADEEF OS</span></div><div class="v4-hub-intro"><div class="v4-eyebrow">مساحة عملك</div><h1>وين تحب تبدي اليوم؟</h1><p>اختار القسم اللي تحتاجه. الصلاحيات حسب حسابك.</p></div><div class="v4-hub-grid">${allowed.map((r,i)=>`<button class="v4-hub-card" style="animation-delay:${Math.min(i,12)*48}ms" type="button" data-v4="enter-section" data-role="${r}"><span class="v4-hub-icon">${I(ROLES[r]?.icon||'grid')}</span><strong>${esc(X.roleNames[r])}</strong><small>${X.can(r,'edit')?'مشاهدة وتعديل':'مشاهدة فقط'}</small><i>${I('arrow','sm')}</i></button>`).join('')}</div><div class="v4-hub-footer"><button data-v4="hub-logout">تسجيل الخروج</button><button data-v4="hub-account">حسابي</button></div></main>`};
 const oldTop=X.top,oldNav=X.nav;
 screenTop=()=>X.v4Hub?'':oldTop();screenNav=()=>{if(X.v4Hub)return '';if(ui.role==='sales'&&!X.v4Has('sales.aftersales')){const keep=ROLES.sales.tabs;ROLES.sales.tabs=keep.filter(x=>x[0]!=='after');try{return oldNav()}finally{ROLES.sales.tabs=keep}}return oldNav()};
 X.page=()=>{
  if(X.v4Hub)return X.hubScreen();
  if(ui.role==='academy')return academyPage();
  if(ui.role==='director'&&ui.tab==='team')return staffHub();
  if(ui.role==='callcenter'&&ui.tab==='booking')return bookingCalendar();
  if(ui.role==='callcenter'&&ui.tab==='coffee')return coffeePage();
  if(['callcenter','operations'].includes(ui.role)&&ui.tab==='areas')return areasPage();
  if(['callcenter','leader'].includes(ui.role)&&ui.tab==='chats')return teamChatPage();
  if(ui.role==='callcenter'&&ui.tab==='more')return callMore();
  if(ui.role==='sales'&&ui.tab==='after')return aftersalesPage();
  if(ui.role==='operations'&&ui.tab==='more')return oldPage().replace('</main>',X.panel('تقسيم مناطق بغداد',X.row('قائمة المناطق الموسعة','513 تسمية، طلبات الاعتماد وإدارة التصنيف',action('إدارة','v4-go-areas')))+ '</main>');
  return oldPage();
 };
 const goto=(role,tab)=>{if(role&&role!==ui.role){if(!X.can(role))return X.toast('ما عندك صلاحية',true);X.changeRole(role)}if(tab){X.v4Hub=false;ui.tab=tab;ui.chat=null;ui.modal=null;render()}};
 const action=(txt,act,attrs='',className='')=>X.btn(txt,act,attrs,className);
 const simple=(title,desc,actions='')=>X.panel(title,desc,actions);
 // IndexedDB: attachments for testing only, not a safe document server.
 const DBNAME='nadeef_v4_demo_files';
 function filesDB(){return new Promise((res,rej)=>{if(!window.indexedDB)return rej(Error('خزن الملفات غير متوفر'));let req=indexedDB.open(DBNAME,1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>res(req.result);req.onerror=()=>rej(req.error)})}
 async function storeFile(f){let db=await filesDB(),key=uid('F');return new Promise((resolve,reject)=>{let tx=db.transaction('files','readwrite');tx.objectStore('files').put(f,key);tx.oncomplete=()=>{db.close();resolve(key)};tx.onerror=()=>reject(tx.error)})}
 async function readFile(key){let db=await filesDB();return new Promise((resolve,reject)=>{let tx=db.transaction('files','readonly'),q=tx.objectStore('files').get(key);q.onsuccess=()=>{db.close();resolve(q.result)};q.onerror=()=>reject(q.error)})}
 const safeStr=x=>String(x||'').replace(/\s+/g,' ').trim();
 const areaNorm=x=>safeStr(x).toLowerCase().replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[-_/،,.()]/g,' ').replace(/\s+/g,' ').replace(/(^| )ال(?=\S)/g,'$1').trim();
 const areaCatalog=()=>{let out=[];for(const [code,arr] of Object.entries(v().areasV6))for(const name of arr)out.push({name,zone:ZN[code],source:'V6.2.4'});for(const a of v().learnedAreas)out.push({name:a.name,zone:a.zone,source:'معتمدة'});return out};
 X.findArea=(q)=>{const term=areaNorm(q);if(!term)return [];return areaCatalog().map(a=>({...a,exact:areaNorm(a.name)===term})).filter(a=>a.exact||areaNorm(a.name).includes(term)).sort((a,b)=>Number(b.exact)-Number(a.exact)||a.name.length-b.name.length).slice(0,16)};
 X.areaMatch=q=>areaCatalog().find(a=>areaNorm(a.name)===areaNorm(q));
 X.v4AreaSearch=()=>`<label class="field-group"><span>البحث عن منطقة بغداد</span><input autocomplete="off" type="search" id="v4-area-search" placeholder="اكتب اسم المنطقة..." value="${esc(state.areaTerm)}"></label><div class="v4-area-results" id="v4-area-results">${areaResults(state.areaTerm)}</div>`;
 const areaResults=(q)=>q?X.findArea(q).map(a=>`<button type="button" class="v4-area-pick" data-v4="choose-area" data-zone="${esc(a.zone)}" data-area="${esc(a.name)}"><span>${esc(a.name)}</span><small>${esc(a.zone)}</small></button>`).join('')||'<div class="v3-note">ما لكينا مطابقة. تگدر تقدم طلب اعتماد منطقة جديدة من مدير العمليات.</div>':'<p class="v4-hint">ابحث ضمن 513 منطقة مصنفة إلى كرخ 1 و2 ورصافة 1 و2.</p>';
 function staffHub(){
  const groups=[['leaders','مسؤولو الفرق والعمال',u=>u.role==='leader'],['call','فريق الكول سنتر',u=>u.role==='callcenter'],['company','تيم الشركة',u=>['marketing','operations','accountant','warehouse','sales'].includes(u.role)],['admin','الإدارة',u=>u.role==='director']];
  return `<main class="page">${X.head('الفريق والصلاحيات','ملف واحد لكل شخص، والصلاحيات داخل ملفه',action('حساب جديد','staff-add','','v3-primary-btn'))}<div class="v4-directory">${groups.map(([id,title,check])=>{const users=U().filter(check);return `<section class="v4-people-group"><button type="button" class="v4-group-title" data-v4="staff-group" data-group="${id}"><span>${I('users','sm')}</span><b>${title}</b><em>${users.length}</em>${I('chevron','sm')}</button>${state.staffGroup===id?`<div class="v4-person-items">${users.map(u=>`<button type="button" data-v4="person-profile" data-id="${u.id}"><span class="v4-person-avatar">${esc(u.name.slice(0,1))}</span><span class="v4-person-meta"><strong>${esc(u.fullName||u.name)}</strong><small>${esc(u.job)} · ${esc(u.email)}</small></span><span class="v4-person-status ${u.active?'':'off'}">${u.active?'فعال':'منتهي'}</span></button>`).join('')}</div>`:''}</section>`}).join('')}</div>${X.panel('خصوصية الموظفين','الراتب والعقد والتفاصيل الحساسة تظهر في ملف الموظف حسب الصلاحية، وسجل تغيير الصلاحيات متاح للمدير فقط.')}</main>`
 }
 const PERMS=()=>v().roles.map(r=>[r,X.roleNames[r]]);
 function editPerson(id){let u=U().find(x=>x.id===id);if(!u||!X.isAdmin())return;
  X.modalForm('تعديل بروفايل الموظف','بياناته الوظيفية وحساب تسجيل الدخول','v4-user-edit',
   `<input type="hidden" name="id" value="${u.id}">${X.text('fullName','الاسم الثلاثي',u.fullName||u.name,'الاسم الكامل','required')}${X.text('name','الاسم المختصر',u.name,'','required')}${X.text('job','المسمى الوظيفي',u.job||'','المسمى المعتمد')}${X.text('email','حساب الدخول',u.email,'','type="email" required')}${X.text('joined','تاريخ المباشرة',u.joined||'','','type="date"')}${X.text('left','تاريخ انتهاء العمل (اختياري)',u.left||'','','type="date"')}${X.text('baseSalary','الراتب الأساسي',u.baseSalary||0,'','type="number" min="0"')}${X.text('absences','مجموع الغيابات المسجلة',u.absences||0,'','type="number" min="0"')}${X.text('phone','رقم الموظف (اختياري)',u.phone||'','')}`,'حفظ ملف الموظف');
 }
 function personProfile(id){
  const u=U().find(u=>u.id===id);if(!u)return;
  const editable=X.isAdmin(),salary=editable||ui.role==='accountant';
  const caplist=Object.entries(capNames).filter(([key,tuple])=>u.role=== 'director'||key.startsWith(u.role==='leader'?'operations':u.role==='callcenter'?'booking':u.role+'.')||['academy.learn','academy.manage','teams.chat','inbox.voice','inbox.reply','booking.zone_toggle','booking.area_request'].includes(key));
  const per=PERMS().map(([r,name])=>`<label class="v4-perm-entry"><span><strong>${esc(name)}</strong><small>وصول للقسم</small></span><select data-v4-change="user-perm" data-id="${u.id}" data-role="${r}" ${editable&&u.id!=='admin'?'':'disabled'}><option value="none" ${u.permissions[r]==='none'?'selected':''}>بدون وصول</option><option value="view" ${u.permissions[r]==='view'?'selected':''}>مشاهدة</option><option value="edit" ${u.permissions[r]==='edit'?'selected':''}>مشاهدة وتعديل</option></select></label>`).join('');
  const priv=caplist.map(([key,[name,cat]])=>`<label class="v4-cap-line"><span>${esc(name)}</span><input data-v4-change="cap" data-id="${u.id}" data-key="${key}" type="checkbox" ${u.capabilities?.[key]?'checked':''} ${editable&&u.id!=='admin'?'':'disabled'}></label>`).join('');
  const attaches=(u.attachments||[]).map(f=>`<button class="v4-file-row" data-v4="file-open" data-file="${f.key}">${I('receipt','sm')} ${esc(f.name)} <small>${esc(f.kind||'ملف')}</small></button>`).join('');
  X.modal('ملف الموظف · '+esc(u.name),'تفاصيل العمل والصلاحيات والمرفقات',`<div class="v4-profile-overview"><span class="v4-person-avatar large">${esc(u.name.slice(0,1))}</span><div><h3>${esc(u.fullName||u.name)}</h3><p>${esc(u.job)} · ${esc(u.email)}</p><small>${u.active?'على رأس العمل':'منتهي الخدمة'}</small></div></div>${X.panel('المعلومات الوظيفية',X.row('الاسم الثلاثي',esc(u.fullName||u.name))+X.row('الاسم الوظيفي',esc(u.job))+X.row('المباشرة',esc(u.joined))+X.row('الاستقالة / إنهاء الخدمة',esc(u.left||'على رأس العمل'))+X.row('الغيابات',String(u.absences||0))+(salary?X.row('الراتب الأساسي',X.moneyText(u.baseSalary)):'')+X.row('حالة الدخول',u.launcher?'صفحة اختيار الأقسام':'الدخول المباشر للقسم'))}${editable?`<div class="v4-profile-section"><h3>إعداد الدخول</h3><label class="v4-cap-line"><span>إظهار صفحة اختيار الأقسام بعد تسجيل الدخول</span><input type="checkbox" data-v4-change="launcher" data-id="${u.id}" ${u.launcher?'checked':''}></label></div><details class="v4-profile-details"><summary>صلاحيات مشاهدة وتعديل الأقسام</summary><div class="v4-perm-list">${per}</div></details><details class="v4-profile-details"><summary>الصلاحيات الداخلية التفصيلية</summary><p class="v4-hint">شغّل الإجراءات اللي تريد تسمح بيها لهذا الحساب، بشكل مستقل عن صلاحية القسم.</p>${priv}</details>`:`${X.panel('أقسام حسابه',Object.entries(u.permissions).filter(([,p])=>p!=='none').map(([r,p])=>X.row(X.roleNames[r],p==='edit'?'تعديل ومشاهدة':'مشاهدة فقط')).join(''))}`}
  ${X.panel('الملفات والعقود الوظيفية',(attaches||'<div class="v3-note">لا توجد مرفقات</div>')+(editable?`<form id="v4-user-upload"><input type="hidden" name="id" value="${u.id}"><label class="field-group">ملف العقد / صورة الموظف<input type="file" name="document" accept="image/*,.pdf,.doc,.docx" required></label><button class="v3-submit" type="submit">إرفاق الملف</button></form>`:''))}
  ${editable?`<div class="v3-mobile-actions">${action('تعديل البيانات','staff-edit',`data-id="${u.id}"`)}${action('تغيير كلمة المرور','v4-password-disabled',`data-id="${u.id}"`)}</div>`:''}<p class="v4-hint">حماية الصلاحيات الحقيقية والملفات تتطلب خادماً وقاعدة بيانات. هذا سجل تجربة فقط.</p>`);
 }
 const zoneEnabled=z=>s.settings.zoneEnabled?.[z]!==false;
 const bActive=b=>b.status!=='cancelled';
 const shortCount=d=>B().filter(b=>b.date===d&&bActive(b)).length;
 const bService=b=>SERVICES[b.service]||b.service;
 const bookingTile=b=>`<button class="v4-booking" type="button" data-v3="booking-open" data-id="${esc(b.id)}"><span class="v4-booking-time">${esc(b.time)}</span><span class="v4-booking-name">${esc(b.customer)}</span><small>${esc(b.area)} · ${esc(bService(b))} · ${b.qty} ${b.service==='heater'?'سخان':'تانكي'}</small><span class="v4-booking-meta"><em>${esc(b.team||'غير مسند')}</em><b>${X.moneyText(b.price)}</b></span></button>`;
 function bookingCalendar(){
  const day=v().bookingDayOffset||0,selected=plusDays(day),enabled=Object.keys(ZK).filter(zoneEnabled);
  const days=Array.from({length:30},(_,i)=>plusDays(i));
  let list=B().filter(b=>bActive(b)&&b.date===selected).sort((a,b)=>a.time.localeCompare(b.time));
  if(state.zoneFilter!=='all')list=list.filter(b=>b.zone===state.zoneFilter);
  const tank=list.filter(b=>b.service!=='heater').reduce((a,b)=>a+Number(b.qty||0),0),heaters=list.filter(b=>b.service==='heater').reduce((a,b)=>a+Number(b.qty||0),0);
  const zonecols=Object.keys(ZK).filter(z=>state.zoneFilter==='all'||state.zoneFilter===z).map(z=>`<section class="v4-zone-col"><div class="v4-zone-head"><strong>${z}</strong><span>${list.filter(b=>b.zone===z).length} حجز</span></div>${!zoneEnabled(z)?'<div class="v4-empty">القسم موقوف عن استقبال حجوزات جديدة</div>':list.filter(b=>b.zone===z).map(bookingTile).join('')||'<div class="v4-empty">لا توجد حجوزات</div>'}</section>`).join('');
  const toggle=X.v4Has('booking.zone_toggle')?`<div class="v4-zone-switches">${Object.keys(ZK).map(z=>`<label><input type="checkbox" data-v4-change="zone-on" data-zone="${z}" ${zoneEnabled(z)?'checked':''}>${z}</label>`).join('')}</div>`:'';
  return `<main class="page v4-booking-page">${X.head('الحجوزات','تقويم V6.3 · مسارات بغداد وإدارة اليوم',action('حجز جديد','v4-open-booking','','v3-primary-btn'))}
  <section class="v4-calendar-card"><div class="v4-section-head"><div><span class="v4-eyebrow">الـ30 يوم الجاية</span><h3>${new Date(selected+'T12:00:00').toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'long'})}</h3></div>${action('JPEG','export-day',`data-date="${selected}"`)}</div><div class="v4-day-strip">${days.map((d,i)=>`<button data-v4="calendar-day" data-offset="${i}" class="${i===day?'selected':''}"><span>${new Date(d+'T12:00:00').toLocaleDateString('ar-IQ',{weekday:'short'})}</span><strong>${Number(d.slice(-2))}</strong><small>${shortCount(d)} حجوزات</small></button>`).join('')}</div>
  <div class="v4-calendar-tools"><button data-v4="calendar-mode" data-mode="zones" class="${state.calMode==='zones'?'current':''}">${I('grid','sm')} حسب الأقسام</button><button data-v4="calendar-mode" data-mode="all" class="${state.calMode==='all'?'current':''}">${I('list','sm')} جميع الحجوزات</button><button data-v4="go-areas">${I('search','sm')} المناطق</button></div>
  <div class="v4-brief-stats"><div><b>${list.length}</b><span>حجوزات اليوم</span></div><div><b>${tank}</b><span>تانكيات</span></div><div><b>${heaters}</b><span>سخانات</span></div></div></section>
  <div class="v4-zone-chips"><button data-v4="calendar-filter" data-zone="all" class="${state.zoneFilter==='all'?'active':''}">كل الأقسام</button>${Object.keys(ZK).map(z=>`<button data-v4="calendar-filter" data-zone="${z}" class="${state.zoneFilter===z?'active':''}">${z}</button>`).join('')}</div>
  ${toggle}
  ${state.calMode==='zones'?`<div class="v4-zone-grid">${zonecols}</div>`:X.panel(`حجوزات ${selected}`,list.map(bookingTile).join('')||'<div class="v4-empty">ماكو حجوزات بهاليوم</div>')}
  ${X.panel('تجهيزات وتنظيم اليوم',X.row('سعة التانكيات',`${tank} من ${v().bookingTankLimit} تانكي · السخانات خارج الحساب`,X.pill(tank>v().bookingTankLimit?'تجاوز الليمت':'ضمن الليمت',tank>v().bookingTankLimit?'bad':'good'))+X.row('مراسلة الفريق','تواصل مباشر عبر محادثة داخل النظام',action('فتح المحادثات','v4-chats')))}
  </main>`;
 }
 function coffeePage(){
  let d=v(), limit=Number(d.bookingTankLimit||12),hist=Array.from({length:7},(_,i)=>plusDays(i-6)),future=Array.from({length:14},(_,i)=>plusDays(i));
  let calc=day=>{let b=B().filter(x=>x.date===day&&bActive(x));return {day,bookings:b.length,tanks:b.filter(x=>x.service!=='heater').reduce((a,x)=>a+Number(x.qty||0),0),heaters:b.filter(x=>x.service==='heater').reduce((a,x)=>a+Number(x.qty||0),0)}};
  let past=hist.map(calc),next=future.map(calc),max=Math.max(1,...past.map(x=>x.bookings));
  return `<main class="page">${X.head('ركن القهوة','ضغط الحجوزات والطاقة التشغيلية · حسب V6.3.1')}${X.kpis([{id:'today',label:'حجوزات اليوم',value:calc(today()).bookings},{id:'week',label:'حجوزات آخر 7 أيام',value:past.reduce((a,x)=>a+x.bookings,0)},{id:'tanks',label:'تانكيات آخر 7 أيام',value:past.reduce((a,x)=>a+x.tanks,0)},{id:'heaters',label:'سخانات آخر 7 أيام',value:past.reduce((a,x)=>a+x.heaters,0)}])}
  ${X.panel('طاقة العمل اليومية',`<div class="v4-limit-row"><strong>${limit} تانكي / يوم</strong><small>السخانات لا تدخل بالليمت</small></div>${X.v4Has('booking.zone_toggle')||X.isAdmin()?`<form id="v4-coffee-limit" class="v4-inline-form"><input name="limit" type="number" min="1" max="200" value="${limit}" required><button type="submit">حفظ الليمت</button></form>`:''}`)}
  ${X.panel('الحجوزات · آخر 7 أيام',`<div class="v4-coffee-bars">${past.map(x=>`<div><b>${x.bookings}</b><i style="height:${Math.max(8,x.bookings/max*105)}px"></i><small>${new Date(x.day+'T12:00:00').toLocaleDateString('ar-IQ',{weekday:'short'})}</small></div>`).join('')}</div>`)}
  ${X.panel('ضغط الـ14 يوم الجاية',next.map(x=>{let pc=Math.min(100,x.tanks/Math.max(1,limit)*100),over=x.tanks>limit;return `<button type="button" class="v4-coffee-day" data-v4="coffee-day" data-date="${x.day}"><div><strong>${new Date(x.day+'T12:00:00').toLocaleDateString('ar-IQ',{weekday:'long',day:'numeric',month:'short'})}</strong><small>${x.bookings} حجز · ${x.tanks} تانكي · ${x.heaters} سخان</small></div><span class="${over?'hot':''}">${over?'مزدحم':x.tanks?'حجوزات':'فارغ'}</span><div class="v4-progress"><i style="width:${pc}%"></i></div></button>`}).join(''))}<div class="v4-hint">نفس منطق V6.3.1: حالة الضغط تعتمد على التانكيات فقط، بدون مبالغ أو مزامنة معلقة.</div></main>`;
 }
 function areasPage(){
  let all=areaCatalog(), counts=Object.keys(ZK).map(z=>[z,all.filter(a=>a.zone===z).length]);
  return `<main class="page">${X.head('مناطق بغداد','قاعدة V6.2.4 للبحث والتصنيف الدقيق',action('رجوع للحجوزات','v4-back-bookings'))}${X.kpis([{id:'areas',label:'التسميات المعتمدة',value:all.length},{id:'zones',label:'الأقسام',value:4},{id:'learned',label:'مناطق متعلّمة',value:v().learnedAreas.length},{id:'pending',label:'طلبات تحقق',value:v().pendingAreas.filter(x=>x.status==='pending').length}])}${X.panel('بحث المناطق',X.v4AreaSearch())}
  ${X.panel('تقسيم مناطق بغداد',counts.map(([z,c])=>X.row(z,c+' تسمية مسجلة',X.pill(zoneEnabled(z)?'فعّال':'موقف',zoneEnabled(z)?'good':'bad'))).join(''))}
  ${X.panel('تعليم مناطق جديدة',`<div class="v4-hint">إذا ما ظهرت المنطقة بالبحث، الكول سنتر ترفع طلب تحقق، ومدير العمليات يوافق على التصنيف أو يرفضه.</div>${X.v4Has('booking.area_request')||X.isAdmin()?X.form('v4-area-request',`${X.text('name','اسم المنطقة الجديدة','','مثلاً منطقة فرعية')}${X.pick('zone','القسم المتوقع','كرخ 1',Object.keys(ZK).map(z=>[z,z]))}${X.area('note','ملاحظات إضافية')}`,'إرسال للتحقق'):''}`)}
  ${(ui.role==='operations'||X.isAdmin())?X.panel('طلبات اعتماد المناطق',v().pendingAreas.filter(x=>x.status==='pending').map(x=>X.row(esc(x.name),`${esc(x.zone)} · ${esc(x.note)}`,action('اعتماد','v4-approve-area',`data-id="${x.id}"`)+action('رفض','v4-reject-area',`data-id="${x.id}"`))).join('')||'<p class="v4-hint">ماكو طلبات معلقة</p>'):''}</main>`;
 }
 function callMore(){
  return `<main class="page">${X.head('أدوات الكول سنتر','ترتيب الحجوزات، الفرق، والمساعد')}${X.panel('الأدوات الأساسية',X.row('مناطق بغداد','بحث 513 تسمية وتصنيف وطلبات مناطق جديدة',action('فتح','v4-go-areas'))+X.row('محادثات الفرق','دردشة طبيعية ويا كل فريق وزر اتصال',action('فتح','v4-chats'))+X.row('المساعد الذكي','متابعة التحويل للبشر والردود',action('مراجعة','v4-ai')))}${X.panel('التنظيف الدوري والمتابعة',X.row('عملاء التنظيف الدوري',`${B().filter(b=>b.status==='completed'&&X.diffMonths(b.date,today())>=v().settings.recurringMonths).length} زيارات قديمة للمراجعة`,action('فتح','recurring-review')))}${X.panel('تقرير يومي',X.row('JPEG للحجوزات', 'تصدير من الكالندر فقط',action('إلى التقويم','v4-back-bookings')))}</main>`;
 }
 function bookingForm(customer=null,date=plusDays(1)){
  const c=customer||{}, match=X.areaMatch(c.area||'');
  const zones=Object.keys(ZK).filter(zoneEnabled);let z=match?.zone||c.zone||zones[0]||'كرخ 1';
  const services=[['clean','تنظيف وتعقيم'],['wrap','تغليف عازل'],['bundle','تنظيف + تغليف'],['heater','تنظيف سخان'],['filter','شد فلتر'],['repair','فحص صيانة']];
  X.modalForm('حجز جديد',customer?'من محادثة العميل مباشرة · البيانات مربوطة بالمحادثة':'معلومات الزبون والوقت والموقع','booking-new',`
  ${X.text('customer','اسم الزبون',c.name||c.customer||'','','required')}${X.text('phone','رقم الهاتف',c.phone||'','','required')}
  ${X.text('address','العنوان التفصيلي',c.address||'')}${X.text('location','رابط الموقع',c.location||'','https://maps.google.com/')}
  <div class="v4-area-select">${X.text('area','المنطقة / الحي',c.area||'','ابدئي بالبحث عن الحي','required autocomplete="off"')}<div class="v4-area-results" id="v4-form-area-results"></div></div>
  ${X.pick('zone','قسم بغداد',z,Object.keys(ZK).map(k=>[k,k]))}
  ${X.pick('service','الخدمة','clean',services)}<div class="two-col">${X.pick('size','الحجم',1000,[500,1000,1500,2000,2500,3000,3500,4000,4500,5000,80,100].map(k=>[k,k]))}${X.pick('qty','عدد التانكيات',1,Array.from({length:10},(_,i)=>[i+1,i+1]))}</div>
  <div class="two-col">${X.text('date','تاريخ الحجز',date,'','type="date" required')}${X.text('time','الوقت','10:00','','type="time" required')}</div>
  <div class="two-col">${X.pick('duration','مدة الحجز',1,[[0.5,'نص ساعة'],[1,'ساعة'],[1.5,'ساعة ونص'],[2,'ساعتين']])}${X.pick('teamId','الفريق','T1',v().teams.filter(t=>t.active).map(t=>[t.id,t.name]))}</div>
  ${X.pick('flexibility','مرونة الموعد','limited',[['fixed','موعد ثابت'],['limited','مرونة محدودة'],['flexible','موعد مرن']])}<div class="two-col">${X.text('filters','عدد الفلاتر',0,'','type="number" min="0"')}${X.text('rollTanks','تانكيات التغليف',0,'','type="number" min="0"')}</div>${X.area('note','ملاحظات الوصول، الأدراج، أوقات تواجد الزبون',c.note||'')}
  <div class="v4-validation" id="v4-area-check">اختاري منطقة معتمدة من البحث قبل التثبيت، لتجنب تضارب الأقسام.</div>`,'تثبيت الحجز');
  const a=document.querySelector('#v3-booking-new [name="area"]');if(a&&a.value)updateAreaSuggestions(a);
 }
 function updateAreaSuggestions(input){let r=document.getElementById('v4-form-area-results');if(!r)return;r.innerHTML=areaResults(input.value);let match=X.areaMatch(input.value),zone=document.querySelector('#v3-booking-new [name="zone"]'),notice=document.getElementById('v4-area-check');if(match&&zone)zone.value=match.zone;if(notice){notice.textContent=match?`✓ منطقة معتمدة: ${match.name} · ${match.zone}`:'المنطقة تحتاج مطابقة من القائمة أو اعتماد مدير العمليات';notice.classList.toggle('good',!!match)}}
 // Natural per-team internal messenger (a client-side message simulation).
 const chatMembers=()=>v().teams.filter(t=>t.active);
 const teamOf=()=>state.teamChatId||X.userTeam()||'T1';
 function teamChatPage(){
  let ts=chatMembers();let chosen=ts.find(t=>t.id===teamOf())||ts[0];if(!chosen)return `<main class="page">ماكو فرق</main>`;
  const teamMessages=v().teamChats.filter(m=>m.teamId===chosen.id).slice(-60);
  const nameOf=id=>U().find(x=>x.id===id)?.name||'موظف';
  return `<main class="page v4-chat-workspace">${X.head('تواصل الفرق','المحادثات المثبتة بين الكول سنتر والفرق')}
  <div class="v4-team-picker">${ts.map(t=>{let count=v().teamChats.filter(m=>m.teamId===t.id).length;return `<button type="button" data-v4="select-team-chat" data-id="${t.id}" class="${chosen.id===t.id?'selected':''}"><span class="v4-team-avatar">${I('users','sm')}</span><strong>${esc(t.name)}</strong><small>${count} رسالة</small></button>`}).join('')}</div>
  <section class="v4-conversation"><div class="v4-conv-top"><span class="v4-conv-avatar">${I('message','sm')}</span><div><strong>${esc(chosen.name)}</strong><small>محادثة داخلية · فريق وكول سنتر</small></div><button type="button" data-v4="dial-team" data-team="${chosen.id}" title="اتصال">${I('phone','sm')} اتصال</button></div>
  <div class="v4-bubbles" id="v4-team-thread">${teamMessages.length?teamMessages.map(m=>{let own=m.by===X.currentUserId;return `<article class="v4-bubble ${own?'mine':'theirs'}"><small>${esc(nameOf(m.by))} ${m.urgent?'· عاجل':''}</small><p>${esc(m.text)}</p><time>${m.at?new Date(m.at).toLocaleTimeString('ar-IQ',{hour:'2-digit',minute:'2-digit'}):'الآن'}</time></article>`}).join(''):'<div class="v4-no-messages">هذا الفريق بعده ما عنده رسائل. ابدي بالمحادثة.</div>'}</div>
  ${X.v4Has('teams.chat')?`<form class="v4-chat-composer" id="v4-team-message"><input type="hidden" name="teamId" value="${chosen.id}"><input type="text" name="text" placeholder="رسالة للكول سنتر / الفريق..." required autocomplete="off"><label class="v4-urgent-label"><input type="checkbox" name="urgent" value="yes"> عاجل</label><button type="submit" aria-label="إرسال">${I('send','sm')}</button></form>`:'<div class="v4-hint">المراسلة غير مفعلة ضمن صلاحياتك.</div>'}</section>
  <p class="v4-hint">تجربة محادثة محلية فقط. إشعارات الجوال والاتصال الفعلي تحتاج إعدادات اتصال وخادم لاحقاً.</p></main>`;
 }
 // 3–10 days after a completed service, with independent demo feedback dataset.
 function aftersalesList(){let [min,max]=state.salesDays;let base=new Date(here()+'T12:00:00');return B().filter(b=>b.status==='completed').map(b=>{let diff=Math.floor((base-new Date(b.date+'T12:00:00'))/86400000);return {...b,daysAgo:diff}}).filter(b=>b.daysAgo>=min&&b.daysAgo<=max).sort((a,b)=>b.date.localeCompare(a.date))}
 const afterRate=r=>r?Number(((Number(r.clean)+Number(r.speed)+Number(r.professional)+Number(r.value))/4).toFixed(2)):null;
 function aftersalesPage(){
  if(!X.v4Has('sales.aftersales')&&!X.isAdmin())return `<main class="page">${X.head('متابعة ما بعد البيع','صلاحية مستقلة من الإدارة')}${X.panel('القسم غير مفعل لحسابك','مدير نظيف يگدر يفعل متابعة تجربة الزبائن من بروفايلك ضمن الصلاحيات الداخلية؛ ما تنعرض بيانات العملاء قبل تفعيلها.')}</main>`;
  let list=aftersalesList(),reviewed=list.filter(b=>v().aftersales.some(r=>r.bookingId===b.id));
  let rows=list.map(b=>{let r=v().aftersales.find(r=>r.bookingId===b.id);return `<button class="v4-feedback-row" data-v4="review-customer" data-id="${b.id}"><span class="v4-feedback-initial">${esc(b.customer.slice(0,1))}</span><span><strong>${esc(b.customer)}</strong><small>${esc(bService(b))} · ${b.date} · قبل ${b.daysAgo} أيام</small></span><em>${r?afterRate(r)+'/5':'لم يُقيّم'}</em>${I('back','sm')}</button>`}).join('');
  return `<main class="page">${X.head('متابعة ما بعد البيع','الزبائن اللي اكتملت خدماتهم من 3 إلى 10 أيام')}${X.kpis([{id:'eligible',label:'ضمن فترة المتابعة',value:list.length},{id:'reviewed',label:'تم تقييمهم',value:reviewed.length},{id:'remaining',label:'بانتظار الاتصال',value:list.length-reviewed.length},{id:'score',label:'متوسط التقييم',value:reviewed.length?(reviewed.reduce((a,b)=>a+afterRate(v().aftersales.find(r=>r.bookingId===b.id)),0)/reviewed.length).toFixed(1)+'/5':'—'}])}
  ${X.panel('فترة المتابعة',`<p class="v4-hint">حسب تاريخ إنجاز الخدمة. التقييمات محفوظة مستقلة كتجربة، وتوثيقها بسيرفر منفصل مطلوب بالإنتاج.</p><div class="v4-period-row">${[[3,10,'3–10 أيام'],[1,10,'1–10 أيام'],[3,15,'3–15 يوم']].map(([a,b,label])=>`<button data-v4="after-range" data-from="${a}" data-to="${b}" class="${state.salesDays[0]===a&&state.salesDays[1]===b?'selected':''}">${label}</button>`).join('')}</div>`)}
  ${!X.v4Has('sales.aftersales')&&!X.isAdmin()?X.panel('تحتاج تفعيل من المدير','هذا القسم متوفر، لكن إدخال تقييمات العملاء يتطلب تفعيل صلاحية «ما بعد البيع» من ملفك ضمن إدارة الصلاحيات.'):''}
  ${X.panel('الزبائن المنجزين',rows||'<div class="v4-empty">ماكو زبائن ضمن الفترة المختارة</div>')}
  </main>`;
 }
 function feedbackModal(id){let b=B().find(x=>x.id===id);if(!b)return;let r=v().aftersales.find(x=>x.bookingId===id)||{};
  const star=(name,title,val=5)=>`<label class="v4-rating-field"><span>${title}</span><select name="${name}" required>${[1,2,3,4,5].map(i=>`<option value="${i}" ${Number(val)===i?'selected':''}>${i} / 5 ${i===5?'· ممتاز':''}</option>`).join('')}</select></label>`;
  let rw=X.row('الخدمة',esc(bService(b)))+X.row('القسم والموقع',`${esc(b.zone)} · ${esc(b.area)}`)+X.row('التاريخ',b.date)+X.row('التفاصيل',`${b.qty} تانكي · ${X.moneyText(b.price)}`)+X.row('رقم الاتصال',esc(b.phone));
  let body=`${X.panel('ملف الزبون',rw)}<div class="v3-mobile-actions"><button type="button" class="v3-small-btn v3-primary-btn" data-v4="call-customer" data-id="${b.id}">${I('phone','sm')} اتصال بالزبون</button></div>`;
  if(X.v4Has('sales.aftersales')&&X.can('sales','edit'))body+=X.form('v4-feedback',`<input type="hidden" name="bookingId" value="${b.id}"><div class="v4-feedback-grid">${star('clean','جودة التنظيف',r.clean)}${star('speed','السرعة',r.speed)}${star('professional','الاحترافية',r.professional)}${star('value','القيمة',r.value)}</div><div class="v4-metric-preview">المعدل ينحسب تلقائياً من الأربع درجات</div>${X.text('extra','مبالغ إضافية (د.ع)',r.extra||0,'','type="number" min="0"')}${X.text('delay','التأخير بالدقائق',r.delay||0,'','type="number" min="0"')}${X.text('videos','فيديوهات النتيجة / روابط',r.videos||'','رابط أو أكثر')}<label class="field-group">فيديو نتيجة اختياري (محلي للعرض)<input type="file" name="resultMedia" accept="video/*,image/*"></label>${(r.mediaFiles||[]).map(m=>`<button type="button" class="v4-file-row" data-v4="file-open" data-file="${m.key}">${esc(m.name)}</button>`).join('')}${X.area('notes','ملاحظات تجربة الزبون',r.notes||'',5)}`,'حفظ تقييم الزبون');
  X.modal('تجربة الزبون · '+esc(b.customer),'متابعة بعد الخدمة',body);
 }
 function salesAgreementModal(id,type){let item=type==='collab'?v().collaborations.find(x=>x.id===id):v().contracts.find(x=>x.id===id);if(!item)return;
  let keys=v().contractFiles[type+':'+id]||[];
  let rows=keys.map(f=>`<button class="v4-file-row" data-v4="file-open" data-file="${f.key}">${I('receipt','sm')} ${esc(f.name)}</button>`).join('');
  let details=type==='collab'?X.row('مرحلة الاتفاق',esc(item.status))+X.row('المبلغ المطلوب',X.moneyText(item.fee))+X.row('السيناريو',esc(item.idea)):X.row('عدد الزيارات',item.visits)+X.row('قيمة العقد',X.moneyText(item.price))+X.row('الدورية',esc(item.frequency));
  X.modal(type==='collab'?'ملف تعاون: '+esc(item.name):'عقد '+esc(item.client),'العقود والمرفقات الخاصة بالشراكات',`${X.panel('تفاصيل الاتفاق',details)}${X.panel('ملفات العقد',rows||'<div class="v4-hint">ماكو عقود مرفقة بعد</div>')}${X.can(ui.role,'edit')?`<form id="v4-agreement-upload"><input type="hidden" name="id" value="${id}"><input type="hidden" name="type" value="${type}"><label class="field-group">ارفع عقد PDF أو صورة<input type="file" name="document" accept=".pdf,.doc,.docx,image/*" required></label><button type="submit" class="v3-submit">حفظ العقد</button></form>`:''}`)
 }
 const modules=()=>window.NADEEF_ACADEMY.modules;
 const progress=()=>v().academyProgress[X.currentUserId] ||= {completed:{},attempts:[]};
 const quizCount=()=>modules().reduce((a,m)=>a+m.quiz.length,0);
 const passing=80;
 function stageCard(m,i){let score=progress().completed[i],unlocked=i===0||!!progress().completed[i-1]?.passed;return `<button class="v4-course-stage" data-v4="academy-stage" data-stage="${i}" ${!unlocked?'disabled':''}><span class="v4-stage-no">${String(i+1).padStart(2,'0')}</span><span><strong>${esc(m.title)}</strong><small>${m.lessons.length} دروس · ${m.quiz.length} أسئلة · ${esc(m.level||'تدريب')}</small></span><em>${score?(score.score+'%'):(unlocked?'ابدأ':'مقفول')}</em></button>`}
 function academyHome(){let p=progress(),done=Object.values(p.completed).filter(x=>x.passed).length;
  let suggestions=chatLearningInsights();
  return `<main class="page">${X.head('أكاديمية نظيف','نتعلم من شغلنا، ونطوّر مهاراتنا كل يوم',action('الكورسات','v4-academy-tab',`data-tab="courses"`))}${X.kpis([{id:'tracks',label:'المراحل التدريبية',value:modules().length},{id:'passed',label:'المراحل المجتازة',value:done},{id:'questions',label:'الحالات التدريبية',value:quizCount()},{id:'rate',label:'نسبة التقدم',value:Math.round(done/modules().length*100)+'%'}])}
  ${X.panel('كمل تعليمك',`<div class="v4-academy-head"><span>ماستركلاس الكول سنتر</span><b>${done} / ${modules().length} مراحل</b></div><div class="v4-progress"><i style="width:${done/modules().length*100}%"></i></div>${action('افتح الماستركلاس','v4-course-master','','v3-primary-btn')}`)}
  ${X.panel('التعلم من المحادثات · مؤشرات تجربة',X.row('محادثات تحتاج تدخل',`${suggestions.handoffs} من ${suggestions.all} محادثة تجريبية`)+X.row('محادثات بيها استفسار سعر',`${suggestions.prices} محادثة`)+X.row('ملاحظات قابلة للتدريب',`${suggestions.issues.length} نمط للمراجعة`,action('راجع التحليل','v4-academy-tab',`data-tab="insights"`)))}
  ${X.panel('الكورسات الجديدة',v().courses.filter(c=>c.id!=='MASTER-V2').map(c=>X.row(esc(c.title),esc(c.category),action('فتح','v4-open-course',`data-id="${c.id}"`))).join('')||'<div class="v4-hint">تگدر تضيف كورسات أخرى من صفحة الكورسات.</div>')}</main>`
 }
 function academyCourses(){return `<main class="page">${X.head('الكورسات','المكتبة التدريبية الخاصة بفريق نظيف',X.v4Has('academy.manage')?action('كورس جديد','v4-new-course','','v3-primary-btn'):'')}
  <div class="v4-featured-course"><div class="v4-course-stamp">9 مراحل · ${quizCount()} حالة</div><h2>ماستركلاس الكول سنتر</h2><p>تدريب عراقي على تشخيص الزبون، الإقناع، التفاوض، الاعتراضات، وحالات العمل الصعبة.</p><button data-v4="v4-start-master">ابدأ التدريب ${I('back','sm')}</button></div>
  ${X.panel('مكتبة نظيف',v().courses.filter(x=>x.id!=='MASTER-V2').map(c=>X.row(esc(c.title),`${esc(c.category)} · ${esc(c.description)}`,action('تفاصيل','v4-open-course',`data-id="${c.id}"`))).join('')||'<div class="v4-empty">ماكو كورسات مضافة بعد</div>')}
  ${X.panel('المواد التدريبية',X.row('الاختبارات التفاعلية','56 حالة بأربع خيارات، النجاح 80%')+X.row('الملفات والفيديوهات','رفع الملفات كتجربة على نفس المتصفح'))}</main>`}
 function academyStudy(){const stage=state.academyStage,m=modules()[stage];let p=progress();return `<main class="page">${X.head('رحلة التعلم',`${stage+1} من ${modules().length} مراحل · 80% نسبة اجتياز`)}<div class="v4-academy-progress">${modules().map((x,i)=>stageCard(x,i)).join('')}</div>${X.panel('اختيارك الحالي',`${X.row(esc(m.title),`${m.lessons.length} محاور شرح · ${m.quiz.length} حالات`)}${action('الدروس','v4-study-lesson',`data-lesson="0"`,'v3-primary-btn')}${action('الاختبار','v4-start-quiz',`data-stage="${stage}"`)}`)}</main>`}
 function academyLesson(){let m=modules()[state.academyStage],idx=state.academyLesson,l=m.lessons[idx];return `<main class="page">${X.head(`الدرس ${idx+1} · ${m.title}`,`المرحلة ${state.academyStage+1} · ${m.lessons.length} دروس`)}${X.panel(esc(l[0]),`<article class="v4-lesson-body">${esc(l[1]).replace(/\n/g,'<br>')}</article>`)}<div class="v4-study-actions">${idx>0?action('الدرس السابق','v4-prev-lesson'):action('قائمة المراحل','v4-academy-tab',`data-tab="learn"`)}${idx<m.lessons.length-1?action('الدرس التالي','v4-next-lesson','','v3-primary-btn'):action('ابدأ الاختبار','v4-start-quiz',`data-stage="${state.academyStage}"`,'v3-primary-btn')}</div></main>`}
 function quizPage(){let q=state.academyQuiz;if(!q)return academyStudy();let module=modules()[q.stage],item=module.quiz[q.idx],selected=q.answers[q.idx];return `<main class="page">${X.head('اختبار الماستركلاس',`المرحلة ${q.stage+1} · السؤال ${q.idx+1} من ${module.quiz.length}`)}<div class="v4-quiz-progress"><div style="width:${(q.idx+1)/module.quiz.length*100}%"></div></div>${X.panel('الحالة العملية',`<p class="v4-quiz-q">${esc(item[0])}</p><div class="v4-choices">${item[1].map((ans,i)=>`<button class="${selected===i?'selected':''}" data-v4="quiz-answer" data-choice="${i}"><span>${['أ','ب','ج','د'][i]}</span>${esc(ans)}</button>`).join('')}</div>`)}<div class="v4-study-actions">${q.idx>0?action('السابق','v4-quiz-prev'):'<span></span>'}${q.idx<module.quiz.length-1?action('التالي','v4-quiz-next','','v3-primary-btn'):action('تسليم الاختبار','v4-quiz-submit','','v3-primary-btn')}</div><p class="v4-hint">ما تظهر الإجابات قبل تسليم جميع الحالات. يمكن تعديل الإجابة قبل التسليم.</p></main>`}
 function academyResult(){let r=state.academyResult;if(!r)return academyStudy();let module=modules()[r.stage];return `<main class="page">${X.head(r.passed?'اجتزت المرحلة!':'تحتاج مراجعة',`${module.title} · ${r.date}`)}<div class="v4-score ${r.passed?'pass':'fail'}"><strong>${r.score}%</strong><small>${r.correct} من ${module.quiz.length} إجابة صحيحة</small></div>${X.panel('مراجعة الأجوبة',module.quiz.map((q,i)=>`<div class="v4-review-item"><strong>${i+1}. ${esc(q[0])}</strong><small class="${r.answers[i]===q[2]?'ok':'wrong'}">${r.answers[i]===q[2]?'إجابة صحيحة':'تحتاج مراجعة'}</small><p>الإجابة المعتمدة: ${esc(q[1][q[2]])}</p><p>${esc(q[3]||'')}</p></div>`).join(''))}<div class="v4-study-actions">${action('رجوع للمراحل','v4-academy-tab',`data-tab="learn"`)}${action('إعادة الاختبار','v4-start-quiz',`data-stage="${r.stage}"`,'v3-primary-btn')}</div></main>`}
 function chatLearningInsights(){let xs=s.conversations||[];const contains=(c,re)=>c.messages.some(m=>re.test(m.t||''));let issues=[];for(const c of xs){if(contains(c,/(سعر|شكد|خصم)/))issues.push({c,type:'استفسارات الأسعار',topic:'توضيح القيمة والسعر قبل التفاوض'});if(c.status==='handoff')issues.push({c,type:'تسليم للبشر',topic:'تدريب على الاستثناءات ومتابعة الشكاوى'});if(contains(c,/(موعد|متى|اليوم)/))issues.push({c,type:'أسئلة المواعيد',topic:'إدارة الوقت والرد الواضح'})}return {all:xs.length,handoffs:xs.filter(c=>c.status==='handoff').length,prices:xs.filter(c=>contains(c,/(سعر|شكد|خصم)/)).length,issues};}
 function academyInsights(){let all=Object.entries(v().academyProgress),attempts=all.flatMap(([uid,p])=>(p.attempts||[]).map(a=>({...a,uid}))),passed=attempts.filter(a=>a.passed).length,ins=chatLearningInsights();let rows=all.filter(([id,p])=>U().some(x=>x.id===id)).map(([id,p])=>X.row(esc(U().find(x=>x.id===id)?.name),`${Object.values(p.completed||{}).filter(a=>a.passed).length} مراحل · ${(p.attempts||[]).length} محاولات`)).join('');
  return `<main class="page">${X.head('التحليل التعليمي','تعلم الموظفين وأنماط المحادثات')}${X.kpis([{id:'learners',label:'متدربين',value:all.length},{id:'tries',label:'محاولات اختبار',value:attempts.length},{id:'pass',label:'محاولات ناجحة',value:passed},{id:'handoff',label:'تسليم بشري',value:ins.handoffs}])}${X.panel('أداء المتدربين',rows||'<div class="v4-empty">ماكو نتائج مسجلة بعد</div>')}
  ${X.panel('قراءة الأنماط من المحادثات التجريبية',`<p class="v4-hint">مؤشرات محسوبة من الرسائل الموجودة داخل نموذج التجربة فقط، وليست تحليلاً حقيقياً من AI أو ربطاً مع Meta.</p>${ins.issues.slice(0,15).map(x=>X.row(esc(x.type)+' · '+esc(x.c.name),esc(x.topic),X.pill('قابل للمراجعة'))).join('')}`)}
  ${X.panel('مقترحات التحسين',X.row('مراجعة أسئلة المواعيد','تدريب على المنطقة والمدة والتعارض مع الفرق')+X.row('الاعتراضات على السعر','متى نوضح قيمة الخدمة ومتى نحوّل للبشر')+X.row('تحليل الأخطاء مستقبلاً','توصيل المحادثات الفعلية بموافقة الشركة وسياسة الخصوصية'))}</main>`;
 }
 function academyMore(){return `<main class="page">${X.head('إدارة الأكاديمية','مصادر التدريب وإضافة الكورسات')}${X.panel('إدارة المحتوى',X.row('الكورسات والمرفقات',`${v().courses.length} كورسات`,action('عرض الكورسات','v4-academy-tab',`data-tab="courses"`))+X.row('نتائج المتدربين','نسبة اجتياز المحاولات والنقاط',action('التقارير','v4-academy-tab',`data-tab="insights"`)))}${X.panel('البيانات المرجعية',X.row('ماستركلاس V2',`9 مراحل · 36 درس · ${quizCount()} سؤال`,X.pill('مستورد من ملفك','good')))}</main>`}
 function academyPage(){switch(ui.tab){case 'courses':return academyCourses();case 'learn':return academyStudy();case 'lesson':return academyLesson();case 'quiz':return quizPage();case 'result':return academyResult();case 'insights':return academyInsights();case 'more':return academyMore();default:return academyHome()}}
 // Use document-level capture? Old V3 uses document capture; window capture gets first choice.
 function stop(e){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation()}
 const toast=(msg,bad=false)=>X.toast(msg,bad);
 const denied=(cap)=>{toast('لازم تتفعل صلاحية «'+(capNames[cap]?.[0]||cap)+'» من الإدارة',true)};
 const mutationMap={'booking-create':'booking.create','booking-edit':'booking.edit','booking-reschedule':'booking.edit','booking-cancel':'booking.edit','booking-reorder':'operations.schedule_change','export-day':'booking.export','price-cell-edit':'pricing.edit','team-chat':'teams.chat','contact-team':'teams.chat','expense-new':'finance.expenses','payroll-approval':'finance.payroll','purchase-new':'warehouse.stock','movement-new':'warehouse.stock','stock-issue':'warehouse.stock','content-new':'marketing.content','content-approve-request':'marketing.content','collab-new':'marketing.collabs','lead-new':'sales.leads','lead-transfer':'sales.leads','contract-new':'sales.contracts'};
 // Permissions for critical old V3 actions. Section-level permissions remain checked by V3's own guard.
 window.addEventListener('click',(e)=>{
  const el=e.target.closest('[data-v4],[data-v3]');if(!el)return;
  const a=el.dataset.v4||el.dataset.v3;
  if(!X.user())return;
  const cap=mutationMap[a];
  if(cap&&(!X.v4Has(cap)||!X.can(ui.role,'edit'))&&!X.isAdmin())return stop(e),denied(cap);
  if(a==='staff-open' && X.isAdmin())return stop(e),personProfile(el.dataset.id);
  if(a==='staff-edit' && X.isAdmin())return stop(e),editPerson(el.dataset.id);
  if(a==='collab-open')return stop(e),salesAgreementModal(el.dataset.id,'collab');
  if(a==='contract-open')return stop(e),salesAgreementModal(el.dataset.id,'contract');
  if(a==='team-chat')return stop(e),goto(ui.role,'chats');
  if(a==='booking-create')return stop(e),bookingForm();
  if(a==='switch-role'&&X.v4StartHub())return stop(e),X.v4Hub=true,render();
  switch(a){
   case 'enter-section':stop(e);X.changeRole(el.dataset.role);break;
   case 'hub-logout':stop(e);X.logout();break;
   case 'hub-account':stop(e);oldAccount();break;
   case 'staff-group':stop(e);state.staffGroup=state.staffGroup===el.dataset.group?'':el.dataset.group;render();break;
   case 'person-profile':stop(e);personProfile(el.dataset.id);break;
   case 'v4-password-disabled':stop(e);toast('تعديل كلمة المرور من زر «تعديل الحساب» داخل البروفايل. بيانات التجربة لا تستخدمها في الإنتاج.');break;
   case 'calendar-day':stop(e);v().bookingDayOffset=Number(el.dataset.offset);save();render();break;
   case 'calendar-mode':stop(e);state.calMode=el.dataset.mode;render();break;
   case 'calendar-filter':stop(e);state.zoneFilter=el.dataset.zone;render();break;
   case 'coffee-day':stop(e);v().bookingDayOffset=Math.max(0,Math.round((new Date(el.dataset.date+'T12:00:00')-new Date(today()+'T12:00:00'))/86400000));goto('callcenter','booking');break;
   case 'go-areas':case 'v4-go-areas':stop(e);goto(ui.role==='operations'?'operations':'callcenter','areas');break;
   case 'v4-back-bookings':stop(e);goto(ui.role==='operations'?'operations':'callcenter',ui.role==='operations'?'calendar':'booking');break;
   case 'v4-chats':stop(e);goto(ui.role,'chats');break;
   case 'v4-open-booking':stop(e);if(!X.v4Has('booking.create'))return denied('booking.create');bookingForm();break;
   case 'choose-area':{
    stop(e);const name=el.dataset.area,zone=el.dataset.zone;
    const form=document.querySelector('#v3-booking-new');let input=form?.querySelector('[name="area"]');if(input){input.value=name;form.querySelector('[name="zone"]').value=zone;updateAreaSuggestions(input)}else{state.areaTerm=name;render()};break;
   }
   case 'v4-approve-area':case 'v4-reject-area':{
    stop(e);if(!X.v4Has('operations.areas_manage'))return denied('operations.areas_manage');
    let req=v().pendingAreas.find(x=>x.id===el.dataset.id);if(!req)return;
    req.status=a==='v4-approve-area'?'approved':'rejected';if(req.status==='approved')v().learnedAreas.push({name:req.name,zone:req.zone});X.notify('callcenter','المناطق','نتيجة طلب اعتماد منطقة',req.name+' · '+req.status);X.track('areas.'+req.status,req.id,null,req);save();render();toast('تحدّث طلب المنطقة');break;
   }
   case 'select-team-chat':stop(e);state.teamChatId=el.dataset.id;render();break;
   case 'dial-team':{
    stop(e);let t=v().teams.find(x=>x.id===el.dataset.team);if(!t)return;
    if(t.phone)window.location.href='tel:'+t.phone;else if(X.v4Has('operations.team_manage')||X.isAdmin())X.modalForm('رقم اتصال '+esc(t.name),'احفظ الرقم الحقيقي المسؤول عن هذا الفريق','v4-team-phone',`<input type="hidden" name="id" value="${t.id}">${X.text('phone','هاتف مسؤول الفريق','','مثلاً 0770...','required')}`,'حفظ رقم الاتصال');
    else toast('ماكو رقم اتصال مسجل لهذا الفريق. مدير العمليات يگدر يضيفه.',true);break;
   }
   case 'call-customer':{stop(e);let b=B().find(x=>x.id===el.dataset.id);if(!b?.phone)return toast('الزبون ما عنده رقم مسجل',true);if(!/^(?:\+?964|0)7\d{9}$/.test(String(b.phone).replace(/\s/g,'')))return toast('رقم تجريبي أو غير صالح للاتصال؛ ما راح نفتح اتصال',true);window.location.href='tel:'+b.phone;break}
   case 'after-range':stop(e);state.salesDays=[Number(el.dataset.from),Number(el.dataset.to)];render();break;
   case 'review-customer':stop(e);feedbackModal(el.dataset.id);break;
   case 'file-open':{stop(e);(async()=>{try{let file=await readFile(el.dataset.file);if(!file)return toast('الملف غير موجود داخل هذا المتصفح',true);let url=URL.createObjectURL(file);window.open(url,'_blank','noopener');setTimeout(()=>URL.revokeObjectURL(url),120000)}catch(err){toast('تعذر فتح الملف: '+err.message,true)}})();break}
   case 'v4-ai':stop(e);goto('callcenter','ai');break;
   case 'v4-academy-tab':stop(e);state.academyQuiz=null;goto('academy',el.dataset.tab);break;
   case 'v4-course-master':case 'v4-start-master':stop(e);state.academyStage=0;goto('academy','learn');break;
   case 'academy-stage':stop(e);state.academyStage=Number(el.dataset.stage);goto('academy','learn');break;
   case 'v4-study-lesson':stop(e);state.academyLesson=Number(el.dataset.lesson);goto('academy','lesson');break;
   case 'v4-prev-lesson':stop(e);state.academyLesson=Math.max(0,state.academyLesson-1);render();break;
   case 'v4-next-lesson':stop(e);state.academyLesson=Math.min(modules()[state.academyStage].lessons.length-1,state.academyLesson+1);render();break;
   case 'v4-start-quiz':{
    stop(e);let stage=Number(el.dataset.stage??state.academyStage);if(stage>0&&!progress().completed[stage-1]?.passed)return toast('اجتاز المرحلة السابقة أولاً',true);
    state.academyStage=stage;state.academyQuiz={stage,idx:0,answers:Array(modules()[stage].quiz.length).fill(null)};goto('academy','quiz');break;
   }
   case 'quiz-answer':stop(e);if(!state.academyQuiz)return;state.academyQuiz.answers[state.academyQuiz.idx]=Number(el.dataset.choice);render();break;
   case 'v4-quiz-prev':stop(e);state.academyQuiz.idx=Math.max(0,state.academyQuiz.idx-1);render();break;
   case 'v4-quiz-next':stop(e);if(state.academyQuiz.answers[state.academyQuiz.idx]===null)return toast('اختار جواب قبل لا تنتقل',true);state.academyQuiz.idx=Math.min(modules()[state.academyQuiz.stage].quiz.length-1,state.academyQuiz.idx+1);render();break;
   case 'v4-quiz-submit':{
    stop(e);let q=state.academyQuiz;if(!q)return;if(q.answers.some(x=>x===null))return toast('جاوب على جميع الأسئلة قبل التسليم',true);
    let m=modules()[q.stage],correct=m.quiz.filter((item,i)=>item[2]===q.answers[i]).length,score=Math.round(correct/m.quiz.length*100),passed=score>=passing;
    let r={id:uid('TR'),stage:q.stage,score,correct,passed,answers:q.answers,date:here()};progress().attempts.unshift(r);
    if(!progress().completed[q.stage]||progress().completed[q.stage].score<score)progress().completed[q.stage]={score,passed,date:here()};
    state.academyResult=r;X.track('academy.quiz.attempt','MASTER-V2:'+q.stage,null,{score,passed});save();goto('academy','result');break;
   }
   case 'v4-new-course':{
    stop(e);if(!X.v4Has('academy.manage'))return denied('academy.manage');X.modal('إضافة كورس جديد','اسم، وصف، مصدر فيديو/ملف، وتعليمات التدريب',X.form('v4-new-course',`${X.text('title','اسم الكورس','','مثلاً أساسيات الزيارات','required')}${X.text('category','القسم المستهدف','الكول سنتر')}${X.area('description','محتوى الكورس / وصفه')}${X.text('link','رابط الفيديو أو المادة','','https://...')}<label class="field-group"><span>ملف إضافي (فيديو أو PDF اختياري)</span><input type="file" name="document" accept="video/*,.pdf,.zip,.pptx"></label>`,'إضافة الكورس'));break;
   }
   case 'v4-open-course':{
    stop(e);let c=v().courses.find(x=>x.id===el.dataset.id);if(!c)return;let source=c.link?X.link(c.link,'فتح رابط المادة'):'',file=c.fileKey?`<button class="v3-small-btn" data-v4="file-open" data-file="${c.fileKey}">فتح الملف المرفوع (${esc(c.fileName)})</button>`:'';
    X.modal('الكورس: '+esc(c.title),esc(c.category),`${X.panel('التفاصيل',`<p>${esc(c.description||'')}</p>${source}${file}`)}${X.panel('المنهج','تگدر تضيف فيديوهات جديدة أو ملفات من لوحة الأكاديمية بعد ربط السيرفر.')}`);break;
   }
   case 'v4-chat-book':{
    stop(e);if(!X.v4Has('booking.create'))return denied('booking.create');let c=s.conversations.find(x=>x.id===ui.chat);if(!c)return;
    ui.chat=null;ui.role='callcenter';ui.tab='booking';render();bookingForm({name:c.name,phone:c.phone,area:c.area||'',note:'الطلب من محادثة '+c.id});break;
   }
   case 'v4-voice-record':stop(e);toggleVoice();break;
   default:break;
  }
 },true);
 window.addEventListener('input',e=>{
  let el=e.target;if(el.id==='v4-area-search'){state.areaTerm=el.value;let r=document.getElementById('v4-area-results');if(r)r.innerHTML=areaResults(el.value)}
  else if(el.name==='area'&&el.closest('#v3-booking-new'))updateAreaSuggestions(el);
 },true);
 window.addEventListener('change',(e)=>{
  let el=e.target;if(!el.dataset.v4Change)return;stop(e);let change=el.dataset.v4Change,id=el.dataset.id,u=U().find(x=>x.id===id);
  if(change==='zone-on'){if(!X.v4Has('booking.zone_toggle'))return denied('booking.zone_toggle');let z=el.dataset.zone,old=zoneEnabled(z);s.settings.zoneEnabled[z]=el.checked;X.track('booking.zone_switch',z,old,el.checked);X.notify('operations','المناطق','تغيير استقبال حجز منطقة',z+' · '+(el.checked?'تشغيل':'إيقاف'));save();render();return}
  if(!X.isAdmin())return toast('الصلاحيات يحددها المدير العام فقط',true);
  if(!u||u.id==='admin')return toast('الأدمن صلاحياته ثابتة وكاملة',true);
  if(change==='launcher'){u.launcher=el.checked;X.track('user.launch_mode',id,null,u.launcher);save();toast('تحدثت طريقة الدخول');return}
  if(change==='user-perm'){let old=u.permissions[el.dataset.role];u.permissions[el.dataset.role]=el.value;X.track('user.permission',id+':'+el.dataset.role,old,el.value);if(el.dataset.role==='accountant'&&el.value!=='none')X.notify('director','عاجل','تفعيل مشاهدة حسابات مالية لموظف',u.name+' · '+el.value);save();toast('تم حفظ صلاحية القسم');return}
  if(change==='cap'){u.capabilities ||= defaults(u);u.capabilities[el.dataset.key]=el.checked;X.track('user.capability',id+':'+el.dataset.key,null,el.checked);save();toast('تم تحديث صلاحية الإجراء');return}
 },true);
 window.addEventListener('submit',e=>{
  let f=e.target;if(!f.id)return;
  // Booking form uses existing V3 workflow, but area must match the official V6 catalogue.
  if(f.id==='v3-booking-new'){
   let area=f.querySelector('[name="area"]')?.value,zone=f.querySelector('[name="zone"]')?.value,match=X.areaMatch(area);
   if(!match){stop(e);toast('منطقة غير معتمدة. ابحث واختار المنطقة، أو قدّم طلب اعتمادها.',true);return}
   if(match.zone!==zone){stop(e);toast('القسم لا يطابق المنطقة المسجلة: '+match.zone,true);return}
   if(!zoneEnabled(zone)){stop(e);toast('هذا القسم موقوف حالياً عن استقبال الحجوزات',true);return}
  }
  if(!['v4-coffee-limit','v4-team-message','v4-user-upload','v4-agreement-upload','v4-feedback-media','v3-v4-feedback','v3-v4-team-phone','v3-v4-new-course','v3-v4-area-request','v3-v4-user-edit'].includes(f.id))return;
  stop(e);handleFormV4(f).catch(err=>toast(err.message||'خطأ بحفظ الطلب',true));
 },true);
 async function handleFormV4(form){let f=Object.fromEntries(new FormData(form).entries());
  switch(form.id){
   case 'v3-v4-user-edit':{
    if(!X.isAdmin())return toast('ملف الموظف يتعدل من المدير فقط',true);
    const u=U().find(x=>x.id===f.id);if(!u)return toast('الحساب غير موجود',true);
    if(U().some(x=>x.id!==u.id&&x.email.toLowerCase()===String(f.email||'').toLowerCase()))return toast('الإيميل مستخدم بحساب آخر',true);
    const old={fullName:u.fullName,job:u.job,joined:u.joined,left:u.left,baseSalary:u.baseSalary,absences:u.absences};
    u.fullName=safeStr(f.fullName);u.name=safeStr(f.name);u.job=safeStr(f.job);u.email=safeStr(f.email);
    u.joined=f.joined||u.joined;u.left=f.left||'';u.baseSalary=Math.max(0,Number(f.baseSalary)||0);
    u.absences=Math.max(0,Number(f.absences)||0);u.phone=safeStr(f.phone);
    X.track('staff.profile.edit',u.id,old,{fullName:u.fullName,job:u.job,joined:u.joined,left:u.left,baseSalary:u.baseSalary,absences:u.absences});
    X.notify('accountant','الموظفين','تحديث ملف موظف يؤثر على الرواتب',u.fullName);
    X.notify('operations','الموظفين','تحديث بيانات أحد أعضاء فريق الشركة',u.fullName);
    save();personProfile(u.id);toast('تم حفظ ملف الموظف وإشعار الجهات المختصة');return;
   }
   case 'v4-coffee-limit':{
    if(!X.v4Has('booking.zone_toggle'))return denied('booking.zone_toggle');let n=Number(f.limit);if(n<1||n>200)return toast('الحد بين 1 و200',true);
    let prev=v().bookingTankLimit;v().bookingTankLimit=n;X.track('booking.capacity', 'tanks',prev,n);save();render();toast('تحدث الليمت اليومي');return;
   }
   case 'v4-team-message':{
    if(!X.v4Has('teams.chat'))return denied('teams.chat');let tx=safeStr(f.text);if(!tx)return;
    v().teamChats.push({id:uid('IM'),teamId:f.teamId,by:X.currentUserId,text:tx,at:new Date().toISOString(),urgent:f.urgent==='yes',answered:ui.role==='callcenter'});
    X.notify(ui.role==='callcenter'?'leader':'callcenter',f.urgent==='yes'?'عاجل':'الفرق','رسالة داخلية جديدة',tx);if(f.urgent==='yes')X.notify('operations','الفرق','رسالة عاجلة من الفريق',tx);
    X.track('team.chat.send',f.teamId,null,{urgent:f.urgent==='yes'});save();render();let thread=document.getElementById('v4-team-thread');if(thread)thread.scrollTop=thread.scrollHeight;return;
   }
   case 'v3-v4-team-phone':{
    if(!X.v4Has('operations.team_manage'))return denied('operations.team_manage');let t=v().teams.find(x=>x.id===f.id);if(!t)return;let old=t.phone;t.phone=safeStr(f.phone);X.track('team.phone',t.id,old,t.phone);save();ui.modal=null;render();toast('تم حفظ رقم التواصل');return;
   }
   case 'v3-v4-area-request':{
    if(!X.v4Has('booking.area_request')&&!X.isAdmin())return denied('booking.area_request');let name=safeStr(f.name),zone=f.zone;if(!name||!ZK[zone])return toast('بيانات المنطقة ناقصة',true);if(X.areaMatch(name))return toast('هاي المنطقة موجودة مسبقاً',true);
    let req={id:uid('AR'),name,zone,note:f.note||'',status:'pending',requestedBy:X.currentUserId,date:here()};v().pendingAreas.unshift(req);X.notify('operations','المناطق','منطقة جديدة تحتاج تحقق',name+' · '+zone);X.track('areas.request',req.id,null,req);save();ui.modal=null;render();toast('انرسل طلب المنطقة لمدير العمليات');return;
   }
   case 'v3-v4-feedback':{
    if(!X.v4Has('sales.aftersales')||!X.can('sales','edit'))return denied('sales.aftersales');let b=B().find(x=>x.id===f.bookingId);if(!b||b.status!=='completed')return toast('الطلب مو مكتمل',true);
    let rec=v().aftersales.find(x=>x.bookingId===b.id);let mediaFiles=rec?.mediaFiles||[]; if(f.resultMedia?.size){if(f.resultMedia.size>50*1024*1024)return toast('أقصى حجم فيديو تجريبي 50 ميگابايت',true);let key=await storeFile(f.resultMedia);mediaFiles=[...mediaFiles,{key,name:f.resultMedia.name,date:here()}]}let data={mediaFiles,bookingId:b.id,customer:b.customer,phone:b.phone,date:here(),clean:Number(f.clean),speed:Number(f.speed),professional:Number(f.professional),value:Number(f.value),extra:Number(f.extra||0),delay:Number(f.delay||0),videos:f.videos||'',notes:f.notes||'',by:X.currentUserId};
    for(let k of ['clean','speed','professional','value'])if(data[k]<1||data[k]>5)return toast('التقييم من 1 إلى 5',true);
    if(rec)Object.assign(rec,data);else v().aftersales.push(data);X.track('aftersales.feedback',b.id,null,data);save();ui.modal=null;render();toast('تم حفظ تجربة الزبون داخل نسخة التجربة');return;
   }
   case 'v4-user-upload':{
    if(!X.isAdmin())return toast('رفع ملف الموظف للمدير',true);let u=U().find(x=>x.id===f.id),file=f.document;if(!u||!file?.size)return toast('اختار ملف',true);if(file.size>10*1024*1024)return toast('الحجم الأقصى 10 ميگابايت',true);
    let key=await storeFile(file);u.attachments.push({key,name:file.name,kind:file.type,at:new Date().toISOString()});X.track('staff.file',u.id,null,file.name);save();personProfile(u.id);toast('اتخزن الملف بهذا المتصفح للتجربة');return;
   }
   case 'v4-agreement-upload':{
    if(!X.can(ui.role,'edit'))return toast('تحتاج صلاحية تعديل',true);let file=f.document;if(!file?.size)return toast('اختار ملف العقد',true);if(file.size>15*1024*1024)return toast('حد الملف 15 ميگابايت',true);
    let key=await storeFile(file),k=f.type+':'+f.id;v().contractFiles[k] ||= [];v().contractFiles[k].push({key,name:file.name,date:here()});X.track('contract.file',k,null,file.name);save();salesAgreementModal(f.id,f.type);toast('انحفظ مرفق العقد داخل المتصفح');return;
   }
   case 'v3-v4-new-course':{
    if(!X.v4Has('academy.manage'))return denied('academy.manage');let file=f.document,key=null;
    if(file?.size){if(file.size>100*1024*1024)return toast('ملف كبير أكثر من 100 ميگابايت',true);key=await storeFile(file)}
    let c={id:uid('CRS'),title:safeStr(f.title),category:f.category||'عام',description:f.description||'',link:f.link||'',fileKey:key,fileName:file?.name||'',type:key?'file':'link',createdAt:here(),by:X.currentUserId};if(!c.title)return toast('اسم الكورس مطلوب',true);
    v().courses.push(c);X.track('academy.course.create',c.id,null,c.title);save();ui.modal=null;render();toast('انضاف الكورس إلى الأكاديمية');return;
   }
  }
 }
 // Customer voice notes: actual device recording where browser permission and HTTPS allow.
 let recorder=null,microphone=null,voiceChunks=[];
 const nativeRenderChat=renderChat;
 renderChat=function(){let html=nativeRenderChat(),c=s.conversations.find(x=>x.id===ui.chat);if(!c)return html;
  let voices=c.messages.filter(m=>m.voiceId).map(m=>`<div class="v4-voice-card"><strong>🎤 رسالة صوتية</strong><audio controls preload="none" data-v4-voice="${m.voiceId}"></audio><small>${m.voiceDuration||''} محفوظة في هذا المتصفح</small></div>`).join('');
  html=html.replace('<div class="chat-tools">',`<div class="chat-tools"><button type="button" class="chip" data-v4="v4-chat-book">${I('calendar','sm')} حجز من المحادثة</button>`);
  if(voices)html=html.replace('<form id="chat-form"',`<div class="v4-chat-voice-list">${voices}</div><form id="chat-form"`);
  html=html.replace('<button type="submit" aria-label="إرسال">',`<button type="button" class="v4-microphone" data-v4="v4-voice-record" aria-label="تسجيل رسالة صوتية">🎤</button><button type="submit" aria-label="إرسال">`);
  setTimeout(()=>{document.querySelectorAll('[data-v4-voice]').forEach(async el=>{try{let file=await readFile(el.dataset.v4Voice);if(file){const bloburl=URL.createObjectURL(file);el.src=bloburl}}catch(e){}})},50);
  return html;
 };
 async function toggleVoice(){if(!X.v4Has('inbox.voice'))return denied('inbox.voice');if(!ui.chat)return;
  if(recorder?.state==='recording'){recorder.stop();recorder=null;return}
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('تسجيل الصوت يحتاج متصفح يدعم المايكروفون وصلاحية HTTPS',true);
  let cid=ui.chat;
  try{microphone=await navigator.mediaDevices.getUserMedia({audio:true});voiceChunks=[];let r=new MediaRecorder(microphone);recorder=r;let start=Date.now();r.ondataavailable=ev=>{if(ev.data?.size)voiceChunks.push(ev.data)};
   r.onstop=async()=>{microphone.getTracks().forEach(t=>t.stop());const blob=new Blob(voiceChunks,{type:r.mimeType||'audio/webm'});if(!blob.size)return toast('فشل تسجيل الرسالة',true);try{let key=await storeFile(blob),c=s.conversations.find(x=>x.id===cid);if(!c)return;c.messages.push({by:'human',t:'🎤 رسالة صوتية',voiceId:key,voiceDuration:Math.max(1,Math.round((Date.now()-start)/1000))+' ث'});c.status='human';X.track('inbox.voice.demo',cid,null,{voiceId:key});save();render();toast('تم حفظ الصوت بهذه التجربة فقط؛ ما انرسل عبر واتساب')}catch(er){toast('فشل حفظ الصوت: '+er.message,true)}};
   r.start();document.querySelector('.v4-microphone')?.classList.add('recording');toast('بدأ التسجيل. اضغط المايكروفون مرة ثانية حتى توقفه')
  }catch(err){toast('ما حصلنا إذن المايكروفون: '+err.message,true)}
 }
 // Capability toggle for chat recording, plus staff-specific privacy on demo data.
 const previousLogout=X.logout;
 X.logout=()=>{if(recorder?.state==='recording')recorder.stop();previousLogout()};
})(window.V3);
