/* NADEEF OS V3 — deterministic demo fixtures. No real customers, accounts or transactions. */
window.NADEEF_DEMO = (()=>{
 const roles=['director','marketing','sales','callcenter','operations','leader','accountant','warehouse'];
 const date=(delta=0)=>{const x=new Date();x.setHours(12,0,0,0);x.setDate(x.getDate()+delta);return x.toISOString().slice(0,10)};
 const users=[
 ['admin','الأدمن','admen@nadeef.com','$nadeefnadeef$','director','admin'],
 ['director','المدير العام','director@nadeef.com','Nadeef2026!','director','director'],
 ['marketing1','تسويق ١','marketing1@nadeef.com','Nadeef2026!','marketing','marketing'],
 ['marketing2','تسويق ٢','marketing2@nadeef.com','Nadeef2026!','marketing','marketing'],
 ['salesmanager','مدير المبيعات','sales.manager@nadeef.com','Nadeef2026!','sales','sales_manager'],
 ['sales1','موظف مبيعات ١','sales1@nadeef.com','Nadeef2026!','sales','sales_rep'],
 ['call1','كول سنتر ١','call1@nadeef.com','Nadeef2026!','callcenter','callcenter'],
 ['call2','كول سنتر ٢','call2@nadeef.com','Nadeef2026!','callcenter','callcenter'],
 ['call3','كول سنتر ٣','call3@nadeef.com','Nadeef2026!','callcenter','callcenter'],
 ['operations','مدير العمليات','operations@nadeef.com','Nadeef2026!','operations','operations'],
 ['accountant','المحاسب','accounting@nadeef.com','Nadeef2026!','accountant','accountant'],
 ['warehouse','المخزن','warehouse@nadeef.com','Nadeef2026!','warehouse','warehouse'],
 ['leader1','مسؤول الفريق ١','leader1@nadeef.com','Nadeef2026!','leader','leader','T1'],
 ['leader2','مسؤول الفريق ٢','leader2@nadeef.com','Nadeef2026!','leader','leader','T2'],
 ['leader3','مسؤول الفريق ٣','leader3@nadeef.com','Nadeef2026!','leader','leader','T3'],
 ...Array.from({length:9},(_,i)=>['worker'+(i+1),'عامل '+(i+1),'worker'+(i+1)+'@nadeef.com','Nadeef2026!','leader','worker','T'+(1+Math.floor(i/3))])
 ].map(([id,name,email,password,role,job,team],i)=>({id,name,email,password,role,job,team:team||null,active:true,joined:date(-160-i*3),left:'',baseSalary:job==='worker'?650000:job==='callcenter'?700000:job==='leader'?850000:job==='sales_rep'?720000:job==='accountant'?1150000:job==='operations'?1350000:job==='director'?1800000:job==='sales_manager'?1100000:900000,absences:0}));
 const permissionFor=(u)=>{
  const p=Object.fromEntries(roles.map(r=>[r,'none']));
  if(u.id==='admin'||u.job==='director'){roles.forEach(r=>p[r]='edit');return p}
  p[u.role]=u.job==='worker'?'view':'edit';
  if(u.job==='accountant'){['operations','leader','warehouse'].forEach(r=>p[r]='view')}
  if(u.job==='operations'){['warehouse','leader','callcenter'].forEach(r=>p[r]='view')}
  if(u.job==='marketing'){p.callcenter='view'}
  if(u.job==='sales_manager'){p.callcenter='view'}
  if(u.job==='warehouse'){p.operations='view';p.leader='view'}
  return p;
 };
 users.forEach(u=>u.permissions=permissionFor(u));
 const teams=[{id:'T1',name:'الفريق الأول',active:true,demo:false,offDay:2,workers:['worker1','worker2','worker3'],leader:'leader1',cash:115000,filters:4,rolls:2.333,assets:['غطاس صغير','جزمات','شمسية','درج']},{id:'T2',name:'الفريق الثاني',active:true,demo:true,offDay:2,workers:['worker4','worker5','worker6'],leader:'leader2',cash:43000,filters:2,rolls:1.667,assets:['غطاس كبير','جزمات','هيتر']},{id:'T3',name:'الفريق الثالث',active:true,demo:true,offDay:2,workers:['worker7','worker8','worker9'],leader:'leader3',cash:0,filters:1,rolls:0.667,assets:['غطاس صغير','شمسية','حقيبة']}];
 teams.forEach((t,i)=>{t.extraStock={ST3:3+i,ST4:2+i,ST5:1,ST6:2};t.assetQty=Object.fromEntries(t.assets.map(name=>[name,1]));});
 const names=['أم حسن','محمد عباس','علي جاسم','أم مريم','نور حسين','أحمد سالم','مصطفى كريم','أم زينب','حسين فاضل','سارة محمد','حيدر علي','علي رعد','مطعم الرمان','كوفي رغوة','مدرسة النور','زهرة سعد','أبو مؤمل'];
 const areas=['اليرموك','السيدية','الكرادة','زيونة','المنصور','الدورة','الأعظمية','الغزالية','الأمين','الجادرية'];
 const zones=['كرخ 1','كرخ 2','رصافة 1','رصافة 2'];
 const bookings=[];let ix=0;
 for(let d=-89;d<=29;d++){
  const n=d<0?1+((d+99)%3):1+(d%3===0?1:0);
  for(let k=0;k<n;k++){
   let z=zones[(ix+Math.floor(ix/3))%4],service=['clean','wrap','bundle','clean','heater'][ix%5],size=[500,1000,1500,2000,2500,3000][ix%6],qty=1+(ix%3),team=teams[(ix+Math.floor(ix/6))%3];
   const customer=names[ix%names.length],completed=d<-1,other=d>=0&&d<2;
   bookings.push({id:'ND-V3-'+String(ix+1).padStart(4,'0'),customer,phone:'0770'+String(1000000+(ix%names.length)*12345).slice(-7),zone:z,area:areas[ix%areas.length],address:areas[ix%areas.length]+'، زقاق '+(2+ix%29)+'، دار '+(4+ix%17),location:'https://maps.google.com/?q=Baghdad',date:date(d),time:['09:00','11:00','13:30','15:00'][k%4],service,size,qty,price:service==='heater'?35_000*qty:service==='wrap'?89_000*qty:service==='bundle'?99_000*qty:35_000*qty,status:completed?'completed':other?'assigned':'confirmed',payment:completed?'paid':'unpaid',method:completed?(ix%3===0?'transfer':'cash'):null,cashCustody:completed?'reconciled':null,team:team.name,teamId:team.id,duration:1+(qty-1)*.5,note:ix%7===0?'الزبون يحتاج درج، يرجى الاتصال قبل الوصول':ix%6===0?'الزبون متواجد بعد الظهر فقط':'',flexibility:['fixed','limited','flexible'][ix%3],filters:service==='wrap'?(ix%2):0,rollTanks:service==='wrap'||service==='bundle'?qty:0,source:ix%9===0?'sales':'callcenter',createdBy:'call1',beforeMedia:[],afterMedia:[],cancelReason:'',updatedAt:new Date().toISOString(),completedAt:completed?date(d):null});ix++;
  }
 }
 bookings[5].status='cancelled';bookings[5].cancelReason='الزبون غيّر رأيه قبل الموعد';bookings[5].cancelledAt=date(-85);
 bookings[bookings.length-3].status='cancelled';bookings[bookings.length-3].cancelReason='الزبون غير متواجد';
 const catalog=[
 ['رول تغليف حراري','استهلاكي','رول',24,6,44000],['فلتر ماء','استهلاكي','قطعة',19,8,17000],['إسفنج تغليف','استهلاكي','قطعة',36,12,6000],['وصل مسح','استهلاكي','قطعة',28,8,3500],['مادة التعقيم','استهلاكي','لتر',21,10,9000],['كفر شوز','استهلاكي','زوج',40,12,1800],['ستيكر','استهلاكي','قطعة',120,20,500],['سيم تنظيف','استهلاكي','متر',52,15,2300],['غطاس صغير','دائمية','قطعة',4,2,160000],['غطاس كبير','دائمية','قطعة',3,1,240000],['جزمات','دائمية','زوج',16,5,19000],['شمسية','دائمية','قطعة',7,2,68000],['درج','دائمية','قطعة',5,2,99000],['دريل','دائمية','قطعة',3,1,118000],['حقيبة','دائمية','قطعة',7,2,34000],['سبانة','دائمية','قطعة',13,3,7500],['لايت رأس','دائمية','قطعة',10,3,14000],['هيتر','دائمية','قطعة',2,1,95000],['صاروخية هواء','دائمية','قطعة',2,1,195000],['تقسيم كهرباء','دائمية','قطعة',5,1,27000],['خاولي','استهلاكي','قطعة',16,4,4800],['فارة ضخمة','دائمية','قطعة',2,1,99000],['سيستم كاميرات','دائمية','قطعة',1,1,165000]
 ].map(([name,kind,unit,qty,min,cost],i)=>({id:'ST'+(i+1),name,kind,unit,qty,min,cost,priceHistory:[{date:date(-40),qty:Math.round(qty/2),unitPrice:cost}],lost:0}));
 const content=[
 {id:'CT1',title:'أبوك يوم الجمعة',type:'video',stage:'editing',date:date(1),priority:'high',labels:['Storytelling','Entertainment','TOFU'],script:'الهوك: أبوك يوم الجمعة يقلب السطح ورشة...\nالمشهد 1: الأب يصعد للسطح وياه عدة تصليح.\nالمشهد 2: الابن يشير للتانكي المنسي.\nالنهاية: نخلي تانكيك نظيف مثل اسمنا.',versions:['النسخة الأولى: الأب يرفض تنظيف التانكي','النسخة الثانية: مفاجأة الطين داخل التانكي'],links:'https://www.instagram.com/',notes:'التصوير على سطح واحد فقط',approval:'not_requested',owner:'marketing1',platform:'Instagram'},
 {id:'CT2',title:'قبل وبعد تنظيف التانكي',type:'video',stage:'published',date:date(-5),priority:'medium',labels:['UGC','BOFU'],script:'لقطات من تنظيف حقيقي، طين قبل التنظيف، الماء بعد العملية، CTA للحجز.',versions:[],links:'',notes:'صور الزبون بموافقته',approval:'approved',owner:'marketing2'},
 {id:'CT3',title:'المي والعناية بالشعر',type:'post',stage:'design',date:date(3),priority:'medium',labels:['Lifestyle','Education','MOFU'],script:'سلايد 1: تهتمين بالشامبو والماسكات...\nسلايد 2: نظافة المي من التفاصيل اللي تفرق.',versions:[],links:'',notes:'ألوان نظيف الهادئة',approval:'not_requested',owner:'marketing2'},
 {id:'CT4',title:'ماذا يحدث داخل التانكي؟',type:'post',stage:'planned',date:date(8),priority:'low',labels:['Education','TOFU'],script:'',versions:[],links:'',notes:'',approval:'not_requested',owner:'marketing1'},
 {id:'CT5',title:'كواليس فريق نظيف',type:'video',stage:'shooting',date:date(4),priority:'medium',labels:['Trust','MOFU'],script:'الهوك: احنا ما نخلي أي وساخة ورا شغلنا...',versions:[],links:'',notes:'توثيق لباس الفريق',approval:'pending',owner:'marketing1'}
 ];
 const leads=[{id:'L1',name:'كوفي رغوة',kind:'B2B',phone:'07701234567',area:'زيونة',service:'تنظيف دوري',stage:'negotiation',owner:'sales1',note:'يريدون العمل بعد الإغلاق',brochures:2,callCount:3,nextFollowUp:date(2),amount:650000},{id:'L2',name:'مطعم الرمان',kind:'B2B',phone:'07707654321',area:'الكرادة',service:'تنظيف + فلتر',stage:'proposal',owner:'sales1',note:'عرض سعر لعقد سنوي',brochures:3,callCount:2,nextFollowUp:date(5),amount:950000},{id:'L3',name:'بيت جديد',kind:'B2C',phone:'07709876543',area:'المنصور',service:'تنظيف وتعقيم',stage:'qualified',owner:'sales1',note:'تواصل أولي',brochures:1,callCount:1,nextFollowUp:date(1),amount:85000}];
 const collaborations=[{id:'K1',name:'صانع محتوى كوميدي',status:'negotiation',fee:400000,idea:'شغل قبل وبعد بقصة مضحكة',link:'',date:date(10)},{id:'K2',name:'مؤثرة لايف ستايل',status:'done',fee:300000,idea:'تجربة زيارة الفريق',link:'',date:date(-20)}];
 const employees=users.filter(u=>!['admin'].includes(u.id));
 return {roles,users,teams,bookings,catalog,content,leads,collaborations,employees,date,
 settings:{domain:'nadeef.com',aiEnabled:false,aiMode:'learning',aiReplyScope:'basic',recurringEnabled:false,recurringMonths:6,promoBudget:1200000,promoCarry:false,financeSensitive:true,callBonusThreshold:7,callBonusPerTank:1000,advanceLimitPercent:45,approvalsRequired:true},
 approvals:[{id:'AP1',title:'خصم استثنائي لأوردر B2B',source:'callcenter',amount:12000,by:'call1',status:'pending',date:date(),note:'الزبون طلب خصم خارج الجدول'},{id:'AP2',title:'تمويل مشتريات رولات',source:'operations',amount:198000,by:'operations',status:'pending',date:date(),note:'تجهيز الأسبوع القادم'}],
 notifications:[{id:'N1',role:'callcenter',userId:null,group:'عاجل',title:'تغيير موعد زيارة — تم التعديل',body:'الزيارة ND-V3-0101 تغيّر موعدها',read:false,date:date()},{id:'N2',role:'operations',group:'المخزن',title:'احتياج تجهيز مواد للأسبوع القادم',body:'راجع الفلاتر والرولات',read:false,date:date()},{id:'N3',role:'accountant',group:'العهد',title:'حوالة بانتظار التدقيق',body:'قيد تأكيد الاستلام من المسؤول',read:false,date:date()}],
 handovers:[{id:'H1',teamId:'T1',from:'leader1',to:'accountant',method:'transfer',amount:59000,fee:1000,status:'pending',receipt:'demo-transfer.jpg',note:'حوالة تجريبية',date:date()}],
 expenses:[{id:'EX1',kind:'operation',category:'مصاريف الأوردرات',amount:25000,payer:'operations',note:'مستلزمات زيارات',date:date(-1),receipt:''},{id:'EX2',kind:'warehouse',category:'شراء مخزن',amount:132000,payer:'operations',note:'رولات جديدة',date:date(-5),receipt:''},{id:'EX3',kind:'promotion',category:'ترويج',amount:245000,payer:'accountant',note:'ترويج Meta',date:date(-3),receipt:''},{id:'EX4',kind:'fixed',category:'اشتراكات',amount:48000,payer:'accountant',note:'اشتراك المونتاج',date:date(-10),receipt:''}],
 recurring:[{id:'R1',name:'Adobe Creative Cloud',amount:48000,day:5,category:'اشتراكات',active:true},{id:'R2',name:'إيجار المكتب',amount:600000,day:1,category:'إيجار',active:true},{id:'R3',name:'الإنترنت',amount:45000,day:12,category:'اتصالات',active:true}],
 advances:[{id:'ADV1',userId:'worker2',amount:100000,status:'approved',date:date(-7),approvedBy:'director',note:'سلفة خلال الشهر'}],
 deductions:[{id:'DED1',userId:'worker3',amount:20000,reason:'تقصير في تجهيز العدة',by:'operations',date:date(-3)}],
 bonuses:[],attendances:[],issues:[{id:'ISS1',title:'تأخير وصول الفريق',category:'المواعيد',severity:'high',status:'open',owner:'operations',date:date(),description:'طلب مراجعة ترتيب الزيارات'},{id:'ISS2',title:'استفسار عن تجهيز الفلتر',category:'المواد',severity:'medium',status:'open',owner:'callcenter',date:date(-1),description:'الزبون يريد فلتر إضافي'}],
 purchaseRequests:[{id:'PR1',item:'رول تغليف حراري',qty:5,amount:220000,status:'pending',by:'operations',date:date()}],
 purchasing:[{id:'PU1',itemId:'ST1',qty:3,unitPrice:44000,total:132000,receipt:'',date:date(-5),by:'operations'}],
 stockMovements:[{id:'SM1',itemId:'ST2',teamId:'T1',kind:'issued',qty:4,date:date(-4),by:'warehouse'}],
 contracts:[{id:'CON1',client:'مطعم الرمان',visits:4,price:950000,frequency:'ربع سنوي',start:date(-15),status:'active',service:'تنظيف وتعقيم',note:'الزيارات خارج ساعات الدوام',leadId:'L2'}],
 monthlyMarketing:[{month:date(-55).slice(0,7),instagramViews:1280000,tiktokViews:360000,followers:13800,messages:540,videos:12,posts:8},{month:date(-25).slice(0,7),instagramViews:1690000,tiktokViews:410000,followers:14500,messages:720,videos:15,posts:10}],
 labels:['Storytelling','Education','Lifestyle','UGC','Trend','Entertainment','Trust','Sales','TOFU','MOFU','BOFU'],
 zones:{'كرخ 1':['اليرموك','المنصور','الغزالية'],'كرخ 2':['السيدية','الدورة'],'رصافة 1':['الكرادة','الأعظمية','الجادرية'],'رصافة 2':['زيونة','الأمين']},
 heaterPrices:{small:[35000,59000,89000,109000,129000,149000,169000,189000,209000,239000],largeBase:49000},filterTighteningPrice:75000,filterReplacementPrice:10000,
 audit:[{id:'AU1',date:new Date().toISOString(),by:'system',action:'demo.seed',entity:'system',before:null,after:'تم إنشاء بيانات تجريبية'}]
 };
})();
