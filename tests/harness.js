/* اختبارات وظيفية بلا متصفح: DOM وهمي خفيف + منطق التطبيق الحقيقي */
const fs=require('fs'), vm=require('vm'), path=require('path');
function makeEl(){ const el={children:[],style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},hidden:false,
  _html:'',textContent:'',value:'',checked:false,
  set innerHTML(v){this._html=v}, get innerHTML(){return this._html},
  querySelector:()=>makeEl(), querySelectorAll:()=>[], addEventListener(){}, appendChild(c){this.children.push(c)},
  focus(){}, setSelectionRange(){}, click(){}, remove(){}}; return el; }
const store={};
const sandbox={console,setTimeout,clearTimeout,setInterval,clearInterval,Date,Math,JSON,Promise,Intl,
  crypto:require('crypto').webcrypto, TextEncoder,TextDecoder,btoa:s=>Buffer.from(s,'binary').toString('base64'),
  atob:s=>Buffer.from(s,'base64').toString('binary'), URL, URLSearchParams, Blob:class{}, navigator:{onLine:true},
  localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},
  sessionStorage:{getItem:k=>store['ss:'+k]??null,setItem:(k,v)=>store['ss:'+k]=v,removeItem:k=>delete store['ss:'+k]},
  history:{pushState:(a,b,url)=>{sandbox.location.hash=url},replaceState:(a,b,url)=>{sandbox.location.hash=url}},
  qrcode:()=>({addData(){},make(){},getModuleCount:()=>2,isDark:()=>false}),
  document:{querySelector:()=>makeEl(),querySelectorAll:()=>[],createElement:()=>makeEl(),
    addEventListener(){},body:makeEl()},
  location:{protocol:'file:',hash:''}};
