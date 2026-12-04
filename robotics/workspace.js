/* UI_RELEASE: doweo-robotics-20261203-v1. Existing tracker permissions and API remain authoritative. */
(function(){
 'use strict';
 const parse=name=>{const m=/^(FTC|FRC|FLL) #([0-9]{1,7}) · (.+) · ([0-9]{4}–[0-9]{2})$/.exec(String(name||''));return m?{program:m[1],number:m[2],name:m[3],season:m[4]}:null;};
 const teamName=(program,number,name,season)=>program+' #'+number+' · '+name+' · '+season;
 const categoryKeys=['mechanics','programming','operations','administrative','other','uncategorized'];
 function category(note){
  const match=/^\[Category:\s*([^\]]+)\]/i.exec(String(note||''));
  if(!match)return 'uncategorized';
  const label=match[1].trim().toLowerCase();
  return categoryKeys.includes(label)?label:'other';
 }
 function summarize(detail){
  const groups=Object.fromEntries(categoryKeys.map(k=>[k,0]));
  let cents=0;
  const entries=(Array.isArray(detail?.entries)?detail.entries:[]).filter(e=>e.type==='debt'&&!['rejected','disputed'].includes(e.paymentStatus)&&Number.isFinite(Number(e.amount))&&Number(e.amount)>0);
  for(const e of entries){const n=Math.round(Number(e.amount)*100);if(!Number.isSafeInteger(n))continue;cents+=n;groups[category(e.note)]+=n;}
  const budget=detail?.budget==null?null:Number(detail.budget);
  return {spent:cents/100,budget:Number.isFinite(budget)?budget:null,remaining:Number.isFinite(budget)?(Math.round(budget*100)-cents)/100:null,groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v/100])),entries};
 }
 const model={parse,teamName,summarize,category};
 if(typeof module==='object'&&module.exports){module.exports=model;return}
 if(typeof window==='undefined')return;
 window.DoWeoRoboticsModel=model;
 const modeKey='doweo-robotics-entry-v1';
 const params=new URLSearchParams(location.search);
 try{if(params.get('mode')==='robotics')sessionStorage.setItem(modeKey,'1');}catch(_){}
 const requested=()=>{try{return params.get('mode')==='robotics'||sessionStorage.getItem(modeKey)==='1'}catch(_){return params.get('mode')==='robotics'}};
 if(!requested())return;
 // The dedicated route is now the app. Preserve legacy invitations and team links.
 if(location.pathname==='/'){const target=new URL('/robotics/',location.origin);for(const key of ['join','team','code'])if(params.has(key))target.searchParams.set(key,params.get(key));if(location.hash)target.hash=location.hash;try{sessionStorage.removeItem(modeKey)}catch(_){}location.replace(target.href);return;}
 const get=id=>document.getElementById(id);
 const t=key=>window.DoWeoRoboticsText?.(key)||key;
 const locale=()=>window.DoWeoI18n?.resolve(window)||'en';
 const owner=()=>window.dwSearchAccess?.snapshot?.()?.userId||null;
 const api=(...args)=>window.squareUpApi(...args);
 let root,main,status,language,account=null,items=[],selected=null,detail=null,view='list',busy=false,revision=0,notice='';
 const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
 const label=(key)=>{const n=el('span',t(key));n.dataset.r=key;return n};
 function btn(key,action,primary=false){const n=el('button',t(key),'r-button'+(primary?' r-primary':''));n.type='button';n.dataset.r=key;n.addEventListener('click',action);return n}
 const money=(amount,currency='USD')=>{try{return new Intl.NumberFormat(locale(),{style:'currency',currency}).format(amount)}catch(_){return String(amount)}};
 const safeCurrency=c=>/^[A-Z]{3}$/.test(c||'')?c:'USD';
 const note=key=>el('p',t(key),'r-note');
 function message(key){notice=key||'';if(status)status.textContent=notice?t(notice):''}
 function clearMode(){
  try{sessionStorage.removeItem(modeKey)}catch(_){}
  const url=new URL(location.href);url.searchParams.delete('mode');url.searchParams.delete('team');history.replaceState(history.state,'',url.pathname+url.search+url.hash);
 }
 function exit(){clearMode();root.hidden=true;document.body.classList.remove('dw-robotics-active');revision++;account=null;items=[];selected=null;detail=null;location.assign('/');}
 function languageSetup(){
  const i=window.DoWeoI18n;if(!i)return;
  language.replaceChildren(new Option(i.t(locale(),'auto'),'auto'),...i.SUPPORTED.map(c=>new Option(i.NAMES[c],c)));
  language.value=i.read(window)||'auto';language.setAttribute('aria-label',i.t(locale(),'language'));
  language.addEventListener('change',()=>i.set(window,language.value));
 }
 function localize(){
  if(!root)return;root.dir=['he','ar'].includes(locale())?'rtl':'ltr';
  const i=window.DoWeoI18n;
  if(i&&language.options.length){language.value=i.read(window)||'auto';language.options[0].textContent=i.t(locale(),'auto');language.setAttribute('aria-label',i.t(locale(),'language'))}
  root.querySelectorAll('[data-r]').forEach(n=>n.textContent=t(n.dataset.r));
  status.textContent=notice?t(notice):'';
  // Preserve unsubmitted inputs on a language change.
  if(view==='detail'&&detail&&!busy)renderDetail();
 }
 function init(){
  if(root)return;
  root=el('section',undefined,'dw-robotics');root.id='dw-robotics-workspace';root.hidden=true;root.setAttribute('data-user-content','');root.setAttribute('aria-label','DoWeo Robotics');
  const header=el('header',undefined,'r-header'),brand=el('div',undefined,'r-brand'),logo=el('img');logo.src='/icons/icon-192.png';logo.alt='';brand.append(logo,el('span','DoWeo Robotics'));
  const nav=el('div',undefined,'r-nav');language=el('select',undefined,'r-language');nav.append(language,btn('main',exit));header.append(brand,nav);
  main=el('main',undefined,'r-main');status=el('p',undefined,'r-note');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  root.append(header,main,status);status.style.cssText='max-width:1120px;margin:0 auto;padding:0 24px 24px';document.body.append(root);languageSetup();localize();
 }
 function resetMain(){main.replaceChildren();root.scrollTop=0;}
 function titlebar(key,...actions){const bar=el('div',undefined,'r-titlebar'),title=el('h1',t(key));title.dataset.r=key;const group=el('div',undefined,'r-actions');group.append(...actions);bar.append(title,group);return bar}
 function renderList(){
  if(!root)return;view='list';selected=null;detail=null;resetMain();main.append(titlebar('teams',btn('refresh',load),btn('create',renderCreate,true)),note('intro'));
  const list=el('div',undefined,'r-list');main.append(list);
  if(!items.length){const card=el('div',undefined,'r-card');card.append(el('h2',t('empty')),note('emptyHint'));list.append(card);return}
  for(const row of items){
   const info=parse(row.name);if(!info)continue;
   const b=el('button',undefined,'r-card');b.type='button';b.append(el('div',info.program+' #'+info.number+' · '+info.season,'r-eyebrow'),el('h2',info.name),el('small',String(row.memberCount||0)+' · '+t('Members')));b.addEventListener('click',()=>open(row.id));list.append(b);
  }
 }
 function inputField(form,key,control,wide=false){const l=el('label');if(wide)l.className='r-wide';l.append(label(key),control);form.append(l);return control}
 function input(name,type,opts={}){const n=el('input');n.name=name;n.type=type;Object.assign(n,opts);return n}
 function renderCreate(){
  if(busy)return;view='create';resetMain();message('');main.append(titlebar('create',btn('back',renderList)));
  const form=el('form',undefined,'r-form r-card');
  const name=inputField(form,'name',input('name','text',{required:true,maxLength:45}),true);
  const program=el('select');program.name='program';for(const p of ['FTC','FRC','FLL'])program.add(new Option(p,p));inputField(form,'program',program);
  const number=inputField(form,'number',input('number','text',{required:true,maxLength:7,pattern:'[0-9]{1,7}',inputMode:'numeric'}));
  const today=new Date(),year=today.getMonth()>=6?today.getFullYear():today.getFullYear()-1;
  const season=inputField(form,'season',input('season','text',{required:true,maxLength:7,value:year+'–'+String(year+1).slice(-2),pattern:'[0-9]{4}[–-][0-9]{2}'}));
  const currency=el('select');currency.name='currency';const existing=get('new-currency');const values=existing?[...existing.options].filter(o=>/^[A-Z]{3}$/.test(o.value)).map(o=>[o.value,o.textContent]):[['USD','USD'],['CAD','CAD'],['EUR','EUR'],['GBP','GBP'],['ILS','ILS']];for(const [v,n] of values)currency.add(new Option(n,v));if(values.some(([v])=>v==='USD'))currency.value='USD';inputField(form,'currency',currency);
  const budget=inputField(form,'budget',input('budget','number',{required:true,min:'0.01',max:'10000000000',step:'0.01'}),true);
  const actions=el('div',undefined,'r-actions r-wide');const submit=btn('create',()=>{},true);submit.type='submit';actions.append(submit,btn('Cancel',renderList));form.append(actions);main.append(form);
  form.addEventListener('submit',async e=>{
   e.preventDefault();if(busy||!owner()||!form.reportValidity())return;
   const title=teamName(program.value,number.value,name.value.trim(),season.value.replace('-','–'));
   const amount=Number(budget.value);if(!parse(title)||title.length>80||!name.value.trim()||!Number.isFinite(amount)||amount<=0){message('error');return}
   busy=true;submit.disabled=true;message('loading');const who=owner();let created=null;
   try{
    created=await api('trackers','POST',{name:title,currency:currency.value,entries:[]});
    if(who!==owner())return;
    try{detail=await api('trackers/'+encodeURIComponent(created.id)+'/budget','PATCH',{amount});message('');}
    catch(_){detail=created;message('created');}
    if(who!==owner())return;
    items.push({id:created.id,name:created.name,currency:created.currency,memberCount:1});selected=created.id;renderDetail();
   }catch(err){if(who===owner())message('error');}
   finally{busy=false;submit.disabled=false;}
  });
 }
 function metric(key,value,currency,green=false){const card=el('div',undefined,'r-card');card.append(el('small',t(key)),el('strong',value==null?'—':money(value,currency),'r-value'+(green?(value<0?' r-over':' r-green'):'')));return card}
 function renderDetail(){
  if(!detail||!parse(detail.name))return;view='detail';resetMain();const info=parse(detail.name),currency=safeCurrency(detail.currency),s=summarize(detail);
  const heading=el('div',undefined,'r-titlebar'),copy=el('div');copy.append(el('div',info.program+' #'+info.number+' · '+info.season,'r-eyebrow'),el('h1',info.name));heading.append(copy,btn('back',renderList));main.append(heading);
  const actions=el('div',undefined,'r-actions');actions.append(btn('refresh',()=>open(selected)),btn('Open Tracker',()=>openRegular(),true),btn('Add Expense',()=>openRegular('expense')));
  if(detail.role!=='viewer')actions.append(btn('invite',invite));else actions.lastChild.disabled=true;main.append(actions);
  const grid=el('div',undefined,'r-grid');grid.append(metric('budget',s.budget,currency),metric('spent',s.spent,currency),metric('remaining',s.remaining,currency,true));main.append(grid);
  if(s.budget&&s.budget>0){const progress=el('div',undefined,'r-track'),fill=el('div',undefined,'r-fill');fill.style.width=Math.max(0,Math.min(100,s.spent/s.budget*100))+'%';progress.setAttribute('role','progressbar');progress.setAttribute('aria-label',t('spent'));progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');progress.setAttribute('aria-valuenow',String(Math.min(100,Math.round(s.spent/s.budget*100))));progress.append(fill);main.append(progress)}
  const groups=el('section',undefined,'r-card');groups.append(el('h2',t('departments')),note('shares'));
  for(const key of categoryKeys){const row=el('div',undefined,'r-row');row.append(el('span',t(key)),el('strong',money(s.groups[key],currency)));groups.append(row)}
  main.append(groups);
  const recent=el('section',undefined,'r-card');recent.style.marginTop='16px';recent.append(el('h2',t('Recent activity')));
  if(!s.entries.length)recent.append(note('noExpenses'));
  for(const entry of s.entries.slice().reverse().slice(0,12)){const row=el('div',undefined,'r-row'),copy=el('div');copy.append(el('strong',String(entry.note||t('Expenses')).replace(/^\[Category:\s*[^\]]+\]\s*/i,'')),el('small',String(entry.date||'')));row.append(copy,el('strong',money(Number(entry.amount),currency)));recent.append(row)}main.append(recent);
  if(detail.role==='owner'){
   const form=el('form',undefined,'r-card r-form');form.style.marginTop='16px';
   const b=inputField(form,'budget',input('budget','number',{required:true,min:'0.01',max:'10000000000',step:'0.01',value:s.budget==null?'':String(s.budget)}));
   const save=btn('Save',()=>{},true);save.type='submit';form.append(save);main.append(form);
   form.addEventListener('submit',async e=>{e.preventDefault();if(busy||!owner()||!selected)return;busy=true;save.disabled=true;const who=owner(),id=selected;try{const next=await api('trackers/'+encodeURIComponent(id)+'/budget','PATCH',{amount:Number(b.value)});if(who!==owner()||id!==selected)return;detail=next;message('');renderDetail()}catch(_){if(who===owner())message('error')}finally{busy=false;save.disabled=false}});
  }
 }
 async function invite(){
  if(busy||!selected||!owner())return;busy=true;const who=owner(),id=selected;message('loading');
  try{const r=await api('trackers/'+encodeURIComponent(id)+'/invite','POST',{});if(who!==owner()||id!==selected)return;if(!r.token)throw Error('Missing token');const box=el('div',undefined,'r-card');box.style.marginTop='16px';const link=input('invite','text',{readOnly:true,value:location.origin+'/?join='+encodeURIComponent(r.token)+'&mode=robotics'});const copy=btn('copy',async()=>{try{await navigator.clipboard.writeText(link.value);message('copied')}catch(_){link.select()}});box.append(el('h2',t('inviteLink')),link,copy);main.prepend(box);link.focus();link.select();message('');}catch(_){if(who===owner())message('error')}finally{busy=false}
 }
 async function openRegular(action){
  if(busy||!selected)return;busy=true;message('loading');const who=owner(),id=selected;
  try{if(!window.dwRoboticsOpenTracker)throw Error('Tracker unavailable');await window.dwRoboticsOpenTracker(id);if(who!==owner()||id!==selected)return;clearMode();root.hidden=true;document.body.classList.remove('dw-robotics-active');revision++;if(action==='expense')get('quick-expense')?.click();}
  catch(_){if(who===owner())message('error')}finally{busy=false}
 }
 async function open(id){
  if(!owner()||!id||busy)return;const ticket=++revision,who=owner();message('loading');
  try{const data=await api('trackers/'+encodeURIComponent(id));if(ticket!==revision||who!==owner())return;if(!parse(data.name))throw Error('Not a robotics team');selected=id;detail=data;message('');renderDetail();}
  catch(_){if(ticket===revision&&who===owner())message('error')}
 }
 async function load(){
  if(!owner()||busy)return;const ticket=++revision,who=owner();message('loading');
  try{const data=await api('trackers');if(ticket!==revision||who!==owner())return;items=(Array.isArray(data)?data:[]).filter(x=>parse(x.name));message('');renderList();const preferred=params.get('team');if(preferred&&items.some(x=>x.id===preferred))open(preferred);}
  catch(_){if(ticket===revision&&who===owner())message('error')}
 }
 function sync(){
  if(!requested()||!root)return;
  const user=owner();
  if(!user||document.documentElement.classList.contains('sq-auth-loading')||document.body.classList.contains('sq-auth-guest')){
   if(account){revision++;account=null;items=[];detail=null;selected=null;main.replaceChildren();message('');}
   root.hidden=true;document.body.classList.remove('dw-robotics-active');return;
  }
  if(account===user)return;
  account=user;root.hidden=false;document.body.classList.add('dw-robotics-active');renderList();load();
 }
 function start(){init();sync();const observer=new MutationObserver(sync);observer.observe(document.body,{attributes:true,attributeFilter:['class']});observer.observe(document.documentElement,{attributes:true,attributeFilter:['class']});window.addEventListener('dw-inbox-account-changed',sync);window.addEventListener('squareup:tracker-detail',()=>{sync();if(account&&view==='list'&&!busy&&params.has('join'))load()});document.addEventListener('doweo:languagechange',localize);window.addEventListener('pageshow',sync);}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
