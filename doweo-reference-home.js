/* Exact-layout desktop Overview, 2026-11-21.
   Reuse DoWeo's existing tabs, real ledger balances, activity rows and Smart
   Settle-Up actions. Personal Income/Spending/Cash Flow use the authenticated
   /finance/transactions endpoint already used by the Cash Flow page. */
(function(){
 'use strict';
 const dashboard=document.getElementById('tracker-dashboard');
 const tabs=dashboard?.querySelector(':scope > .sq-workspace-tabs');
 const originalActivity=document.getElementById('sq-return-activity');
 const originalSmart=document.getElementById('sq-return-smart-host');
 if(!dashboard||!tabs||!originalActivity||!originalSmart||document.getElementById('dw-ref-home'))return;
 const desktop=matchMedia('(min-width:901px)');
 const activityHome=originalActivity.parentNode,smartHome=originalSmart.parentNode;

 // Keep the original bottom navigation and all existing page routing intact.
 const toolbar=document.createElement('div');
 toolbar.id='dw-ref-toolbar';
 toolbar.setAttribute('aria-label','Account shortcuts');
 const makeTool=(name,label,inner)=>{
  const b=document.createElement('button');b.type='button';b.className='dw-ref-tool';b.dataset.refTool=name;b.setAttribute('aria-label',label);b.title=label;b.innerHTML=inner;toolbar.append(b);return b;
 };
 makeTool('search','Search DoWeo','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7"/><path d="m16 16 5 5"/></svg>');
 const bell=makeTool('notifications','Notifications','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg><span class="dw-ref-notice" hidden></span>');
 const avatar=makeTool('account','Open account','<span class="dw-ref-avatar-label">ME</span>');
 tabs.after(toolbar);
 const click=(sel)=>{const btn=document.querySelector(sel);if(btn){btn.click();return true;}return false;};
 toolbar.addEventListener('click',e=>{
  const action=e.target.closest('[data-ref-tool]')?.dataset.refTool;
  if(action==='search'){
   if(!click('.sq-search-launch button')&&!click('#sq-mobile-search'))click('.sq-search-launch');
  }else if(action==='notifications'){
   if(!click('#sq-mobile-notifications'))click('#notifications-toggle');
  }else if(action==='account'){
   if(!click('#nav-profile'))click('#me-avatar');
  }
 });

 const root=document.createElement('section');
 root.id='dw-ref-home';root.setAttribute('aria-label','Financial overview');
 const intro=document.createElement('div');intro.className='dw-ref-intro';
 const greet=document.createElement('div');greet.className='dw-ref-greeting';
 const timeIcon=document.createElement('span');timeIcon.className='dw-ref-time-icon';timeIcon.setAttribute('aria-hidden','true');
 const greetingCopy=document.createElement('div');greetingCopy.className='dw-ref-greeting-copy';
 const h1=document.createElement('h1');h1.id='dw-ref-greeting';h1.dataset.dwTimeAware='true';h1.textContent='Welcome!';
 const dateLabel=document.createElement('p');dateLabel.className='dw-ref-greeting-date';dateLabel.id='dw-ref-greeting-date';
 greetingCopy.append(h1,dateLabel);
 const summaryStatus=document.createElement('div');summaryStatus.className='dw-ref-balance-status';
 const balanceBadge=document.createElement('span');balanceBadge.className='dw-ref-balance-pill';balanceBadge.id='dw-ref-balance-pill';
 const balanceLine=document.createElement('p');balanceLine.className='dw-ref-balance-line';balanceLine.id='dw-ref-balance-line';
 const flipButton=document.createElement('button');flipButton.type='button';flipButton.className='dw-ref-status-flip';flipButton.dataset.face='status';flipButton.title='Click to flip and pause automatic rotation';
 const flipInner=document.createElement('span');flipInner.className='dw-ref-status-flip-inner';
 const statusFace=document.createElement('span');statusFace.className='dw-ref-status-face dw-ref-status-front';statusFace.setAttribute('aria-hidden','true');statusFace.append(balanceBadge);
 const detailFace=document.createElement('span');detailFace.className='dw-ref-status-face dw-ref-status-back';detailFace.setAttribute('aria-hidden','true');
 // The existing balance line is still updated by the original balance renderer.
 const detailLabel=document.createElement('span');detailLabel.className='dw-ref-status-detail-label';detailLabel.textContent='Tracker balance';detailFace.append(detailLabel,balanceLine);
 flipInner.append(statusFace,detailFace);flipButton.append(flipInner);summaryStatus.append(flipButton);
 const reduceFlipMotion=matchMedia('(prefers-reduced-motion: reduce)');let flipManuallyPaused=false;
 function flipStatus(){flipButton.dataset.face=flipButton.dataset.face==='status'?'detail':'status';}
 flipButton.addEventListener('click',()=>{flipManuallyPaused=true;flipButton.title='Click to flip status';flipStatus()});
 const statusFlipTimer=setInterval(()=>{
  if(!flipButton.isConnected){clearInterval(statusFlipTimer);return}
  if(window.innerWidth<=760){if(!flipManuallyPaused&&flipButton.dataset.face!=='status')flipButton.dataset.face='status';return;}
  if(flipManuallyPaused||reduceFlipMotion.matches||document.hidden||flipButton.matches(':hover,:focus-within')||!desktop.matches||!dashboard.classList.contains('sq-tab-overview')||!flipButton.getClientRects().length)return;
  if(document.body.matches('.sq-bills-open,.sq-finance-open,.analytics-view,.settings-view,.trackers-view,.friends-view,.notifications-view,.dw-chats-open,.sqev-page-open,.dw-polls-open'))return;
  flipStatus();
 },6000);
 greet.append(timeIcon,greetingCopy,summaryStatus);
 // The current viewer's device time, not a server clock or a fixed time zone,
 // determines greeting and icon. The same banner respects the selected language.
 const dayWords={
  en:['Good morning','Good afternoon','Good evening','Good night'],
  es:['Buenos días','Buenas tardes','Buenas noches','Buenas noches'],
  fr:['Bonjour','Bon après-midi','Bonsoir','Bonne nuit'],
  he:['בוקר טוב','צהריים טובים','ערב טוב','לילה טוב'],
  'zh-Hans':['早上好','下午好','晚上好','晚安'],
  pt:['Bom dia','Boa tarde','Boa noite','Boa noite'],
  de:['Guten Morgen','Guten Tag','Guten Abend','Gute Nacht'],
  it:['Buongiorno','Buon pomeriggio','Buonasera','Buonanotte'],
  ja:['おはようございます','こんにちは','こんばんは','おやすみなさい'],
  ar:['صباح الخير','طاب مساؤك','مساء الخير','ليلة سعيدة'],
  ko:['좋은 아침입니다','좋은 오후입니다','좋은 저녁입니다','편안한 밤 되세요'],
  hi:['सुप्रभात','शुभ दोपहर','शुभ संध्या','शुभ रात्रि'],
  ru:['Доброе утро','Добрый день','Добрый вечер','Спокойной ночи'],
  tr:['Günaydın','İyi günler','İyi akşamlar','İyi geceler'],
  vi:['Chào buổi sáng','Chào buổi chiều','Chào buổi tối','Chúc ngủ ngon'],
  nl:['Goedemorgen','Goedemiddag','Goedenavond','Goedenacht'],
  pl:['Dzień dobry','Miłego popołudnia','Dobry wieczór','Dobranoc'],
  sv:['God morgon','God eftermiddag','God kväll','God natt'],
  bn:['সুপ্রভাত','শুভ অপরাহ্ন','শুভ সন্ধ্যা','শুভ রাত্রি']
 };
 // State labels do not treat a tracker balance as "today's" earnings.
 const balanceWords={
  en:['On track','To settle','All settled','Balance pending',"You're up",'You owe','No outstanding balance','Open a tracker to see your balance'],
  es:['A tu favor','Por saldar','Todo saldado','Saldo pendiente','A tu favor','Debes','Sin saldos pendientes','Abre un grupo para ver tu saldo'],
  fr:['Solde positif','À régler','Tout est réglé','Solde indisponible','En votre faveur','Vous devez','Aucun solde à régler','Ouvrez un groupe pour voir votre solde'],
  he:['יתרה חיובית','יש להסדיר','הכול הוסדר','היתרה ממתינה','לזכותך','עליך לשלם','אין יתרה פתוחה','יש לפתוח קבוצה כדי לראות יתרה'],
  'zh-Hans':['余额为正','待结清','已结清','余额待更新','你的应收','你需要支付','没有未结余额','打开分账组查看余额'],
  pt:['Saldo positivo','A acertar','Tudo acertado','Saldo pendente','A seu favor','Você deve','Sem saldo pendente','Abra um grupo para ver o saldo'],
  de:['Positiver Saldo','Ausgleich offen','Alles ausgeglichen','Saldo ausstehend','Zu deinen Gunsten','Du schuldest','Keine offenen Beträge','Öffne eine Gruppe für deinen Saldo'],
  it:['Saldo positivo','Da saldare','Tutto saldato','Saldo in attesa','A tuo favore','Devi','Nessun saldo in sospeso','Apri un gruppo per vedere il saldo'],
  ja:['プラス残高','精算が必要','精算済み','残高を確認中','受け取り予定','支払い予定','未精算の残高はありません','グループを開いて残高を確認'],
  ar:['رصيد موجب','للتسوية','تمت التسوية','الرصيد قيد التحديث','لك مستحقات','عليك دفع','لا رصيد مستحق','افتح مجموعة لعرض الرصيد'],
  ko:['플러스 잔액','정산 필요','모두 정산됨','잔액 확인 중','받을 금액','지불할 금액','미정산 잔액 없음','그룹을 열어 잔액을 확인하세요'],
  hi:['सकारात्मक शेष','निपटान बाकी','सब निपटा','शेष लंबित','आपको मिलेंगे','आपको देने हैं','कोई बकाया नहीं','शेष देखने के लिए समूह खोलें'],
  ru:['Положительный баланс','К оплате','Всё погашено','Баланс уточняется','Вам должны','Вы должны','Нет открытых задолженностей','Откройте группу, чтобы увидеть баланс'],
  tr:['Pozitif bakiye','Ödenecek','Hesaplar kapandı','Bakiye bekleniyor','Alacağınız','Borcunuz','Açık bakiye yok','Bakiyeyi görmek için grup açın'],
  vi:['Số dư dương','Cần thanh toán','Đã thanh toán hết','Đang tải số dư','Bạn được nhận','Bạn cần trả','Không còn số dư','Mở nhóm để xem số dư'],
  nl:['Positief saldo','Nog te verrekenen','Alles verrekend','Saldo nog onbekend','Je ontvangt','Je bent verschuldigd','Geen openstaand saldo','Open een groep om je saldo te zien'],
  pl:['Dodatnie saldo','Do rozliczenia','Wszystko rozliczone','Saldo oczekuje','Do otrzymania','Do zapłaty','Brak zaległych sald','Otwórz grupę, aby zobaczyć saldo'],
  sv:['Positivt saldo','Att reglera','Allt reglerat','Saldo väntar','Du får tillbaka','Du är skyldig','Inget utestående saldo','Öppna en grupp för att se saldot'],
  bn:['ধনাত্মক ব্যালেন্স','পরিশোধ বাকি','সব মিটেছে','ব্যালেন্স অপেক্ষমাণ','আপনি পাবেন','আপনাকে দিতে হবে','কোনো বকেয়া নেই','ব্যালেন্স দেখতে গ্রুপ খুলুন']
 };
 const timeSvg={
  morning:'<circle cx="12" cy="12" r="4.1"/><path d="M12 2v2.5m0 15V22M4.9 4.9l1.8 1.8m10.6 10.6 1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  afternoon:'<circle cx="12" cy="11" r="4.4"/><path d="M12 1.8v2.3M3.7 11H1.8m20.4 0h-1.9M5.8 4.8 4.2 3.2m14 1.6 1.6-1.6M4 19h16M8 22h8"/>',
  evening:'<path d="M2 18h20M5 21h14M5 14.5a7 7 0 0 1 14 0M12 3v2m-7-1 1.6 1.6M19 4l-1.6 1.6"/>',
  night:'<path d="M20 15.2A8.7 8.7 0 0 1 8.8 4a8.8 8.8 0 1 0 11.2 11.2Z"/><path d="M17.6 3v4M15.6 5h4m-1.3 5v2.4m-1.2-1.2h2.4"/>'
 };
 function phaseForHour(hour){
  return hour>=5&&hour<12?'morning':hour>=12&&hour<17?'afternoon':hour>=17&&hour<21?'evening':'night';
 }
 function currentLanguage(){
  const raw=window.DoWeoI18n?.resolve?.(window)||window.dwUnifiedLocale?.locale?.()||document.documentElement.lang||navigator.language||'en';
  const normalized=raw==='he-script'?'he':raw;
  return dayWords[normalized]?normalized:(dayWords[String(normalized).split('-')[0]]?String(normalized).split('-')[0]:'en');
 }
 function renderTimeGreeting(now=new Date()){
  const lang=currentLanguage();
  const phase=phaseForHour(now.getHours());
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+timeSvg[phase]+'</svg>';
  if(timeIcon.dataset.phase!==phase){timeIcon.innerHTML=icon;timeIcon.dataset.phase=phase;}
  const greetingIndex={morning:0,afternoon:1,evening:2,night:3}[phase];
  const fullName=h1.dataset.dwGreetingName||'';
  const name=fullName.split(/\s+/)[0];
  const label=dayWords[lang][greetingIndex]+(name?', '+name:'')+'!';
  if(h1.textContent!==label)h1.textContent=label;
  greet.dataset.timeOfDay=phase;
  try {
   const formatted=new Intl.DateTimeFormat(lang,{weekday:'long',month:'long',day:'numeric'}).format(now);
   if(dateLabel.textContent!==formatted)dateLabel.textContent=formatted;
  }catch(_){dateLabel.textContent=new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric'}).format(now);}
  updateBalanceStatus(lang);
 }
 function updateBalanceStatus(lang=currentLanguage()){
  const words=balanceWords[lang]||balanceWords.en;
  const source=document.getElementById('sq-clean-net');
  const raw=source?.textContent?.trim()||'';
  const number=Number(raw.replace(/[^\d.,−-]/g,'').replace(/,/g,'').replace('−','-'));
  const state=!/[\d]/.test(raw)||!Number.isFinite(number)?'unknown':number>0.005?'positive':number<-.005?'negative':'zero';
  greet.dataset.balanceState=state;
  // A net receivable and a net payable are different: label the card by sign.
  const netLabel=root.querySelector('#dw-ref-stat-net .dw-ref-stat-label');
  if(netLabel){
   const title=state==='positive'?(lang==='en'?'Net Owed to You':words[4]):
    state==='negative'?(lang==='en'?'Net You Owe':words[5]):
    (window.dwUnifiedLocale?.t?.('netBalance')||'Net Balance');
   netLabel.toggleAttribute('data-dw-balance-aware',state==='positive'||state==='negative');
   if(netLabel.textContent!==title)netLabel.textContent=title;
  }
  const labels={positive:words[0],negative:words[1],zero:words[2],unknown:words[3]};
  if(balanceBadge.textContent!==labels[state])balanceBadge.textContent=labels[state];
  balanceBadge.dataset.state=state;
  const text=state==='positive'?words[4]:state==='negative'?words[5]:'';
  const amount=state==='positive'?raw:state==='negative'?raw.replace(/[-−]/g,''):'';
  if(state==='zero')balanceLine.textContent=words[6];
  else if(state==='unknown')balanceLine.textContent=words[7];
  else{
   // Use the real tracker amount, not a hard-coded number or claimed daily gain.
   const pieces=[document.createTextNode(text+' ')];
   const value=document.createElement('strong');value.textContent=amount;
   pieces.push(value);
   if(balanceLine.textContent!==text+' '+amount)balanceLine.replaceChildren(...pieces);
  }
  detailLabel.textContent=lang==='en'?'Tracker balance':(window.dwUnifiedLocale?.t?.('netBalance')||'Tracker balance');
  flipButton.setAttribute('aria-label',[balanceBadge.textContent,balanceLine.textContent].filter(Boolean).join('. '));
 }
 // Use the original real Add dropdown button itself, not a proxy control.
 // This preserves its keyboard menu interactions and all previous app tests.
 const add=document.createElement('div');add.id='dw-ref-add';
 add.className='dw-ref-add-host';
 intro.append(greet,add);
 function mountRealAdd(){
  const holder=document.getElementById('dw-compact-add-wrapper');
  if(!holder)return false;
  if(holder.parentElement!==add)add.append(holder);
  const button=holder.querySelector('#dw-compact-add');
  if(button){
   // Remove any leftover caret rendered by a previously cached Add-menu script.
   button.querySelectorAll('.dw-compact-add-caret').forEach(caret=>caret.remove());
   if(!button.dataset.dwRefLabeled){
    button.dataset.dwRefLabeled='true';
    button.replaceChildren(document.createTextNode('+ Add'));
    button.setAttribute('aria-label','Add expense, scan receipt or split a bill');
   }
  }
  return true;
 }
 if(!mountRealAdd()){
  const watchAdd=new MutationObserver(()=>{
   if(mountRealAdd())watchAdd.disconnect();
  });
  watchAdd.observe(document.body,{childList:true,subtree:true});
 }

 const statGrid=document.createElement('div');statGrid.className='dw-ref-stats';
 function stat(id,title,icon,detail){
  const opensCashFlow=id==='dw-ref-stat-income'||id==='dw-ref-stat-spend';
  const article=document.createElement(opensCashFlow?'button':'article');article.className='dw-ref-stat';article.id=id;
  if(opensCashFlow){
   article.type='button';article.style.textAlign='start';article.style.cursor='pointer';
   article.addEventListener('click',()=>document.getElementById('nav-cashflow')?.click());
  }
  const name=document.createElement('span');name.className='dw-ref-stat-label';name.textContent=title;
  const top=document.createElement('div');top.className='dw-ref-stat-heading';
  top.append(name);
  const amount=document.createElement('strong');amount.className='dw-ref-stat-amount';amount.textContent='—';
  const iconWrap=document.createElement('span');iconWrap.className='dw-ref-stat-icon';iconWrap.setAttribute('aria-hidden','true');iconWrap.innerHTML=icon;
  const valueRow=document.createElement('div');valueRow.className='dw-ref-stat-value';valueRow.append(amount,iconWrap);
  article.append(top,valueRow);
  if(detail){if(id!=='dw-ref-stat-net')article.title=detail;const info=document.createElement('small');info.className='dw-ref-stat-detail';info.textContent=detail;article.append(info);}
  statGrid.append(article);return amount;
 }
 const netAmount=stat('dw-ref-stat-net','Net Balance',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="m4 17 6-6 4 4 6-8M15 7h5v5"/></svg>',
 'Current tracker balance');
 const incomeAmount=stat('dw-ref-stat-income','Total Income',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 18V5m-5 5 5-5 5 5"/></svg>',
 'From your private personal transactions');
 const spendAmount=stat('dw-ref-stat-spend','Total Spending',
 '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v13m-5-5 5 5 5-5"/></svg>',
 'From your private personal transactions');

 const chart=document.createElement('section');chart.className='dw-ref-chart dw-ref-paper';
 chart.setAttribute('aria-labelledby','dw-ref-chart-title');
 const chartHead=document.createElement('div');chartHead.className='dw-ref-card-heading';
 const chartH=document.createElement('h2');chartH.id='dw-ref-chart-title';chartH.textContent='Cash Flow';
 const chartAction=document.createElement('button');chartAction.className='dw-ref-text-link';
 chartAction.type='button';chartAction.textContent='View Cash Flow  ↗';
 chartAction.addEventListener('click',()=>{
  if(typeof window.squareUpOpenFinanceHub==='function')window.squareUpOpenFinanceHub('finance');
  else click('#nav-analytics');
 });
 const chartPeriod=document.createElement('small');chartPeriod.className='dw-home-flow-month';chartHead.append(chartH,chartPeriod);
 const chartBody=document.createElement('div');chartBody.className='dw-ref-chart-body';chartBody.setAttribute('aria-live','polite');
 chartBody.textContent='Loading your cash flow…';
 const chartFooter=document.createElement('div');chartFooter.className='dw-home-flow-footer';const chartCaption=document.createElement('small');chartCaption.textContent='Monthly summary';chartFooter.append(chartCaption,chartAction);chart.classList.add('dw-home-flow-card');chart.append(chartHead,chartBody,chartFooter);

 const lower=document.createElement('div');lower.className='dw-ref-lower';
 const activityCard=document.createElement('section');activityCard.className='dw-ref-paper dw-ref-activity';
 activityCard.setAttribute('aria-labelledby','dw-ref-activity-title');
 const activityHead=document.createElement('div');activityHead.className='dw-ref-card-heading';
 const activityTitle=document.createElement('h2');activityTitle.id='dw-ref-activity-title';activityTitle.textContent='Recent Activity';
 const viewAll=document.createElement('button');viewAll.type='button';viewAll.className='dw-ref-text-link';viewAll.textContent='View All  →';
 viewAll.addEventListener('click',()=>click('#tracker-dashboard .sq-workspace-tabs [data-sq-tab="expenses"]'));
 activityHead.append(activityTitle,viewAll);
 const activitySlot=document.createElement('div');activitySlot.id='dw-ref-activity-slot';
 activityCard.append(activityHead,activitySlot);

 const settleCard=document.createElement('section');settleCard.className='dw-ref-paper dw-ref-settle';
 settleCard.setAttribute('aria-labelledby','dw-ref-settle-title');
 const settleHead=document.createElement('div');settleHead.className='dw-ref-settle-heading';
 const settleIcon=document.createElement('span');settleIcon.className='dw-ref-settle-icon';settleIcon.setAttribute('aria-hidden','true');
 settleIcon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v17M5 7h14M5 7l-3 7h6L5 7zm14 0-3 7h6l-3-7zM7 21h10"/></svg>';
 const settleName=document.createElement('div');
 const settleTitle=document.createElement('h2');settleTitle.id='dw-ref-settle-title';settleTitle.textContent='Smart Settle-Up';
 const settleIntro=document.createElement('p');settleIntro.textContent='Settle balances with one simple payment.';
 settleName.append(settleTitle,settleIntro);settleHead.append(settleIcon,settleName);
 const smartSlot=document.createElement('div');smartSlot.id='dw-ref-smart-slot';
 const settleCTA=document.createElement('button');settleCTA.type='button';settleCTA.id='dw-ref-settle-action';
 settleCTA.innerHTML='Settle Up Now <span aria-hidden="true">→</span>';
 settleCTA.addEventListener('click',()=>{
  if(!click('#sq-clean-settle')){
   const el=document.querySelector('#smart-settle-list button:not([disabled])');
   if(el)el.click();
  }
 });
 const settleVisual=document.createElement('div');settleVisual.className='dw-selected-settle-visual';settleVisual.setAttribute('aria-hidden','true');settleVisual.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/></svg><svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21v-3a8 8 0 0 1 16 0v3"/></svg><span>→</span><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>';
 settleCard.append(settleHead,smartSlot,settleVisual,settleCTA);
 const billsCard=document.createElement('section');billsCard.className='dw-ref-paper dw-ref-upcoming-bills';billsCard.setAttribute('aria-labelledby','dw-ref-bills-title');
 const billsHead=document.createElement('div');billsHead.className='dw-ref-card-heading';const billsTitle=document.createElement('h2');billsTitle.id='dw-ref-bills-title';billsTitle.textContent='Upcoming Bills';const billsLink=document.createElement('button');billsLink.type='button';billsLink.className='dw-ref-text-link';billsLink.textContent='View all →';billsLink.onclick=()=>click('#sq-bills-open');billsHead.append(billsTitle,billsLink);
 const billsList=document.createElement('div');billsList.className='dw-ref-bills-list';billsList.setAttribute('aria-live','polite');
 const billsFoot=document.createElement('div');billsFoot.className='dw-ref-bills-foot';const billsScope=document.createElement('small');billsScope.textContent='Current tracker';const billsAdd=document.createElement('button');billsAdd.type='button';billsAdd.className='dw-ref-text-link';billsAdd.textContent='+ Add bill';billsAdd.onclick=()=>{if(click('#sq-bills-open')){if(!click('#dw-bills-add-desktop'))click('#sq-bill-mobile-toggle')}};billsFoot.append(billsScope,billsAdd);billsCard.append(billsHead,billsList,billsFoot);
 let billRequest=0,billKey='',billAt=0,billPending=false;
 function billMessage(title,detail,retry=false){billsList.replaceChildren();const el=document.createElement('div');el.className='dw-ref-bills-empty';const h=document.createElement('strong');h.textContent=title;const p=document.createElement('small');p.textContent=detail;el.append(h,p);if(retry){const b=document.createElement('button');b.type='button';b.className='dw-ref-text-link';b.textContent='Retry';b.onclick=()=>refreshOverviewBills(true);el.append(b)}billsList.append(el)}
 function overviewBillContext(){const snapshot=window.dwSearchAccess?.snapshot?.(),tracker=window.sqLastOpenedTrackerDetail||snapshot?.active;return {tracker,key:snapshot?.userId&&tracker?.id&&tracker.id!=='local'?JSON.stringify([snapshot.userId,tracker.id]):''}}
 function upcomingBillEntries(items,now,schedule){
  const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=new Date(start);end.setDate(end.getDate()+29);const entries=[];
  for(let month=new Date(start.getFullYear(),start.getMonth(),1);month<=end;month.setMonth(month.getMonth()+1)){
   for(const item of items){if(item.active===false||item.recurring_enabled===false)continue;for(const day of schedule(item,month.getFullYear(),month.getMonth())){const date=new Date(month.getFullYear(),month.getMonth(),day);if(date>=start&&date<=end)entries.push({item,date})}}
  }return entries.sort((a,b)=>a.date-b.date||String(a.item.name||'').localeCompare(String(b.item.name||'')));
 }
 async function refreshOverviewBills(force=false){
  if(!desktop.matches||!dashboard.classList.contains('sq-tab-overview')||dashboard.classList.contains('dw-template-original'))return;
  const {tracker,key}=overviewBillContext();if(!key){billRequest++;billKey='';billAt=0;billPending=false;billsScope.textContent='Current tracker';billMessage('No tracker selected','Open a tracker to view upcoming bills.');return}
  if(key===billKey&&(billPending||(!force&&billAt&&Date.now()-billAt<30000)))return;
  if(typeof window.squareUpApi!=='function'||typeof window.dwBillScheduleDays!=='function'){billMessage('Loading bills…','Connecting to your tracker.');return}
  const changed=key!==billKey,token=++billRequest;billKey=key;billAt=0;billPending=true;billsScope.textContent=tracker.name||'Current tracker';if(changed||!billsList.childElementCount)billMessage('Loading bills…','Checking the next 30 days.');
  try{const items=await window.squareUpApi('trackers/'+encodeURIComponent(tracker.id)+'/bills');if(token!==billRequest||overviewBillContext().key!==key)return;if(!Array.isArray(items))throw Error('Unexpected bills response');
   const entries=upcomingBillEntries(items,new Date(),window.dwBillScheduleDays);billsList.replaceChildren();
   if(!entries.length){billMessage('You’re all caught up','No scheduled bills or subscriptions in the next 30 days.');return}
   for(const {item,date} of entries){const row=document.createElement('button');row.type='button';row.className='dw-ref-bill-row';const stamp=document.createElement('span');stamp.className='dw-ref-bill-date';const day=document.createElement('strong');day.textContent=String(date.getDate());const mon=document.createElement('small');mon.textContent=date.toLocaleDateString(undefined,{month:'short'});stamp.append(mon,day);
    const copy=document.createElement('span');copy.className='dw-ref-bill-copy';const name=document.createElement('strong');name.textContent=item.name||'Bill';const detail=document.createElement('small');detail.textContent=(item.kind==='subscription'?'Subscription':'Bill')+' · '+(window.dwBillFrequency?.(item.frequency)||item.frequency||'Scheduled');copy.append(name,detail);
    const value=document.createElement('strong');value.className='dw-ref-bill-value';try{value.textContent=new Intl.NumberFormat(undefined,{style:'currency',currency:tracker.currency||'USD'}).format(Number(item.amount)||0)}catch(_){value.textContent=money(item.amount)}row.append(stamp,copy,value);row.onclick=()=>{if(typeof window.sqPremiumDetails==='function')window.sqPremiumDetails(item,tracker.id);else click('#sq-bills-open')};billsList.append(row)}
  }catch(_){if(token===billRequest&&overviewBillContext().key===key)billMessage('Could not load bills','Your saved bills are still available in Bills.',true)}
  finally{if(token===billRequest){billPending=false;billAt=Date.now()}}
 }
 billMessage('Loading bills…','Checking your current tracker.');
 lower.append(activityCard,billsCard,settleCard);
 root.classList.add('dw-overview-without-cashflow');root.append(intro,statGrid,lower);
 toolbar.after(root);

 // UI_RELEASE: doweo-template-overview-20261128-v1-regular-home
 const localKind=t=>{try{const raw=localStorage.getItem('sq_tracker_template_'+t.id);if(raw===null||raw==='')return '';const i=Number(raw);return [1,2,3,5].includes(i)?'trip':[0,4].includes(i)?'household':''}catch(_){return ''}};
 let accountKey='',linkedKinds=new Map(),linkedAt=0,linkBusy=false;
 const account=()=>window.dwSearchAccess?.snapshot?.()?.userId||'';
 function kindOf(t){if(!t?.id)return '';try{const raw=localStorage.getItem('sq_tracker_template_'+t.id);if(raw!==null&&raw.trim()!==''&&[-1,0,1,2,3,4,5,6].includes(Number(raw)))return localKind(t)}catch(_){}return linkedKinds.get(String(t.id))||''}
 window.dwTrackerOverviewKind=kindOf;
 function syncAccount(){const next=account();if(next!==accountKey){accountKey=next;linkedKinds=new Map();linkedAt=0;linkBusy=false}}
 async function loadLinks(force=false){
  syncAccount();if(!accountKey||typeof window.squareUpApi!=='function'||linkBusy||(!force&&linkedAt&&Date.now()-linkedAt<60000))return;
  const owner=accountKey;linkBusy=true;linkedAt=Date.now();
  try{
   const rows=await Promise.all(['trip','household'].map(kind=>window.squareUpApi('finance/workspace-links?type='+kind)));
   if(accountKey!==owner||account()!==owner)return;
   const next=new Map();for(let i=0;i<rows.length;i++)for(const row of Array.isArray(rows[i])?rows[i]:[])if(row.tracker_id&&!next.has(String(row.tracker_id)))next.set(String(row.tracker_id),i?'household':'trip');
   linkedKinds=next;paintContext();
  }catch(_){/* local template identification still works */}
  finally{if(accountKey===owner)linkBusy=false}
 }
 const context=document.createElement('button');
 context.type='button';context.className='dw-home-context';
 context.innerHTML='<span class="dw-context-copy"><small></small><strong></strong><span></span></span><span class="dw-context-arrow" aria-hidden="true">↗</span>';
 let profileKey='',profile={};
 function paintContext(){
  const tracker=window.sqLastOpenedTrackerDetail,kind=kindOf(tracker);
  const host=desktop.matches?root:document.getElementById('dw-mobile-home-layered');
  if(!kind||!host||!dashboard.classList.contains('sq-tab-overview')){
   context.remove();profileKey='';profile={};return;
  }
  const trip=kind==='trip',key=JSON.stringify([account(),tracker.id,kind]);
  if(profileKey!==key){
   profileKey=key;profile={};
   if(account()&&typeof window.squareUpApi==='function'){
    window.squareUpApi('finance/workspace?type='+kind).then(rows=>{
     if(profileKey!==key||!Array.isArray(rows))return;
     const record=rows.find(r=>String(r.tracker_id)===String(tracker.id)&&r.title===(trip?'Trip profile':'Household profile'));
     if(record){profile=JSON.parse(record.notes||'{}')||{};paintContext();}
    }).catch(()=>{});
   }
  }
  const date=value=>{
   if(!value)return '';
   const d=new Date(String(value).slice(0,10)+'T12:00:00');
   return Number.isNaN(+d)?'':d.toLocaleDateString(undefined,{month:'short',day:'numeric'});
  };
  const count=Number(trip?profile.travelers:profile.household_size)||tracker.members?.length||tracker.memberCount;
  const details=[trip?[profile.city,profile.country].filter(Boolean).join(', '):profile.city,
   trip?[date(profile.start),date(profile.end)].filter(Boolean).join(' – '):profile.household_type,
   count?count+' '+(trip?(count===1?'traveler':'travelers'):(count===1?'member':'members')):''].filter(Boolean);
  const label=trip?'Trip':'Household';
  context.querySelector('small').textContent=label+' workspace';
  context.querySelector('strong').textContent=tracker.name||label;
  context.querySelector('.dw-context-copy > span').textContent=details.join(' · ');
  context.setAttribute('aria-label','Open '+context.querySelector('strong').textContent+' '+label.toLowerCase()+' workspace');
  context.onclick=()=>window.dwOpenSelectedTrackerWorkspace?.(kind,tracker.id);
  if(context.parentNode!==host)host.prepend(context);
 }
 new MutationObserver(paintContext).observe(dashboard,{childList:true,attributes:true,attributeFilter:['class']});
 desktop.addEventListener('change',paintContext);
 window.addEventListener('dw:tracker-type-changed',paintContext);
 window.addEventListener('squareup:tracker-detail',()=>{loadLinks();paintContext();});
 paintContext();
 window.addEventListener('focus',()=>loadLinks(true));
 loadLinks();

 // All language tables, time icons, status nodes and layout elements are ready.
 // Do not call before the const definitions above have been initialized.
 renderTimeGreeting();

 // Present the real existing tracker data and controls in the new layout.
 function layout(){
  const active=desktop.matches && dashboard.classList.contains('sq-tab-overview') &&
    !dashboard.classList.contains('dw-template-original');
  if(active){
   if(originalActivity.parentNode!==activitySlot)activitySlot.append(originalActivity);
   if(originalSmart.parentNode!==smartSlot)smartSlot.append(originalSmart);
   refreshOverviewBills(false);
  }else{
   if(originalActivity.parentNode!==activityHome)activityHome.append(originalActivity);
   if(originalSmart.parentNode!==smartHome)smartHome.append(originalSmart);
  }
 }
 function syncBalances(){
  const src=document.getElementById('sq-clean-net');
  netAmount.textContent=src?.textContent?.trim()||'—';
  const g=document.getElementById('sq-return-greeting')?.textContent?.trim()||'Welcome back';
  const match=g.match(/(?:welcome back|hi)[,!]?\s*(.*)/i);
  const first=(match?.[1]||'').replace(/^,?\s*/,'').trim();
  h1.dataset.dwGreetingName=first;
  renderTimeGreeting();
  const who=document.getElementById('who')?.textContent?.trim()||first||'';
  const initials=who.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x.charAt(0).toUpperCase()).join('')||'ME';
  const avatarLabel=avatar.querySelector('.dw-ref-avatar-label');
  if(avatarLabel)avatarLabel.textContent=initials;
  const original=document.getElementById('me-avatar');
  if(original){
   const bg=getComputedStyle(original).backgroundImage;
   if(bg && bg!=='none'){
    avatar.style.backgroundImage=bg;avatar.classList.add('dw-ref-has-photo');
   }else{avatar.style.backgroundImage='';avatar.classList.remove('dw-ref-has-photo');}
  }
  const notifs=document.getElementById('notifications-count')||document.getElementById('sq-mobile-notifications-count');
  const dot=bell.querySelector('.dw-ref-notice');
  if(dot)dot.hidden=Boolean(notifs?.hidden) || !notifs?.textContent?.trim();
 }
 function money(value){
  const amount=Number(value)||0;
  return new Intl.NumberFormat(undefined,{style:'currency',currency:'USD'}).format(amount);
 }
 function svg(tag,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs||{}))el.setAttribute(k,String(v));
  return el;
 }
 function chartLocale(){
  const resolved=window.DoWeoI18n?.resolve?.(window)||document.documentElement.lang||'en';
  return resolved==='he-script'?'he':resolved;
 }
 function tr(key,fallback){
  return window.dwUnifiedLocale?.t?.(key)||fallback;
 }
 let lastChartRows=[];
 function showChart(rows){
  chartBody.removeAttribute('data-dw-shell-key');
  chartBody.replaceChildren();
  lastChartRows=Array.isArray(rows)?rows.slice():[];
  const now=new Date();
  const monthLocale=chartLocale();
  const months=[];
  for(let n=5;n>=0;n--){
   const d=new Date(now.getFullYear(),now.getMonth()-n,1);
   months.push({key:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),
     label:d.toLocaleDateString(monthLocale,{month:'short'}),income:0,expense:0,count:0});
  }
  const valid=lastChartRows.filter(x=>x && ['income','expense'].includes(x.kind) &&
    Number.isFinite(Number(x.amount)) && Number(x.amount)>=0);
  for(const row of valid){
    const month=months.find(m=>m.key===String(row.occurred_on||'').slice(0,7));
    if(!month)continue;
    month[row.kind]+=Number(row.amount);
    month.count++;
  }
  // These totals are all-time private records, exactly as in the existing
  // Cash Flow workspace. Tracker balances remain independent.
  incomeAmount.textContent=money(valid.filter(x=>x.kind==='income').reduce((n,x)=>n+Number(x.amount),0));
  spendAmount.textContent=money(valid.filter(x=>x.kind==='expense').reduce((n,x)=>n+Number(x.amount),0));
  const current=months[months.length-1],net=current.income-current.expense;
  chartPeriod.textContent=now.toLocaleDateString(monthLocale,{month:'long',year:'numeric'});
  const summary=document.createElement('div');summary.className='dw-home-flow-metrics';
  for(const [label,value,kind] of [[tr('income','Income'),current.income,'in'],[tr('expense','Expenses'),current.expense,'out'],['Net cash flow',net,'net']]){
   const cell=document.createElement('div'),name=document.createElement('span'),amount=document.createElement('strong');cell.className='dw-home-flow-metric';cell.dataset.flowMetric=kind;cell.dataset.sign=value<0?'negative':value>0?'positive':'zero';name.textContent=label;amount.textContent=(kind==='net'&&value>0?'+':'')+money(value);cell.append(name,amount);summary.append(cell);
  }
  const bar=document.createElement('div');bar.className='dw-home-flow-bar';bar.setAttribute('role','img');bar.setAttribute('aria-label','Income '+money(current.income)+'; expenses '+money(current.expense));const total=current.income+current.expense;
  if(total>0){const pct=100*current.income/total;bar.style.setProperty('--home-flow-ratio',pct+'%');bar.dataset.hasFlow='true'}
  chartBody.append(summary,bar);
  document.dispatchEvent(new Event('doweo:uiupdated'));
 }

 let financeBusy=false,lastFinanceAt=0,lastProfile='null',financeOwner='',phoneRows=null;
 // The phone view consumes the same private rows as the wallet summary.
 root.phoneFinance=()=>account()&&account()===financeOwner?phoneRows:null;
 root.refreshPhoneFinance=()=>refreshFinance(false);
 async function refreshFinance(force){
  if(financeBusy||!desktop.matches||typeof window.squareUpApi!=='function')return;
  const owner=account();if(!owner)return;
  const profile=owner;
  if(financeOwner!==owner){
   phoneRows=null;lastChartRows=[];financeOwner=owner;
   incomeAmount.textContent=spendAmount.textContent='—';
  }
  if(!force&&lastFinanceAt&&Date.now()-lastFinanceAt<30000&&lastProfile===profile)return;
  financeBusy=true;lastFinanceAt=Date.now();lastProfile=profile;
  try{
   const rows=await window.squareUpApi('finance/transactions');
   if(owner!==account())return;
   if(Array.isArray(rows)){phoneRows=rows;showChart(rows);}
   else throw new Error('Unexpected finance response');
  }catch(_){
   if(owner!==account())return;phoneRows=false;lastChartRows=[];
   incomeAmount.textContent='—';spendAmount.textContent='—';
   chartPeriod.textContent='';chartBody.dataset.dwShellKey='chartUnavailable';
   chartBody.textContent=tr('chartUnavailable','Cash flow is unavailable right now. You can still open Cash Flow from the sidebar.');
  }finally{
   financeBusy=false;
   if(owner!==account()){lastFinanceAt=0;refreshFinance(true)}
   else document.dispatchEvent(new Event('doweo:wallet-ready'));
  }
 }
 // The finance endpoint is read-only. Recheck when records are edited elsewhere.
 const moneySource=document.getElementById('sq-clean-net');
 if(moneySource)new MutationObserver(syncBalances).observe(moneySource,{childList:true,characterData:true,subtree:true});
 const greeting=document.getElementById('sq-return-greeting');
 if(greeting)new MutationObserver(syncBalances).observe(greeting,{childList:true,characterData:true,subtree:true});
 desktop.addEventListener('change',()=>{layout();syncBalances();if(desktop.matches)refreshFinance(true);});
 window.addEventListener('squareup:tracker-detail',()=>{layout();syncBalances();refreshFinance(false);refreshOverviewBills(true);});
 window.addEventListener('focus',()=>refreshOverviewBills(false));
 let wasBillsOpen=document.body.classList.contains('sq-bills-open');new MutationObserver(()=>{const open=document.body.classList.contains('sq-bills-open');if(wasBillsOpen&&!open)refreshOverviewBills(true);wasBillsOpen=open;}).observe(document.body,{attributes:true,attributeFilter:['class']});
 document.addEventListener('doweo:bills-updated',()=>refreshOverviewBills(true));
 let returningViaHome=false;
 document.querySelectorAll('#tracker-dashboard .sq-workspace-tabs [data-sq-tab]').forEach(btn=>{
  btn.addEventListener('click',()=>{
   requestAnimationFrame(layout);
   if(btn.dataset.sqTab==='overview'){
    refreshFinance(false);
    // Reuse the canonical Home routing after switching from any other tracker
    // tab. Some legacy views keep their old body route even if the tab itself
    // becomes selected; class-name checks alone are not sufficient.
    if(desktop.matches && !returningViaHome){
     returningViaHome=true;
     setTimeout(()=>{
      try { document.getElementById('nav-home')?.click(); }
      finally { setTimeout(()=>{ returningViaHome=false; },200); }
     },60);
    }
   }
  });
 });
 const classObserver=new MutationObserver(()=>{
  layout();
  const active=dashboard.classList.contains('sq-tab-overview')&&desktop.matches;
  if(active)syncBalances();
 });
 classObserver.observe(dashboard,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&desktop.matches){renderTimeGreeting();refreshFinance(false);}});
 window.addEventListener('pageshow',()=>{if(desktop.matches)renderTimeGreeting();});
 window.addEventListener('focus',()=>{if(desktop.matches)renderTimeGreeting();});
 // Refresh at minute boundaries, including when the viewer crosses midnight or
 // any of the four time-of-day boundaries with the dashboard still open.
 setInterval(()=>{if(desktop.matches)renderTimeGreeting();},60*1000);
 document.addEventListener('doweo:finance-saved',()=>refreshFinance(true));
 document.addEventListener('doweo:languagechange',()=>{
   renderTimeGreeting();
   if(lastChartRows.length)showChart(lastChartRows);
   else if(chartBody.querySelector('.dw-home-flow-metrics'))showChart([]);
 });
 // Auth and API are initialized asynchronously; do not freeze the dashboard.
 let attempts=0;
 const bootstrap=setInterval(()=>{
  if(typeof window.squareUpApi==='function'){
   clearInterval(bootstrap);syncBalances();refreshFinance(true);refreshOverviewBills(true);
  }else if(++attempts>=25){clearInterval(bootstrap);}
 },700);
 window.addEventListener('pagehide',()=>clearInterval(bootstrap),{once:true});
 layout();syncBalances();if(typeof window.squareUpApi==='function')refreshFinance(true);

 // Keep a real sidebar notifications destination, like the approved mockup.
 const nav=document.querySelector('.sidebar .squareup-nav');
 const analytics=document.getElementById('nav-analytics');
 if(nav&&analytics){
  let button=document.getElementById('dw-ref-nav-notifications');
  if(!button){
   button=document.createElement('button');button.type='button';button.id='dw-ref-nav-notifications';button.className='sq-nav-link';
  button.innerHTML='<span class="sq-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></svg></span><span class="sq-nav-label">Notifications</span>';
   button.addEventListener('click',()=>{if(!click('#sq-mobile-notifications'))click('#notifications-toggle');});
  }
  // Notifications belong in the actual sidebar, never the wallet flyout.
  // Preserve the original mobile placement when the wallet menu is absent.
  const wallet=window.matchMedia('(min-width:901px)').matches?nav.querySelector('#dw-personal-finance'):null;
  if(wallet){
    if(button.parentElement!==nav||button.previousElementSibling!==wallet)wallet.after(button);
  }else if(!button.isConnected){
    if(analytics.parentElement===nav)analytics.after(button);
    else nav.append(button);
  }
 }
 // Legacy sidebar themes sometimes hide the original icon spans. Provide a
 // guaranteed visible icon for each original destination without replacing its
 // button or navigation handler; hide these duplicates outside desktop CSS.
 const sidebarIcons=[
  ['#nav-home','<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'],
  ['#nav-trackers','<path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>'],
  ['#sqev-nav','<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>'],
  ['#nav-cashflow','<path d="M3 3v18h18"/><path d="m6 15 4-4 3 2 5-7"/><path d="M16 6h2v2"/>'],
  ['#nav-analytics','<path d="M3 20V4M7 20v-6m5 6V9m5 11V5"/>'],
  ['#dw-ref-nav-notifications','<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>'],
  ['.sidebar .dw-nav-group[data-dw-nav-group="social"]>summary','<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M19 8v8m-4-4h8"/>'],
  ['.sidebar .dw-nav-group[data-dw-nav-group="more"]>summary','<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>']
 ];
 for(const [selector,parts] of sidebarIcons){
  const button=document.querySelector(selector);
  // The flyout displays the original .sq-nav-icon; never prepend a second
  // icon to items moved out of the sidebar.
  if(!button||!nav?.contains(button)||button.querySelector(':scope>.dw-ref-static-icon'))continue;
  const mark=document.createElement('span');mark.className='dw-ref-static-icon';mark.setAttribute('aria-hidden','true');
  mark.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+parts+'</svg>';
  button.prepend(mark);
 }
 const topRow=document.querySelector('.sidebar .sidebar-top-row');
 if(topRow&&!topRow.querySelector('.dw-ref-brand')){
  const brand=document.createElement('span');brand.className='dw-ref-brand';brand.textContent='DoWeo';
  topRow.querySelector('.logo-btn')?.append(brand);
 }
})();