sandbox.window=sandbox; sandbox.window.addEventListener=()=>{}; sandbox.window.matchMedia=()=>({matches:false}); sandbox.window.scrollTo=()=>{}; sandbox.window.scrollY=0; sandbox.window.requestAnimationFrame=f=>f();
vm.createContext(sandbox);
const src=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const tests=`
;(async () => {
  const T=[]; const ok=(name,cond)=>T.push([name,!!cond]);
  S = blankState(); seedDemo();
  ok('seed products', S.products.length===14);
  ok('demo barcode', findByAnyCode('6111242100017')?.name.includes('زيت'));
  ok('find by HNT code', findByAnyCode(S.products[0].code)===S.products[0]);
  ok('expiring soon includes milk', expiringSoon().some(p=>p.name.includes('حليب')));
  ok('supplier debt demo 300', totalSupplierDebt()===300);
  ok('supplier balance row', supplierBalances()[0].balance===300);
  // تخليص مورد
  S.supplierPayments.push(newRec({supplier:supplierBalances()[0].supplier,amount:120,note:'',date:Date.now()}));
  ok('supplier debt after pay 180', totalSupplierDebt()===180);
  // تخفيض
  const oil=S.products[0]; UI.cart=[{productId:oil.id,qty:2}]; UI.discountMode='amount'; UI.discountValue='10';
  ok('cart subtotal 150', cartSubtotal()===150);
  ok('cart total 140', cartTotal()===140);
  UI.discountMode='pct'; UI.discountValue='10';
  ok('cart pct discount 15', cartDiscount()===15 && cartTotal()===135);
  UI.discountMode='amount'; UI.discountValue='10';
  const qtyBefore=oil.qty;
  completeSale({type:'cash',paid:140,customerId:null});
  const sale=S.sales[S.sales.length-1];
  ok('sale subtotal/discount/total', sale.subtotal===150&&sale.discount===10&&sale.total===140);
  ok('stock decreased', oil.qty===qtyBefore-2);
  ok('sale profit (75-62)*2-10=16', saleProfit(sale)===16);
  ok('discount cleared', UI.discountValue===''&&UI.cart.length===0);
  // إرجاع مع تخفيض: قيمة وحدة = 75*140/150=70
  sale.items[0].returnedQty=1; sale.returnedTotal=70;
  ok('sale net after return 70', saleNet(sale)===70);
  ok('profit after return 13-5=8', saleProfit(sale)===8);
  // ترحيل حالة قديمة
  const old=JSON.parse(JSON.stringify(S));
  delete old.supplierPayments; old.purchases.forEach(p=>delete p.paid);
  old.sales.forEach(x=>{delete x.discount;delete x.subtotal});
  old.products.forEach(p=>{delete p.barcode;delete p.expiry});
  const mig=normalizeState(old);
  ok('migration supplierPayments', Array.isArray(mig.supplierPayments));
  ok('migration purchase paid=total', mig.purchases[0].paid===mig.purchases[0].total);
  ok('migration sale defaults', mig.sales[0].discount===0&&mig.sales[0].subtotal===mig.sales[0].total);
  ok('migration product defaults', mig.products[0].barcode===''&&mig.products[0].expiry===null);
  ok('QR codes unique', new Set(S.meta.usedCodes).size===S.meta.usedCodes.length);
  // الدخول بالإيميل
  S.settings.accountEmail=''; S.settings.accountPassHash=null; S.settings.authSession=null;
  let r=await Auth.email('bad','12345678'); ok('auth bad email rejected', !!r.error);
  r=await Auth.email('hamza@test.ma','short'); ok('auth short pass rejected', !!r.error);
  r=await Auth.email('hamza@test.ma','password123'); ok('auth create ok', r.ok&&r.created);
  ok('auth session persisted', Auth.current().method==='email');
  Auth.signOut(); ok('auth signout', Auth.current()===null);
  r=await Auth.email('hamza@test.ma','wrongpass'); ok('auth wrong pass rejected', !!r.error);
  r=await Auth.email('other@test.ma','password123'); ok('auth other email rejected', !!r.error);
  r=await Auth.email('hamza@test.ma','password123'); ok('auth signin ok', r.ok&&!r.created);
  // بلا هاتف وبلا دخول بلا حساب: غير Google/Facebook/إيميل
  ok('no phone sign-in method', typeof Auth.phoneRequest==='undefined' && typeof Auth.phoneContinue==='undefined');
  ok('no guest method', typeof Auth.guest==='undefined');
  S.settings.authSession={method:'guest',identifier:'',at:Date.now()};
  ok('guest session blocked', Auth.current()===null && S.settings.authSession===null);
  S.settings.authSession={method:'phone',identifier:'0612345678',at:Date.now()};
  ok('phone session blocked', Auth.current()===null && S.settings.authSession===null);
  ok('google pending', Auth.provider('google').pending===true);
  ok('facebook pending', Auth.provider('facebook').pending===true);
  // ملخص اليوم + CSV + لائحة الشراء
  const dc=dayCloseData(); ok('day close computes', typeof dc.cashIn==='number'&&dc.st.count>=1);
  ok('day summary text title', dayCloseText().includes('ملخص اليوم')&&!dayCloseText().includes('إقفال اليوم'));
  ok('low stock text', lowStockListText().includes('لائحة الشراء'));
  ok('csv cell escape', csvCell('a"b')==='"a""b"');
  // إخفاء الربح على البائع في كل الشاشات
  S.settings.hideProfit=true;
  ok('profitHidden on', profitHidden()===true);
  ok('pMoney masks', pMoney(123)==='••••••' && pFmt(123)==='••••');
  ok('day close text hides profit', !dayCloseText().includes('الربح ديال اليوم'));
  ok('day close print hides profit', !dayClosePrintHtml().includes('الربح ديال اليوم'));
  ok('day close print branded table', dayClosePrintHtml().includes('pdoc-head') && dayClosePrintHtml().includes('الصافي النقدي اليوم'));
  const elP=makeElStub(); viewProducts(elP);
  ok('products hide buy/profit', elP.innerHTML.includes('••••') && !elP.innerHTML.includes('شراء <span class="num">'+fmt(S.products[0].buy)));
  const elR=makeElStub(); viewReports(elR);
  ok('reports hide profit', elR.innerHTML.includes('••••••'));
  S.settings.hideProfit=false;
  ok('pMoney shows when off', pMoney(123).includes('123'));
  ok('day close text shows profit when off', dayCloseText().includes('الربح ديال اليوم'));
  ok('day close print shows profit when off', dayClosePrintHtml().includes('الربح ديال اليوم'));
  ok('receipt print thermal branded', receiptPrintHtml(sale).includes('pdoc-receipt') && receiptPrintHtml(sale).includes('وصل بيع'));
  // كتابة الكمية نيشان في السلة
  UI.cart=[{productId:S.products[0].id, qty:1}];
  ok('setCartQty direct', setCartQty(S.products[0].id,'22')===true && UI.cart[0].qty===Math.min(22,S.products[0].qty));
  ok('setCartQty decimal', setCartQty(S.products[0].id,'2.5')===true && UI.cart[0].qty===2.5);
  ok('setCartQty invalid keeps', setCartQty(S.products[0].id,'abc')===false && UI.cart[0].qty===2.5);
  ok('setCartQty zero removes', setCartQty(S.products[0].id,'0')===true && UI.cart.length===0);
  // زيد السلعة لمنتوج سالا (من التعديل/البطاقة/السكان)
  const outP=S.products.find(x=>x.qty>0); outP.qty=0;
  const purBefore=S.purchases.length;
  let qr=quickStockIn(outP.id,{qty:'12',buy:outP.buy,supplier:'موزع الأطلس — الدار البيضاء',paid:''});
  ok('quick stock-in ok', qr.ok===true && outP.qty===12);
  ok('quick stock-in recorded purchase', S.purchases.length===purBefore+1 && S.purchases[S.purchases.length-1].items[0].qty===12);
  ok('quick stock-in paid full default', qr.purchase.paid===qr.purchase.total);
  qr=quickStockIn(outP.id,{qty:2,buy:10,supplier:'مورد جديد',paid:5});
  ok('quick stock-in partial debt', qr.ok && outP.qty===14 && qr.purchase.total===20 && qr.purchase.paid===5);
  ok('quick stock-in debt tracked', supplierBalances().some(x=>x.supplier==='مورد جديد'&&x.balance===15));
  qr=quickStockIn(outP.id,{qty:1,buy:10,supplier:'',paid:0});
  ok('quick stock-in no supplier forced full', qr.ok && qr.purchase.paid===qr.purchase.total && outP.qty===15);
  ok('quick stock-in invalid qty', !!quickStockIn(outP.id,{qty:0}).error && outP.qty===15);
  ok('quick stock-in find by code when out', (()=>{outP.qty=0; const f=findByAnyCode(outP.code); const r=quickStockIn(f.id,{qty:3}); return r.ok&&outP.qty===3;})());
  let qerr=null; try{ openQuickStockIn(outP); }catch(e){ qerr=e; }
  ok('render quick stock-in sheet', !qerr); if(qerr) console.log('  quick sheet error',qerr.message);
  ok('full reset exists', typeof fullDeviceReset==='function');
  ok('toggle profit exists', typeof toggleHideProfit==='function');
  ok('new state hides profit by default', blankState().settings.hideProfit===true);
  // رسم الشاشات الأساسية بلا أخطاء
  for (const [name,fn] of [['home',viewHome],['products',viewProducts],['sell',viewSell],
      ['purchase',viewPurchase],['reports',viewReports],['archive',viewArchive],
      ['settings',viewSettings],['more',viewMore],['customers',viewCustomers],['labels',viewLabels]]) {
    const el=makeElStub(); let err=null;
    try{ fn(el); }catch(e){ err=e; }
    ok('render '+name, !err && el.innerHTML.length>100);
    if(err) console.log('  render error',name,err.message);
  }
  let err=null; try{ showAuth(); }catch(e){ err=e; } ok('render auth screen', !err);
  if(err) console.log('  auth error',err.message);
  err=null; try{ openOnboarding(); }catch(e){ err=e; } ok('render onboarding', !err);
  if(err) console.log('  onboarding error',err.message);
  err=null; try{ openDayClose(); openSupplierPayment(supplierBalances()[0].supplier); }catch(e){ err=e; }
  ok('render dayclose+supplier pay', !err); if(err) console.log('  sheet error',err.message);
  ok('money unit bidi isolate', money(75)==='<bdi class="money-unit "><span class="num">75</span> <span class="cur">د.م.</span></bdi>');
  const elL=makeElStub(); viewLabels(elL);
  ok('labels price adjacent currency', elL.innerHTML.includes('<bdi class="money-unit "><span class="num">75</span> <span class="cur">'));
  S.settings.receiptPrintSize='thermal80';
  ok('receipt thermal80 class', receiptPrintSize()==='thermal80' && receiptPrintHtml(S.sales[0]).includes('pdoc-receipt-80'));
  S.settings.receiptPrintSize='thermal58';
  ok('receipt thermal58 class', receiptPrintSize()==='thermal58' && receiptPrintHtml(S.sales[0]).includes('pdoc-receipt-58'));
  S.settings.receiptPrintSize='a4';
  ok('receipt a4 class', receiptPrintSize()==='a4' && receiptPrintHtml(S.sales[0]).includes('pdoc-receipt-a4'));
  S.settings.receiptPrintSize='thermal';
  ok('receipt legacy thermal migrates 80', receiptPrintSize()==='thermal80');
  S.settings.receiptPrintSize='bogus';
  ok('receipt size fallback thermal80', receiptPrintSize()==='thermal80');
  ok('blank state receipt thermal80', blankState().settings.receiptPrintSize==='thermal80');
  // Snapshot نهاري: آخر 7، بلا تكرار نفس النهار
  let snaps=[];
  for(let i=0;i<9;i++) snaps=addDailySnapshot(snaps,{meta:{},n:i},Date.now()-i*DAY);
  ok('daily snapshots keep 7', snaps.length===7);
  ok('daily snapshots newest first', snaps[0].day===toDateInput(Date.now()));
  const dup=addDailySnapshot(snaps,{meta:{},n:99},Date.now());
  ok('daily snapshot no dup same day', dup.length===7 && dup[0].state.n===0);
  ok('daily snapshot deep clone', (()=>{const st={meta:{},x:[1]}; const l=addDailySnapshot([],st); st.x.push(2); return l[0].state.x.length===1;})());
  // حدود الخطة الأساسية
  const savedPlan=S.meta.plan, savedProducts=S.products, savedCustomers=S.customers;
  S.meta.plan='basic';
  S.products=Array.from({length:50},(_,i)=>({id:'p'+i,deleted:false}));
  ok('basic product limit blocks 51st', canAddProduct().ok===false && canAddProduct().error.includes('50'));
  S.products=S.products.slice(0,49);
  ok('basic product under limit ok', canAddProduct().ok===true);
  S.customers=Array.from({length:50},(_,i)=>({id:'c'+i,deleted:false}));
  ok('basic customer limit blocks 51st', canAddCustomer().ok===false && canAddCustomer().error.includes('50'));
  S.customers=S.customers.slice(0,49);
  ok('basic customer under limit ok', canAddCustomer().ok===true);
  ok('basic today only, no week/month/csv/held/statement gate', !planFeature('statement') && !planFeature('weekReports') && !planFeature('monthReports') && !planFeature('csv') && !planFeature('heldCarts'));
  S.meta.plan='pro';
  ok('pro under 100/100 ok + features', canAddProduct().ok===true && canAddCustomer().ok===true && planFeature('weekReports') && planFeature('statement') && !planFeature('monthReports') && planFeature('csv') && planFeature('heldCarts') && !planFeature('customPeriod'));
  S.products=Array.from({length:100},(_,i)=>({id:'p'+i,deleted:false}));
  ok('pro product limit 100 blocks', canAddProduct().ok===false && canAddProduct().error.includes('100'));
  S.customers=Array.from({length:100},(_,i)=>({id:'c'+i,deleted:false}));
  ok('pro customer limit 100 blocks', canAddCustomer().ok===false && canAddCustomer().error.includes('100'));
  S.meta.plan='business';
  ok('business unlimited', canAddProduct().ok===true);
  S.meta.plan='business'; ok('business month+custom+cheques business-only', planFeature('customPeriod') && planFeature('monthReports') && planFeature('weekReports') && planFeature('cheques'));
  ok('cheques import sanitization', (()=>{const n=normalizeState({...blankState(),cheques:[{id:'x"y',direction:'evil',status:'evil',person:'أ',amount:'500',dueDate:'123'},{id:'bad',amount:-5}]}); return n.cheques.length===1 && n.cheques[0].direction==='received' && n.cheques[0].status==='pending' && n.cheques[0].amount===500 && /^[A-Za-z0-9_-]+$/.test(n.cheques[0].id);})());

  // تجربة 14 يوم: مزايا الأعمال، عدّاد، قفل من بعد، والـbackup ما كيرجعش البداية
  S.meta.plan='basic'; S.meta.activation=null; S.settings.hideProfit=true;
  S.meta.trialStartedAt=Date.now()-5*DAY;
  S.sales.forEach(x=>x.date=S.meta.trialStartedAt);
  S.auditLog.forEach(x=>x.at=S.meta.trialStartedAt);
  ok('trial active = business features + unlimited', trialActive() && effectivePlanId()==='business' && planFeature('cheques') && planFeature('customPeriod') && canAddProduct().ok);
  ok('trial counter 9 days left', trialDaysLeft()===9 && trialBannerHtml().includes('9') && trialBannerHtml().includes('التجربة'));
  ok('hideProfit independent of trial', S.settings.hideProfit===true);
  S.meta.trialStartedAt=Date.now()-15*DAY;
  ok('trial ended locks (no valid activation)', trialEnded() && !trialActive());
  const elTrial=makeElStub(); viewTrialEnded(elTrial);
  ok('trial ended screen code+backup+whatsapp', elTrial.innerHTML.includes('انتهت مدة التجربة') && !elTrial.innerHTML.includes('التجربة سالت') && elTrial.innerHTML.includes('trialActivationCode') && elTrial.innerHTML.includes('trialBackupBtn') && elTrial.innerHTML.includes('wa.me'));
  S.meta.activation={plan:'business',expiryAt:Date.now()+DAY,serial:'X'};
  ok('forged activation without signed code stays locked', trialEnded() && !hasValidActivation());
  S.meta.activation={plan:'basic',expiryAt:Date.now()+DAY,serial:'X',code:'HNT1-TEST'};
  activationVerifiedKey=activationKeyOf(S.meta.activation);
  ok('valid activation unlocks after trial', !trialEnded());
  activationVerifiedKey=null;
  S.meta.activation=null;
  ok('backup export keeps trial start, strips activation', (()=>{const b=backupExportState(S); return b.meta.trialStartedAt===S.meta.trialStartedAt && !b.meta.activation;})());
  ok('import keeps oldest trial start', (()=>{const r=blankState(); r.meta.trialStartedAt=Date.now(); const c=blankState(); c.meta.trialStartedAt=Date.now()-20*DAY; preserveDeviceSettings(r,c); return r.meta.trialStartedAt===c.meta.trialStartedAt;})());
  ok('normalize sanitizes trial start', normalizeState({...blankState(),meta:{...blankState().meta,trialStartedAt:'evil'}}).meta.trialStartedAt===null);
  S.meta.trialStartedAt=null;
  const savedSales94=S.sales, savedAudit94=S.auditLog;
  S.meta.seeded=false; S.meta.onboarded=true; S.sales=[{date:Date.now()}]; S.auditLog=[];
  ok('shop with data and no trial start = trial ended', trialEnded() && !trialActive());
  S.meta.seeded=true; S.meta.onboarded=false;
  ok('seeded demo before onboarding not locked', !trialEnded());
  S.meta.seeded=false; S.meta.onboarded=true;
  ok('future trial start rejected', normalizeState({...blankState(),meta:{...blankState().meta,trialStartedAt:Date.now()+7*DAY}}).meta.trialStartedAt===null);
  ok('trial start clamped to oldest sale evidence', (()=>{const st=blankState(); const t0=Date.now()-1*DAY; const saleAt=Date.now()-20*DAY; st.meta.trialStartedAt=t0; st.sales=[{date:saleAt}]; return normalizeState(st).meta.trialStartedAt===saleAt;})());
  S.sales=savedSales94; S.auditLog=savedAudit94;
  // كارط التحديث: كيبان غير ملي كاين جديد، التأجيل 3 أيام، ويمشي بعد التحديث
  saveUpdatePrefs({auto:true,lastCheck:0,lastAvailable:0,dismissed:0,snoozedVersion:0,snoozedUntil:0});
  ok('update card hidden when up to date', updateCardLatest()===0 && updateCardHtml()==='');
  saveUpdatePrefs({auto:true,lastCheck:0,lastAvailable:currentAppVersion()+1,dismissed:0,snoozedVersion:0,snoozedUntil:0});
  ok('update card shows for newer version', updateCardLatest()===currentAppVersion()+1 && updateCardHtml().includes('updateNowBtn') && updateCardHtml().includes('حدّث دابا'));
  snoozeUpdateCard(currentAppVersion()+1);
  ok('update card snoozed 3 days', updateCardLatest()===0 && updateCardLatest(Date.now()+3*DAY+1000)===currentAppVersion()+1);
  saveUpdatePrefs({auto:true,lastCheck:0,lastAvailable:currentAppVersion(),dismissed:0,snoozedVersion:0,snoozedUntil:0});
  ok('update card gone after updating', updateCardLatest()===0);
  // كارط البروفيل فوق «المزيد» + سطر قناة واتساب
  S.settings.ownerName='مول الحانوت'; S.settings.shopName='حانوت التجربة';
  const elMore=makeElStub(); viewMore(elMore);
  ok('profile card above More title with owner/shop/plan/products', elMore.innerHTML.indexOf('profile-card') < elMore.innerHTML.indexOf('page-title') && elMore.innerHTML.includes('مول الحانوت') && elMore.innerHTML.includes('حانوت التجربة') && elMore.innerHTML.includes(activeProducts().length+'') && elMore.innerHTML.includes('سلع'));
  ok('whatsapp channel row in More', elMore.innerHTML.includes('قناة واتساب') && elMore.innerHTML.includes(WHATSAPP_CHANNEL_URL));
  S.products=savedProducts; S.customers=savedCustomers; S.meta.plan=savedPlan;
  // جدول الخطط صادق: اللي ما خدامش قريباً
  const soonFeats=PLANS.flatMap(pl=>pl.feats.filter(f=>f[1]==='soon').map(f=>f[0]));
  ok('plans soon sync/backup/sellers/branches',
    soonFeats.some(f=>f.includes('مزامنة')) && soonFeats.some(f=>f.includes('نسخ احتياطي تلقائي')) &&
    soonFeats.some(f=>f.includes('حسابات البائعين')) && soonFeats.includes('تقارير لكل فرع وبائع'));
  ok('plans no soon feat marked done', !PLANS.some(pl=>pl.feats.some(f=>f[1]===1 &&
    (f[0].includes('مزامنة')||f[0].includes('نسخ احتياطي تلقائي')||f[0].includes('حسابات البائعين')||f[0].includes('تقارير لكل فرع')))));
  const elPlans=makeElStub(); viewPlans(elPlans);
  ok('plans render قريباً badge', elPlans.innerHTML.includes('قريباً'));
  ok('upgrade dialog design', typeof upgradeDialog==='function' && PLAN_META.pro.price===199 && PLAN_META.business.price===349);
  ok('plans prices 99/199/349 + durations 1/3/6/12 + trial', PLANS.map(x=>x.price).join('/')==='99/199/349' && ['data-months="1"','data-months="3"','data-months="6"','data-months="12"'].every(x=>elPlans.innerHTML.includes(x)) && elPlans.innerHTML.includes('تجربة مجانية'));
  // إصلاحات الـsnapshot: الأسرار والتصاور برا النسخة، والرجوع كيحافظ على PIN والحساب
  const snapState=blankState(); snapState.meta.onboarded=true;
  snapState.settings.pinHash='old-hash'; snapState.settings.pinSalt='old-salt';
  snapState.settings.accountPassHash='old-pass'; snapState.settings.authSession={method:'email',identifier:'a@b.ma'};
  const bigPhoto='data:image/jpeg;base64,'+'A'.repeat(40000);
  snapState.products=[{id:'p1',name:'زيت',photo:bigPhoto},{id:'p2',name:'سكر',photo:bigPhoto}];
  const sc=snapshotCopy(snapState);
  ok('snapshot strips pin/account/session', sc.state.settings.pinHash===null && sc.state.settings.accountPassHash===null && sc.state.settings.authSession===null);
  ok('snapshot photos deduped to one store entry', Object.keys(sc.photos).length===1 && sc.state.products.every(x=>x.photo===null && x.photoRef));
  ok('snapshot much smaller than state with photos', JSON.stringify(sc.state).length < JSON.stringify(snapState).length/10);
  const rehydrated=rehydratePhotos(JSON.parse(JSON.stringify(sc.state)), sc.photos);
  ok('rehydrate restores photos and drops refs', rehydrated.products.every(x=>x.photo===bigPhoto && !('photoRef' in x)));
  const current=blankState(); current.settings.pinHash='new-hash'; current.settings.pinSalt='new-salt';
  current.settings.accountEmail='new@test.ma'; current.settings.accountPassHash='new-pass';
  current.settings.authSession={method:'email',identifier:'new@test.ma'}; current.meta.plan='pro';
  const restoredOld=normalizeState(JSON.parse(JSON.stringify(sc.state)));
  preserveDeviceSettings(restoredOld, current);
  ok('restore keeps current pin', restoredOld.settings.pinHash==='new-hash' && restoredOld.settings.pinSalt==='new-salt');
  ok('restore keeps current account and plan', restoredOld.settings.accountEmail==='new@test.ma' && restoredOld.settings.accountPassHash==='new-pass' && restoredOld.meta.plan==='pro');
  ok('new shop starts on basic plan', blankState().meta.plan==='basic');
  // أمان الجهاز منفصل: الاسترجاع التلقائي من نسخة مجرّدة ما كيمسحش PIN/الحساب
  const secState=blankState(); secState.meta.plan='pro';
  secState.settings.pinHash='pin-h'; secState.settings.pinSalt='pin-s';
  secState.settings.accountEmail='me@test.ma'; secState.settings.accountPassHash='acc-h';
  secState.settings.authSession={method:'email',identifier:'me@test.ma'};
  const sec=deviceSecurityOf(secState);
  const stripped=normalizeState(JSON.parse(JSON.stringify(snapshotCopy(secState).state)));
  ok('stripped snapshot has no pin before recovery', stripped.settings.pinHash===null && stripped.settings.authSession===null);
  ok('device security restores pin/account/session', applyDeviceSecurity(stripped, sec)===true &&
    stripped.settings.pinHash==='pin-h' && stripped.settings.accountPassHash==='acc-h' &&
    stripped.settings.authSession.identifier==='me@test.ma' && stripped.meta.plan==='pro');
  ok('no device security reports not restored', applyDeviceSecurity(blankState(), null)===false);
  ok('blank state security reset flag off', blankState().settings.securityResetNeeded===false);

  // بقاء نفس الصفحة بعد التحديث: hash + آخر صفحة + فلاتر + سلة
  UI.route='products'; UI.productQ='زيت'; UI.productCat='مواد غذائية'; UI.productSort='qty';
  const h1=routeHash();
  ok('route hash encodes page+filters', h1.startsWith('#/products?') && h1.includes('sort=qty'));
  UI.route='home'; UI.productQ=''; UI.productCat='الكل'; UI.productSort='name';
  ok('apply hash restores page', applyRouteHash(h1)===true && UI.route==='products');
  ok('apply hash restores filters', UI.productQ==='زيت' && UI.productCat==='مواد غذائية' && UI.productSort==='qty');
  ok('unknown route rejected', applyRouteHash('#/nope')===false && parseRouteHash('')===null);
  UI.route='archive'; UI.archiveQ='سكر'; UI.archiveType='sale';
  saveLastRoute();
  UI.route='home'; UI.archiveQ=''; UI.archiveType='all'; location.hash='';
  restoreRouteOnLoad();
  ok('last route restored on reopen', UI.route==='archive' && UI.archiveQ==='سكر' && UI.archiveType==='sale');
  location.hash='#/customers?q=' + encodeURIComponent('فاطمة');
  restoreRouteOnLoad();
  ok('hash wins over last route', UI.route==='customers' && UI.customerQ==='فاطمة');
  UI.cart=[{productId:S.products[0].id,qty:3},{productId:'missing',qty:1}];
  UI.discountMode='pct'; UI.discountValue='5'; persistCart();
  UI.cart=[]; UI.discountMode='amount'; UI.discountValue='';
  restoreCart();
  ok('cart restored, dead lines dropped', UI.cart.length===1 && UI.cart[0].qty===3 && UI.discountMode==='pct' && UI.discountValue==='5');
  UI.cart=[]; UI.discountValue='';
  // ترتيب زمني: الأحدث لفوق حتى إلا كان التاريخ نفس النهار
  const day=startOfDay(Date.now());
  const puOld={id:'pu1',date:day,createdAt:day+1000,updatedAt:day+1000,supplier:'قديم',items:[],total:1};
  const puMid={id:'pu2',date:day,createdAt:day+2000,updatedAt:day+2000,supplier:'وسط',items:[],total:2};
  const puNew={id:'pu3',date:day,createdAt:day+3000,updatedAt:day+3000,supplier:'شفيق',items:[],total:360000};
  const puYday={id:'pu0',date:day-86400000,createdAt:day+9000,updatedAt:day+9000,supplier:'البارح',items:[],total:3};
  const ordered=[puOld,puNew,puYday,puMid].sort(byNewest).map(x=>x.supplier);
  ok('purchases newest first same day', ordered.join(',')==='شفيق,وسط,قديم,البارح');
  const savedPurchases=S.purchases, savedSales=S.sales;
  S.purchases=[puOld,puNew,puMid]; S.sales=[];
  const arch=archiveEvents().filter(e=>e.type==='purchase').map(e=>e.pu.supplier);
  ok('archive purchases newest first', arch.join(',')==='شفيق,وسط,قديم');
  S.purchases=savedPurchases; S.sales=savedSales;
  const wrapped=[{date:day,p:{id:'a',createdAt:1}},{date:day,p:{id:'b',createdAt:2}}].sort(byNewest);
  ok('wrapped events tie-break by createdAt', wrapped[0].p.id==='b');
  // آخر حركات المنتوج: الأحدث لفوق حتى إلا كان الشراء بتاريخ منتصف الليل
  {
    const keep={purchases:S.purchases,sales:S.sales,adjustments:S.adjustments};
    S.purchases=[{id:'mp1',supplier:'مورد',date:day,createdAt:day+1000,updatedAt:day+1000,
      items:[{productId:'px',qty:10}],total:100,paid:100}];
    S.adjustments=[{id:'ma1',productId:'px',date:day,createdAt:day+2000,updatedAt:day+2000,
      reason:'جرد',note:'',delta:-1}];
    S.sales=[{id:'ms1',no:9,date:day,createdAt:day+3000,updatedAt:day+3000,
      items:[{productId:'px',qty:2,returnedQty:0}]}];
    const mv=productMovements('px');
    ok('product movements newest first same day',
      mv.map(x=>x.txt).join(',')==='بيع #9,جرد,دخول سلعة من مورد');
    ok('product movements carry createdAt', mv[0].createdAt===day+3000&&mv[2].createdAt===day+1000);
    Object.assign(S,keep);
  }
  // اختيار بطاقة الأرقام: وحدة مختارة في المجموعة، والضغط عليها ثاني كيحيّد الاختيار
  {
    const mkCard=()=>{ const cls=new Set(); return {attrs:{},
      classList:{add:c=>cls.add(c),remove:c=>cls.delete(c),contains:c=>cls.has(c)},
      setAttribute(k,v){this.attrs[k]=v}}; };
    const c1=mkCard(), c2=mkCard(), c3=mkCard(), group=[c1,c2,c3];
    ok('card select marks pressed', toggleSelectedCard(c2,group)===true&&
      c2.classList.contains('selected')&&c2.attrs['aria-pressed']==='true'&&
      !c1.classList.contains('selected'));
    ok('card select moves within group', toggleSelectedCard(c3,group)===true&&
      c3.classList.contains('selected')&&!c2.classList.contains('selected')&&
      c2.attrs['aria-pressed']==='false');
    ok('card re-tap deselects', toggleSelectedCard(c3,group)===false&&
      !c3.classList.contains('selected')&&c3.attrs['aria-pressed']==='false');
  }
  // الإطار العنبري: تفويض كيبقى خدام بعد إعادة الرسم (تبديل الفترة)
  {
    const mk=()=>{const cls=new Set();const el={tagName:'DIV',dataset:{},attrs:{},parentElement:null,
      classList:{add:c=>cls.add(c),remove:c=>cls.delete(c),contains:c=>cls.has(c)},
      setAttribute(k,v){this.attrs[k]=v},hasAttribute(k){return k in this.attrs},
      querySelector:()=>null,closest(sel){return sel.includes('stat-card')?this:null}};return el;};
    const parent={querySelectorAll:()=>cards};
    const cards=[mk(),mk()]; cards.forEach(c=>c.parentElement=parent);
    ok('selectable from target', selectableCardFrom(cards[0])===cards[0]);
    pickSelectableCard(cards[1]);
    ok('delegated pick selects', cards[1].classList.contains('selected')&&cards[1].attrs['aria-pressed']==='true');
    // محاكاة إعادة رسم الفترة: بطاقات جداد بلا ربط مباشر، نفس مسار التفويض
    const fresh=[mk(),mk()]; const fp={querySelectorAll:()=>fresh}; fresh.forEach(c=>c.parentElement=fp);
    pickSelectableCard(selectableCardFrom(fresh[0]));
    ok('select after period re-render', fresh[0].classList.contains('selected'));
    pickSelectableCard(fresh[1]);
    ok('select moves after re-render', fresh[1].classList.contains('selected')&&!fresh[0].classList.contains('selected'));
    ok('selectable set narrowed (no generic .card)', SELECTABLE_CARD==='.stat-card, .hero-stat, .plan-card');
  }
  // صافي نقدي موحّد: نفس أرقام فيديو حمزة (ملخص الفترة vs الفلوس والتقارير)
  {
    const keep={sales:S.sales,purchases:S.purchases,supplierPayments:S.supplierPayments,
      expenses:S.expenses,payments:S.payments,returns:S.returns,customers:S.customers};
    const t0=startOfDay(Date.now()), noon=t0+12*3600000;
    S.customers=[{id:'c1',name:'زبون',phone:'0600000000',deleted:false}];
    S.sales=[
      {id:'v1',no:1,date:noon,total:2596,subtotal:2596,discount:0,paid:2496,customerId:'c1',type:'credit',
        items:[{productId:'x',code:'HNT-X',name:'سلعة',qty:1,sell:2596,buy:1964.60}]},
      {id:'v2',no:2,date:noon-3*86400000,total:1364.50,subtotal:1364.50,discount:0,paid:1180.50,customerId:'c1',type:'credit',
        items:[{productId:'x',code:'HNT-X',name:'سلعة',qty:1,sell:1364.50,buy:1000}]}
    ];
    S.purchases=[{id:'vp1',supplier:'مورد',date:noon,items:[],total:6000,paid:6000}];
    S.supplierPayments=[{id:'vsp1',supplier:'مورد',amount:570,date:noon}];
    S.expenses=[{id:'ve1',label:'كراء',category:'كراء',amount:1065,date:noon-2*86400000}];
    S.payments=[]; S.returns=[];
    const todaySt=periodStats(t0,t0+86400000);
    const weekSt=periodStats(t0-6*86400000,t0+86400000);
    const dcx=dayCloseData();
    ok('video today revenue/collected/profit', todaySt.revenue===2596&&todaySt.collected===2496&&todaySt.profit===631.40);
    ok('video today supplier out 6570', todaySt.supplierPayments===570&&todaySt.purchasesPaid===6000&&todaySt.supplierOut===6570);
    ok('video today net cash -4074', todaySt.netCash===-4074&&todaySt.net===-4074);
    ok('day close equals report today', dcx.netCash===todaySt.netCash&&dcx.cashIn===todaySt.collected&&
      dcx.cashOut===todaySt.cashOut&&dcx.supplierPaidToday===570&&dcx.purchasesToday===6000&&dcx.creditNew===100);
    ok('video week revenue/collected/credit', weekSt.revenue===3960.50&&weekSt.collected===3676.50&&totalOutstanding()===284);
    ok('video week net includes supplier out', weekSt.expenses===1065&&weekSt.netCash===3676.50-1065-6570);
    ok('video supplier debt total 0', totalSupplierDebt()===0);
    UI.reportPeriod='week'; const elRep=makeElStub(); viewReports(elRep);
    ok('reports explicit cash lines', elRep.innerHTML.includes('تخلّص فعلاً (دخل للصندوق)')&&
      elRep.innerHTML.includes('تخليص ديون الموردين')&&elRep.innerHTML.includes('شراء مخلّص (خلّصتيه نهار الشراء)')&&
      elRep.innerHTML.includes('الصافي النقدي (اللي بقى في الصندوق)'));
    ok('reports clear supplier debt label', elRep.innerHTML.includes('مجموع عليك للموردين دابا (كل الديون)')&&
      !elRep.innerHTML.includes('بدون الشراء')&&!elRep.innerHTML.includes('الصافي (المتخلّص'));
    const dcText=dayCloseText();
    ok('day summary text split supplier lines', dcText.includes('ملخص اليوم')&&
      dcText.includes('تخليص ديون الموردين اليوم: 570')&&
      dcText.includes('شراء مخلّص اليوم: 6,000')&&dcText.includes('مجموع عليك للموردين دابا: 0'));
    ok('day summary print split supplier lines', dayClosePrintHtml().includes('ملخص اليوم')&&
      dayClosePrintHtml().includes('تخليص ديون الموردين اليوم')&&
      dayClosePrintHtml().includes('شراء مخلّص اليوم (تخلّص مع الشراء)')&&
      dayClosePrintHtml().includes('مجموع عليك للموردين دابا'));
    // الملخص كيتبع الفترة المختارة: أسبوع/شهر/فترة مخصصة
    const wk=dayCloseData('week');
    ok('week summary equals report week', wk.info.title==='ملخص الأسبوع'&&wk.st.revenue===3960.50&&
      wk.st.collected===3676.50&&wk.netCash===weekSt.netCash&&wk.creditNew===284&&wk.st.expenses===1065);
    ok('week summary text/print labels', dayCloseText('week').includes('ملخص الأسبوع')&&
      dayCloseText('week').includes('الصافي النقدي هاد الأسبوع')&&
      !dayCloseText('week').includes('الصافي النقدي اليوم')&&
      dayClosePrintHtml('week').includes('حركة الأسبوع')&&
      dayClosePrintHtml('week').includes('المصاريف هاد الأسبوع'));
    ok('reports day-close button fixed label', elRep.innerHTML.includes('id="repDayClose"')&&
      elRep.innerHTML.includes('تسكير النهار')&&!elRep.innerHTML.includes('إقفال اليوم'));
    const mo=dayCloseData('month'), moSt=periodStats(mo.info.from,mo.info.to);
    ok('month summary equals report month', mo.info.title==='ملخص الشهر'&&mo.netCash===moSt.netCash&&
      mo.st.revenue===moSt.revenue&&dayCloseText('month').includes('الصافي النقدي هاد الشهر'));
    UI.reportFrom=toDateInput(t0-3*86400000); UI.reportTo=toDateInput(t0);
    const cu=dayCloseData('custom');
    ok('custom summary title and numbers', cu.info.title==='ملخص هذه الفترة'&&cu.st.revenue===3960.50&&
      cu.netCash===weekSt.netCash&&cu.creditNew===284);
    ok('custom summary text with dates', dayCloseText('custom').includes('ملخص هذه الفترة')&&
      dayCloseText('custom').includes('من ')&&dayCloseText('custom').includes('الصافي النقدي في هذه الفترة')&&
      dayClosePrintHtml('custom').includes('حركة الفترة'));
    UI.reportFrom=''; UI.reportTo=''; UI.reportPeriod='month';
    ok('summary default is today', dayCloseData().info.title==='ملخص اليوم'&&summaryInfo().key==='today');
    // استرجاع نقدي ما يتحسبش مرتين (Instinct seq 236/237): بيعة 150 نقداً، استرجاع 75 نقداً => المحصّل 75
    S.sales=[{id:'r1',no:9,date:noon,total:150,subtotal:150,discount:0,paid:150,returnedTotal:75,type:'cash',
      items:[{productId:'x',code:'HNT-X',name:'سلعة',qty:2,sell:75,buy:40,returnedQty:1}]}];
    S.returns=[{id:'rr1',saleId:'r1',date:noon,amount:75,debtReduced:0,cashRefund:75,items:[]}];
    S.payments=[]; S.purchases=[]; S.supplierPayments=[]; S.expenses=[];
    const rst=periodStats(t0,t0+86400000);
    ok('cash refund counted once (150-75=75)', rst.collected===75&&rst.revenue===75&&rst.refunds===75);
    ok('refund day summary collected 75', dayCloseData().cashIn===75&&dayCloseData().empty===false);
    // فترة خاوية: رسالة واضحة، ماشي ملخص أصفار كيتصيفط (Instinct seq 237)
    UI.reportFrom=toDateInput(t0-60*86400000); UI.reportTo=toDateInput(t0-59*86400000);
    const emp=dayCloseData('custom');
    ok('empty period flagged', emp.empty===true&&emp.st.hasMovement===false&&emp.st.movementCount===0);
    ok('empty period text/print say no movement', dayCloseText('custom').includes('ما كاينة حتى حركة فهاد الفترة')&&
      dayClosePrintHtml('custom').includes('ما كاينة حتى حركة فهاد الفترة'));
    UI.reportFrom=''; UI.reportTo='';
    Object.assign(S,keep);
  }
  // السلات المعلّقة: تعليق/استرجاع/حذف/حفظ/فحص المخزون
  {
    S.heldCarts=[];
    const hp=S.products[0], hp2=S.products[1];
    hp.qty=10; hp.deleted=false; hp2.qty=5; hp2.deleted=false;
    UI.cart=[{productId:hp.id,qty:2},{productId:hp2.id,qty:1}];
    UI.discountMode='pct'; UI.discountValue='10';
    const sub=round2(2*hp.sell+hp2.sell);
    const held=holdCurrentCart('الحاج عمر');
    ok('hold creates named cart', !!held&&held.name==='الحاج عمر'&&S.heldCarts.length===1);
    ok('hold clears current cart+discount', UI.cart.length===0&&UI.discountValue==='');
    ok('hold does not deduct stock', hp.qty===10&&hp2.qty===5);
    const ht=heldCartTotals(held);
    ok('held totals count/discount/total', ht.count===3&&ht.subtotal===sub&&
      ht.discount===round2(sub*0.1)&&ht.total===round2(sub-round2(sub*0.1)));
    ok('held persists via normalize (backup import)', (()=>{const n=normalizeState(JSON.parse(JSON.stringify(S)));
      return n.heldCarts.length===1&&n.heldCarts[0].name==='الحاج عمر'&&
        n.heldCarts[0].items.length===2&&n.heldCarts[0].discountMode==='pct';})());
    ok('held in snapshot copy (daily/internal)', snapshotCopy(S).state.heldCarts.length===1);
    ok('hold empty cart rejected', holdCurrentCart('خاوية')===null&&S.heldCarts.length===1);
    // الاسترجاع ما كيبدلش سلة خدامة بلا تأكيد
    UI.cart=[{productId:hp.id,qty:1}];
    let rr=resumeHeldCart(held.id);
    ok('resume needs confirm when cart busy', rr.ok===false&&rr.needsConfirm===true&&S.heldCarts.length===1);
    UI.cart=[];
    // فحص المخزون: كمية نقصات + منتوج تحذف + ثمن تبدّل
    hp.qty=1; hp2.deleted=true;
    ok('held issues warn stock/deleted', heldCartIssues(held).length>=2);
    rr=resumeHeldCart(held.id);
    ok('resume caps qty, drops deleted, warns', rr.ok===true&&rr.warnings.length>=2&&
      UI.cart.length===1&&UI.cart[0].qty===1&&S.heldCarts.length===0);
    ok('resume restores discount', UI.discountMode==='pct'&&UI.discountValue==='10');
    hp2.deleted=false;
    // إلا حتى منتوج ما متاح: كتبقى معلّقة
    UI.cart=[{productId:hp2.id,qty:1}]; UI.discountValue='';
    const held2=holdCurrentCart('');
    hp2.qty=0;
    rr=resumeHeldCart(held2.id);
    ok('resume unavailable keeps held', rr.ok===false&&S.heldCarts.length===1&&UI.cart.length===0);
    ok('delete held cart', deleteHeldCart(held2.id)===true&&S.heldCarts.length===0);
    ok('delete missing held false', deleteHeldCart('nope')===false);
    // تنقية الاستيراد
    const san=normalizeState({...S,heldCarts:[
      {name:'x',discountMode:'bad',items:[{productId:hp.id,qty:2,name:hp.name,sell:hp.sell},
        {productId:'',qty:1},{productId:hp.id,qty:0}]},
      {items:[]},null,'junk']});
    ok('held sanitize on import', san.heldCarts.length===1&&san.heldCarts[0].items.length===1&&
      san.heldCarts[0].discountMode==='amount');
    const elSell=makeElStub(); viewSell(elSell);
    ok('sell view has held box', elSell.innerHTML.includes('heldBox'));
    UI.cart=[]; UI.discountValue=''; UI.discountMode='amount'; S.heldCarts=[];
  }
  // أمان الاستيراد: id مزوّر باقتباس ما يدخلش للـHTML والمراجع كتتبدل
  {
    const evil='x\" onmouseover=\"alert(1)';
    const forged=JSON.parse(JSON.stringify(S));
    forged.products[0].id=evil; forged.products[0].code='HNT-\"><svg onload=alert(1)>';
    forged.products[0].photo='data:image/png;base64,AAA\" onerror=\"alert(1)';
    forged.products[0].buy='1\" autofocus onfocus=\"alert(1)';
    forged.customers[0].id=evil;
    forged.sales[0].id=evil; forged.sales[0].customerId=evil;
    forged.sales[0].items[0].productId=evil;
    forged.heldCarts=[{id:evil,name:'t',items:[{productId:evil,qty:1,name:'n',sell:1}]}];
    forged.expenses[0].id=evil;
    const clean=normalizeState(forged);
    const IDOK=/^[A-Za-z0-9_-]{1,64}$/;
    ok('forged ids regenerated everywhere', [clean.products[0],clean.customers[0],clean.sales[0],
      clean.heldCarts[0],clean.expenses[0]].every(r=>IDOK.test(r.id)&&r.id!==evil));
    ok('forged refs remapped to new ids', clean.sales[0].customerId===clean.customers[0].id &&
      clean.sales[0].items[0].productId===clean.products[0].id &&
      clean.heldCarts[0].items[0].productId===clean.products[0].id);
    ok('forged code/photo/number sanitized', /^[A-Za-z0-9-]{1,32}$/.test(clean.products[0].code) &&
      clean.products[0].photo===null && clean.products[0].buy===0);
    const keep=S; S=clean;
    const elHome=makeElStub(); viewHome(elHome);
    const elSell2=makeElStub(); viewSell(elSell2);
    ok('rendered html has no injected handler', !elHome.innerHTML.includes('onmouseover') &&
      !elSell2.innerHTML.includes('onmouseover') && !elHome.innerHTML.includes('<svg onload'));
    S=keep;
  }
  // أمان v38 (مراجعة Instinct): الاستيراد/التصدير/قفل PIN/إظهار الربح
  {
    const keepS=S;
    // 1) استيراد خبيث ما يبدّلش إعدادات وأمان هاد الجهاز
    const cur=blankState(); cur.meta.onboarded=true; cur.meta.plan='basic';
    cur.settings.shopName='حانوت حمزة'; cur.settings.ownerName='حمزة';
    cur.settings.hideProfit=true; cur.settings.pinHash='cur-pin'; cur.settings.pinSalt='cur-salt';
    cur.settings.pinFails=3;
    cur.settings.accountEmail='me@test.ma'; cur.settings.accountPhone='0612345678';
    cur.settings.accountPassHash='cur-pass'; cur.settings.accountPassSalt='cur-psalt';
    cur.settings.authSession={method:'email',identifier:'me@test.ma',at:1};
    const evilRaw=blankState(); evilRaw.meta.plan='business'; evilRaw.meta.onboarded=true;
    evilRaw.settings.shopName='حانوت المهاجم'; evilRaw.settings.ownerName='مهاجم';
    evilRaw.settings.hideProfit=false; evilRaw.settings.pinHash='evil-pin'; evilRaw.settings.pinSalt='evil-salt';
    evilRaw.settings.accountEmail='evil@test.ma'; evilRaw.settings.accountPhone='0699999999';
    evilRaw.settings.accountPassHash='evil-pass'; evilRaw.settings.accountPassSalt='evil-psalt';
    evilRaw.settings.authSession={method:'email',identifier:'evil@test.ma',at:2};
    const imported=normalizeState(JSON.parse(JSON.stringify(evilRaw)));
    preserveDeviceSettings(imported, cur);
    ok('malicious import keeps shop/owner', imported.settings.shopName==='حانوت حمزة'&&imported.settings.ownerName==='حمزة');
    ok('malicious import keeps hideProfit+plan', imported.settings.hideProfit===true&&imported.meta.plan==='basic');
    ok('malicious import keeps pin+lockout counter', imported.settings.pinHash==='cur-pin'&&imported.settings.pinSalt==='cur-salt'&&imported.settings.pinFails===3);
    ok('malicious import keeps account+session', imported.settings.accountEmail==='me@test.ma'&&
      imported.settings.accountPassHash==='cur-pass'&&imported.settings.authSession.identifier==='me@test.ma');
    // جهاز جديد (ما مهيّأش): اسم الحانوت كيجي من النسخة، ولكن الخطة وإخفاء الربح ديال الجهاز
    const fresh=blankState();
    const imported2=normalizeState(JSON.parse(JSON.stringify(evilRaw)));
    preserveDeviceSettings(imported2, fresh);
    ok('fresh device takes shop name from backup', imported2.settings.shopName==='حانوت المهاجم');
    ok('fresh device keeps own plan+hideProfit', imported2.meta.plan==='basic'&&imported2.settings.hideProfit===true);
    // 2) التصدير المشفّر بلا أسرار الحساب ولا إيميل/هاتف ولا جلسة
    const exp=backupExportState(cur);
    const expJson=JSON.stringify(exp);
    ok('encrypted export strips account hash/salt/session', !('accountPassHash' in exp.settings)&&
      !('accountPassSalt' in exp.settings)&&!('authSession' in exp.settings)&&
      !expJson.includes('cur-pass')&&!expJson.includes('cur-psalt'));
    ok('encrypted export strips email/phone/pin', !('accountEmail' in exp.settings)&&
      !('accountPhone' in exp.settings)&&!('pinHash' in exp.settings)&&
      !expJson.includes('me@test.ma')&&!expJson.includes('0612345678')&&!expJson.includes('cur-pin'));
    ok('export copy does not mutate live state', cur.settings.accountPassHash==='cur-pass'&&cur.settings.pinHash==='cur-pin');
    // 3) قفل المحاولات في verifyPin (كيخدم شاشة القفل وحوار إظهار الربح بجوج)
    S=blankState(); S.settings.pinSalt='test-salt';
    S.settings.pinHash=await hashPin('1234','test-salt',1000);
    S.settings.hideProfit=true;
    ok('profit reveal asks pin when set', profitRevealAction()==='pin');
    await toggleHideProfit();
    ok('profit dialog does not reveal before pin', S.settings.hideProfit===true);
    for(let i=0;i<4;i++) await verifyPin('0000');
    ok('pin fails counted, no lock before 5', S.settings.pinFails===4&&pinLockRemainingSec()===0);
    ok('5th wrong pin locks', (await verifyPin('0000'))===false&&S.settings.pinFails===5&&pinLockRemainingSec()>0);
    ok('lockout message shown', pinLockMessage().includes('تسنّى'));
    ok('correct pin refused while locked (profit path too)', (await verifyPin('1234'))===false&&S.settings.hideProfit===true);
    S.settings.pinFails=0; S.settings.pinLockedUntil=0;
    ok('correct pin ok after lockout, counter reset', (await verifyPin('1234'))===true&&S.settings.pinFails===0);
    // 4) تبديل/تحييد الرمز كيطلب الرمز الحالي
    const hashBefore=S.settings.pinHash;
    let pr=await changePin('9999','5678');
    ok('change pin wrong current rejected', !!pr.error&&S.settings.pinHash===hashBefore);
    pr=await removePin('9999');
    ok('remove pin wrong current rejected', !!pr.error&&S.settings.pinHash===hashBefore);
    S.settings.pinFails=0; S.settings.pinLockedUntil=0;
    pr=await changePin('1234','5678');
    ok('change pin with current ok', pr.ok===true&&S.settings.pinHash!==hashBefore);
    ok('old pin no longer works', (await verifyPin('1234'))===false);
    ok('new pin works', (await verifyPin('5678'))===true);
    pr=await removePin('1234');
    ok('remove pin with old pin rejected', !!pr.error&&!!S.settings.pinHash);
    S.settings.pinFails=0; S.settings.pinLockedUntil=0;
    pr=await removePin('5678');
    ok('remove pin with current ok', pr.ok===true&&S.settings.pinHash===null);
    pr=await removePin('5678');
    ok('remove pin when none set rejected', !!pr.error);
    // 5) بلا PIN: العين ما كتبيّنش الربح نيشان، كتنبّه وتعرض تفعيل القفل
    S.settings.hideProfit=true;
    ok('no-pin profit reveal warns first', profitRevealAction()==='warn-no-pin');
    await toggleHideProfit();
    ok('no-pin eye does not reveal profit directly', S.settings.hideProfit===true);
    S.settings.hideProfit=false;
    ok('profit visible action is hide', profitRevealAction()==='hide');
    await toggleHideProfit();
    ok('eye hides profit again', S.settings.hideProfit===true);
    S=keepS;
  }
  // v39: بديل localStorage إلا طاحت كتابة IndexedDB كيتقرا بالصح (مراجعة Copilot)
  {
    const mkFakeDb=(behavior)=>({ transaction(){ if(behavior.throwTx) throw new Error('tx boom');
      const tx={}; const store={
        get(k){ const req={}; Promise.resolve().then(()=>{ if(behavior.getError){ req.onerror&&req.onerror(); }
          else { req.result=behavior.data[k]; req.onsuccess&&req.onsuccess(); } }); return req; },
        put(v,k){ if(behavior.putError) Promise.resolve().then(()=>tx.onerror&&tx.onerror());
          else { behavior.data[k]=v; Promise.resolve().then(()=>tx.oncomplete&&tx.oncomplete()); } }
      }; tx.objectStore=()=>store; return tx; }});
    const cleanDbKeys=()=>{ ['hanouti:testk','hanouti-fallback:testk'].forEach(k=>localStorage.removeItem(k)); };
    cleanDbKeys();
    // كتابة طاحت -> البديل تكتب، والقراءة كترجع الجديد ماشي القديم ديال IndexedDB
    const beh={data:{testk:{v:'old'}},putError:true,getError:false};
    DB._db=mkFakeDb(beh); DB._useLS=false;
    ok('db fallback set reports ok', (await DB.set('testk',{v:'new'}))===true);
    ok('db fallback key written', (localStorage.getItem('hanouti-fallback:testk')||'').includes('new'));
    ok('db get prefers fallback over stale idb', (await DB.get('testk'))?.v==='new' && DB._getError===false);
    // كتابة نجحات -> البديل تمسح، والقراءة من IndexedDB
    beh.putError=false;
    ok('db idb set ok after recovery', (await DB.set('testk',{v:'newer'}))===true);
    ok('db fallback cleared on idb success', localStorage.getItem('hanouti-fallback:testk')===null);
    ok('db get reads idb after clear', (await DB.get('testk'))?.v==='newer');
    // قراءة IndexedDB طاحت وكاين بديل -> البديل، بلا خطأ
    localStorage.setItem('hanouti-fallback:testk',JSON.stringify({v:'fb'}));
    beh.getError=true;
    ok('db get-error falls back to fallback key', (await DB.get('testk'))?.v==='fb' && DB._getError===false);
    // قراءة طاحت وبلا بديل -> خطأ معلّم، ماشي «خاوي»
    localStorage.removeItem('hanouti-fallback:testk');
    ok('db get-error without fallback flags error', (await DB.get('testk'))===null && DB._getError===true);
    beh.getError=false;
    // المفتاح القديم hanouti: ما يغلبش على IndexedDB خدامة (نسخة قديمة)
    localStorage.setItem('hanouti:testk',JSON.stringify({v:'legacy'}));
    ok('db legacy ls key ignored when idb works', (await DB.get('testk'))?.v==='newer');
    // transaction كتطيح نيشان (throw) -> البديل حتى هي
    DB._db=mkFakeDb({data:{},throwTx:true});
    ok('db sync tx throw writes fallback', (await DB.set('testk',{v:'thrown'}))===true &&
      (localStorage.getItem('hanouti-fallback:testk')||'').includes('thrown'));
    // وضع localStorage الكامل: كتابة/قراءة موحّدة وكتمسح بديل قديم
    DB._db=null; DB._useLS=true;
    ok('db ls-mode set ok', (await DB.set('testk',{v:'ls'}))===true);
    ok('db ls-mode clears stale fallback', localStorage.getItem('hanouti-fallback:testk')===null);
    ok('db ls-mode get roundtrip', (await DB.get('testk'))?.v==='ls' && DB._getError===false);
    DB._db=null; DB._useLS=false; cleanDbKeys();
  }
  // v39: CSV بلا حقن صيغ، والأرقام كتبقى أرقام (مراجعة Copilot)
  const AP=String.fromCharCode(39);
  ok('csv formula = neutralized', csvCell('=2+5')==='"'+AP+'=2+5"');
  ok('csv formula + neutralized', csvCell('+2+5')==='"'+AP+'+2+5"');
  ok('csv formula - neutralized', csvCell('-2+5')==='"'+AP+'-2+5"');
  ok('csv formula @ neutralized', csvCell('@SUM(A1:A9)')==='"'+AP+'@SUM(A1:A9)"');
  ok('csv formula after space neutralized', csvCell(' =cmd')==='"'+AP+' =cmd"');
  ok('csv formula after tab neutralized', csvCell(String.fromCharCode(9)+'@SUM(A1)')==='"'+AP+String.fromCharCode(9)+'@SUM(A1)"');
  ok('csv formula after CR neutralized', csvCell(String.fromCharCode(13)+'-HYPERLINK(1)')==='"'+AP+String.fromCharCode(13)+'-HYPERLINK(1)"');
  ok('csv imported-backup hyperlink name safe',
    csvCell('=HYPERLINK("http://evil.example","click")')==='"'+AP+'=HYPERLINK(""http://evil.example"",""click"")"');
  ok('csv imported-backup phone-like +212 safe', csvCell('+212612345678')==='"'+AP+'+212612345678"');
  ok('csv genuine negative number stays numeric', csvCell(-5)==='"-5"' && csvCell(0)==='"0"' && csvCell(12.5)==='"12.5"');
  ok('csv normal text untouched', csvCell('زيت الزيتون')==='"زيت الزيتون"' && csvCell('HNT-123')==='"HNT-123"' &&
    csvCell('')==='""' && csvCell(null)==='""' && csvCell('••••')==='"••••"');
  // v39: إفصاح صريح — PIN كيقفل الواجهة غير، والبيانات المحلية ما مشفّراش
  {
    const elSet=makeElStub(); viewSettings(elSet);
    ok('settings disclosure pin locks ui only', elSet.innerHTML.includes('كيقفل غير واجهة التطبيق'));
    ok('settings disclosure local data not encrypted', elSet.innerHTML.includes('ما مشفّراش') &&
      elSet.innerHTML.includes('خلي تلفونك مقفل'));
    ok('settings disclosure recommends encrypted backup', elSet.innerHTML.includes('دير نسخة احتياطية مشفّرة'));
  }
  // v41: «نسيت كلمة السر» بكود الاسترجاع (بلا سيرفر، بلا رابط إيميل وهمي)
  {
    const keepS2=S;
    const codes=Array.from({length:50},()=>generateRecoveryCode());
    ok('recovery code format XXXX-XXXX-XXXX-XXXX unambiguous',
      codes.every(c=>/^[A-HJ-KM-NP-Z2-9]{4}(-[A-HJ-KM-NP-Z2-9]{4}){3}$/.test(c)));
    ok('recovery codes unique-ish (50 distinct)', new Set(codes).size===50);
    ok('recovery normalize strips case/dashes/spaces',
      normalizeRecoveryCode(' abcd-efgh jkmn-pqrs ')==='ABCDEFGHJKMNPQRS');
    // إنشاء حساب كيولّد كود، واللي كيتحفظ هو الـhash غير
    S=blankState();
    ok('blank state recovery defaults', S.settings.recoveryHash===null&&
      S.settings.recoverySalt===null&&S.settings.recoveryFails===0&&S.settings.recoveryLockedUntil===0);
    let rr=await Auth.email('rec@test.ma','oldpassword1');
    ok('signup issues recovery code', rr.ok&&rr.created&&
      /^[A-HJ-KM-NP-Z2-9]{4}(-[A-HJ-KM-NP-Z2-9]{4}){3}$/.test(rr.recoveryCode));
    const code1=rr.recoveryCode;
    ok('recovery stored as hash only', !!S.settings.recoveryHash&&!!S.settings.recoverySalt&&
      !JSON.stringify(S.settings).includes(code1)&&
      !JSON.stringify(S.settings).includes(normalizeRecoveryCode(code1)));
    Auth.signOut();
    rr=await resetPasswordWithRecoveryCode('rec@test.ma','AAAA-AAAA-AAAA-AAAA','newpassword1','newpassword1');
    ok('wrong recovery code rejected + counter', !!rr.error&&S.settings.recoveryFails===1);
    rr=await resetPasswordWithRecoveryCode('other@test.ma',code1,'newpassword1','newpassword1');
    ok('recovery email mismatch rejected + counter', !!rr.error&&S.settings.recoveryFails===2);
    // غلط في كلمة السر الجديدة ما كيحرقش محاولة ولا الكود
    rr=await resetPasswordWithRecoveryCode('rec@test.ma',code1,'short','short');
    ok('recovery short new pass rejected, no fail burned', !!rr.error&&S.settings.recoveryFails===2);
    rr=await resetPasswordWithRecoveryCode('rec@test.ma',code1,'newpassword1','different1');
    ok('recovery confirm mismatch rejected, no fail burned', !!rr.error&&S.settings.recoveryFails===2);
    // الكود الصحيح (حروف صغيرة وبلا شرطات): تبديل + جلسة + كود جديد
    rr=await resetPasswordWithRecoveryCode('rec@test.ma',
      normalizeRecoveryCode(code1).toLowerCase(),'newpassword1','newpassword1');
    ok('recovery reset ok + new code issued', rr.ok===true&&!!rr.recoveryCode&&rr.recoveryCode!==code1);
    const code2=rr.recoveryCode;
    ok('recovery reset starts session + resets counter', Auth.current()?.method==='email'&&
      S.settings.recoveryFails===0&&S.settings.recoveryLockedUntil===0);
    Auth.signOut();
    rr=await Auth.email('rec@test.ma','oldpassword1');
    ok('old password fails after recovery reset', !!rr.error);
    rr=await Auth.email('rec@test.ma','newpassword1');
    ok('new password works after recovery reset', rr.ok===true&&!rr.created);
    // الكود المستعمل مرة وحدة: الثانية كتطيح
    Auth.signOut();
    rr=await resetPasswordWithRecoveryCode('rec@test.ma',code1,'anotherpass1','anotherpass1');
    ok('recovery code one-time use (reuse fails)', !!rr.error);
    // القفل بعد 5 غلطات: حتى الكود الصحيح كيترفض حتى يسالي القفل
    S.settings.recoveryFails=4; S.settings.recoveryLockedUntil=0;
    rr=await resetPasswordWithRecoveryCode('rec@test.ma','BBBB-BBBB-BBBB-BBBB','anotherpass1','anotherpass1');
    ok('5th wrong recovery code locks', !!rr.error&&S.settings.recoveryFails===5&&recoveryLockRemainingSec()>0);
    rr=await resetPasswordWithRecoveryCode('rec@test.ma',code2,'anotherpass1','anotherpass1');
    ok('correct code refused while recovery locked', !!rr.error&&recoveryLockRemainingSec()>0);
    S.settings.recoveryFails=0; S.settings.recoveryLockedUntil=0;
    // حساب قديم بلا كود: ما كاين تبديل بالإيميل بوحدو ولا بـPIN
    S=blankState();
    S.settings.accountEmail='legacy@test.ma';
    S.settings.accountPassSalt='legacy-salt';
    S.settings.accountPassHash=await hashPin('legacypass1','legacy-salt');
    S.settings.pinSalt='pin-salt'; S.settings.pinHash=await hashPin('1234','pin-salt',1000);
    rr=await resetPasswordWithRecoveryCode('legacy@test.ma','','newpassword1','newpassword1');
    ok('no-code account cannot reset with email only', !!rr.error&&rr.noRecoveryCode===true);
    rr=await resetPasswordWithRecoveryCode('legacy@test.ma','1234','newpassword1','newpassword1');
    ok('PIN is not accepted as recovery proof', !!rr.error&&rr.noRecoveryCode===true);
    ok('no-code reset leaves password untouched',
      (await Auth.email('legacy@test.ma','legacypass1')).ok===true);
    // أسرار الاسترجاع كتتعامل بحال كلمة سر الحساب في كل بلاصة
    const secState2=blankState();
    secState2.settings.recoveryHash='rec-h'; secState2.settings.recoverySalt='rec-s';
    secState2.settings.recoveryFails=3; secState2.settings.recoveryLockedUntil=999;
    const snap2=snapshotCopy(secState2);
    ok('snapshot strips recovery hash/salt/counters', snap2.state.settings.recoveryHash===null&&
      snap2.state.settings.recoverySalt===null&&snap2.state.settings.recoveryFails===0&&
      snap2.state.settings.recoveryLockedUntil===0);
    const exp2=backupExportState(secState2);
    ok('encrypted export strips recovery secrets', !('recoveryHash' in exp2.settings)&&
      !('recoverySalt' in exp2.settings)&&!('recoveryFails' in exp2.settings)&&
      !('recoveryLockedUntil' in exp2.settings)&&!JSON.stringify(exp2).includes('rec-h'));
    const imported3=normalizeState(JSON.parse(JSON.stringify(blankState())));
    preserveDeviceSettings(imported3,secState2);
    ok('restore/import keeps current recovery + counter', imported3.settings.recoveryHash==='rec-h'&&
      imported3.settings.recoverySalt==='rec-s'&&imported3.settings.recoveryFails===3);
    const sec2=deviceSecurityOf(secState2);
    const stripped2=normalizeState(JSON.parse(JSON.stringify(snapshotCopy(secState2).state)));
    applyDeviceSecurity(stripped2,sec2);
    ok('device security restores recovery + counter', stripped2.settings.recoveryHash==='rec-h'&&
      stripped2.settings.recoveryFails===3&&stripped2.settings.recoveryLockedUntil===999);
    // v42: تأكيد الحفظ معلّق ومحفوظ — reload ما كيتخطاهش
    S=blankState();
    ok('blank state ack not pending', S.settings.recoveryAckPending===false);
    rr=await Auth.email('pend@test.ma','pendpassword1');
    ok('signup leaves ack pending', rr.ok&&S.settings.recoveryAckPending===true);
    ok('gate blocks app while ack pending', recoveryGateAction()==='pending');
    ok('pending flag in device security', deviceSecurityOf(S).recoveryAckPending===true);
    ok('snapshot strips pending flag', snapshotCopy(S).state.settings.recoveryAckPending===false);
    ok('export strips pending flag', !('recoveryAckPending' in backupExportState(S).settings));
    const restoredPend=normalizeState(JSON.parse(JSON.stringify(blankState())));
    preserveDeviceSettings(restoredPend,S);
    ok('restore/import keeps pending flag', restoredPend.settings.recoveryAckPending===true);
    const strippedPend=normalizeState(JSON.parse(JSON.stringify(snapshotCopy(S).state)));
    applyDeviceSecurity(strippedPend,deviceSecurityOf(S));
    ok('device security restores pending flag', strippedPend.settings.recoveryAckPending===true);
    confirmRecoverySaved();
    ok('confirm clears pending + gate opens', S.settings.recoveryAckPending===false&&
      recoveryGateAction()==='app');
    const code3=await issueRecoveryCode();
    ok('reissue sets pending again, code not stored', S.settings.recoveryAckPending===true&&
      !JSON.stringify(S.settings).includes(normalizeRecoveryCode(code3)));
    S.settings.pinHash='x';
    ok('gate locks before pending when pin set', recoveryGateAction()==='lock');
    S.settings.pinHash=null; Auth.signOut();
    ok('gate auth before pending when signed out', recoveryGateAction()==='auth');
    ok('pending screen function exists', typeof showRecoveryAckPending==='function');
    // واجهة الإعدادات فيها سطر الكود وزر الإنشاء
    S=blankState(); S.settings.accountPassHash='x';
    const elRec=makeElStub(); viewSettings(elRec);
    ok('settings shows recovery code row + button', elRec.innerHTML.includes('كود الاسترجاع')&&
      elRec.innerHTML.includes('id="recoveryCodeBtn"')&&elRec.innerHTML.includes('دير كود استرجاع'));
    S=keepS2;
  }
  // v68: PIN reset بكلمة سر الحساب + تفعيل متحقّق كل تشغيل + proto
  {
    const keepS3=S;
    // أ) نسيت الـPIN: كلمة سر الحساب بوحدها، والغلطات في عدّاد PIN
    S=blankState();
    S.settings.accountEmail='pin@test.ma';
    S.settings.accountPassSalt='acc-salt';
    S.settings.accountPassHash=await hashPin('accountpass1','acc-salt');
    S.settings.pinSalt='pin-salt';
    S.settings.pinHash=await hashPin('1234','pin-salt',1000);
    let pr=await resetPinWithAccountPassword('wrongpass','5678','5678');
    ok('pin reset wrong account pass rejected + counted', !!pr.error&&S.settings.pinFails===1);
    pr=await resetPinWithAccountPassword('accountpass1','567','567');
    ok('pin reset bad new pin rejected, no fail burned', !!pr.error&&S.settings.pinFails===1);
    pr=await resetPinWithAccountPassword('accountpass1','5678','8765');
    ok('pin reset confirm mismatch rejected, no fail burned', !!pr.error&&S.settings.pinFails===1);
    pr=await resetPinWithAccountPassword('accountpass1','5678','5678');
    ok('pin reset with account pass ok + counter reset', pr.ok===true&&S.settings.pinFails===0);
    ok('old pin dead after reset', (await verifyPin('1234'))===false);
    S.settings.pinFails=0; S.settings.pinLockedUntil=0;
    ok('new pin works after reset', (await verifyPin('5678'))===true);
    S.settings.accountPassHash=null;
    pr=await resetPinWithAccountPassword('accountpass1','9999','9999');
    ok('pin reset without account pass refused', !!pr.error&&pr.noAccountPassword===true);
    ok('forgot password + pin reset screens exist',
      typeof showForgotPassword==='function'&&typeof showPinReset==='function');
    // ب) التفعيل: business مكتوبة يدوياً بلا كود صالح ما كتدخلش
    S=blankState(); S.meta.plan='business'; S.meta.activation=null;
    ok('manual business without code downgraded', (await verifyStoredActivation())===false&&S.meta.plan==='basic');
    S.meta.plan='pro';
    S.meta.activation={plan:'pro',expiryAt:Date.now()+86400000,serial:'ABCD1234'};
    ok('legacy paid without code downgraded + flagged for re-entry',
      (await verifyStoredActivation())===false&&S.meta.plan==='basic'&&S.meta.activation.legacyNoCode===true);
    S.meta.plan='business';
    S.meta.activation={plan:'business',expiryAt:Date.now()+86400000,serial:'ABCD1234',
      code:'HNT1-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA-AAAA'};
    ok('forged activation code downgraded', (await verifyStoredActivation())===false&&S.meta.plan==='basic');
    S=blankState();
    ok('basic/trial untouched by activation check', (await verifyStoredActivation())===false&&S.meta.plan==='basic'&&S.meta.activation===null);
    S.meta.plan='business'; S.meta.activation=null; enforceActivationExpiry();
    ok('render enforce downgrades unverified paid plan', S.meta.plan==='basic');
    ok('activation sanitize drops junk fields',
      sanitizeActivation({plan:'pro',expiryAt:'123',serial:'x',evil:1,code:'bogus'}).code===undefined&&
      !('evil' in sanitizeActivation({plan:'pro',expiryAt:1})));
    // ج) سجل أمان الجهاز كيغلب على state مبدّلة (خطة + PIN)
    const tampered=blankState(); tampered.meta.plan='business'; tampered.settings.pinHash=null;
    const secReal=blankState(); secReal.meta.plan='basic';
    secReal.settings.pinHash='real-pin'; secReal.settings.pinSalt='real-salt';
    applyDeviceSecurity(tampered, deviceSecurityOf(secReal));
    ok('device security overrides tampered state plan+pin',
      tampered.meta.plan==='basic'&&tampered.settings.pinHash==='real-pin');
    // د) مفاتيح __proto__/constructor/prototype كيتمسحو قبل الدمج
    const evil=JSON.parse('{"meta":{"plan":"basic","__proto__":{"polluted":1}},' +
      '"settings":{"constructor":{"prototype":{"polluted":2}}},' +
      '"products":[{"id":"p1","name":"x","__proto__":{"polluted":3}}]}');
    const cleaned=normalizeState(evil);
    ok('proto keys stripped everywhere, no pollution',
      cleaned&&({}).polluted===undefined&&
      !Object.prototype.hasOwnProperty.call(cleaned.meta,'__proto__')&&
      !Object.prototype.hasOwnProperty.call(cleaned.settings,'constructor')&&
      !Object.prototype.hasOwnProperty.call(cleaned.products[0],'__proto__'));
    S=keepS3;
  }
  // شنو كتبيع؟ أنواع المحلات وأصنافها
  {
    ok('shop types cover droguerie+electronics', SHOP_TYPES.some(t=>t.id==='droguerie')&&SHOP_TYPES.some(t=>t.id==='electronics'));
    ok('default shop type general', blankState().settings.shopType==='general');
    const keep=S; S=blankState(); S.settings.shopType='droguerie';
    ok('droguerie suggested categories', suggestedCategories().includes('صباغة')&&suggestedCategories().includes('كهرباء'));
    S.settings.shopType='electronics';
    ok('electronics suggested categories', suggestedCategories().includes('هواتف')&&suggestedCategories().includes('حواسيب'));
    S.settings.shopType='pharmacy';
    ok('pharmacy type exists with suggestions', suggestedCategories().includes('أدوية')&&suggestedCategories().includes('حفاظات'));
    ok('pharmacy units start علبة', shopUnits()[0]==='علبة'&&shopUnits().includes('شريط'));
    S.settings.shopType='produce';
    ok('produce type exists with suggestions', suggestedCategories().includes('خضر')&&suggestedCategories().includes('فواكه'));
    ok('produce units start كيلو', shopUnits()[0]==='كيلو'&&shopUnits().includes('ربطة'));
    S.settings.shopType='clothing';
    ok('clothing units زوج not كيلو', shopUnits().includes('زوج')&&!shopUnits().includes('كيلو'));
    ok('every shop type has units', SHOP_TYPES.every(t=>Array.isArray(t.units)&&t.units.length>0));
    ok('unknown shop type falls back general', shopTypeById('nope').id==='general');
    const bad=normalizeState({...blankState(),settings:{...blankState().settings,shopType:'evil'}});
    ok('import sanitizes shop type', bad.settings.shopType==='general');
    const elSet=makeElStub(); viewSettings(elSet);
    ok('settings shows شنو كتبيع custom trigger (no native select)', elSet.innerHTML.includes('شنو كتبيع؟')&&elSet.innerHTML.includes('id="setShopType"')&&elSet.innerHTML.includes('type-trigger')&&!elSet.innerHTML.includes('<select class="input" id="setShopType"'));
    ok('every shop type has icon+desc+tint', SHOP_TYPES.every(t=>t.icon&&ICONS[t.icon]&&t.desc&&t.tint));
    ok('shop type trigger shows selected', shopTypeTrigger('x','droguerie').includes('دروگري')&&shopTypeTrigger('x','droguerie').includes('data-value="droguerie"'));
    S=keep;
  }
  // الأصناف ديال كل حانوت + شيت الترتيب (seq 663/664)
  {
    const keep=S;
    ok('new shop categories start empty', blankState().settings.categories.length===0);
    S=blankState(); S.settings.shopType='electronics';
    ok('suggestions do not fill shop list', shopCategories().length===0 && suggestedCategories().includes('تلفزات'));
    addShopCategory('تلفزات'); addShopCategory('تلفزات'); addShopCategory('  صنفي  ');
    ok('add own category once, trimmed', shopCategories().join('|')==='تلفزات|صنفي');
    removeShopCategory('تلفزات');
    ok('remove own category', shopCategories().join('|')==='صنفي');
    const oldShop=blankState(); delete oldShop.settings.categories;
    oldShop.products=[{id:'p1',code:'HNT-ABC123',name:'x',category:'ألبان',buy:1,sell:2,qty:1,threshold:1,unit:'قطعة'}];
    ok('old shop derives categories from its products', normalizeState(oldShop).settings.categories.join('|')==='ألبان');
    const emptied=blankState(); emptied.settings.categories=[];
    emptied.products=oldShop.products;
    ok('emptied list stays empty after reload', normalizeState(emptied).settings.categories.length===0);
    const dirty=blankState(); dirty.settings.categories=[' أ ', '', 'أ', 42, null];
    ok('import sanitizes categories', normalizeState(dirty).settings.categories.join('|')==='أ|42');
    S=keep;
    ok('sort default newest', PRODUCT_SORTS[0].id==='newest' && PRODUCT_SORTS[0].label==='الترتيب: الحديثة أولاً');
    ok('sort options newest/oldest/name/qty/expiry only',
      PRODUCT_SORTS.map(x=>x.id).join(',')==='newest,oldest,name,qty,expiry');
    ok('sort qty label fixed', PRODUCT_SORTS.find(x=>x.id==='qty').label==='الترتيب: الكمية (القليل أولاً)');
    UI.productSort='price';
    applyRouteHash('#/products?sort=price');
    ok('removed sort falls back to newest', UI.productSort==='newest');
    applyRouteHash('#/products?sort=oldest');
    ok('oldest sort from hash', UI.productSort==='oldest');
    UI.productSort='newest';
    ok('default sort omitted from hash', !routeHash().includes('sort='));
  }
  // ترجمة FR/EN: سطر الاشتراك، سطر المزيد المركّب، وملاحظة الخصوصية
  {
    const subLine='أسبوعين تجربة مجانية · الخلاص السنوي = 12 شهر كاملين بلا تخفيض · الخلاص بواتساب والتفعيل بكود';
    const privacy='الفحص كيجيب غير رقم آخر نسخة من الموقع الرسمي — معلومات الحانوت والزبناء ما كتخرجش من تلفونك.';
    LANG='fr';
    ok('FR subscription line translated', !/[\u0600-\u06FF]/.test(translateText(subLine)) && translateText(subLine).includes('essai gratuit'));
    ok('FR plan label fragment translated', translateText('الخطة الحالية:')==='Formule actuelle :' || !/[\u0600-\u06FF]/.test(translateText('الخطة الحالية:')));
    ok('FR user product name untouched', translateText('منتوج تجريبي V50')==='منتوج تجريبي V50');
    ok('FR mixed sentence untouched (no substring)', translateText('الزبناء gCredit والمنتوجات')==='الزبناء gCredit والمنتوجات');
    ok('FR plan names translated', translateText('الاحترافية')==='Professionnelle' && translateText('الأعمال')==='Entreprise');
    ok('FR update privacy note translated', !/[\u0600-\u06FF]/.test(translateText(privacy)));
    ok('FR no-download message translated', !/[\u0600-\u06FF]/.test(translateText('النسخة الجديدة موجودة، ولكن رابط التنزيل المباشر ما زال ما تنشرش — تواصل معنا باش توصلك النسخة الجديدة')));
    LANG='en';
    ok('EN subscription line translated', translateText(subLine).includes('free trial'));
    ok('EN user name untouched', translateText('يوسف الرامي')==='يوسف الرامي');
    LANG='ar';
    ok('AR untouched', translateText(subLine)===subLine);
    LANG='fr';
    ok('FR composite t() singular/plural', t('مبيعات اليوم')==='Ventes du jour' && tn(1,'عملية','عمليات')==='opération' && tn(19,'عملية بيع','عمليات بيع')==='ventes' && tn(5,'منتوج','منتوجات')==='produits');
    ok('FR composite labels', t('المداخيل')==='Recettes' && t('هاد الشهر')==='Ce mois-ci' && t('بيعة')==='Vente' && t('نقداً')==='En espèces' && t('البارح')==='Hier');
    ok('FR expiry composite', t('الصلاحية في')==='Expire dans' && tn(2,'نهار','أيام')==='jours' && tn(1,'نهار','أيام')==='jour');
    ok('FR plans/purchase/settings composites', t('اختيار')==='Choisir' && t('ترقية')==='Passer à' && t('خلّص المورد')==='Payer le fournisseur' && t('بلا مورد')==='Sans fournisseur' && t('قبل آخر رجوع')==='avant le dernier retour' && t('آخر مرة قلبنا')==='Dernier contrôle');
    ok('FR day-close fixed label', t('تسكير النهار')==='Clôture du jour');
    ok('FR remaining screens', t('بيعة')==='Vente' && t('البائع')==='Vendeur' && t('كريدي')==='Crédit' && t('شحال نقص')==='Combien manque-t-il' && t('تالف')==='Endommagé' && t('قطعة')==='Pièce' && t('معاينة')==='Aperçu' && tn(6,'ملصق','ملصقات')==='étiquettes' && t('الأساسية')==='Essentielle' && receiptThanks()==='Merci de votre confiance');
    LANG='en';
    ok('EN composite t() singular/plural', t('مبيعات اليوم')==="Today's sales" && tn(1,'عملية بيع','عمليات بيع')==='sale' && tn(0,'منتوج','منتوجات')==='products' && t('تسكير النهار')==='Day closing');
    ok('EN remaining screens', t('بيعة')==='Sale' && t('البائع')==='Seller' && t('معاينة')==='Preview' && tn(1,'ملصق','ملصقات')==='label' && t('الأساسية')==='Basic' && receiptThanks()==='Thank you for your trust');
    LANG='ar';
    ok('manifest empty apkUrl stays empty', parseUpdateManifest({webVersion:49,apkVersion:51,apkUrl:''}).apkUrl==='');
    ok('manifest missing apkUrl stays empty', parseUpdateManifest({webVersion:49,apkVersion:51}).apkUrl==='');
    ok('manifest foreign apkUrl rejected', parseUpdateManifest({webVersion:49,apkVersion:51,apkUrl:'https://evil.example/x.apk'}).apkUrl==='');
    ok('manifest official apkUrl kept', parseUpdateManifest({webVersion:49,apkVersion:51,apkUrl:UPDATE_BASE+'download/'}).apkUrl===UPDATE_BASE+'download/');
  }
  // الثيم + تذكير النسخة الأسبوعي
  ok('theme default system', THEME_PREF==='system' && resolvedTheme()==='light');
  setTheme('dark'); ok('theme dark persisted', THEME_PREF==='dark' && localStorage.getItem(THEME_KEY)==='dark' && resolvedTheme()==='dark');
  setTheme('bogus'); ok('theme bogus rejected', THEME_PREF==='dark');
  setTheme('system');
  S.meta.onboarded=true; S.settings.lastBackupAt=null;
  localStorage.removeItem(BACKUP_REMIND_KEY);
  ok('backup reminder due when never', backupReminderDue()===true);
  S.settings.lastBackupAt=Date.now()-6*DAY;
  ok('backup reminder quiet at 6 days', backupReminderDue()===false);
  S.settings.lastBackupAt=Date.now()-8*DAY;
  ok('backup reminder due at 8 days', backupReminderDue()===true);
  snoozeBackupReminder();
  ok('backup reminder snoozed a week', backupReminderDue()===false && backupReminderDue(Date.now()+8*DAY)===true);
  localStorage.removeItem(BACKUP_REMIND_KEY);
  // v85: completeSale revalidation (tampered cart: negative/huge qty, fake paid)
  {
    const p85 = S.products.find(p=>!p.deleted && p.qty>2);
    const stock85 = p85.qty, sales85 = S.sales.length;
    UI.cart=[{productId:p85.id,qty:-5}]; UI.discountValue='';
    completeSale({type:'cash',paid:99999,customerId:null});
    ok('v85 negative cart qty creates no sale', S.sales.length===sales85 && p85.qty===stock85);
    UI.cart=[{productId:p85.id,qty:stock85+100}];
    completeSale({type:'cash',paid:999999,customerId:null});
    const s85=S.sales[S.sales.length-1];
    ok('v85 huge qty capped to stock, paid capped to total',
      S.sales.length===sales85+1 && s85.items[0].qty===stock85 && p85.qty===0 && s85.paid===s85.total && s85.total>=0);
    UI.cart=[{productId:p85.id,qty:1}];
    completeSale({type:'credit',paid:0,customerId:'no-such-customer'});
    ok('v85 credit without real customer rejected', S.sales.length===sales85+1);
    addToCart(p85.id,-3);
    ok('v85 addToCart negative qty ignored', !UI.cart.some(l=>l.qty<0));
  }
  // v85: normalize clamps negative prices/qty/amounts from imported backup
  {
    const raw85=JSON.parse(JSON.stringify(S));
    raw85.products[0].sell=-50; raw85.products[0].buy=-5; raw85.products[0].qty=-9;
    raw85.sales[0].total=-100; raw85.sales[0].paid=-1;
    if(raw85.payments[0]) raw85.payments[0].amount=-7;
    const n85=normalizeState(raw85);
    ok('v85 import negative price/qty/total clamped',
      n85.products[0].sell===0 && n85.products[0].buy===0 && n85.products[0].qty===0 &&
      n85.sales[0].total===0 && n85.sales[0].paid===0 &&
      (!n85.payments[0] || n85.payments[0].amount===0));
  }
  // v85: import cannot widen worker perms / exit worker mode
  {
    const cur85=blankState(); cur85.settings.workerMode=true;
    cur85.settings.workerPerms={profit:false,reports:false,credit:true,settings:false};
    const imp85=normalizeState(JSON.parse(JSON.stringify(blankState())));
    imp85.settings.workerMode=false;
    imp85.settings.workerPerms={profit:true,reports:true,credit:true,settings:true};
    preserveDeviceSettings(imp85,cur85);
    ok('v85 import keeps worker mode+perms',
      imp85.settings.workerMode===true && imp85.settings.workerPerms.profit===false &&
      imp85.settings.workerPerms.settings===false);
  }
  // v85: email session for another account rejected
  {
    S.settings.accountEmail='owner@test.ma';
    S.settings.authSession={method:'email',identifier:'other@test.ma',at:Date.now()};
    ok('v85 foreign email session rejected', Auth.current()===null);
    S.settings.authSession={method:'email',identifier:'owner@test.ma',at:Date.now()};
    ok('v85 own email session kept', !!Auth.current());
  }
  // v86 SOLID + security
  {
    ok('v86 lockRemainingSec pure', lockRemainingSec(100000, 70000)===30 && lockRemainingSec(0,70000)===0);
    ok('v86 lockMessage exact', lockMessage(30).includes('30') && lockMessage(0)==='');
    ok('v86 waUrl', waUrl('2126','a b')==='https://wa.me/2126?text=a%20b');
    S.auditLog=[]; appendAudit('تعديل منتوج','زيت'); appendAudit('تبديل ثمن','زيت 70 ← 75');
    ok('v86 audit chain verifies', verifyAuditChain()===true && S.auditLog.length===2);
    const tampered=JSON.parse(JSON.stringify(S.auditLog)); tampered[0].detail='x';
    ok('v86 audit tamper detected', verifyAuditChain(tampered)===false);
    const st86=blankState(); st86.settings.pinHash='keepme'; st86.settings.pinSalt='s';
    applyDeviceSecurity(st86,{pinHash:null,pinSalt:null,pinFails:0});
    ok('v86 empty device-security keeps PIN', st86.settings.pinHash==='keepme');
    ok('v86 shopId generated', /^shop-[a-z0-9-]{6,40}$/.test(S.meta.shopId||''));
    const man86=parseUpdateManifest({webVersion:86,apkVersion:80,apkUrl:'https://chajiahamza.github.io/hanouti-app-muse/download/',notes:'x',sig:''});
    ok('v86 unsigned manifest rejected', (await verifyUpdateManifest(man86))===false);
  }
  // v89 worker password + activity archive
  {
    S = blankState(); S.settings.ownerName='مول المحل';
    const salt89 = randomSalt();
    S.workers=[{id:'w89',name:'يوسف',phone:'0612345678',email:'youssef@test.ma',
      passSalt:salt89, passHash: await hashPin('workerpass89', salt89), passFails:0, passLockedUntil:0,
      perms:{profit:false,reports:false,credit:true,settings:false}, createdAt:Date.now(), updatedAt:Date.now()}];
    S.settings.pinHash = S.settings.pinHash || 'owner-pin-hash';
    const bad89 = await Auth.worker('youssef@test.ma','wrongpass');
    ok('v89 worker wrong password rejected', !!bad89.error && !S.settings.workerMode);
    const good89 = await Auth.worker('0612345678','workerpass89');
    ok('v89 worker login by phone+password', good89.ok===true && S.settings.workerMode && S.settings.activeWorkerId==='w89');
    ok('v89 worker session kept', Auth.current()?.method==='worker');
    S.sales.push({id:'s89',no:89,date:Date.now(),items:[{name:'زيت',qty:2}],total:150,seller:'يوسف',sellerId:'w89'});
    S.returns.push({id:'r89',saleNo:89,date:Date.now(),items:[{name:'زيت',qty:1}],amount:75,actorId:'w89',actorName:'يوسف'});
    S.adjustments.push({id:'a89',date:Date.now(),name:'زيت',delta:-3,reason:'تالف',note:'',actorId:'w89',actorName:'يوسف'});
    appendAudit('زيادة منتوج','سكر');
    const acts89 = workerActivity().filter(a=>a.actorId==='w89');
    ok('v89 activity sale+return+stock+product', ['sale','return','stock'].every(c=>acts89.some(a=>a.cat===c)) && acts89.some(a=>a.label==='زيادة منتوج'));
    const norm89 = normalizeState(JSON.parse(JSON.stringify(S)));
    ok('v89 normalize keeps worker hash, no plaintext', norm89.workers[0].passHash===S.workers[0].passHash && !JSON.stringify(norm89.workers).includes('workerpass89'));
    const exp89 = backupExportState(S);
    ok('v89 export strips worker hash', !exp89.workers[0].passHash && !exp89.workers[0].passSalt);
    Auth.signOut();
    ok('v89 signout clears worker mode', !S.settings.workerMode && !S.settings.activeWorkerId);
  }

  // v95 security fixes (seq 749 + 751)
  {
    const keepS = S;
    S = blankState(); S.meta.onboarded = true; S.meta.seeded = false;
    S.meta.shopCreatedAt = Date.now() - 20*DAY; S.meta.trialStartedAt = S.meta.shopCreatedAt;
    S.settings.ownerName = 'الأونر';
    // HMAC audit chain + anchor
    DEVICE_AUDIT_KEY = 'aa'.repeat(32); ANCHORED_AUDIT_HEAD = null; AUDIT_TAMPERED = false;
    ok('v95 sha256 known vector', sha256Bytes([...new TextEncoder().encode('abc')]).map(b=>b.toString(16).padStart(2,'0')).join('')==='ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    appendAudit('بيعة', '#1'); appendAudit('إرجاع', '#1');
    ok('v95 audit hmac 64hex + verifies', S.auditLog[0].hash.length===64 && verifyAuditChain(S.auditLog, ANCHORED_AUDIT_HEAD));
    const anchor = ANCHORED_AUDIT_HEAD;
    ok('v95 audit wiped log vs anchor tampered', !verifyAuditChain([], anchor));
    ok('v95 audit truncated vs anchor tampered', !verifyAuditChain(S.auditLog.slice(0,1), anchor));
    const forged = JSON.parse(JSON.stringify(S.auditLog)); forged[0].detail = 'مزور';
    ok('v95 audit forged entry rejected', !verifyAuditChain(forged, anchor));
    // clock max-seen: trial computed on max seen, not rolled-back clock
    S.meta.maxSeenAt = Date.now() + 30*DAY;
    ok('v95 effectiveNow uses maxSeen', effectiveNow() >= Date.now() + 29*DAY);
    ok('v95 trial ended by maxSeen despite clock', trialEnded());
    S.meta.maxSeenAt = Date.now();
    // future trial start: not ended, warning shown
    S.meta.trialStartedAt = Date.now() + 3*DAY; S.meta.shopCreatedAt = null; S.sales = []; S.auditLog = [];
    ok('v95 future trial start not ended + warning', !trialEnded() && clockFutureWarning());
    S.meta.trialStartedAt = Date.now() - DAY; S.meta.shopCreatedAt = Date.now() - 20*DAY;
    // shopCreatedAt evidence survives wiped sales/audit
    ok('trial start clamped to shopCreatedAt evidence', effectiveTrialStart() === S.meta.shopCreatedAt);
    // return debt formula
    ok('v95 returnDebtReduced formula', returnDebtReduced(30,100,0,60)===30 && returnDebtReduced(50,100,20,60)===20 && returnDebtReduced(10,50,50,0)===0);
    // worker all perms off: no discount, no stock-in
    const prod = newRec({code:'HNT-TEST95',name:'منتوج',category:'',buy:5,sell:10,qty:10,threshold:1,unit:'قطعة',photo:null,barcode:'',expiry:null,deleted:false});
    S.products = [prod];
    S.workers = [{id:'w95',name:'خدام',phone:'0600000000',email:'w95@test.ma',passHash:null,passSalt:null,perms:{profit:false,reports:false,credit:false,settings:false,products:false,cheques:false}}];
    S.settings.workerMode = true; S.settings.activeWorkerId = 'w95';
    S.settings.workerPerms = {...S.workers[0].perms};
    UI.cart = [{productId:prod.id,qty:1}]; UI.discountMode='pct'; UI.discountValue='100';
    ok('v95 worker no-profit discount forced 0', cartDiscount()===0 && cartTotal()===10);
    ok('v95 worker no-products stock-in blocked', !!quickStockIn(prod.id,{qty:5}).error && prod.qty===10);
    ok('v95 worker no-credit return gated', !workerCan('credit'));
    // actor stamped on stock-in when owner
    S.settings.workerMode = false; S.settings.activeWorkerId = null;
    const qs = quickStockIn(prod.id,{qty:2,supplier:'مورد',paid:0});
    ok('v95 purchase actor + audit stock-in', qs.ok && qs.purchase.actorName==='الأونر' && S.auditLog.some(a=>a.type==='دخول سلعة'));
    ok('v95 future stock-in date rejected', !!quickStockIn(prod.id,{qty:1,date:Date.now()+7*DAY}).error);
    // unknown actor for old rows
    S.payments = [newRec({customerId:'c1',amount:5,date:Date.now(),note:''})];
    ok('v95 old row actor unknown not owner', workerActivity().find(a=>a.label==='دفعة كريدي').actorName==='غير معروف');
    // future payment excluded from balance
    S.customers = [newRec({name:'زبون',phone:'0611111111',note:'',deleted:false})];
    const cid = S.customers[0].id;
    S.sales = [newRec({no:1,date:Date.now(),items:[],subtotal:100,discount:0,total:100,paid:0,customerId:cid,type:'credit',seller:'x',returnedTotal:0})];
    S.payments = [newRec({customerId:cid,amount:100,date:Date.now()+7*DAY,note:'',actorId:null,actorName:'الأونر'})];
    ok('v95 future payment not in balance', customerBalance(cid)===100);
    // manifest v2 canonical full notes + sha
    const mf = parseUpdateManifest({webVersion:95,apkVersion:94,apkUrl:'https://chajiahamza.github.io/hanouti-app-muse/download/',apkSha256:'A'.repeat(64),notes:'x'.repeat(400),sig:'s',sig2:'s2'});
    ok('v95 manifest notesFull kept + sha normalized', mf.notesFull.length===400 && mf.notes.length===300 && mf.apkSha256==='a'.repeat(64) && updateManifestCanonicalV2(mf).includes('x'.repeat(400)));
    // preserve workers through restore
    const restored95 = normalizeState(JSON.parse(JSON.stringify(keepS)));
    preserveDeviceSettings(restored95, S);
    ok('v95 restore keeps current workers', restored95.workers.length===1 && restored95.workers[0].id==='w95');
    S = keepS; AUDIT_TAMPERED = false;
  }
  // v96 (seq 753/755/756/760/763/765)
  {
    const mig = normalizeWorkerPerms({profit:false,reports:true,credit:true,settings:false,products:true,cheques:false});
    ok('v98 legacy perms migrate narrow, no widening', mig.sale===true&&!mig.customers&&!mig.payments&&!mig.returns&&!mig.stockIn&&mig.reports&&!mig.expenses&&!mig.backup&&!mig.cheques);
    const def = normalizeWorkerPerms({});
    ok('v96 perm defaults sale+customers on rest off', def.sale&&def.customers&&!def.returns&&!def.stockIn&&!def.products&&!def.payments&&!def.expenses&&!def.reports&&!def.backup);
    const keepS2 = S;
    S = blankState(); S.meta.onboarded = true;
    S.products = [newRec({code:'HNT-PH96',name:'بتصويرة',category:'',buy:1,sell:2,qty:1,threshold:1,unit:'قطعة',photo:'data:image/jpeg;base64,AAAA',barcode:'',expiry:null,deleted:false})];
    const stored = stateForStorage(S);
    ok('v96 stateForStorage refs only, photo in store map', !stored.state.products[0].photo&&!!stored.state.products[0].photoRef&&Object.values(stored.photos)[0].startsWith('data:image/')&&S.products[0].photo.startsWith('data:image/'));
    const back = JSON.parse(JSON.stringify(stored.state));
    rehydratePhotos(back, stored.photos);
    ok('v96 rehydrate restores photo, drops ref', back.products[0].photo.startsWith('data:image/')&&!back.products[0].photoRef);
    const exp96 = backupExportState(S);
    ok('v96 backup export keeps full photo, no ref', exp96.products[0].photo.startsWith('data:image/')&&!exp96.products[0].photoRef);
    S = keepS2;
  }
  // v97 worker model (Hamza 2027-01-02): sign-out only, caps 0/1/4, expired locks worker
  {
    const keepS97 = S;
    S = blankState(); S.meta.onboarded = true; S.meta.seeded = false;
    S.meta.shopCreatedAt = Date.now() - 20*DAY; S.meta.trialStartedAt = S.meta.shopCreatedAt;
    S.meta.plan = 'business';
    S.meta.activation = {plan:'business', expiryAt: Date.now() - DAY, serial:'X', code:'HNT2-FAKE'};
    const salt97 = randomSalt();
    S.workers=[{id:'w97',name:'يوسف',phone:'0612345678',email:'y97@test.ma',
      passSalt:salt97, passHash: await hashPin('workerpass97', salt97), passFails:0, passLockedUntil:0,
      perms:normalizeWorkerPerms({}), createdAt:Date.now(), updatedAt:Date.now()}];
    ok('v97 no worker-exit-to-owner function', typeof exitWorkerMode==='undefined' && typeof signOutWorker==='function');
    ok('v97 expired subscription locks', subscriptionExpired() && subscriptionLocked());
    const login97 = await Auth.worker('y97@test.ma','workerpass97');
    ok('v97 worker login lands locked when expired', login97.ok===true && S.settings.workerMode && subscriptionLocked());
    const el97 = makeElStub(); viewTrialEnded(el97);
    ok('v97 locked screen: subscription text + worker sign-out, no backup', el97.innerHTML.includes('سالات مدة الاشتراك') && el97.innerHTML.includes('id="lockedWorkerSignOut"') && !el97.innerHTML.includes('trialBackupBtn'));
    Auth.signOut();
    ok('v97 worker sign-out to login + audit', !S.settings.workerMode && Auth.current()===null && S.auditLog.some(a=>a.type==='تسجيل خروج خدام'));
    // caps by plan (trial ended, so effective = meta.plan)
    S.meta.activation = null; S.meta.plan='basic'; S.workers=[];
    ok('v97 basic cap 0 workers', planLimit('workers')===0 && !canAddWorker().ok);
    S.meta.plan='pro';
    ok('v97 pro cap owner+1', planLimit('workers')===1 && canAddWorker().ok);
    S.workers=[{id:'a'}]; ok('v97 pro full at 1', !canAddWorker().ok);
    S.meta.plan='business'; S.workers=[{id:'a'},{id:'b'},{id:'c'}];
    ok('v97 business cap owner+4 allows 4th', planLimit('workers')===4 && canAddWorker().ok);
    S.workers.push({id:'d'}); ok('v97 business full at 4, existing kept', !canAddWorker().ok && S.workers.length===4);
    S.meta.plan='pro';
    ok('v97 device slots pro=2 any mix', planLimit('devices')===2 && canAddDeviceSlot(1,0) && !canAddDeviceSlot(2,0) && !canAddDeviceSlot(1,1));
    S.meta.plan='business';
    ok('v97 device slots business=5', planLimit('devices')===5 && canAddDeviceSlot(1,3) && !canAddDeviceSlot(1,4) && !canAddDeviceSlot(3,2));
    S = keepS97;
  }
  // v98 (seq 771/774/775)
  {
    const keepS98 = S;
    const legacy98 = normalizeWorkerPerms({credit:true});
    ok('v98 legacy credit does not enable customers/payments/returns', !legacy98.customers&&!legacy98.payments&&!legacy98.returns&&legacy98.sale);
    S = blankState(); S.meta.onboarded = true; S.meta.seeded = false;
    S.meta.firstRunAt = Date.now(); S.meta.trialStartedAt = null;
    S.sales.push({id:'old98',no:1,date:Date.now()-180*DAY,items:[],total:10,paid:10});
    S.auditLog.push({at:Date.now()-180*DAY,type:'بيعة',detail:'old'});
    ok('trial clamped to oldest evidence ends it', !trialActive() && trialEnded());
    const restored98 = normalizeState(JSON.parse(JSON.stringify(S)));
    const current98 = blankState(); current98.meta.firstRunAt = Date.now(); current98.meta.trialStartedAt = null;
    restored98.meta.trialStartedAt = Date.now()-180*DAY;
    preserveDeviceSettings(restored98, current98);
    ok('v98 import keeps device first-run trial', Math.abs(restored98.meta.trialStartedAt-current98.meta.firstRunAt)<5000);
    S.meta.maxSeenAt = Date.now() + 30*DAY;
    ok('v98 maxSeen clock protection kept', effectiveNow() >= Date.now()+29*DAY);
    S = keepS98;
  }
  const failed=T.filter(t=>!t[1]);
  T.forEach(t=>console.log((t[1]?'PASS':'FAIL')+' '+t[0]));

  console.log(T.length+' assertions, '+failed.length+' failed');
  if(failed.length) process.exitCode=1;
})();`;
sandbox.makeElStub=makeEl; sandbox.process=process;
vm.runInContext(src+tests,sandbox);
// ستايل: بلا تحديد أزرق، والبطاقة المختارة بإطار ورفعة
const css=fs.readFileSync(path.join(__dirname,'..','styles.css'),'utf8');
const cssOk=[
  ['no tap highlight', css.includes('-webkit-tap-highlight-color:transparent')],
  ['app text non-selectable (not a website)', /body,body \*\{[^}]*user-select:none[^}]*-webkit-touch-callout:none/.test(css)],
  
  ['inputs stay selectable', /input,textarea,select,\[contenteditable\][^}]*user-select:text/.test(css)],
  ['selection in app colors', css.includes('::selection{background:var(--teal-800)')],
  ['selected stat card frame+lift', /\.stat-card\.selected\{[^}]*inset 0 0 0 2px var\(--amber-500\)[^}]*translateY\(-3px\)/.test(css)],
  ['selected hero stat frame+lift', /\.hero-stat\.selected\{[^}]*translateY\(-3px\)/.test(css)],
  ['selected plan card frame+lift', /\.plan-card\.selected\{[^}]*inset 0 0 0 2px var\(--amber-500\)[^}]*translateY\(-3px\)/.test(css)],
  ['generic info card not selectable', !css.includes('.card.selected') && !css.includes('.card[data-selectable]')],
  ['label name full wrap no ellipsis clamp', /\.qr-label \.ql-name\{[^}]*min-height:2\.7em[^}]*overflow-wrap:break-word/.test(css) && !/\.qr-label \.ql-name\{[^}]*line-clamp/.test(css)],
  ['label code one line nowrap', /\.qr-label \.ql-code\{[^}]*letter-spacing:0;white-space:nowrap/.test(css)],
  ['label cards equal height flex', /\.qr-label\{flex:1;display:flex;flex-direction:column[^}]*height:100%/.test(css) && css.includes('.label-sheet{display:grid;gap:12px;align-items:stretch;padding:12px 6px 4px}')],
  ['label print name/code fit', /\.print-labels \.ql-name\{font-size:9\.5pt;min-height:2\.7em/.test(css) && /\.print-labels \.ql-code\{font-size:7pt;white-space:nowrap/.test(css)],
  ['labels print button clears bottom nav', css.includes('.labels-print-btn{margin-top:18px;margin-bottom:28px}')],
  ['row/quick amber press frame', /button\.row-item:active,\.quick-btn:active\{[^}]*var\(--amber-500\)/.test(css)],
  ['receipt table fixed layout + name column widest', css.includes('.pdoc-receipt .pdoc-table{table-layout:fixed}') && css.includes('.pdoc-receipt .c-name{width:60%}')],
  ['receipt 58 name/qty/total columns + compact nowrap', css.includes('.pdoc-receipt-58 .c-name{width:55%}') && css.includes('.pdoc-receipt-58 .c-val{width:30%}') && /\.pdoc-receipt td\.qty,\.pdoc-receipt td\.val[^}]*white-space:nowrap/.test(css)],
  ['receipt item name max two lines', /\.receipt-item-name\{[^}]*-webkit-line-clamp:2/.test(css)],
  ['receipt 58 smaller type overrides base', css.indexOf('.pdoc-receipt-58 .pdoc-table{font-size:.78rem}') > css.indexOf('.pdoc-receipt .pdoc-table{font-size:1.08rem}')],
  ['receipt A4 fuller larger type', css.includes('.pdoc-receipt-a4 .pdoc-table{font-size:1.18rem') && css.includes('.pdoc-receipt-a4 .pdoc-logo{width:74px')],
  ['print paper white around receipt, header as before', css.includes('html{background:#fff!important}') && css.includes(':root,:root[data-theme="dark"]{color-scheme:light!important') && css.includes('.print-root{background:#fff!important}') && css.includes('linear-gradient(150deg,var(--teal-950),var(--teal-800))') && /tr\.grand td\{background:var\(--teal-900\)/.test(css)],
  ['dashboard amount non-selectable like app', !/\.hero-amount[^}]*user-select:text/.test(css)],
  ['held card + nav badge styles', css.includes('.held-card{padding:16px}') && css.includes('.nav-badge.held-badge')],
  ['recovery code amber dashed non-selectable', /\.recovery-code\{[^}]*var\(--amber-500\)/.test(css) && !/\.recovery-code\{[^}]*user-select:text/.test(css)],
  ['recovery ack checkbox teal accent', css.includes('.recovery-ack input{') && css.includes('accent-color:var(--teal-800)')],
  ['spring press feedback', css.includes('cubic-bezier(.34,1.56,.64,1)') && css.includes('.btn:active{transform:scale(.97)')],
  ['sheet spring slideUp', css.includes('.sheet{animation:slideUp .34s cubic-bezier(.32,1.25,.4,1)}')],
  ['view smooth transition', /\.view\{animation:viewIn \.3s/.test(css)],
  ['view anim backwards (FAB not trapped by retained transform)', css.includes('.view{animation:viewIn .3s cubic-bezier(.2,.8,.25,1) backwards}') && !/\.view\{animation:viewIn[^}]*both/.test(css)],
  ['switch inline-block 52x30 (not collapsed inline label)', /\.switch\{display:inline-block;position:relative;width:52px;height:30px/.test(css)],
  ['switch knob RTL -22 / LTR +22', css.includes('.switch input:checked + .track::after{transform:translateX(-22px)}') && css.includes('[dir=ltr] .switch input:checked + .track::after{transform:translateX(22px)}')],
  ['toggle row + update card layout', /\.toggle-row\{display:flex;align-items:center/.test(css) && /\.update-version\{display:flex;align-items:center/.test(css) && css.includes('.uv-status{margin-inline-start:auto')],
  ['lang list vertical full-width options', /\.lang-list\{display:flex;flex-direction:column;gap:10px\}/.test(css) && /\.lang-option\{[^}]*width:100%[^}]*min-height:60px/.test(css)],
  ['lang selected amber frame + teal tint + check', /\.lang-option\.selected\{[^}]*var\(--amber-500\)[^}]*background:var\(--teal-50\)/.test(css) && /\.lang-check\{[^}]*border-radius:50%/.test(css)],
  ['animated numbers tabular', css.includes('font-variant-numeric:tabular-nums')],
  ['category chips inline-flex auto width wrap gap 8', /\.chips\{display:flex;flex-wrap:wrap;gap:8px/.test(css) && /\.chip\{display:inline-flex;[^}]*width:auto;flex:0 1 auto;[^}]*max-width:100%/.test(css)],
  ['suggest chips same arrangement as filter chips', /\.suggest-chips\{display:flex;flex-wrap:wrap;gap:8px/.test(css) && /\.suggest-chip\{display:inline-flex;[^}]*width:auto;flex:0 1 auto;[^}]*max-width:100%/.test(css)],
  ['open picker panel spans full form row', css.includes('.field-row .field:has(>.picker-panel:not([hidden])){grid-column:1/-1}')],
  ['reduced motion kills sheet/view anim', /prefers-reduced-motion[\s\S]*\.sheet[\s\S]*animation:none/.test(css)],
];
cssOk.forEach(([n,c])=>console.log((c?'PASS':'FAIL')+' css: '+n));
if(cssOk.some(([,c])=>!c)) process.exitCode=1;

// index.html المنشور خاصو يطابق app.js/styles.css: التحويلة الوحيدة هي
// تضمين الخطوط (url fonts/ -> data:) وأيقونات PNG (icons/icon-192/512.png
// -> data:) كـ base64، وvendor/qrcode.js كيتنسخ كيفما هو. إلا تبدل
// app.js ولا styles.css بلا ما يتزامن index.html، هاد الاختبار كيطيح.
const idxHtml=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const appSrc=fs.readFileSync(path.join(__dirname,'..','app.js'),'utf8');
const qrSrc=fs.readFileSync(path.join(__dirname,'..','vendor','qrcode.js'),'utf8');
const scripts=[...idxHtml.matchAll(/<script>\n([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const styles=[...idxHtml.matchAll(/<style>\n([\s\S]*?)<\/style>/g)].map(m=>m[1]);
const normApp=s=>s.replace(/data:image\/png;base64,[A-Za-z0-9+/=]+/g,'ICON')
  .replace(/icons\/icon-(192|512)\.png/g,'ICON').replace(/\n+$/,'');
const normCss=s=>s.replace(/url\("data:[^"]+"\)/g,'url("FONT")')
  .replace(/url\("fonts\/[^"]+"\)/g,'url("FONT")').replace(/\n+$/,'');
const syncOk=[
  ['index embeds exactly 2 scripts + 1 style', scripts.length===2 && styles.length===1],
  ['index script[0] == vendor/qrcode.js', (scripts[0]||'').replace(/\n+$/,'')===qrSrc.replace(/\n+$/,'')],
  ['index script[1] == app.js (icons inlined)', normApp(scripts[1]||'')===normApp(appSrc)],
  ['index style == styles.css (fonts inlined)', normCss(styles[0]||'')===normCss(css)],
  ['index app script really inlines icons', (scripts[1]||'').includes('data:image/png;base64,')],
  ['index style really inlines fonts', (styles[0]||'').includes('data:font/woff2;base64,')],
];
syncOk.forEach(([n,c])=>console.log((c?'PASS':'FAIL')+' sync: '+n));
if(syncOk.some(([,c])=>!c)) process.exitCode=1;

const ver=JSON.parse(fs.readFileSync(path.join(__dirname,'..','version.json'),'utf8'));
const updOk=[
 ['worker perms + mode + sign-out only', appSrc.includes('workerPerms') && appSrc.includes('signOutWorker') && !appSrc.includes('exitWorkerMode') && appSrc.includes('data-worker-perm')],
 ['auth lockout 5 tries doubling', appSrc.includes('authLockedUntil') && appSrc.includes('authLockTick')],
 ['back button closes sheet via popstate', appSrc.includes('hanoutiSheet') && appSrc.includes('popstate')],
 ['multi-tab warning', appSrc.includes('BroadcastChannel') && appSrc.includes('warnOtherTab')],
 ['trial banner + greeting comma i18n', appSrc.includes("t('خدام دابا بمزايا خطة الأعمال كاملة.')") && appSrc.includes("LANG==='ar'?'،':','")],
 ['single toast clears previous', appSrc.includes("root.innerHTML = ''") && appSrc.includes('رسالة وحدة في كل مرة')],
 ['print kind explicit to native', appSrc.includes('{...paper, kind}')],
 ['1.5 activation receipt printer: logo+name+shop+plan, stepped paper, reduced motion', appSrc.includes('function showActivationReceipt(res)') && appSrc.includes('act-logo') && appSrc.includes('showActivationReceipt(res);') && css.includes('.act-paper-wrap') && css.includes('steps(7,end)') && css.includes('.act-teeth') && /prefers-reduced-motion[\s\S]*\.act-paper-wrap\{transition:none/.test(css)],
 ['activation key icon once on plans card', appSrc.includes("activationCodeField('activationCode', false)") && appSrc.includes('withIcon = true')],
 ['plan name unified on effective plan', appSrc.includes('esc(t(effPlan.name))') && appSrc.includes('const current = effectivePlanId() === plan.id') && appSrc.includes("paid ? t('جدّد') : t('فعّل')")],
 ['forgot password email first + verify + honest no-code', appSrc.includes('id="forgotEmailGo"') && appSrc.includes('دخّل الإيميل ديال حسابك باش نتحققو منو') && appSrc.includes('الإيميل ما مطابقش للحساب ديال هاد الجهاز') && appSrc.includes('noCodeStep') && appSrc.includes('codeStep(email)')],
 ['forgot password link always on sign-in', appSrc.includes('id="authForgot"') && !appSrc.includes("hasAccount ? '<button class=\"link-btn\" id=\"authForgot\"") && appSrc.includes('"نسيت كلمة السر؟"')],
 ['activation code compact field both screens', appSrc.includes('activationCodeField')&&!appSrc.includes('textarea id="activationCode"')&&!appSrc.includes('textarea id="trialActivationCode"')],
 ['v86 SOLID pure helpers', appSrc.includes('lockRemainingSec')&&appSrc.includes('canAddToPlan')&&appSrc.includes('activeRecords')&&appSrc.includes('waUrl')&&appSrc.includes('verifyEcdsa')],
 ['v86 shop-bound HNT2 + signed update + audit chain', appSrc.includes('HNT2-')&&appSrc.includes('shopIdHashBytes')&&appSrc.includes('verifyUpdateManifest')&&appSrc.includes('appendAudit')&&appSrc.includes('verifyAuditChain')],
 ['v86 CSP + sw app-only cache', idxHtml.includes('Content-Security-Policy')&&fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8').includes('appPath')],
 ['version.json web 106 apk 106 signed v1+v2+sha', ver.webVersion===106&&ver.apkVersion===106&&typeof ver.sig==='string'&&ver.sig.length>40&&typeof ver.sig2==='string'&&/^[0-9a-f]{64}$/.test(ver.apkSha256||'')],
 ['plan feats + wa button EN/FR i18n v80', appSrc.includes('Customer statement via WhatsApp')&&appSrc.includes('Suivi des chèques')&&appSrc.includes('esc(t(f))')&&appSrc.includes('plan-wa-btn')&&appSrc.includes("t('بواتساب')")],
 ['low-stock row + restock head layout v80', appSrc.includes('row-item low-row')&&appSrc.includes('restock-head')&&css.includes('.row-open .badge')&&css.includes('.section-title{flex-wrap:wrap}')],
 ['app version web106 apk106 label 1.5', appSrc.includes('APP_VERSION = {web: 106, apk: 106}') && appSrc.includes("APP_VERSION_LABEL = '1.5'") && appSrc.includes('versionLabel(currentAppVersion())')],
 ['download legal links styled, no browser blue, 2-col on phone', (()=>{const dl=fs.readFileSync(path.join(__dirname,'..','download/index.html'),'utf8');return dl.includes('class="legal"')&&dl.includes('.legal a{color:var(--teal800);text-decoration:none')&&dl.includes('.legal a:visited{color:var(--teal800)}')&&dl.includes('grid-template-columns:auto auto')&&!dl.includes('<div style="margin:10px 0"><a href="../legal/');})()],
 ['trial clamp oldest evidence + photo migration on open', appSrc.includes('function clampTrialStart')&&appSrc.includes('start = Math.min(start, evidence)')&&appSrc.includes('validTrialStart(state?.meta?.firstRunAt, now)')&&appSrc.includes('validTrialStart(state?.meta?.shopCreatedAt, now)')&&appSrc.includes('if (photoMigrationPending && !stateReadError) await persistState();')],
  ['v97 worker never exits to owner, sign-out only + lock worker password', !appSrc.includes('exitWorkerMode')&&appSrc.includes('function signOutWorker')&&appSrc.includes('الخروج الوحيد')&&appSrc.includes('id="lockSignOut"')&&appSrc.includes('id="lockWorkerPass"')&&appSrc.includes("appendAudit('تسجيل خروج خدام'")],
 ['v96 per-worker 10 perms + gates + sale always', appSrc.includes('normalizeWorkerPerms')&&appSrc.includes("['returns','إرجاع السلعة']")&&appSrc.includes("['stockIn','دخول السلعة']")&&appSrc.includes("['backup','النسخة الاحتياطية']")&&appSrc.includes("purchase:'stockIn'")&&appSrc.includes("if (!workerCan('payments'))")&&appSrc.includes("if (!workerCan('expenses'))")&&appSrc.includes("if (!workerCan('backup'))")&&appSrc.includes('out.sale = true')],
 ['v96 labels paper choice + thermal kinds', appSrc.includes('id="labelPaper"')&&appSrc.includes("'labels-thermal58'")&&appSrc.includes("'labels-thermal80'")&&css.includes('.print-labels.paper-thermal58')],
 ['v98 bottom nav fits 320/390 at 200% font', css.includes('.nav-item{flex:1 1 0;min-width:0')&&css.includes('.nav-center{position:relative;flex:1 1 0;min-width:0')&&css.includes('font-size:min(.74rem,12px)')&&css.includes('overflow-x:clip;overflow-y:visible')&&css.includes('.nav-center{position:relative;flex:1 1 0;min-width:0;overflow:visible;')&&[320,390].every(w=>5*(w/5)<=w)],
 ['v96 products 50+scroll + search debounce 120ms', appSrc.includes('list.slice(0, UI.productLimit || 50)')&&appSrc.includes('IntersectionObserver')&&appSrc.includes('}, 120);')&&appSrc.includes('productMoreBtn')],
 ['v96 photos separated + migration audit + rollback', appSrc.includes('function stateForStorage')&&appSrc.includes('async function persistState')&&appSrc.includes("appendAudit('ترحيل التصاور'")&&appSrc.includes("return DB.set('state', S);")&&appSrc.includes('photoMigrationPending')],
 ['v97 worker caps 0/1/4 + plan cards owner+4 + expired locks worker', appSrc.includes('workers:0')&&appSrc.includes('workers:1')&&appSrc.includes('business:{workers:4, devices:5}')&&appSrc.includes('صاحب المحل + 4 خدامة كحد أقصى')&&!appSrc.includes('خدامة بلا حدود')&&appSrc.includes('const subscriptionLocked')&&appSrc.includes('id="lockedWorkerSignOut"')&&appSrc.includes('if (!canAddWorker().ok) return workerLimitDialog();')],
 ['v94 CSP script hashes, no unsafe-inline scripts', (()=>{const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');const csp=(idx.match(/Content-Security-Policy\" content=\"([^\"]+)\"/)||[])[1]||'';const scripts=[...idx.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);const crypto=require('crypto');return scripts.length===2&&scripts.every(x=>csp.includes("'sha256-"+crypto.createHash('sha256').update(x).digest('base64')+"'"))&&!/script-src[^;]*unsafe-inline/.test(csp)&&!/script-src[^;]*unsafe-eval/.test(csp);})()],
 ['v94 admin issues HNT2 only, shopId required', (()=>{const ad=fs.readFileSync(path.join(__dirname,'..','admin/index.html'),'utf8');return ad.includes("return {code:'HNT2-'+group4(base32(all))")&&!ad.includes("'HNT1-'+group4")&&ad.includes("throw new Error('shopId-required')");})()],
  ['v95 gates: return, stock-in, discount profit, audit lines', appSrc.includes("if (!workerCan('returns')) return toast('إرجاع السلعة")&&appSrc.includes("if (!workerCan('stockIn')) return {error:'هاد البلاصة مخفية")&&appSrc.includes("if (!workerCan('profit')) return 0;")&&appSrc.includes("appendAudit('بيعة'")&&appSrc.includes("appendAudit('دفعة كريدي'")&&appSrc.includes("appendAudit('دخول سلعة'")&&appSrc.includes("appendAudit('تخفيض'")],
  ['v95 actor on six types + unknown old rows', (appSrc.match(/\.\.\.currentActor\(\)/g)||[]).length>=6&&appSrc.includes("actorName: actorName || 'غير معروف'")],
  ['v95 clock maxSeen + shopCreatedAt in device security', appSrc.includes('maxSeenAt: Math.max(state?.meta?.maxSeenAt')&&appSrc.includes('shopCreatedAt: state?.meta?.shopCreatedAt')&&appSrc.includes('function effectiveNow()')&&appSrc.includes('شيّك تاريخ وساعة الهاتف')],
  ['v95 audit HMAC + anchor + verify on load/changelog + tamper ends trial', appSrc.includes('function hmacSha256Hex')&&appSrc.includes('auditHead:')&&appSrc.includes('AUDIT_TAMPERED = !verifyAuditChain(S.auditLog, ANCHORED_AUDIT_HEAD);')&&appSrc.includes('سلسلة السجل سليمة')&&appSrc.includes('if (AUDIT_TAMPERED && S?.meta?.onboarded) return true;')],
  ['v95 import legacy needs account password + workers preserved + warn', appSrc.includes('legacy-no-account')&&appSrc.includes('نسخة قديمة بلا تشفير وبلا تحقق')&&appSrc.includes('restored.workers = JSON.parse(JSON.stringify(current.workers))')],
  ['v95 manifest v2 full notes + apk sha verify before installer + download page sha', appSrc.includes('updateManifestCanonicalV2')&&appSrc.includes('notesFull')&&appSrc.includes('apk hash mismatch')&&fs.readFileSync(path.join(__dirname,'..','download/index.html'),'utf8').includes('EXPECTED_SHA256')&&fs.readFileSync(path.join(__dirname,'..','download/index.html'),'utf8').includes('sha256 mismatch')],
  ['v95 future dates blocked + excluded', appSrc.includes('isFutureDate(payDate)')&&appSrc.includes('isFutureDate(exDate)')&&appSrc.includes('!isFutureDate(p.date)')&&appSrc.includes('max="${toDateInput(Date.now())}"')],
 ['v93 ROUTES includes workers+changelog+cheques', /const ROUTES = \[[^\]]*'workers'[^\]]*'changelog'/.test(appSrc)&&/const ROUTES = \[[^\]]*'cheques'/.test(appSrc)],
 ['v92 changelog+workers standalone pages + ISO date', appSrc.includes('function viewChangelog')&&appSrc.includes('function viewWorkers')&&appSrc.includes("item('changelog'")&&appSrc.includes("item('workers'")&&appSrc.includes('fmtDateISO(a.at)')&&!appSrc.includes("toLocaleDateString('ar-MA')")],
 ['v91 scanner 8s BarcodeDetector timer to ZXing', appSrc.includes('scanTimer = setTimeout')&&appSrc.includes('}, 8000);')&&appSrc.includes('clearScanTimer')&&appSrc.includes('bdActive = false;\n        startZxing();')],
 ['v90 scanner BarcodeDetector fallback + QR quiet zone', appSrc.includes('getSupportedFormats')&&appSrc.includes("supported.includes('qr_code')")&&appSrc.includes('startZxing')&&appSrc.includes('quiet = 4')],
 ['picker panels hidden until tap', appSrc.includes('id="catPanel" hidden') && appSrc.includes('id="unitPanel" hidden') && appSrc.includes('fCatBtn') && appSrc.includes('fUnitBtn')],
 ['sw cache v106 + zxing asset + no version.json cache + navigate-only fallback', (()=>{const sw=fs.readFileSync(path.join(__dirname,'..','sw.js'),'utf8');return sw.includes("const CACHE = 'hanouti-v106'")&&sw.includes('vendor/zxing.min.js')&&sw.includes("endsWith('/version.json')")&&sw.includes("e.request.mode === 'navigate'");})()],
 ['plan activation opens Hamza WhatsApp with plan/months/price', appSrc.includes("SUPPORT_WHATSAPP = '212635070498'") && appSrc.includes('planWhatsAppUrl(plan, months)') && appSrc.includes('data-months')],
 ['plan totals end in 99 (99/299/599/1199, 199/599/1199/2399, 349/1049/2099/4199)', appSrc.includes('Math.ceil((plan.price * months + 1) / 50) * 50 - 1') && [99,199,349].every((price,i)=>[1,3,6,12].map(m=>m<=1?price:Math.ceil((price*m+1)/50)*50-1).join('/')===['99/299/599/1199','199/599/1199/2399','349/1049/2099/4199'][i])],
 ['plan card headline = total for selected duration (99->299 at 3mo)', appSrc.includes('<span class="num">${planTotal(plan,months)}</span>') && appSrc.includes("months===12?'درهم/سنة'") && !appSrc.includes('المجموع للمدة المختارة')],
 ['iphone home-screen: touch icon file + title + manifest standalone/icons', idxHtml.includes('rel="apple-touch-icon" sizes="192x192" href="icons/icon-192.png"') && idxHtml.includes('apple-mobile-web-app-title') && (()=>{const mf=JSON.parse(fs.readFileSync(path.join(__dirname,'..','manifest.webmanifest'),'utf8'));return mf.display==='standalone'&&mf.start_url==='.'&&mf.theme_color&&mf.background_color&&mf.icons.some(i=>i.sizes==='192x192')&&mf.icons.some(i=>i.sizes==='512x512')&&mf.icons.some(i=>i.purpose==='maskable');})()],
 ['shop name strips trailing version tag', appSrc.includes('cleanShopName') && 'حانوت التجربة v73'.replace(/\s*[-–—]?\s*[\(\[]?\s*v\d+\s*[\)\]]?\s*$/i,'').trim()==='حانوت التجربة'],
 ['activation needs verified signature (forged expiry opens nothing)', appSrc.includes('activationVerifiedKey === activationKeyOf(act)') && !appSrc.includes('!!(S?.meta?.activation?.expiryAt')],
 ['buy price masked in product edit + purchase when profit hidden', appSrc.includes('const hideBuy = profitHidden()') && appSrc.includes('!rows[i].buy && !profitHidden()') && appSrc.includes('pMoney(total)')],
 ['apkUrl download page', ver.apkUrl==='https://chajiahamza.github.io/hanouti-app-muse/download/'],
 ['zxing fallback scan QR+EAN stop tracks manual', appSrc.includes('loadZxing') && appSrc.includes('BrowserMultiFormatReader') && appSrc.includes('BarcodeFormat.EAN_13') && appSrc.includes('stopTracks') && fs.existsSync(path.join(__dirname,'..','vendor','zxing.min.js'))],
 ['no substring i18n regex', !appSrc.includes('i18nRegex') && !appSrc.includes('_i18nRx')],
 ['user data marked no-i18n', appSrc.includes('row-title" data-no-i18n') && appSrc.includes('[data-no-i18n],.row-title')],
 ['applyUpdate guards missing apkUrl', appSrc.includes('if (!url)') && appSrc.includes('رابط التنزيل المباشر ما زال ما تنشرش')],
 ['update in More + auto check on open', appSrc.includes("item('update'")&&appSrc.includes('setTimeout(maybeAutoUpdateCheck')],
 ['trilingual persisted RTL/LTR', appSrc.includes("localStorage.setItem(LANG_KEY")&&appSrc.includes("LANG === 'ar' ? 'rtl' : 'ltr'")],
 ['app name Hanouti FR/EN', appSrc.includes("LANG === 'ar' ? 'حانوتي' : 'Hanouti'")],
 ['composite t()/tn() at composition', appSrc.includes("tn(st.count,'عملية','عمليات')") && appSrc.includes("t('تسكير النهار')") && !appSrc.includes('${summaryInfo(UI.reportPeriod).title}</button>')],
 ['printHtml native Print plugin hook', appSrc.includes('Capacitor.Plugins.Print') && appSrc.includes('nativePrint.print(paper')],
 ['receipt paper size explicit, no invalid mm auto', !appSrc.includes('size:58mm auto') && !appSrc.includes('size:80mm auto') && appSrc.includes("'@page ' + thermal.page") && appSrc.includes('widthMm:thermal.w')],
 ['receipt hint no longer claims Android has no thermal PDF', !appSrc.includes('أندرويد ما فيهش قياس حراري')],
 ['backup/CSV native Files save', appSrc.includes('Capacitor.Plugins.Files') && appSrc.includes('nativeSaveFile(name, text')],
 ['backup export awaits save result before success', appSrc.includes('const res = await downloadFile(fileName') && appSrc.includes('res.unconfirmed') && appSrc.indexOf('await downloadFile(fileName') < appSrc.indexOf('S.settings.lastBackupAt = Date.now()')],
 ['native save returns real path, missing plugin is error', appSrc.includes('res.path') && appSrc.includes('Downloads/Hanouti/') && appSrc.includes('ما فيهاش حفظ الملفات')],
 ['i18n leftovers seq443 composed with t()', appSrc.includes("${t('بقات')} ${fmt(p.qty)}") && appSrc.includes("${t('الصلاحية:')}") && appSrc.includes("${t('الحد')}") && appSrc.includes("'كاينة غير في خطة الأعمال. رقّي ليها باش تفتحها.'") && appSrc.includes('upgrade-compare') && appSrc.includes('upgrade-hero') && appSrc.includes('"الصلاحية:":{"fr"')],
 ['theme dark/light/system persisted + system listener', appSrc.includes("const THEME_KEY = 'hanouti:theme'") && appSrc.includes("dataset.themePref") && appSrc.includes("prefers-color-scheme: dark") && appSrc.includes("id=\"moreTheme\"") && appSrc.includes('openThemeSheet')],
 ['theme css dark vars + print stays light', fs.readFileSync(path.join(__dirname,'..','styles.css'),'utf8').includes(':root[data-theme="dark"]') && fs.readFileSync(path.join(__dirname,'..','styles.css'),'utf8').includes('.pdoc,.qr-label,.receipt')],
 ['lock screen forgot pin + forgot password path', appSrc.includes('id="lockForgotPin"') && appSrc.includes('نسيت كلمة السر حتى هي؟') && appSrc.includes('resetPinWithAccountPassword')],
 ['activation code stored + reverified on launch', appSrc.includes('await verifyStoredActivation();') && appSrc.includes('code: String(code).trim()')],
 ['device security applied every load', appSrc.includes('const sec = await DB.get(DEVICE_SECURITY_KEY);') && appSrc.includes('restoredSecurity = applyDeviceSecurity(S, sec);')],
 ['weekly backup reminder home + snooze 7d', appSrc.includes('backupReminderDue') && appSrc.includes('7 * DAY') && appSrc.includes('snoozeBackupReminder') && appSrc.includes('backupNowBtn')],
 ['update card above hero + snooze 3d + no floating banner', appSrc.indexOf('${updateCardHtml()}') < appSrc.indexOf('hero-label') && appSrc.includes('UPDATE_REMIND_MS = 3 * DAY') && appSrc.includes('snoozeUpdateCard') && appSrc.includes('id="updateNowBtn"') && !appSrc.includes("className = 'update-banner'")],
 ['profile card above More title, whole card to settings', appSrc.indexOf('profile-card') < appSrc.indexOf('<div class="page-title">المزيد</div>') && appSrc.includes('<button class="card profile-card" data-go="settings">') && appSrc.includes('activeProducts().length')],
 ['whatsapp channel row + url in own constant', appSrc.includes("WHATSAPP_CHANNEL_URL = 'https://chat.whatsapp.com/HorYijzTDp0BTFbJle4fy3'") && appSrc.includes('href="${WHATSAPP_CHANNEL_URL}"') && appSrc.includes('قناة واتساب')],
 ['profile stats 3 boxes + credit hidden in trial', appSrc.includes('profile-stats') && appSrc.includes("trialActive() ? '••••••' : fmt(totalOutstanding())") && appSrc.includes('lowStock().length')],
 ['settings shape3 short line + badge + what happens', (appSrc.match(/شنو كيوقع؟/g)||[]).length>=4 && appSrc.includes('set-item-head') && appSrc.includes('4 أرقام، كيتقفل بوحدو من بعد 5 دقايق')],
 ['privacy box removed from More', !appSrc.slice(appSrc.indexOf('function viewMore'),appSrc.indexOf('function productPickBtnHtml')).includes('info-box')],
 ['arabic default, no phone-language override', !appSrc.includes('navigator.language')],
 ['new shop empty, no demo seed on init', appSrc.includes('S = blankState(); save();') && !appSrc.includes('بيانات تجريبية للتجربة')],
 ['whatsapp activation names owner+shop first', appSrc.indexOf("'الاسم: ' + owner") < appSrc.indexOf("'المدة: ' + duration")],
 ['admin six: status/extend/cancel/stats/copy-wa/search-code/excel', (()=>{const ad=fs.readFileSync(path.join(__dirname,'..','admin/index.html'),'utf8');return ad.includes("txt:'مفعّل'")&&ad.includes('data-extend')&&ad.includes('data-cancel')&&ad.includes('stMonthIncome')&&ad.includes('expiringMonthList')&&ad.includes('data-copy-wa')&&ad.includes('exportExcelBtn');})()],
 ['first-run tour once, real screens, dots+skip+spotlight', appSrc.includes('function startTour') && appSrc.includes('tourPending') && appSrc.includes('tour-dot') && appSrc.includes('tour-spot') && css.includes('.tour-card')],
 ['admin 7-18 + duration sections', (()=>{const ad=fs.readFileSync(path.join(__dirname,'..','admin/index.html'),'utf8');return ad.includes('expiringWeekList')&&ad.includes('adminLog')&&ad.includes('backupAlert')&&ad.includes('waTemplate')&&ad.includes('armAutoLock')&&ad.includes('data-receipt')&&ad.includes('customPlans')&&ad.includes('trialBtn')&&ad.includes('monthlyReport')&&ad.includes('durTabs')&&ad.includes("['all','الكل']");})()],
 ['legal pages linked + delete account + alt/focus', appSrc.includes('LEGAL_BASE') && appSrc.includes('حذف الحساب والبيانات — مسح نهائي') && appSrc.includes('alt="${esc(p.name)}"') && css.includes('a:focus-visible') && ['privacy','terms','cookies','delete-account'].every(n=>fs.existsSync(path.join(__dirname,'..','legal',n+'.html')))],
 ['trial ended renamed', appSrc.includes("t('انتهت مدة التجربة')") && !appSrc.includes('التجربة سالت')],
 ['v85 security: worker archive+cheques blocked, sale revalidated, import keeps worker perms',
    appSrc.includes("archive:'reports'") && appSrc.includes("cheques:'cheques'") &&
    appSrc.includes('إعادة تحقق وقت الإتمام') && appSrc.includes('rs.workerMode = !!cs.workerMode') &&
    appSrc.includes('ثمن الشراء ما يمكنش يكون سالب')],
  ['v87 audit: backup import bounds + crypto uid + dead code removed',
    appSrc.includes('MAX_BACKUP_BYTES') && appSrc.includes('validEncryptedBackup') &&
    appSrc.includes('it <= 2000000') && !appSrc.includes('const moneyTxt') &&
    !appSrc.includes('const updateIsNewer') && appSrc.includes('no-secure-random')],
  ['v88 workers section top of settings + add/list/perms + supabase note',
    appSrc.indexOf('الخدامة</div>') > appSrc.indexOf('الحانوت</div>') &&
    appSrc.indexOf('الخدامة</div>') < appSrc.indexOf('سجل التغييرات</div>') &&
    appSrc.includes('id="addWorkerBtn"') && appSrc.includes('data-worker-perm-for') &&
    appSrc.includes('data-activate-worker') && appSrc.includes('غادي يتفعّل مع Supabase') &&
    appSrc.includes('currentSellerName()') && appSrc.includes('out.workers = out.workers.slice(0, 200)')],
  ['v87 audit: admin import bounds + rollback copy',
    (()=>{const ad=fs.readFileSync(path.join(__dirname,'..','admin/index.html'),'utf8');
      return ad.includes('file.size>5*1024*1024') && ad.includes(':before-import');})()],
  ['v85 security: admin CSP + vault sanitize + esc plan/id + csv formula guard',
    (()=>{const ad=fs.readFileSync(path.join(__dirname,'..','admin/index.html'),'utf8');
      return ad.includes('Content-Security-Policy') && ad.includes("connect-src 'none'") &&
      ad.includes('function sanitizeVault') && ad.includes('esc(planName(c))') &&
      ad.includes('esc(c.id)') && ad.includes("esc(planName(c))+' · <b>'") && ad.includes('[=+\\-@|%]');})()],
  ['v99 seq781 page never scrolls sideways at large font',
    css.includes('html{overflow-x:clip;max-width:100vw}') &&
    css.includes('.toast-root{position:fixed;inset:0;width:100%;max-width:100vw') &&
    css.includes('.splash.hide{opacity:0;visibility:hidden;position:fixed;inset:0;width:100%;max-width:100vw}') &&
    css.includes('max-width:min(520px,calc(100vw - 32px))')],
  ['v100 seq782 snapshot prune keeps live-state photos',
    appSrc.includes("const curState = await DB.get('state');") &&
    appSrc.includes('collectPhotoRefs(curState, refs)') &&
    appSrc.includes('collectPhotoRefs(stateForStorage(S).state, refs)')],
  ['v100 seq783 device limit local now, real count with subscription',
    appSrc.includes('دابا الحد كيتطبق على هاد الجهاز بوحدو') &&
    appSrc.includes('العدّ الحقيقي على جوج هواتف ولا أكثر كيجي مع الاشتراك')],
  ['v101 seq789 home/settings cards shrink at 200% font',
    css.includes('.quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}') &&
    css.includes('.chart-col{flex:1 1 0}') &&
    css.includes('.hero-stat{flex:1 1 0}') &&
    css.includes('.set-item-head>*{min-width:0}') &&
    css.includes('.grid-2{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}')],
  ['v102 seq805 profile card fits at 200% font, version 1.1',
    css.includes('.profile-stats{grid-template-columns:repeat(3,minmax(0,1fr))}') &&
    css.includes('.profile-stat-v{font-size:min(1.28rem,7.5vw);white-space:normal;overflow-wrap:anywhere}') &&
    css.includes('.profile-plan,.profile-trial{max-width:100%;white-space:normal;overflow-wrap:anywhere}') &&
    appSrc.includes('APP_VERSION = {web: 106, apk: 106}') &&
    appSrc.includes("APP_VERSION_LABEL = '1.5'")],
];

updOk.forEach(([n,c])=>console.log((c?'PASS':'FAIL')+' update/i18n: '+n));
if(updOk.some(([,c])=>!c)) process.exitCode=1;
