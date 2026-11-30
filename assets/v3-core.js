/* V3 is a browser-only demonstration. Credentials/permission checks are NOT secure authentication. */
window.V3={};
(function(X){
 const STORE='nadeef_os_v3_mock_state_v1', SESSION='nadeef_os_v3_mock_user_v1';
 const initial=()=>{
  const data=JSON.parse(JSON.stringify(window.NADEEF_DEMO));
  const base=seed();base.bookings=data.bookings;base.items=data.catalog.map(i=>({id:i.id,name:i.name,qty:i.qty,min:i.min,cost:i.cost,unit:i.unit}));base.priceMatrix=structuredClone(PRICE_V5);base.settings.teamCount=3;base.settings.offDays=[2];base.settings.aiEnabled=false;base.schema=3;base.v3=data;
  return base;
 };
 try{let state=JSON.parse(localStorage.getItem(STORE)||'null');s=(state&&state.schema===3&&state.v3?.users)?state:initial()}catch(e){s=initial()}
 const nativeSave=save;
 save=function(){try{localStorage.setItem(STORE,JSON.stringify(s))}catch(e){console.warn('Save error',e)}};
 X.store=STORE;X.d=()=>s.v3;X.s=()=>s;X.e=esc;X.m=(n)=>money(n);X.num=(n)=>fmt(n);X.date=(d)=>prettyDate(d);X.now=today;X.plus=plusDays;
 X.id=(pre)=>pre+'-'+Date.now().toString(36).slice(-5).toUpperCase()+Math.random().toString(36).slice(2,5);
 X.user=()=>X.d().users.find(u=>u.id===X.currentUserId)||null;
 X.can=(role,kind='view')=>{const user=X.user();if(!user||!user.active)return false;let perm=user.permissions?.[role]||'none';return kind==='edit'?perm==='edit':perm==='edit'||perm==='view'};
 X.isAdmin=()=>['admin','director'].includes(X.user()?.job)||X.user()?.id==='admin';
 X.isSalesManager=()=>X.isAdmin()||X.user()?.job==='sales_manager';
 X.userTeam=()=>X.user()?.team||'T1';
 X.isViewing=()=>X.can(ui.role)&&!X.can(ui.role,'edit');
 X.track=(action,entity,before,after)=>{X.d().audit.unshift({id:X.id('AU'),date:new Date().toISOString(),by:X.user()?.id||'system',action,entity,before:before===undefined?null:structuredClone(before),after:after===undefined?null:structuredClone(after)});X.d().audit=X.d().audit.slice(0,1000)};
 X.notify=(role,group,title,body,userId=null)=>{X.d().notifications.unshift({id:X.id('N'),role,group,title,body,userId,read:false,date:today(),at:new Date().toISOString()})};
 X.notifyMany=(roles,group,title,body)=>roles.forEach(r=>X.notify(r,group,title,body));
 X.change=(action,entity,before,after)=>{X.track(action,entity,before,after);save();render()};
 X.roleNames={director:'الإدارة',marketing:'التسويق',sales:'المبيعات',callcenter:'الكول سنتر',operations:'مدير العمليات',leader:'مسؤول الفريق',accountant:'المحاسبة',warehouse:'المخزن'};
 X.statusNames={completed:'منجز',confirmed:'مثبت',assigned:'مسند',enroute:'بالطريق',arrived:'وصل',progress:'جاري التنفيذ',cancelled:'ملغي',partial:'غير مكتمل',checked:'فحص الموقع',before:'توثيق قبل',after:'توثيق بعد'};
 X.moneyText=n=>Number(n||0).toLocaleString('en-US')+' د.ع';
 X.amount=(b)=>Number(b?.price||0);
 X.month=(date=today())=>date.slice(0,7);
 X.callcenterMonthlyBonus=(userId,month=X.month())=>{
  const sums=new Map();
  for(const b of s.bookings){
   const bookedOn=b.bookedOn||(b.createdAt?b.createdAt.slice(0,10):b.date);
   if(b.status!=='completed'||(bookedOn||'').slice(0,7)!==month||b.createdBy!==userId)continue;
   sums.set(bookedOn,(sums.get(bookedOn)||0)+Number(b.qty||0));
  }
  const settings=X.d().settings;
  return [...sums.values()].reduce((total,tanks)=>total+Math.max(0,tanks-Number(settings.callBonusThreshold||7))*Number(settings.callBonusPerTank||1000),0);
 };
 X.salaryEstimate=(employee,month=X.month())=>{
  const v=X.d(), activeAdvance=v.advances.filter(x=>x.userId===employee.id&&x.status==='approved'&&(x.date||'').slice(0,7)===month).reduce((a,x)=>a+Number(x.amount||0),0);
  const deduction=v.deductions.filter(x=>x.userId===employee.id&&(x.date||'').slice(0,7)===month).reduce((a,x)=>a+Number(x.amount||0),0);
  const manualBonus=v.bonuses.filter(x=>x.userId===employee.id&&(x.date||'').slice(0,7)===month).reduce((a,x)=>a+Number(x.amount||0),0);
  const earnedBonus=employee.job==='callcenter'?X.callcenterMonthlyBonus(employee.id,month):0;
  return {base:Number(employee.baseSalary||0),advance:activeAdvance,deduction,bonus:manualBonus+earnedBonus,net:Number(employee.baseSalary||0)-activeAdvance-deduction+manualBonus+earnedBonus};
 };
 X.ym=(d)=>new Date(d+'T12:00:00').toLocaleDateString('ar-IQ',{month:'long',year:'numeric'});
 X.diffMonths=(a,b)=>{let x=new Date(a+'T12:00:00'),y=new Date(b+'T12:00:00');return (y.getFullYear()-x.getFullYear())*12+y.getMonth()-x.getMonth()};
 X.pick=(name,label,val,opts)=>`<label class="field-group"><span>${esc(label)}</span><select name="${esc(name)}">${opts.map(([k,t])=>`<option value="${esc(k)}" ${String(k)===String(val)?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
 X.text=(name,label,val='',placeholder='',extra='')=>`<label class="field-group"><span>${esc(label)}</span><input name="${esc(name)}" value="${esc(val)}" placeholder="${esc(placeholder)}" ${extra}></label>`;
 X.area=(name,label,val='',rows=4)=>`<label class="field-group"><span>${esc(label)}</span><textarea name="${esc(name)}" rows="${rows}">${esc(val)}</textarea></label>`;
 X.btn=(title,act='',attrs='',cls='')=>`<button type="button" class="v3-small-btn ${cls}" data-v3="${act}" ${attrs}>${title}</button>`;
 X.link=(url,text)=>`<a class="v3-field-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;
 X.pill=(txt,cls='')=>`<span class="v3-pill ${cls}">${esc(txt)}</span>`;
 X.head=(title,desc='',actions='')=>`<header class="v3-compact-head"><div class="flex between" style="align-items:flex-start;gap:10px"><div><h1>${title}</h1><p>${desc}</p></div>${actions?`<div class="v3-header-actions">${actions}</div>`:''}</div></header>`;
 X.panel=(title,body,extra='')=>`<section class="v3-panel"><div class="v3-panel-title"><h3>${title}</h3>${extra}</div>${body}</section>`;
 X.row=(title,subtitle='',actions='',tag='')=>`<div class="v3-row"><div class="grow"><strong>${title}</strong><small>${subtitle}</small>${tag}</div>${actions}</div>`;
 X.kpis=(data)=>`<div class="v3-summary">${data.map(x=>`<div class="v3-kpi" data-kpi="${x.id||''}" data-hidden="${X.d().hiddenKpis?.[ui.role]?.includes(x.id)?'true':'false'}"><small>${esc(x.label)}</small><strong>${x.value}</strong><em>${esc(x.note||'')}</em></div>`).join('')}</div>`;
 X.chips=(items,current,action='filter')=>`<div class="v3-chipbar">${items.map(([key,title])=>`<button type="button" class="${current===key?'active':''}" data-v3="${action}" data-value="${esc(key)}">${esc(title)}</button>`).join('')}</div>`;
 X.form=(id,children,button='حفظ التغييرات')=>`<form id="v3-${esc(id)}" class="v3-form v3-modal-form" data-v3-form="${esc(id)}">${children}<button class="v3-submit" type="submit">${button}</button></form>`;
 X.modal=(title,desc,body)=>{ui.modal={type:'v3',title,desc,body};render()};
 X.modalForm=(title,desc,id,children,button)=>X.modal(title,desc,X.form(id,children,button));
 X.toast=(txt,err=false)=>toast(txt,err?'warn':'info');
 X.filterPeriods=[['today','اليوم'],['yesterday','البارحة'],['week','أسبوع'],['month','شهر'],['quarter','3 أشهر'],['year','سنوي'],['all','الكل']];
 X.period='month';X.customFrom='';X.customTo='';
 X.inPeriod=(date)=>{
  if(!date)return true;let now=today();if(X.customFrom&&X.customTo)return date>=X.customFrom&&date<=X.customTo;
  if(X.period==='today')return date===now;if(X.period==='yesterday')return date===plusDays(-1);
  if(X.period==='week')return date>=plusDays(-6)&&date<=now;
  if(X.period==='month')return date>=now.slice(0,7)+'-01'&&date<=now;
  if(X.period==='quarter')return date>=plusDays(-90)&&date<=now;
  if(X.period==='year')return date>=now.slice(0,4)+'-01-01'&&date<=now;
  return true;
 };
 X.periodUI=()=>`<div class="v3-chipbar">${X.filterPeriods.map(([k,t])=>`<button data-v3="period" data-value="${k}" class="${X.period===k?'active':''}">${t}</button>`).join('')}${X.btn('من / إلى','date-range')}</div>`;
 X.bars=(items)=>{let max=Math.max(1,...items.map(x=>Number(x.value)||0));return `<div class="v3-figure">${items.map(x=>`<div title="${esc(x.name)}: ${fmt(x.value)}" style="height:${Math.max(5,Math.round((x.value||0)/max*92))}%"><span>${esc(x.name)}</span></div>`).join('')}</div>`};
 X.lines=(items)=>{let max=Math.max(1,...items.map(x=>x.value)),len=items.length;let pts=items.map((x,i)=>`${15+i*(310/Math.max(1,len-1))},${110-x.value/max*92}`).join(' ');return `<svg class="v3-chart" viewBox="0 0 340 133" role="img" aria-label="رسم بياني للتغير عبر الوقت"><line class="v3-gridline" x1="8" y1="110" x2="333" y2="110"/><line class="v3-gridline" x1="8" y1="60" x2="333" y2="60"/><polyline points="${pts}" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${items.map((x,i)=>`<circle cx="${15+i*(310/Math.max(1,len-1))}" cy="${110-x.value/max*92}" r="4" fill="var(--primary)"/><text x="${15+i*(310/Math.max(1,len-1))}" y="128" text-anchor="middle">${esc(x.name)}</text>`).join('')}</svg>`};
 X.d().hiddenKpis ||= {};X.d().scheduledMessages ||= [];X.d().teamChats ||= [{id:'IM1',teamId:'T1',by:'leader1',text:'نحتاج تأكيد عنوان الزبون الثاني',at:new Date().toISOString(),urgent:true,answered:false}];
 X.d().calendarOffset ||= 0;X.d().currentMarketingType ||= 'video';X.d().contentStageFilter ||= 'all';
 X.d().notificationFilter ||= 'الكل';X.d().bookingFilter ||= 'all';X.d().salesFilter ||= 'all';
 X.d().monthlyMarketing ||= [];X.d().dailyCashRecords ||= [];X.d().reminderReview ||= [];
 X.d().kpiOrder ||= {};X.d().staffActionRequests ||= [];X.d().bannedPhones ||= [];X.d().approvedAttendance ||= [];
 X.currentUserId=localStorage.getItem(SESSION)||null;
 if(!X.user()||!X.user().active){X.currentUserId=null;localStorage.removeItem(SESSION)}
 const mainRole=X.user()?.role;
 if(mainRole){ui.role=mainRole;ui.tab=ROLES[mainRole]?.tabs?.[0]?.[0]||'home'}else ui.role=null;
 X.login=(email,password)=>{let u=X.d().users.find(u=>u.active&&u.email.toLowerCase()===email.trim().toLowerCase()&&u.password===password);if(!u)return false;X.currentUserId=u.id;localStorage.setItem(SESSION,u.id);ui.role=u.role;ui.tab=ROLES[u.role].tabs[0][0];ui.modal=null;ui.chat=null;X.track('auth.demo.login','user:'+u.id,null,'demo session');save();render();return true};
 X.logout=()=>{X.track('auth.demo.logout','user',X.currentUserId,null);X.currentUserId=null;localStorage.removeItem(SESSION);ui.role=null;ui.chat=null;ui.modal=null;save();render()};
 X.changeRole=(role)=>{if(!X.can(role))return X.toast('هذا القسم مو ضمن صلاحيات حسابك',true);ui.role=role;ui.tab=ROLES[role].tabs[0][0];ui.chat=null;ui.modal=null;render()};
 X.unread=()=>X.d().notifications.filter(n=>!n.read&&(n.role===ui.role||n.userId===X.currentUserId||(X.isAdmin()&&n.group==='موافقة'))).length;
 X.loginScreen=()=>{const show=X.showDemoAccounts;const examples=[['admin','الأدمن'],['director','المدير العام'],['operations','مدير العمليات'],['accountant','المحاسب'],['marketing1','التسويق'],['call1','الكول سنتر ١'],['leader1','مسؤول الفريق'],['warehouse','المخزن'],['salesmanager','مدير المبيعات'],['sales1','موظف مبيعات']];return `<div class="v3-login"><div class="v3-login-box"><div class="v3-login-brand"><img src="${BRAND_LOGO}" alt="نظيف"><h1>أهلاً بيك بنظيف</h1><p>شغلك كله، بمكان واحد.</p></div><div class="v3-login-card"><h2 style="margin:0 0 4px;font-size:18px;color:var(--ink)">تسجيل الدخول</h2><p class="v3-muted" style="font-size:12px;margin:0 0 15px">ادخل بيانات حسابك حتى تطلعلك مساحة العمل المسموحة إلك</p><form id="v3-login" class="v3-form"><label>البريد الإلكتروني<input name="email" type="email" required autocomplete="username" value="${esc(X.loginPrefill?.email||'')}"></label><label>كلمة المرور<input name="password" type="password" required autocomplete="current-password" value="${esc(X.loginPrefill?.password||'')}"></label><button class="v3-login-submit" type="submit">دخول إلى نظيف</button></form><div style="margin-top:15px">${X.btn(show?'إخفاء حسابات التجربة':'عرض حسابات التجربة','demo-users')}</div>${show?`<div class="v3-login-demo">${examples.map(([id,t])=>X.btn(t,'prefill-login',`data-id="${id}"`)).join('')}</div><div class="v3-hint">هاي حسابات تجريبية فقط، لا تستخدمها ويا بيانات حقيقية. إيميل الأدمن <b dir="ltr">admen@nadeef.com</b>.</div>`:''}</div><p class="v3-login-footer">NADEEF OS V3 · نسخة عرض تجريبية بلا خادم حقيقي</p></div></div>`};
 X.top=()=>{const role=X.roleNames[ui.role]||'نظيف';return `<header class="topbar"><button class="brand-min" data-v3="switch-role" title="أقسامك"><span class="brand-symbol"><img src="${BRAND_LOGO}" alt="نظيف"></span><span style="text-align:right"><strong>${role}</strong><small>NADEEF OS · V3</small></span>${I('chevron','sm')}</button><div class="top-actions"><button class="icon-btn" data-v3="account" aria-label="حسابي">${I('user')}</button><button class="icon-btn" data-v3="theme" aria-label="الوضع الليلي">${I(s.settings.theme==='dark'?'sun':'moon')}</button><button class="icon-btn" data-v3="notifications" aria-label="الإشعارات" style="position:relative">${I('bell')}${X.unread()?'<span class="nav-bubble"></span>':''}</button></div></header>`};
 X.nav=()=>`<nav class="bottomnav" aria-label="التنقل">${ROLES[ui.role].tabs.map(([tab,name,icon])=>`<button class="nav-item ${ui.tab===tab?'active':''}" data-v3="nav" data-tab="${tab}">${I(icon)}<span>${name}</span></button>`).join('')}</nav>`;
 X.accountModal=()=>X.modal('حسابي وإعداداتي','تسجيل الدخول والصلاحيات والمظهر',`${X.panel('البيانات',X.row(X.user().name,X.user().email, X.pill(X.roleNames[X.user().role])))}${X.panel('أقسام حسابك',Object.entries(X.user().permissions||{}).filter(([,p])=>p!=='none').map(([r,p])=>X.row(X.roleNames[r],p==='edit'?'مشاهدة وتعديل':'مشاهدة فقط')).join(''))}<div class="v3-mobile-actions">${X.btn('تسجيل الخروج','logout','','v3-danger-btn')}${X.btn('إعادة بيانات التجربة','reset-demo')}</div>`);
 X.sectionsModal=()=>X.modal('أقسام الحساب','اختَر القسم المسموح إلك حسب صلاحياتك',`<div class="v3-rolelist">${X.rolesAllowed().map(r=>X.btn(`${I(ROLES[r].icon)} ${X.roleNames[r]}`,'open-role',`data-role="${r}"`,r===ui.role?'active':'')).join('')}</div><div class="v3-mobile-actions">${X.btn('حسابي','account')}${X.btn('تسجيل الخروج','logout','','v3-danger-btn')}</div>`);
 X.rolesAllowed=()=>X.d().roles.filter(r=>X.can(r));
 X.notificationsModal=()=>{let all=X.d().notifications.filter(n=>n.role===ui.role||n.userId===X.currentUserId||(X.isAdmin()&&n.group==='موافقة'));let groups=['الكل',...new Set(all.map(n=>n.group))];let g=X.d().notificationFilter;let rows=all.filter(n=>g==='الكل'||n.group===g);X.modal('مركز الإشعارات',`${all.filter(n=>!n.read).length} إشعارات غير مقروءة`,`<div class="v3-chipbar">${groups.map(g=>X.btn(g,'notification-filter',`data-value="${esc(g)}"`,g===X.d().notificationFilter?'v3-primary-btn':'')).join('')}</div>${rows.map(n=>X.row(n.title,n.body+' · '+n.date,X.btn(n.read?'مقروء':'تعليم كمقروء','notification-read',`data-id="${n.id}"`),X.pill(n.group,n.group==='عاجل'?'bad':''))).join('')||'<p class="v3-note">ماكو إشعارات بهاي القائمة</p>'}<div class="v3-mobile-actions">${X.btn('تعليم الجميع كمقروء','notification-readall')}</div>`)};
 X.fieldAccess=(role)=>X.can(role,'edit');
 X.table=(headers,rows)=>`<div class="v3-table-wrap"><table class="v3-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
 X.tr=(arr)=>`<tr>${arr.map(c=>`<td>${c}</td>`).join('')}</tr>`;
 X.monthlyStats=()=>{const res=[];for(let j=2;j>=0;j--){let d=new Date(today()+'T12:00:00');d.setMonth(d.getMonth()-j);let prefix=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;let b=s.bookings.filter(x=>x.date.startsWith(prefix));res.push({month:prefix,label:d.toLocaleDateString('ar-IQ',{month:'short'}),count:b.length,revenue:b.filter(x=>x.status==='completed').reduce((a,x)=>a+X.amount(x),0)})}return res};
 X.calcBooking=(service,size,qty)=>{
  qty=Number(qty);size=Number(size);if(service==='filter')return {amount:qty*X.d().filterTighteningPrice};
  if(service==='filter_replace')return {amount:qty*X.d().filterReplacementPrice};
  if(service==='heater'){const prices=X.d().heaterPrices.small;let p=prices[Math.max(0,Math.min(9,qty-1))]||35000*qty;return {amount:size<=80?p:Math.round(p*(X.d().heaterPrices.largeBase/35000)/1000)*1000}}
  const arr=s.priceMatrix[service]?.[size];if(!arr)return {manual:true,amount:0};return {amount:arr[Math.max(0,Math.min(9,qty-1))]};
 };
 X.hasBookingConflict=(teamId,date,time,duration=1,ignoreId=null)=>{const mins=t=>{const parts=String(t).split(':').map(Number);return parts[0]*60+(parts[1]||0)};const start=mins(time),end=start+Number(duration)*60;return s.bookings.some(b=>b.id!==ignoreId&&b.teamId===teamId&&b.date===date&&b.status!=='cancelled'&&start<mins(b.time)+Number(b.duration||1)*60&&mins(b.time)<end)};
 X.wrapNeed=(tanks)=>Math.max(0,Number(tanks||0))/3;
 X.teamOtherMaterials=(team)=>Object.entries(team?.extraStock||{}).filter(([,q])=>Number(q)>0).map(([id,q])=>{let item=X.d().catalog.find(x=>x.id===id);return {id,name:item?.name||id,qty:q,unit:item?.unit||'قطعة'};});
 X.remainingRolls=(tid)=>Number(X.d().teams.find(t=>t.id===tid)?.rolls||0);
 X.teamNeeds=(tid,days=7)=>{let jobs=s.bookings.filter(b=>b.teamId===tid&&b.date>=today()&&b.date<=plusDays(days)&&b.status!=='cancelled');let filters=jobs.reduce((x,b)=>x+Number(b.filters||0),0),tanks=jobs.reduce((x,b)=>x+Number(b.rollTanks||0),0),team=X.d().teams.find(t=>t.id===tid);return {filters,tanks,rolls:X.wrapNeed(tanks),filtersToTake:Math.max(0,filters-(team?.filters||0)),rollsToTake:Math.max(0,X.wrapNeed(tanks)-(team?.rolls||0))}}
 X.isMutationAct=(act)=>!['switch-role','open-role','nav','theme','account','notifications','notification-read','notification-readall','notification-filter','logout','prefill-login','demo-users','show-details','price-service','show-price-table','booking-detail','payment-detail','item-detail','issue-detail','content-edit','open-chat','back-chat','inbox-channel','stage-filter','content-filter','ai-filter','week-prev','week-next','date','zone','time-filter','show-record','kpi-settings','period','date-range','marketing-type','marketing-filter','sales-filter','booking-day','booking-prev','booking-next','finance-filter','director-section','finance-section','operations-section','warehouse-section','leader-section','marketing-section','sales-section','callcenter-section','export-day','export-report','receipt-view','print-modal','audit-log','edit-permissions','user-detail','content-detail','contract-detail','lead-detail','team-detail','staff-detail','notifications'].includes(act);
 X.oldClickAllowed=(act)=>!X.isViewing()||!X.isMutationAct(act);
 ROLES.director.tabs=[['home','الرئيسية','home'],['insights','التحليلات','chart'],['approvals','الموافقات','checkcircle'],['team','الأعضاء','users'],['settings','الإعدادات','settings']];
 ROLES.marketing.tabs=[['home','الرئيسية','home'],['video','الفيديوهات','calendar'],['post','البوستات','grid'],['calendar','الكالندر','calendar'],['more','المزيد','menu']];
 ROLES.sales={name:'المبيعات',person:'',desc:'العلاقات والعقود',icon:'users',tabs:[['pipeline','الفرص','chart'],['leads','العملاء','users'],['contracts','العقود','receipt'],['team','الفريق','users']]};
 ROLES.callcenter.tabs=[['inbox','الوارد','message'],['booking','الحجوزات','calendar'],['pricing','التسعير','calculator'],['ai','مساعد AI','bot'],['more','المزيد','menu']];
 ROLES.operations.tabs=[['live','اليوم','home'],['calendar','الجدول','calendar'],['teams','الفرق','users'],['issues','المشاكل','alert'],['more','المزيد','menu']];
 ROLES.leader.tabs=[['visits','زياراتي','calendar'],['current','الزيارة','checkcircle'],['supplies','العهدة','package'],['profile','حسابي','user']];
 ROLES.accountant.tabs=[['home','الرئيسية','home'],['collections','التحصيل','wallet'],['expenses','المصاريف','receipt'],['payroll','الرواتب','users'],['more','المزيد','menu']];
 ROLES.warehouse.tabs=[['stock','المخزون','package'],['teams','العهد','users'],['movements','السحب والتلف','refresh'],['purchases','المشتريات','receipt']];
 const legacyRenderPage=renderPage, legacyRenderSheet=renderSheet, legacyEventClick=eventClick;
 screenRolePick=()=>X.loginScreen();screenTop=()=>X.top();screenNav=()=>X.nav();
 renderPage=()=>!X.user()?X.loginScreen():X.page();
 renderSheet=()=>ui.modal?.type==='v3'?`<div class="sheet-backdrop" data-act="close-modal"></div><section class="sheet" role="dialog" aria-modal="true" aria-label="${esc(ui.modal.title)}"><header class="sheet-head"><div><h2>${ui.modal.title}</h2><p>${ui.modal.desc||''}</p></div><button class="icon-btn" data-act="close-modal">${I('close')}</button></header><div class="sheet-content">${ui.modal.body}</div></section>`:legacyRenderSheet();
 X.legacy={page:legacyRenderPage,sheet:legacyRenderSheet,click:legacyEventClick};
 X.reset=()=>{if(!confirm('تريد ترجع جميع بيانات التجربة إلى البداية؟'))return;const id=X.currentUserId,theme=s.settings.theme;s=initial();s.settings.theme=theme;X.currentUserId=id&&s.v3.users.find(u=>u.id===id)?id:null;save();ui.role=X.user()?.role||null;ui.tab=ROLES[ui.role]?.tabs?.[0]?.[0]||'home';ui.modal=null;render();X.toast('رجعنا بيانات التجربة')};
 document.addEventListener('click',e=>{
  const target=e.target.closest('[data-act]');if(!target)return;
  if(!X.user()){
   if(target.dataset.act==='close-modal'){e.stopImmediatePropagation();e.preventDefault();ui.modal=null;render();return}
   e.stopImmediatePropagation();e.preventDefault();return;
  }
  if(!X.can(ui.role)||!X.oldClickAllowed(target.dataset.act)||target.dataset.act==='chooser'||target.dataset.act==='role'||target.dataset.act==='reset-demo'){
   e.stopImmediatePropagation();e.preventDefault();
   if(target.dataset.act==='chooser')X.sectionsModal();else if(target.dataset.act==='reset-demo')X.reset();else if(X.isViewing()&&X.isMutationAct(target.dataset.act))X.toast('هذا القسم مشاهدة فقط لحسابك',true);
  }
 },true);
})(window.V3);
