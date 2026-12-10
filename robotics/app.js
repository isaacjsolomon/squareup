import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
const sb=createClient('https://pajrdqarszbnrlstoyly.supabase.co','sb_publishable_iyr6Jv8Xa4FjmkQNANtVUA_xaguZX5q');
const app=document.getElementById('r-app'), loc=()=>window.DoWeoI18n?.resolve(window)||'en';
const t=k=>window.DoWeoRoboticsText?.(k)||k;
/* Robotics-only loader: shared by startup, auth, data and dialog requests. */
const loadingNode=document.getElementById('r-loading');
let loadingCount=1,loadingTimer=null,bootPending=true;
function syncLoaderHost(){
 const host=(!loadingNode.hidden&&document.querySelector('dialog.r-dialog[open]'))||document.body;
 if(loadingNode.parentNode!==host)host.append(loadingNode);
}
function showLoading(){
 loadingTimer=null;
 if(!loadingCount)return;
 document.getElementById('r-loading-label').textContent=t('loading');
 loadingNode.hidden=false;
 app.setAttribute('aria-busy','true');
 syncLoaderHost();
}
function endLoading(){
 loadingCount=Math.max(0,loadingCount-1);
 if(loadingCount)return;
 if(loadingTimer!==null){clearTimeout(loadingTimer);loadingTimer=null;}
 loadingNode.hidden=true;
 loadingNode.classList.remove('r-loading-startup');
 app.removeAttribute('aria-busy');
 syncLoaderHost();
}
function beginLoading(immediate=false){
 loadingCount++;
 if(immediate){
  if(loadingTimer!==null){clearTimeout(loadingTimer);loadingTimer=null;}
  showLoading();
 }else if(loadingNode.hidden&&loadingTimer===null){
  loadingTimer=setTimeout(showLoading,180);
 }
 let released=false;
 return ()=>{if(!released){released=true;endLoading();}};
}
function finishBoot(){if(bootPending){bootPending=false;endLoading();}}

const e=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const b=(label,fn,primary=false)=>{const n=e('button',t(label),'r-button'+(primary?' r-primary':''));n.type='button';n.onclick=fn;if(label==='Close'||label==='Cancel')n.classList.add('r-close-button');return n};
const input=(name,type='text',props={})=>Object.assign(e('input'),{name,type},props);
const select=(name,options)=>{const n=e('select');n.name=name;for(const [v,label] of options)n.add(new Option(t(label),v));return n};
const field=(form,label,control,wide=false)=>{const l=e('label',undefined,wide?'r-wide':'');l.append(e('span',t(label)),control);form.append(l);return control};
const parse=name=>{const m=/^(FTC|FRC|FLL) #([0-9]{1,7}) · (.+) · ([0-9]{4}–[0-9]{2})$/.exec(String(name||''));return m?{program:m[1],number:m[2],name:m[3],season:m[4]}:null};
const routes=['setup','overview','teams','budgets','purchases','approvals','reimbursements','dues','sponsors','reports','members','chat','events','settings','notifications','tasks','resources','announcements'];
// Retired records remain in existing team-scoped storage; no destructive migration.
const retiredRoutes={inbox:'notifications',impact:'events',portfolio:'reports'};
let taskMine=false;
const teamRoutes=['members','resources','announcements','setup'];
function canonicalRoute(next){if(next==='attendance'||next==='competition-prep')return 'events';return retiredRoutes[next]||(next==='my-work'?'tasks':next==='outreach'?'events':next)}
const labels={setup:'Team setup',overview:'Overview','my-work':'My Work',teams:'teams',budgets:'budget',purchases:'Purchases',approvals:'Approvals',reimbursements:'Reimbursements',dues:'Team Dues',sponsors:'Sponsorships',reports:'Analytics & Reports',members:'Members',chat:'Chat',settings:'Settings',notifications:'Notifications',events:'Events',outreach:'Outreach',tasks:'Tasks',impact:'Outreach & Impact',portfolio:'Reports & Portfolio',resources:'Resources',announcements:'Announcements',inbox:'Inbox',more:'More'};
const iconPaths={setup:'M4 4h16v16H4zM7 12l3 3 7-7',tasks:'M3 6h2m3 0h13M3 12h2m3 0h13M3 18h2m3 0h13',impact:'M3 10v4h4l11 5V5L7 10H3m4 4 2 6h3l-2-5',portfolio:'M3 3v18h18M7 16v-5m5 5V6m5 10v-8',resources:'M3 5h7l2 3h9v12H3z',announcements:'M3 10v4h4l11 5V5L7 10H3m4 4 2 6h3l-2-5',inbox:'M3 5h18v14H3zM3 6l9 7 9-7',events:'M3 5h18v16H3zM3 9h18M7 3v4m10-4v4',outreach:'M3 10v4h4l11 5V5L7 10H3m4 4 2 6h3l-2-5',overview:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',teams:'M16 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m10 11v-3a4 4 0 0 0-3-4m0-12a4 4 0 0 1 0 8',budgets:'M3 5h18v14H3zM3 9h18m-6 5h3',purchases:'M3 4h3l3 12h10l3-9H7m3 13h.01M19 20h.01',approvals:'M5 4h14v17H5zM9 12l2 2 4-4M9 4V2h6v2',reimbursements:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 4h6',sponsors:'M3 8l4-4 5 4 5-4 4 4-9 12z',reports:'M3 3v18h18M7 16v-5m5 5V6m5 10v-8',members:'M3 4h18v16H3zM7 9a2 2 0 1 0 4 0 2 2 0 0 0-4 0m-1 7a3 3 0 0 1 6 0m3-7h3m-3 4h3',chat:'M4 4h16v12h-9l-5 4v-4H4z',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',more:'M4 6h16M4 12h16M4 18h16'};
function icon(key){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');p.setAttribute('d',iconPaths[key]||iconPaths.more);s.append(p);return s}
let session=null,teams=[],team=null,records=[],permissions=null,page='overview',busy=false,seq=0,notice='',authView='login',search='',dialog=null,chatRows=[],profile=null;
const query=new URLSearchParams(location.search), inviteToken=query.get('join');
const preferred=()=>['robotics','both'].includes(session?.user?.user_metadata?.doweo_experience)?session.user.user_metadata.doweo_experience:'personal';
function experienceChoices(form,initial){
 const group=e('fieldset',undefined,'dw-mode-choices r-wide');group.append(e('legend',t('chooseMode')));
 const controls={};for(const key of ['personal','robotics']){const label=e('label',undefined,'dw-mode-check'),check=input('experience','checkbox',{value:key,checked:initial==='both'||initial===key});controls[key]=check;label.append(check,e('span',t(key)));group.append(label)}
 form.append(group);return {get value(){return controls.personal.checked&&controls.robotics.checked?'both':controls.personal.checked?'personal':controls.robotics.checked?'robotics':''}};
}
function dualSwitch(){const n=b('switchPersonal',()=>{if(preferred()==='both')location.assign('/')});n.classList.add('r-dual-switch');return n}

async function saveExperience(mode){const done=beginLoading();try{
 if(!session||!['personal','robotics','both'].includes(mode))throw Error('Invalid experience');
 const owner=session.user.id;
 const {data,error}=await sb.auth.updateUser({data:{doweo_experience:mode}});
 if(error)throw error;
 if(session?.user?.id!==owner||data.user?.id!==owner||data.user?.user_metadata?.doweo_experience!==mode)throw Error('Preference was not saved');
 session={...session,user:data.user};
 if(mode==='personal')location.assign('/');
}finally{done()}}
function modeCard(){
 const c=card('experience'),f=e('form',undefined,'r-form');
 c.append(e('p',t('modeHint')));
 const choice=field(f,'experience',select('experience',[['personal','personal'],['robotics','robotics'],['both','both']]),true);
 choice.value=preferred();const save=b('saveMode',()=>{},true);save.type='submit';f.append(save);
 f.onsubmit=async ev=>{ev.preventDefault();save.disabled=true;try{await saveExperience(choice.value);if(choice.value!=='personal'){render();msg(t('Save'));}}catch(err){msg(err.message,true)}finally{save.disabled=false}};
 c.append(f);return c;
}
function chooseFirstExperience(){
 app.replaceChildren();const main=e('main',undefined,'r-main'),c=card('chooseMode'),f=e('form',undefined,'r-form');
 c.append(e('p',t('modeHint')));
 const choice=experienceChoices(f,'robotics');
 const save=b('saveMode',()=>{},true);save.type='submit';f.append(save);
 const status=e('p',undefined,'r-message');status.setAttribute('role','status');
 f.onsubmit=async ev=>{ev.preventDefault();save.disabled=true;const done=beginLoading();try{if(!choice.value)throw Error(t('selectExperience'));await saveExperience(choice.value);if(choice.value!=='personal')await load()}catch(err){status.textContent=err.message}finally{save.disabled=false;done()}};
 c.append(f,status);main.append(c);app.append(main);
}
const teamKey=()=> 'doweo-robotics-team:'+session?.user?.id;
const defaultTeamKey=()=>teamKey()+':default';
const allowed=key=>team?.role==='owner'||permissions?.permissions?.[key]===true;
const manage=()=>allowed('change_settings'), add=()=>allowed('add_expenses');
const currency=()=>team?.currency||'USD',money=n=>n==null?'—':new Intl.NumberFormat(loc(),{style:'currency',currency:currency()}).format(n);
const date=()=>new Date().toISOString().slice(0,10);
const brand=()=>{const n=e('a',undefined,'r-brand');n.href='/robotics/';const img=e('img');img.src='/robotics/brand.svg?v=2';img.alt='';n.append(img,e('span','DoWeo Robotics'));return n};
function lang(){const i=window.DoWeoI18n,s=e('select',undefined,'r-language');s.setAttribute('aria-label',i?.t(loc(),'language')||'Language');if(i){for(const code of ['auto',...i.SUPPORTED])s.add(new Option(code==='auto'?i.t(loc(),'auto'):i.NAMES[code],code));s.value=i.read(window)||'auto';s.onchange=()=>i.set(window,s.value)}return s}
function msg(text,error=false){notice=text;const s=document.getElementById('r-status');if(s){s.textContent=text;s.classList.toggle('r-error',error)}}
async function api(path,method='GET',body){const done=beginLoading();try{const {data}=await sb.auth.getSession();if(!data.session)throw Error('Sign in to continue.');const r=await fetch('/api/'+path,{method,headers:{Authorization:'Bearer '+data.session.access_token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});const json=await r.json().catch(()=>({}));if(!r.ok)throw Error(json.error||'Request failed');return json}finally{done()}}
const endpoint=(tail='')=>'trackers/'+encodeURIComponent(team.id)+(tail?'/'+tail:'');
async function task(fn){if(busy)return;busy=true;const done=beginLoading(),who=session?.user?.id;try{await fn()}catch(err){if(who===session?.user?.id)msg(err.message,true)}finally{busy=false;done()}}
function total(kind,filter=()=>true){return records.filter(r=>r.kind===kind&&filter(r)).reduce((n,r)=>n+Math.round(Number(r.amount)*100),0)/100}
function stats(){const spent=total('purchase')+total('request',r=>r.status==='completed'),committed=total('request',r=>r.status==='approved'),budget=team?.budget==null?null:Number(team.budget);return{spent,committed,budget,remaining:budget==null?null:budget-spent,available:budget==null?null:budget-spent-committed,funding:total('funding',r=>r.status==='received')+duesCollected(),pending:records.filter(r=>r.kind==='request'&&r.status==='pending').length}}
function go(next,replace=false){taskMine=next==='my-work';next=canonicalRoute(next);if(next==='chat'&&team){openSharedChat();return}if(next==='outreach')next='events';if(!routes.includes(next)&&next!=='more')next='overview';if(!team&&!['overview','teams','settings','more','notifications'].includes(next))next='teams';page=next;search='';notice='';const url=new URL(location.href);url.searchParams.delete('join');if(team)url.searchParams.set('team',team.id);else url.searchParams.delete('team');url.hash=next;if(replace)history.replaceState({},'',url);else history.pushState({},'',url);render();scrollTo(0,0);if(next==='chat')loadChat();if(next==='settings')loadProfile();if(['overview','events'].includes(next)&&team)loadSchedule()}
async function loadTeam(id,nav=true){const ticket=++seq,who=session?.user?.id;const [d,r,p]=await Promise.all([api('trackers/'+id),api('trackers/'+id+'/robotics'),api('trackers/'+id+'/permissions')]);if(ticket!==seq||who!==session?.user?.id)return;if(!parse(d.name))throw Error('Not a robotics team');team=d;records=r;duesSnapshot=null;resetSponsors();if(nav)sponsorScope=[id];permissions=p.members?.find(m=>m.id===who)||null;chatRows=[];void loadDuesSummary(id,who);try{localStorage.setItem(teamKey(),id)}catch(_){}if(nav)go('overview');else render();void refreshSidebarChatBadge();void fetchWorkspace().catch(()=>{})}
async function refreshTeams(){const who=session?.user?.id;const list=await api('trackers');if(who!==session?.user?.id)return;teams=list.filter(x=>parse(x.name));}
async function load(){await refreshTeams();const id=[query.get('team'),localStorage.getItem(defaultTeamKey()),localStorage.getItem(teamKey())].find(key=>teams.some(x=>x.id===key));if(id&&teams.some(x=>x.id===id)){await loadTeam(id,false);go(location.hash.slice(1)||'overview',true)}else if(teams.length===1){await loadTeam(teams[0].id,false);go('overview',true)}else go(['settings','notifications','teams'].includes(location.hash.slice(1))?location.hash.slice(1):'overview',true)}
async function refresh(){if(team)await loadTeam(team.id,false);else{await refreshTeams();render()}}
const financeRoutes=['budgets','purchases','approvals','reimbursements','dues','reports'],managementRoutes=['members','chat'];
const expandedGroups=new Set();
function navGroup(key,title,children){
 const group=e('div',undefined,'r-nav-group'),toggle=e('button',undefined,'r-nav-item r-group-toggle'),panel=e('div',undefined,'r-group-links');
 toggle.type='button';toggle.append(icon(key),e('span',t(title)),e('span','⌄','r-group-chevron'));
 for(const child of children)panel.append(navButton(child));
 let open=expandedGroups.has(title)||children.includes(page);
 const paint=()=>{toggle.setAttribute('aria-expanded',String(open));panel.hidden=!open;};
 toggle.onclick=()=>{open=!open;if(open)expandedGroups.add(title);else expandedGroups.delete(title);paint()};
 paint();group.append(toggle,panel);return group;
}
function financeNav(){const n=e('button',undefined,'r-nav-item r-finance-nav');n.type='button';n.append(icon('budgets'),e('span',t('Finance & Budgeting')));if(financeRoutes.includes(page))n.setAttribute('aria-current','page');n.onclick=()=>go('budgets');return n}
function sidebarSection(title,items){const group=e('section',undefined,'r-sidebar-section');group.setAttribute('aria-label',t(title));group.append(e('div',t(title),'r-sidebar-caption'),...items);for(const n of items){const label=n.querySelector('span')?.textContent||'';n.title=label;n.setAttribute('aria-label',label)}return group}
function simplifiedNav(nav){const directory=e('button',undefined,'r-nav-item');directory.type='button';directory.append(icon('teams'),e('span','Directory'));directory.onclick=openFtcDirectory;const teamNav=navButton('members');teamNav.querySelector('span').textContent=t('Team');if(teamRoutes.includes(page))teamNav.setAttribute('aria-current','page');const events=navButton('events');nav.append(sidebarSection('Workspace',[navButton('overview'),financeNav(),navButton('sponsors'),navButton('tasks'),teamNav,directory,events,sidebarChatNav()]),sidebarSection('Updates',[notificationNav()]))}
function sidebarKey(){return 'doweo-robotics-sidebar:'+String(session?.user?.id||'')}
function sidebarCollapsed(){try{return localStorage.getItem(sidebarKey())==='collapsed'}catch{return false}}
function sidebarCollapseButton(wrap){const n=e('button',undefined,'r-sidebar-collapse');n.type='button';function paint(value){wrap.classList.toggle('r-sidebar-collapsed',value);n.setAttribute('aria-expanded',String(!value));const label=t(value?'Expand sidebar':'Collapse sidebar');n.title=label;n.setAttribute('aria-label',label);const pic=icon('more');pic.firstChild.setAttribute('d',value?'M4 4h16v16H4zM9 4v16m4-12 4 4-4 4':'M4 4h16v16H4zM9 4v16m8-12-4 4 4 4');n.replaceChildren(pic)}paint(sidebarCollapsed());n.onclick=()=>{const next=!wrap.classList.contains('r-sidebar-collapsed');try{localStorage.setItem(sidebarKey(),next?'collapsed':'expanded')}catch{}paint(next)};return n}
function sidebarAccount(){const details=e('details',undefined,'r-sidebar-account'),summary=e('summary'),member=team?.members?.find(m=>m.id===session?.user?.id),meta=session?.user?.user_metadata||{},name=String(profile?.displayName||member?.name||meta.full_name||meta.display_name||meta.name||'').trim(),display=name&&!name.includes('@')?name:t('My account');summary.setAttribute('aria-label',t('Account menu'));summary.title=t('Account menu');const copy=e('span',undefined,'r-sidebar-account-copy');copy.append(e('strong',display),e('small',t('My account')));const avatar=memberAvatar({id:session?.user?.id,name:display,photo:profile?.photo||member?.photo});const more=icon('more');more.firstChild.setAttribute('d','M5 12h.01M12 12h.01M19 12h.01');more.setAttribute('stroke-width','3');summary.append(avatar,copy,more);const menu=e('div',undefined,'r-sidebar-account-menu');const settings=b('Settings',()=>{details.open=false;go('settings')});settings.prepend(icon('settings'));const logout=b('Log out',()=>{details.open=false;task(()=>sb.auth.signOut())});menu.append(settings,logout);details.append(summary,menu);return details}
function decorateTeamSwitcher(switcher){const info=team?parse(team.name):null,copy=e('span',undefined,'r-switch-copy'),symbol=e('span',undefined,'r-switch-logo');const fallback=switcher.querySelector('svg');symbol.append(fallback);if(team?.robotics_profile?.logo&&/^data:image\/(?:png|jpeg|webp);base64,/.test(team.robotics_profile.logo)){const img=e('img');img.src=team.robotics_profile.logo;img.alt='';fallback.hidden=true;img.onerror=()=>{img.remove();fallback.hidden=false};symbol.append(img)}copy.append(e('strong',info?.name||t('teams')),e('small',info?info.program+' #'+info.number:t('Choose a team')));switcher.prepend(symbol,copy,e('span','⌄','r-switch-chevron'));switcher.title=info?info.name+' · '+info.program+' #'+info.number:t('teams')}


window.dwRobotPreferences={
 owner:()=>session?.user?.id||null,
 pages:()=>[['overview','Overview'],['teams','My teams'],['budgets','Finance & Budgeting'],['purchases','Expenses'],['sponsors','Sponsorships'],['tasks','Tasks'],['members','Team'],['events','Events'],['chat','Chat'],['reports','Reports'],['notifications','Notifications'],['settings','Settings']].map(([id,label])=>[id,label,()=>go(id)])
};

function shell(){paintBackground();app.replaceChildren();document.documentElement.dir=['he','ar'].includes(loc())?'rtl':'ltr';const wrap=e('div',undefined,'r-app-shell'),side=e('aside',undefined,'r-side'),nav=e('nav',undefined,'r-sidebar-nav');const sideHead=e('div',undefined,'r-side-head');sideHead.append(brand(),sidebarCollapseButton(wrap));const sidePicker=e('div',undefined,'r-side-picker');side.append(sideHead,sidePicker);const sidebarAdd=b('+ Add',newMenu,true);sidebarAdd.classList.add('r-parity-add');sidebarAdd.setAttribute('aria-label',t('Add'));sidebarAdd.title=t('Add');side.append(sidebarAdd);simplifiedNav(nav);side.append(nav);const bottom=e('div',undefined,'r-side-bottom');if(preferred()==='both'){const modeSwitch=dualSwitch();modeSwitch.replaceChildren(icon('overview'),e('span',t('switchPersonal')));modeSwitch.title=t('switchPersonal');modeSwitch.setAttribute('aria-label',t('switchPersonal'));bottom.append(modeSwitch)}const settings=navButton('settings');settings.title=t('Settings');settings.setAttribute('aria-label',t('Settings'));bottom.prepend(settings,roboticsFeedbackButton(true));bottom.append(sidebarAccount());side.append(bottom);const content=e('div',undefined,'r-content'),top=e('header',undefined,'r-top'),mobileBrand=brand();mobileBrand.classList.add('r-mobile-only');top.append(mobileBrand);const picker=select('team',[['','Manage teams'],...teams.map(x=>[x.id,parse(x.name)?.name||x.name]),['__directory','Find a team']]);picker.setAttribute('aria-label',t('teams'));picker.value=team?.id||'';picker.onchange=()=>task(async()=>{if(picker.value==='__directory'){picker.value=team?.id||'';openFtcDirectory()}else if(picker.value)await loadTeam(picker.value);else go('teams')});const tools=e('div',undefined,'r-top-tools');const switcher=e('label',undefined,'r-team-switch');switcher.append(icon('teams'),picker);decorateTeamSwitcher(switcher);tools.append(switcher);const account=e('button',undefined,'r-account-tool');account.type='button';account.title=t('Settings');account.setAttribute('aria-label',t('Account'));const display=String(profile?.displayName||session?.user?.user_metadata?.full_name||session?.user?.email||'').trim();account.textContent=display?Array.from(display)[0].toUpperCase():'•';account.onclick=()=>go('settings');tools.append(account);top.append(tools);const main=e('main',undefined,'r-main r-page'+(page==='overview'?' r-home-page':''));main.dataset.page=page;const status=e('p',notice,'r-message r-status-bar');status.id='r-status';status.setAttribute('role','status');content.append(top,status,main);const dock=e('nav',undefined,'r-mobile-nav');dock.setAttribute('aria-label',t('Mobile navigation'));const mobileFinance=financeNav();mobileFinance.querySelector('span').textContent=t('Finance');const more=navButton('more');if(!['overview','chat',...financeRoutes].includes(page))more.setAttribute('aria-current','page');const plus=b('+',newMenu);plus.className='r-add r-simple-dock-add';plus.setAttribute('aria-label',t('Add'));dock.append(navButton('overview'),mobileFinance,plus,sidebarChatNav(),more);wrap.append(side,content,dock);app.append(wrap);positionWorkspaceControls();return main}
function positionWorkspaceControls(){
 const sideHead=app.querySelector('.r-side-head'),sidePicker=app.querySelector('.r-side-picker'),tools=app.querySelector('.r-top-tools');
 if(!sideHead||!sidePicker||!tools)return;
 const switcher=app.querySelector('.r-team-switch'),account=app.querySelector('.r-account-tool');
 if(!switcher||!account)return;
 if(matchMedia('(min-width:761px)').matches){sidePicker.append(switcher)}
 else tools.append(switcher,account);
}
window.addEventListener('resize',positionWorkspaceControls,{passive:true});
document.addEventListener('click',event=>{for(const menu of app.querySelectorAll('.r-team-menu[open],.r-sidebar-account[open]'))if(!menu.contains(event.target))menu.open=false});
document.addEventListener('keydown',event=>{if(event.key==='Escape')for(const menu of app.querySelectorAll('.r-team-menu[open],.r-sidebar-account[open]')){menu.open=false;menu.querySelector('summary')?.focus()}});
function navButton(key){const n=e('button',undefined,'r-nav-item');n.type='button';n.append(icon(key),e('span',t(labels[key])));if(page===key)n.setAttribute('aria-current','page');n.onclick=()=>go(key);return n}
function teamWorkspaceTabs(main){const bar=e('nav',undefined,'r-finance-tabs r-simple-workspace-tabs');bar.setAttribute('aria-label',t('Team sections'));for(const [key,label] of [['members','Members & Departments'],['resources','Resources'],['announcements','Announcements'],...(manage()?[['setup','Team setup']]:[])]){const btn=b(label,()=>go(key));if(page===key)btn.setAttribute('aria-current','page');bar.append(btn)}main.append(bar)}
function heading(main,title,...actions){const bar=e('div',undefined,'r-titlebar'),copy=e('div');if(team&&page!=='teams'){const i=parse(team.name);copy.append(e('div',i.program+' #'+i.number+' · '+i.season,'r-eyebrow'))}copy.append(e('h1',title));const group=e('div',undefined,'r-actions');group.append(...actions);bar.append(copy,group);main.append(bar)}
function card(title){const c=e('section',undefined,'r-card r-section');if(title)c.append(e('h2',t(title)));return c}
function metric(label,value,green=false){const c=e('div',undefined,'r-card');c.append(e('small',t(label)),e('strong',value,'r-value'+(green?' r-green':'')));return c}
function progress(parent,spent,budget){if(!budget)return;const track=e('div',undefined,'r-track'),fill=e('div',undefined,'r-fill');fill.style.width=Math.max(0,Math.min(100,spent/budget*100))+'%';track.append(fill);parent.append(track)}
function row(label,value){const n=e('div',undefined,'r-row');n.append(e('span',t(label)),e('strong',value));return n}

/* Robotics operations workspace: saved team records, not local demo data. */
const operationConfigs={
 task:{title:'Tasks',single:'task',description:'Plan work, assign responsibilities and track deadlines.',statuses:[['todo','To do'],['doing','In progress'],['done','Done']]},
 campaign:{title:'Fundraising campaigns',single:'campaign',description:'Track external fundraising goals and progress. Campaign totals are not added to your budget automatically.',statuses:[['active','Active'],['paused','Paused'],['completed','Completed']]},
 correspondence:{title:'Inbox',single:'conversation',description:'Shared correspondence log for sponsor, supplier and outreach follow-ups. This is not a connected email mailbox.',statuses:[['open','Open'],['waiting','Waiting'],['closed','Closed']]},
 announcement:{title:'Announcements',single:'announcement',description:'Share important updates with the whole team or a department.'},
 resource:{title:'Resources',single:'resource',description:'Share files, document links, policies, forms and sponsorship materials.'},
 archive:{title:'Season archives',single:'snapshot',description:'Save immutable season snapshots of finance, outreach and resource records for leadership handover.'}
};
const operationPath=(kind,id=team?.id)=>'robotics-operations?tracker_id='+encodeURIComponent(id||'')+'&kind='+encodeURIComponent(kind);
const operationWrite=kind=>['task','correspondence'].includes(kind)?(add()||manage()):manage();
const operationPerson=id=>(team?.members||[]).find(m=>m.id===id)?.name||'Unassigned';
const operationTabs={task:'board'};
function operationDownload(filename,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=e('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function operationForm(kind,record,rows,onSaved,options={}){
 const cfg=operationConfigs[kind],old=record?.data||{},teamId=team.id,{d,f}=modal((record?'Edit ':'New ')+cfg.single);d.classList.add('r-polished-dialog');const controls={};
 const title=field(f,'Title',input('title','text',{required:true,maxLength:160,value:record?.title||options.title||''}),true);
 let resourceFile=null,removeResourceFile=null;
 function addField(key,label,type='text',props={},wide=false){return controls[key]=field(f,label,input(key,type,{value:old[key]??'',...props}),wide)}
 function addSelect(key,label,opts,wide=false){const n=controls[key]=field(f,label,select(key,opts),wide);if(old[key]!==undefined)n.value=old[key];return n}
 function check(key,label){const row=e('label',undefined,'r-event-check r-wide'),n=input(key,'checkbox',{checked:!!old[key]});row.append(n,e('span',t(label)));f.append(row);controls[key]=n}
 if(kind==='task'||kind==='correspondence')addSelect('assignee','Assigned member',[['','Unassigned'],...(team.members||[]).map(m=>[m.id,m.name||'Member'])],true);
 if(kind==='task'||kind==='announcement')addSelect('department','Department',[['',kind==='announcement'?'Entire team':'Unassigned'],...departmentNames().map(n=>[n,n])],true);
 if(kind==='task'&&!record){if(controls.department&&options.department)controls.department.value=options.department;if(controls.assignee&&options.assignee)controls.assignee.value=options.assignee}if(kind==='task'){const stage=addSelect('stage','Status',options.columns||cfg.statuses);stage.value=old.stage||old.status||options.stage||'todo';if(!stage.value)stage.value='todo'}else if(cfg.statuses)addSelect('status','Status',cfg.statuses);
 if(kind==='task')addField('start','Start date (optional)','date',{value:old.start??options.date??''});
 if(['task','campaign','correspondence'].includes(kind))addField('due',kind==='campaign'?'Goal deadline':'Due date','date',kind==='task'?{value:old.due??options.date??''}:{});
 if(kind==='task'){addSelect('priority','Priority',[['normal','Normal'],['high','High'],['low','Low']]);addSelect('dependency','Depends on',[['','None'],...rows.filter(r=>r.id!==record?.id).map(r=>[r.id,r.title])],true)}
 if(kind==='campaign'){addField('goal','Goal ('+currency()+')','number',{required:true,min:0.01,max:1e9,step:.01});addField('raised','Raised externally','number',{min:0,max:1e9,step:.01});addField('url','External campaign link','url',{},true)}
 if(kind==='correspondence'){const org=addField('organization','Organization','text',{maxLength:160,value:old.organization??options.organization??''},true);const category=addSelect('category','Category',[['sponsor','Sponsor'],['supplier','Supplier'],['outreach','Outreach'],['other','Other']]);if(!record&&options.organization){category.value='sponsor';if(controls.due&&options.due)controls.due.value=options.due}}
 if(kind==='announcement'){addField('publish_at','Publish at (optional)','datetime-local',{value:old.publish_at?toLocalInput(old.publish_at):''},true);check('pinned','Pin announcement')}
 if(kind==='resource'){addField('url','Document or resource link (optional)','url',{},true);
 resourceFile=field(f,'Upload file',input('resource-file','file',{accept:'.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.png,.jpg,.jpeg,.webp,.zip,.stl,.step,.stp,.3mf,.dxf,.obj,.json,.java,.py,.md'}),true);
 f.append(e('small','Add a link, a file (up to 10 MB), or both.','r-wide r-note'));
 if(old.file){f.append(e('small','Current file: '+old.file.name,'r-wide r-note'));const remove=e('label',undefined,'r-event-check r-wide');removeResourceFile=input('remove-file','checkbox');remove.append(removeResourceFile,e('span','Remove current file'));f.append(remove)}
 resourceFile.onchange=()=>{const file=resourceFile.files?.[0];resourceFile.setCustomValidity(file&&(!file.size||file.size>10485760)?'Select a non-empty file up to 10 MB.':'');if(file&&!title.value.trim())title.value=file.name.slice(0,160);if(file&&removeResourceFile)removeResourceFile.checked=false};
 addSelect('category','Category',[['other','Other'],['sponsorship','Sponsorship'],['finance','Finance'],['outreach','Outreach'],['policies','Policies']]);addField('folder','Folder name (optional)','text',{maxLength:80,placeholder:'e.g. Engineering portfolio'},true);addSelect('department','Department',[['','Entire team'],...departmentNames().map(n=>[n,n])],true)}
 const notes=field(f,kind==='announcement'?'Message':kind==='archive'?'Handover notes':'Notes',Object.assign(e('textarea'),{name:'notes',value:old.notes||options.notes||'',maxLength:4000,required:kind==='announcement'}),true);
 const extras=kind==='task'?taskFormExtras(f,old):null;
 if(kind==='archive')f.append(e('small','This creates a dated snapshot. It does not reset the team or change any existing records.','r-wide'));
 formActions(f,d,async()=>{if(team?.id!==teamId)throw Error('Team changed');const data={notes:notes.value};for(const [key,n] of Object.entries(controls))data[key]=n.type==='checkbox'?n.checked:n.type==='number'?Number(n.value)||0:n.type==='datetime-local'&&n.value?new Date(n.value).toISOString():n.value;
 if(kind==='task'){if(data.start&&data.due&&data.start>data.due)throw Error('Start date must be on or before the due date.');const stage=data.stage;data.status=['todo','doing','done'].includes(stage)?stage:'doing';data.stage=['todo','doing','done'].includes(stage)?'':stage;data.checklist=extras.checklist();data.attachments=extras.attachments()}
 const payload={id:record?.id,title:title.value,data,...(kind==='task'?{comment:extras.comment.value,expected_updated_at:record?.updated_at}: {})};
 if(kind==='resource'){
 const file=resourceFile?.files?.[0];payload.remove_file=!!removeResourceFile?.checked;
 if(file){if(!file.size||file.size>10485760)throw Error('Select a non-empty file up to 10 MB.');const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=()=>reject(Error('Could not read file'));reader.readAsDataURL(file)});payload.attachment={name:file.name,base64:encoded}}
 if(!data.url.trim()&&!file&&(!old.file||payload.remove_file))throw Error('Add a resource link or upload a file.');
 payload.expected_updated_at=record?.updated_at;
 }
 await api(operationPath(kind,teamId),record?'PATCH':'POST',payload);d.close();await onSaved()});
}
function operationLink(label,url){try{const u=new URL(url);if(u.protocol!=='https:')return null;const a=e('a',label,'r-button');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a}catch{return null}}
async function downloadResource(id,teamId,name,version='',preview=false){const who=session?.user?.id;
 const {data}=await sb.auth.getSession();if(!data.session)throw Error('Sign in to continue.');
 const res=await fetch('/api/'+operationPath('resource',teamId)+'&download='+encodeURIComponent(id)+(version?'&version='+encodeURIComponent(version):''),{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});
 if(!res.ok){const error=await res.json().catch(()=>({}));throw Error(error.error||'Download failed')}
 const blob=await res.blob();if(team?.id!==teamId||session?.user?.id!==who)return;if(preview){const ext=String(name).split('.').at(-1).toLowerCase(),{d,f}=modal(name||'File preview');if(['png','jpg','jpeg','webp'].includes(ext)){const img=e('img');const url=URL.createObjectURL(new Blob([blob],{type:ext==='jpg'||ext==='jpeg'?'image/jpeg':'image/'+ext}));img.src=url;img.alt=name;img.className='r-resource-preview r-wide';d.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});f.append(img)}else if(['txt','csv','md','json','java','py'].includes(ext)&&blob.size<=262144){const pre=e('pre',(await blob.text()).slice(0,262144),'r-resource-text r-wide');f.append(pre)}else{f.append(e('p','Preview is unavailable for this file type. Download the file to view it.','r-wide r-note'))}f.append(b('Download file',()=>task(()=>downloadResource(id,teamId,name,version))),b('Close',()=>d.close()));return}const url=URL.createObjectURL(blob),a=e('a');a.href=url;a.download=name||'resource';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function operationTile(kind,r,rows,reload){
 const d=r.data||{},cfg=operationConfigs[kind],tile=e('article',undefined,'r-op-tile'),top=e('div',undefined,'r-op-tile-top'),copy=e('div',undefined,'r-op-copy');copy.append(e('strong',r.title));top.append(copy);
 if(kind==='task'){copy.append(e('small',[operationPerson(d.assignee),d.department,d.due?'Due '+d.due:''].filter(Boolean).join(' · ')));if(d.dependency)copy.append(e('small','Depends on: '+(rows.find(x=>x.id===d.dependency)?.title||'Removed task')));const tag=e('span',d.priority||'normal','r-op-tag');tag.dataset.priority=d.priority;top.append(tag)}
 if(kind==='campaign'){copy.append(e('small',[d.due?'Due '+d.due:'',d.status].filter(Boolean).join(' · ')));const bar=e('div',undefined,'r-op-progress'),fill=e('div');fill.style.width=Math.min(100,100*(d.raised||0)/(d.goal||1))+'%';bar.append(fill);tile.append(top,e('strong',money(d.raised||0)+' / '+money(d.goal||0)),bar);if(d.url){const a=operationLink('Open campaign',d.url);if(a)tile.append(a)}}
 else{tile.append(top);if(kind==='correspondence')copy.append(e('small',[d.organization,d.category,operationPerson(d.assignee),d.status,d.due?'Follow up '+d.due:''].filter(Boolean).join(' · ')));
 if(kind==='announcement')copy.append(e('small',[d.pinned?'Pinned':'',d.department||'Entire team',d.publish_at?'Publish '+new Date(d.publish_at).toLocaleString(loc()):'Published'].filter(Boolean).join(' · ')));
 if(kind==='resource'){copy.append(e('small',[d.folder,d.category||'Other',d.department].filter(Boolean).join(' · ')));const a=operationLink('Open resource',d.url);if(a)tile.append(a);if(d.file){const teamId=team.id;copy.append(e('small',d.file.name+' · '+(d.file.size>=1048576?(d.file.size/1048576).toFixed(1)+' MB':Math.max(1,Math.ceil(d.file.size/1024))+' KB')));tile.append(b('Preview',()=>task(()=>downloadResource(r.id,teamId,d.file.name,'',true))),b('Download file',()=>task(()=>downloadResource(r.id,teamId,d.file.name))))}if(d.versions?.length){const history=e('details',undefined,'r-resource-versions');history.append(e('summary','Previous versions ('+d.versions.length+')'));for(const v of d.versions){const line=e('div',undefined,'r-resource-version');line.append(e('span',v.name+(v.uploaded_at?' · '+v.uploaded_at.slice(0,10):'')),b('Download',()=>task(()=>downloadResource(r.id,team.id,v.name,v.path.split('/').at(-1)))));history.append(line)}tile.append(history)}}
 if(kind==='archive'){copy.append(e('small',d.season+' · '+new Date(r.created_at).toLocaleDateString(loc())));tile.append(e('p','Budget '+new Intl.NumberFormat(loc(),{style:'currency',currency:d.currency||currency()}).format(d.budget||0)+' · '+(d.outreach_count||0)+' outreach events'));tile.append(b('Download snapshot',()=>operationDownload('doweo-season-snapshot.json',JSON.stringify(r.data,null,2),'application/json')))}
 }
 if(d.notes)tile.append(e('p',d.notes,'r-op-note'));
 if(operationWrite(kind)&&kind!=='archive'){
 const actions=e('div',undefined,'r-actions r-op-actions');
 if(kind==='task'&&d.status!=='done')actions.append(b(d.status==='todo'?'Start':'Mark done',()=>task(async()=>{await api(operationPath(kind),'PATCH',{id:r.id,title:r.title,data:{...d,status:d.status==='todo'?'doing':'done'}});await reload()})));
 actions.append(b('Edit',()=>operationForm(kind,r,rows,reload)),b('Delete',()=>task(async()=>{if(!confirm('Delete this '+cfg.single+'?'))return;await api(operationPath(kind),'DELETE',{id:r.id});await reload()})));tile.append(actions)}
 return tile;
}
function operationPanel(kind,main,inline=false){
 const cfg=operationConfigs[kind],id=team.id,who=session.user.id,panel=e('section',undefined,'r-op-panel'),status=e('p','Loading…','r-note'),tools=e('div',undefined,'r-op-tools'),list=e('div',undefined,'r-op-list'),query=input('operations-search','search',{placeholder:'Search '+cfg.title.toLowerCase()+'…'});query.setAttribute('aria-label','Search '+cfg.title);let rows=[],version=0;
 const head=e('div',undefined,'r-op-head'),copy=e('div');copy.append(e('h2',cfg.title),e('p',cfg.description));head.append(copy);
 if(operationWrite(kind))head.append(b('New '+cfg.single,()=>operationForm(kind,null,rows,load),true));tools.append(query);
 const folderFilter=kind==='resource'?select('resource-folder',[['','All folders']]):null,departmentFilter=kind==='resource'?select('resource-department',[['','All departments'],['__all','Entire team'],...departmentNames().map(n=>[n,n])]):null;if(folderFilter){folderFilter.setAttribute('aria-label','Folder');departmentFilter.setAttribute('aria-label','Department');tools.append(folderFilter,departmentFilter)}
 const filter=cfg.statuses?select('operations-filter',[['','All statuses'],...cfg.statuses]):null;if(filter){filter.setAttribute('aria-label','Filter status');tools.append(filter)}
 if(kind==='task'){const view=select('operations-view',[['board','Kanban'],['list','List'],['timeline','Timeline']]);view.value=operationTabs.task;view.setAttribute('aria-label','Task view');view.onchange=()=>{operationTabs.task=view.value;draw()};tools.append(view)}
 panel.append(head,tools,status,list);main.append(panel);
 function draw(){if(!panel.isConnected)return;const q=query.value.toLowerCase(),filtered=rows.filter(r=>(!filter?.value||r.data?.status===filter.value)&&(!folderFilter?.value||(r.data?.folder||'__unfiled')===folderFilter.value)&&(!departmentFilter?.value||(r.data?.department||'__all')===departmentFilter.value)&&[r.title,r.data?.notes,r.data?.department,r.data?.organization,r.data?.file?.name,r.data?.folder].join(' ').toLowerCase().includes(q));list.replaceChildren();list.className='r-op-list';
 if(!filtered.length){list.append(e('p','No '+cfg.title.toLowerCase()+' to show.','r-op-empty'));return}
 if(kind==='task'&&operationTabs.task==='board'){list.classList.add('r-op-board');for(const [key,label] of cfg.statuses){const col=e('section',undefined,'r-op-column'),group=filtered.filter(r=>r.data?.status===key);col.append(e('h3',label+' · '+group.length));for(const r of group)col.append(operationTile(kind,r,rows,load));if(!group.length)col.append(e('p','No tasks','r-note'));list.append(col)}return}
 if(kind==='task'&&operationTabs.task==='timeline')filtered.sort((a,b)=>(a.data?.due||'9999').localeCompare(b.data?.due||'9999'));
 if(kind==='announcement')filtered.sort((a,b)=>Number(!!b.data?.pinned)-Number(!!a.data?.pinned)||b.created_at.localeCompare(a.created_at));
 if(kind==='resource'){const groups=new Map();for(const r of filtered){const name=r.data?.folder||'Unfiled';if(!groups.has(name))groups.set(name,[]);groups.get(name).push(r)}for(const [name,items] of [...groups].sort((a,b)=>a[0].localeCompare(b[0]))){const group=e('section',undefined,'r-resource-folder'),head=e('h3',name+' · '+items.length);head.prepend(icon('resources'));group.append(head);for(const r of items)group.append(operationTile(kind,r,rows,load));list.append(group)}return}for(const r of filtered)list.append(operationTile(kind,r,rows,load))}
 async function load(){const ticket=++version;status.textContent='Loading…';try{const result=await api(operationPath(kind,id));if(ticket!==version||!panel.isConnected||team?.id!==id||session?.user?.id!==who)return;rows=Array.isArray(result)?result:[];if(folderFilter){const previous=folderFilter.value;folderFilter.replaceChildren(new Option('All folders',''),new Option('Unfiled','__unfiled'),...[...new Set(rows.map(r=>r.data?.folder).filter(Boolean))].sort().map(n=>new Option(n,n)));folderFilter.value=[...folderFilter.options].some(o=>o.value===previous)?previous:''}status.textContent=rows.length?rows.length+' '+cfg.title.toLowerCase():'';draw()}catch(err){if(panel.isConnected&&ticket===version){status.textContent=err.message;list.replaceChildren(b('Retry',load))}}}
 query.oninput=draw;if(filter)filter.onchange=draw;if(folderFilter){folderFilter.onchange=draw;departmentFilter.onchange=draw}void load();
}

function taskFormExtras(f,old){
 const checklist=e('section',undefined,'r-wide r-task-form-section'),checks=e('div',undefined,'r-task-form-items'),attachments=e('section',undefined,'r-wide r-task-form-section'),links=e('div',undefined,'r-task-form-items'),comments=e('section',undefined,'r-wide r-task-form-section');
 function addCheck(item={}){if(checks.children.length>=50)return;const line=e('div',undefined,'r-task-check-row'),done=input('check-done','checkbox',{checked:!!item.done}),label=input('check-text','text',{value:item.text||'',placeholder:t('Checklist item'),maxLength:240});done.setAttribute('aria-label',t('Completed'));label.setAttribute('aria-label',t('Checklist item'));line.append(done,label,b('Remove',()=>line.remove()));checks.append(line)}
 function addAttachment(item={}){if(links.children.length>=20)return;const line=e('div',undefined,'r-task-attachment-row'),name=input('attachment-name','text',{value:item.name||'',placeholder:t('File name'),maxLength:160}),url=input('attachment-url','url',{value:item.url||'',placeholder:'https://…',required:true});name.setAttribute('aria-label',t('File name'));url.setAttribute('aria-label',t('File link'));line.append(name,url,b('Remove',()=>line.remove()));if(item.url){const open=operationLink('Open file',item.url);if(open)line.append(open)}links.append(line)}
 for(const item of old.checklist||[])addCheck(item);for(const item of old.attachments||[])addAttachment(item);
 checklist.append(e('h3',t('Checklist')),checks,b('+ Add checklist item',()=>addCheck()));
 attachments.append(e('h3',t('Attachments')),e('small',t('Attach a secure HTTPS link to a file or document.')),links,b('+ Add file link',()=>addAttachment()));
 comments.append(e('h3',t('Comments')));for(const item of old.comments||[]){const line=e('div',undefined,'r-task-comment');line.append(e('strong',operationPerson(item.author_id)),e('small',new Date(item.created_at).toLocaleString(loc())),e('p',item.text));comments.append(line)}
 const comment=Object.assign(e('textarea'),{name:'task-comment',placeholder:t('Write a comment…'),maxLength:1200});comment.setAttribute('aria-label',t('Write a comment'));comments.append(comment);f.append(checklist,attachments,comments);
 return {comment,checklist:()=>[...checks.children].map(n=>({text:n.querySelector('[name=check-text]').value,done:n.querySelector('[name=check-done]').checked})).filter(x=>x.text.trim()),attachments:()=>[...links.children].map(n=>({name:n.querySelector('[name=attachment-name]').value,url:n.querySelector('[name=attachment-url]').value}))};
}
const taskStage=r=>r.data?.stage||r.data?.status||'todo';

const ganttDay=86400000;
function ganttDate(value){if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;const n=Date.parse(value+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n/ganttDay:null}
function ganttToday(){const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/ganttDay}
function ganttMonday(day){return day-(new Date(day*ganttDay).getUTCDay()+6)%7}
function ganttSpan(r){const start=ganttDate(r.data?.start),due=ganttDate(r.data?.due);if(start===null&&due===null)return null;return {start:start??due,end:Math.max(start??due,due??start),point:start===null||due===null||start===due}}
function ganttFormat(day,opts){return new Intl.DateTimeFormat(loc(),{...opts,timeZone:'UTC'}).format(new Date(day*ganttDay))}
function ganttEventDay(r){const d=new Date(r.starts_at);if(!Number.isFinite(+d))return null;if(r.robotics_options?.all_day&&r.robotics_options?.ftc_key)return Math.floor(+d/ganttDay);return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/ganttDay}
function ganttColor(name){const x=String(name).toLowerCase();if(/operat|outreach|finance/.test(x))return 'mint';if(/mechan|design|cad/.test(x))return 'blue';if(/program|software/.test(x))return 'navy';let hash=0;for(const ch of x)hash=(hash*31+ch.charCodeAt(0))>>>0;return ['mint','blue','navy','slate'][hash%4]}
function renderMobileTaskTimeline(host,items,events,state,redraw,viewTask,viewEvent,loaded){
 const today=ganttToday(),first=state.mobileWeek??ganttMonday(today),last=first+6;
 const card=e('section',undefined,'r-simple-week'),head=e('div',undefined,'r-simple-week-head'),nav=e('div',undefined,'r-simple-week-nav');
 const prev=b('‹',()=>{state.mobileWeek=first-7;redraw()}),next=b('›',()=>{state.mobileWeek=first+7;redraw()});
 prev.setAttribute('aria-label',t('Previous week'));next.setAttribute('aria-label',t('Next week'));nav.append(prev,next);
 head.append(e('strong',ganttFormat(first,{month:'short',day:'numeric'})+' – '+ganttFormat(last,{month:'short',day:'numeric'})),nav);card.append(head);
 const grid=e('div',undefined,'r-simple-week-grid'),dates=e('div',undefined,'r-simple-week-dates');grid.style.setProperty('--today-column',String(today>=first&&today<=last?today-first+1:0));
 for(let i=0;i<7;i++){const cell=e('div',undefined,'r-simple-week-date');if(first+i===today)cell.dataset.today='true';cell.append(e('span',ganttFormat(first+i,{weekday:'short'})),e('strong',ganttFormat(first+i,{day:'numeric'})));dates.append(cell)}grid.append(dates);
 const entries=[...events.map(r=>({r,day:ganttEventDay(r)})).filter(x=>x.day!==null&&x.day>=first&&x.day<=last).map(x=>({r:x.r,start:x.day,end:x.day,event:true})),...items.map(r=>({r,span:ganttSpan(r)})).filter(x=>x.span&&x.span.end>=first&&x.span.start<=last).map(x=>({r:x.r,start:x.span.start,end:x.span.end,event:false}))].sort((a,b)=>a.start-b.start||Number(b.event)-Number(a.event));
 for(const item of entries){const line=e('div',undefined,'r-simple-week-lane'),start=Math.max(first,item.start)-first,end=Math.min(last,item.end)-first;for(let i=0;i<7;i++){const cell=e('i');if(first+i===today)cell.dataset.today='true';line.append(cell)}const label=b((item.event?'⚑ ':item.r.data?.status==='done'?'✓ ':'')+item.r.title,()=>item.event?viewEvent(item.r):viewTask(item.r));label.classList.add('r-simple-week-bar');label.dataset.event=String(item.event);label.style.setProperty('--start',String(start+1));label.style.setProperty('--end',String(end+2));label.title=item.r.title+' · '+ganttFormat(item.start,{month:'short',day:'numeric'})+(item.end!==item.start?' – '+ganttFormat(item.end,{month:'short',day:'numeric'}):'');line.append(label);grid.append(line)}
 if(!entries.length)grid.append(e('p',loaded?t('No scheduled tasks or events this week.'):t('Loading tasks…'),'r-simple-week-empty'));card.append(grid);
 const undated=items.filter(r=>!ganttSpan(r));if(undated.length){const fold=e('details',undefined,'r-simple-unscheduled');fold.append(e('summary',t('Unscheduled tasks')+' · '+undated.length));for(const r of undated)fold.append(b(r.title,()=>viewTask(r)));card.append(fold)}host.append(card);
}
function renderTaskTimeline(host,items,allEvents,state,redraw,viewTask,viewEvent,loaded,actions){
 if(matchMedia('(max-width:760px)').matches){renderMobileTaskTimeline(host,items,allEvents,state,redraw,viewTask,viewEvent,loaded);return}

 const today=ganttToday(),viewDays=state.days,days=viewDays*3,first=ganttMonday(state.first)-viewDays,last=first+days-1,pct=n=>100*n/days,levels=[7,14,28,56,112];
 const workspace=e('div',undefined,'r-gantt-workspace'),card=e('section',undefined,'r-gantt-card'),toolbar=e('div',undefined,'r-gantt-toolbar'),left=e('div',undefined,'r-gantt-tools'),right=e('div',undefined,'r-gantt-tools');
 const isoDay=n=>new Date(n*ganttDay).toISOString().slice(0,10),groupMode=state.group||'department';
 const groupSelect=select('timeline-group',[['department','By department'],['member','By member'],['status','By status']]);groupSelect.value=groupMode;groupSelect.setAttribute('aria-label','Group timeline');groupSelect.onchange=()=>{state.group=groupSelect.value;state.collapsed.clear();redraw()};
 const range=select('timeline-range',[['7','One week'],['14','Two weeks'],['28','Four weeks'],['56','Eight weeks'],['112','Sixteen weeks']]);range.value=String(viewDays);range.setAttribute('aria-label','Timeline zoom range');range.onchange=()=>zoomTo(Number(range.value));
 const prev=b('‹',()=>{state.first-=viewDays;redraw()}),next=b('›',()=>{state.first+=viewDays;redraw()});prev.setAttribute('aria-label','Previous date range');next.setAttribute('aria-label','Next date range');
 const zoomOut=b('−',()=>zoomStep(1)),zoomIn=b('+',()=>zoomStep(-1));zoomOut.setAttribute('aria-label','Zoom out');zoomIn.setAttribute('aria-label','Zoom in');zoomOut.title='Zoom out';zoomIn.title='Zoom in';zoomOut.disabled=viewDays===112;zoomIn.disabled=viewDays===7;
 const fit=b('Fit tasks',()=>{const starts=items.map(ganttSpan).filter(Boolean);if(starts.length){const lo=Math.min(...starts.map(x=>x.start)),hi=Math.max(...starts.map(x=>x.end));state.first=ganttMonday(lo);state.days=levels.find(n=>hi-state.first<n)||112;redraw()}});
 const zoomGroup=e('div',undefined,'r-gantt-zoom');zoomGroup.append(zoomOut,range,zoomIn);
 const seasonButton=b('This season',()=>{state.first=seasonStart;state.days=112;redraw()});seasonButton.title='Go to the beginning of this season';
 left.append(seasonButton,prev,next,b('Today',()=>{state.first=ganttMonday(today);redraw()}),fit);const visibleRange=e('strong',undefined,'r-gantt-visible-range');const expand=b(state.expanded?'×':'⛶',()=>{state.expanded=!state.expanded;redraw()});expand.title=state.expanded?'Exit full screen':'Full screen';expand.setAttribute('aria-label',expand.title);right.append(groupSelect,zoomGroup,expand);toolbar.append(left,right);card.append(toolbar);workspace.classList.toggle('r-gantt-expanded',!!state.expanded);if(state.expanded){workspace.tabIndex=-1;workspace.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();state.expanded=false;redraw()}})}
 const scroll=e('div',undefined,'r-gantt-scroll'),grid=e('div',undefined,'r-gantt-grid');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Interactive task timeline. Drag or swipe to pan; use plus and minus to zoom.');grid.style.setProperty('--gantt-days',String(days));grid.style.setProperty('--gantt-week',pct(7)+'%');grid.style.setProperty('--gantt-day',pct(1)+'%');
 const header=e('div',undefined,'r-gantt-header'),headLabel=e('div',groupMode==='member'?'Member':groupMode==='status'?'Status':'Department','r-gantt-label r-gantt-header-label'),headTime=e('div',undefined,'r-gantt-head-time'),months=e('div',undefined,'r-gantt-months'),weeks=e('div',undefined,'r-gantt-weeks'),ticks=e('div',undefined,'r-gantt-days');
 for(let i=0;i<days;){const d=new Date((first+i)*ganttDay),month=d.getUTCMonth();let j=i+1;while(j<days&&new Date((first+j)*ganttDay).getUTCMonth()===month)j++;const cell=e('span',ganttFormat(first+i,{month:j-i<5?'short':'long',year:'numeric'}));cell.title=ganttFormat(first+i,{month:'long',year:'numeric'});if(j-i<3)cell.textContent=ganttFormat(first+i,{month:'short'});const monthLabel=e('strong',cell.textContent);cell.replaceChildren(monthLabel);cell.style.flexBasis=pct(j-i)+'%';months.append(cell);i=j}
 for(let i=0;i<days;i+=7){const cell=e('span',ganttFormat(first+i,{month:'short',day:'numeric'})+' – '+ganttFormat(first+Math.min(i+6,days-1),{month:'short',day:'numeric'}));cell.style.flexBasis=pct(Math.min(7,days-i))+'%';const weekLabel=e('span',cell.textContent);cell.replaceChildren(weekLabel);weeks.append(cell)}
 if(viewDays<=56)for(let i=0;i<days;i++){const cell=e('span',ganttFormat(first+i,viewDays<=14?{day:'numeric'}:{weekday:'narrow'}));cell.title=ganttFormat(first+i,{weekday:'long',month:'short',day:'numeric',year:'numeric'});cell.style.flexBasis=pct(1)+'%';if(first+i===today)cell.dataset.today='true';if([0,6].includes(new Date((first+i)*ganttDay).getUTCDay()))cell.dataset.weekend='true';ticks.append(cell)}
 headTime.append(months,weeks);if(viewDays<=56)headTime.append(ticks);header.append(headLabel,headTime);grid.append(header);
 const body=e('div',undefined,'r-gantt-body'),positions=new Map();let y=0;
 const milestones=allEvents.map(r=>({r,day:ganttEventDay(r)})).filter(x=>x.day!==null&&x.day>=first&&x.day<=last);
 const milestoneRow=e('div',undefined,'r-gantt-row r-gantt-milestones'),milestoneLabel=e('div','Events','r-gantt-label'),milestoneTrack=e('div',undefined,'r-gantt-track');let lanes=[];
 for(const {r,day} of milestones.sort((a,b)=>a.day-b.day)){let lane=lanes.findIndex(end=>day>end+Math.ceil(viewDays*.16));if(lane<0)lane=lanes.length;lanes[lane]=day;const marker=b(r.title,()=>viewEvent(r));marker.classList.add('r-gantt-event');marker.style.left=pct(day-first+.5)+'%';marker.style.top=(10+lane*36)+'px';if(day-first>days-viewDays*.22)marker.classList.add('r-gantt-event-end');marker.title=r.title+' · '+ganttFormat(day,{month:'short',day:'numeric',year:'numeric'});const eventCopy=e('span',undefined,'r-gantt-event-copy');eventCopy.append(e('strong',r.title),e('small',ganttFormat(day,{month:'short',day:'numeric'})));marker.replaceChildren(e('i'),eventCopy);milestoneTrack.append(marker)}
 const milestoneHeight=Math.max(58,lanes.length*36+18);milestoneRow.style.height=milestoneHeight+'px';if(!milestones.length)milestoneTrack.append(e('span','No events in this range','r-gantt-no-events'));milestoneRow.append(milestoneLabel,milestoneTrack);body.append(milestoneRow);y+=milestoneHeight;
 const groups=new Map(),labels=new Map();function groupKey(r){return groupMode==='member'?(r.data?.assignee||''):groupMode==='status'?actions.stage(r):(r.data?.department||'')}
 for(const [key,label] of actions.groups(groupMode)){groups.set(key,[]);labels.set(key,label)}
 for(const r of items){const span=ganttSpan(r);if(!span||span.end<first||span.start>last)continue;const key=groupKey(r);if(!groups.has(key)){groups.set(key,[]);labels.set(key,groupMode==='member'?operationPerson(key):groupMode==='status'?actions.stageLabel(key):key||'Unassigned')}groups.get(key).push({r,span})}
 function createAt(ev,key,track){if(!actions.editable||ev.target.closest('button'))return;const day=Math.max(first,Math.min(last,first+Math.floor((ev.clientX-track.getBoundingClientRect().left)/dayWidth())));actions.create(isoDay(day),groupMode,key)}
 for(const [key,group] of groups){const dep=labels.get(key)||'Unassigned';const section=e('section',undefined,'r-gantt-row r-gantt-group'),label=e('div',undefined,'r-gantt-label'),tracks=e('div',undefined,'r-gantt-group-tracks'),toggle=b(dep,()=>{if(state.collapsed.has(key))state.collapsed.delete(key);else state.collapsed.add(key);redraw()});toggle.classList.add('r-gantt-department');toggle.dataset.tint=ganttColor(dep);toggle.setAttribute('aria-expanded',String(!state.collapsed.has(key)));toggle.replaceChildren(e('i'),e('span',dep),e('small',String(group.length)),e('span',state.collapsed.has(key)?'›':'⌄'));label.append(toggle);section.append(label,tracks);
 if(state.collapsed.has(key)){tracks.append(e('div',undefined,'r-gantt-track r-gantt-collapsed'));y+=32}else{if(!group.length){const blank=e('div',undefined,'r-gantt-track r-gantt-task-track r-gantt-blank');blank.append(e('span','No scheduled tasks'));blank.ondblclick=ev=>createAt(ev,key,blank);tracks.append(blank);y+=46}group.sort((a,b)=>a.span.start-b.span.start||a.span.end-b.span.end);for(const {r,span} of group){const track=e('div',undefined,'r-gantt-track r-gantt-task-track'),d=r.data||{},start=Math.max(first,span.start),end=Math.min(last,span.end),offset=pct(start-first),width=pct(end-start+1),progress=d.status==='done'?100:d.checklist?.length?Math.round(100*d.checklist.filter(x=>x.done).length/d.checklist.length):null;
 const bar=b(r.title,()=>openDetails(r));bar.classList.add('r-gantt-bar');bar.dataset.tint=ganttColor(d.department||dep);bar.dataset.record=r.id;bar.dataset.selected=String(state.selected===r.id);bar.dataset.overdue=String(d.status!=='done'&&ganttDate(d.due)!==null&&ganttDate(d.due)<today);bar.dataset.done=String(d.status==='done');bar.style.left=offset+'%';bar.style.width=width+'%';bar.title=r.title+' · '+(d.start?'Start '+d.start+' · ':'')+(d.due?'Due '+d.due:'')+' · '+operationPerson(d.assignee)+(progress!==null?' · '+progress+'% checklist complete':'');bar.setAttribute('aria-label',bar.title);bar.replaceChildren(e('span',d.status==='done'?'✓':'○','r-gantt-task-state'),e('span',r.title,'r-gantt-bar-title'));if(progress!==null){const fill=e('i',undefined,'r-gantt-progress');fill.style.width=progress+'%';bar.prepend(fill);bar.append(e('small',progress+'%','r-gantt-percent'))}const member=(team.members||[]).find(m=>m.id===d.assignee);if(member&&!span.point&&(end-start+1)/viewDays>=.13){const avatar=memberAvatar(member);avatar.title=member.name;bar.append(avatar)}
 if(span.point||(end-start+1)/viewDays<.10){bar.classList.add('r-gantt-point');if(span.point){bar.style.left=pct(start-first+.5)+'%';bar.style.width='16px';bar.replaceChildren(e('span',d.status==='done'?'✓':'','r-gantt-point-diamond'));}const textLabel=b(r.title,()=>openDetails(r));textLabel.classList.add('r-gantt-point-label');textLabel.dataset.record=r.id;textLabel.dataset.selected=String(state.selected===r.id);textLabel.dataset.tint=ganttColor(d.department||dep);textLabel.style.left=(span.point?pct(start-first+.5):offset+width)+'%';if(end-first>days-viewDays*.22)textLabel.classList.add('r-gantt-point-label-end');track.append(textLabel)}
 if(actions.editable)attachScheduleDrag(bar,r,span,track);track.ondblclick=ev=>createAt(ev,key,track);track.append(bar);tracks.append(track);positions.set(r.id,{start:span.point?pct(start-first+.5)*10:offset*10,end:span.point?pct(start-first+.5)*10:(offset+width)*10,y:y+23,dependency:d.dependency});y+=46}}
 body.append(section)}
 if(!groups.size){const row=e('div',undefined,'r-gantt-row'),lab=e('div','Tasks','r-gantt-label'),track=e('div',undefined,'r-gantt-track r-gantt-empty');track.append(e('p',loaded?'No dated tasks in this range. Use Fit tasks or set dates on a task.':'Loading tasks…'));row.append(lab,track);body.append(row);y+=72}
 for(const {r,day} of milestones){if(!r.robotics_options?.ftc_key&&r.robotics_options?.category!=='competition')continue;const mark=e('div',undefined,'r-gantt-competition-line');mark.style.left='calc(var(--gantt-label) + (100% - var(--gantt-label)) * '+((day-first+.5)/days)+')';body.append(mark)}
 if(today>=first&&today<=last){const line=e('div',undefined,'r-gantt-today-line');line.style.left='calc(var(--gantt-label) + (100% - var(--gantt-label)) * '+((today-first+.5)/days)+')';line.append(e('span','Today'));body.append(line)}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('r-gantt-dependencies');svg.setAttribute('viewBox','0 0 1000 '+Math.max(1,y));svg.setAttribute('preserveAspectRatio','none');svg.style.height=Math.max(1,y)+'px';svg.setAttribute('aria-hidden','true');
 for(const p of positions.values()){const source=positions.get(p.dependency);if(!source)continue;const path=document.createElementNS(ns,'path'),endX=p.start,mid=Math.max(0,Math.min(1000,source.end+18));path.setAttribute('d','M '+source.end+' '+source.y+' H '+mid+' V '+p.y+' H '+endX);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.5');path.setAttribute('vector-effect','non-scaling-stroke');svg.append(path);const arrow=document.createElementNS(ns,'path');arrow.setAttribute('d','M '+(endX+(mid>endX?6:-6))+' '+(p.y-4)+' L '+endX+' '+p.y+' L '+(endX+(mid>endX?6:-6))+' '+(p.y+4));arrow.setAttribute('fill','none');arrow.setAttribute('stroke','currentColor');arrow.setAttribute('vector-effect','non-scaling-stroke');svg.append(arrow)}
 body.append(svg);grid.append(body);scroll.append(grid);card.append(scroll);

 const details=e('aside',undefined,'r-gantt-details');details.hidden=true;details.setAttribute('aria-label','Task details');
 function openDetails(r){state.selected=r.id;details.hidden=false;workspace.classList.add('has-details');for(const node of grid.querySelectorAll('[data-record]'))node.dataset.selected=String(node.dataset.record===r.id);
 const d=r.data||{},head=e('div',undefined,'r-gantt-detail-head'),close=b('×',()=>{state.selected='';details.hidden=true;workspace.classList.remove('has-details');for(const node of grid.querySelectorAll('[data-record]'))node.dataset.selected='false'});close.setAttribute('aria-label','Close task details');head.append(e('h3',r.title),close);
 const badges=e('div',undefined,'r-gantt-detail-badges');badges.append(e('span',d.department||'Unassigned'),e('span',actions.stageLabel(actions.stage(r))));
 const progress=d.status==='done'?100:d.checklist?.length?Math.round(100*d.checklist.filter(x=>x.done).length/d.checklist.length):null;
 details.replaceChildren(head,badges);if(progress!==null){const meter=e('div',undefined,'r-gantt-detail-progress'),track=e('div'),fill=e('i');fill.style.width=progress+'%';track.append(fill);meter.append(track,e('strong',progress+'%'));details.append(meter)}
 const fields=e('dl',undefined,'r-gantt-detail-fields');const dateLabel=value=>ganttDate(value)===null?'Not set':ganttFormat(ganttDate(value),{month:'short',day:'numeric',year:'numeric'});for(const [k,v] of [['Start',dateLabel(d.start)],['Due',dateLabel(d.due)],['Assignee',operationPerson(d.assignee)],['Priority',d.priority||'normal']]){const value=e('dd',v);if(k==='Assignee'){const member=(team.members||[]).find(m=>m.id===d.assignee);if(member)value.prepend(memberAvatar(member))}fields.append(e('dt',k),value)}details.append(fields);
 const checklist=e('section',undefined,'r-gantt-detail-section'),checkHead=e('div',undefined,'r-gantt-section-head');checkHead.append(e('h4','Checklist ('+(d.checklist||[]).filter(x=>x.done).length+'/'+(d.checklist||[]).length+')'));if(actions.editable)checkHead.append(b('+',()=>viewTask(r)));checklist.append(checkHead);
 for(const [i,item] of (d.checklist||[]).entries()){const line=e('label',undefined,'r-gantt-checklist-item'),check=input('timeline-check-'+i,'checkbox',{checked:item.done,disabled:!actions.editable});line.append(check,e('span',item.text));check.onchange=()=>{check.disabled=true;void actions.patch(r,{checklist:d.checklist.map((x,j)=>j===i?{...x,done:check.checked}:x)}).then(ok=>{if(!ok){check.checked=item.done;check.disabled=false}})};checklist.append(line)}if(!d.checklist?.length)checklist.append(e('small','No checklist items','r-note'));details.append(checklist);
 const deps=e('section',undefined,'r-gantt-detail-section');deps.append(e('h4','Dependencies'));if(d.dependency)deps.append(e('p','Depends on: '+actions.taskName(d.dependency),'r-note'));const blocked=actions.blocked(r.id);for(const other of blocked)deps.append(b('Blocks: '+other.title,()=>openDetails(other)));if(!d.dependency&&!blocked.length)deps.append(e('small','No dependencies','r-note'));details.append(deps);
 const notes=e('section',undefined,'r-gantt-detail-section');notes.append(e('h4','Notes'));const note=Object.assign(e('textarea'),{value:d.notes||'',placeholder:'Add a note…',rows:3,maxLength:4000,readOnly:!actions.editable});notes.append(note);if(actions.editable){const save=b('Save note',async()=>{save.disabled=true;const ok=await actions.patch(r,{notes:note.value});if(!ok)save.disabled=false});notes.append(save)}details.append(notes);
 const bottom=e('div',undefined,'r-gantt-detail-actions');if(actions.editable&&d.status!=='done')bottom.append(b('Mark complete',()=>actions.complete(r)));bottom.append(b(actions.editable?'Edit task':'View full task',()=>viewTask(r),true));details.append(bottom);
 }
 const active=actions.getTask(state.selected);if(active)openDetails(active);
 const map=e('div',undefined,'r-gantt-minimap'),mapTrack=e('div',undefined,'r-gantt-map-track'),mapWindow=e('span',undefined,'r-gantt-map-window');
 const seasonYear=Number(parse(team.name)?.season?.slice(0,4))||new Date().getFullYear(),seasonStart=Date.UTC(seasonYear,6,1)/ganttDay,seasonEnd=Date.UTC(seasonYear+1,6,1)/ganttDay-1,spans=items.map(ganttSpan).filter(Boolean);
 const mapStart=Math.min(seasonStart,first,...spans.map(x=>x.start)),mapEnd=Math.max(seasonEnd,last,...spans.map(x=>x.end)),mapDays=mapEnd-mapStart+1;
 for(const [i,r] of items.entries()){const span=ganttSpan(r);if(!span)continue;const mark=e('i');mark.dataset.tint=ganttColor(r.data?.department||'');mark.style.left=100*(span.start-mapStart)/mapDays+'%';mark.style.width=Math.max(.4,100*(span.end-span.start+1)/mapDays)+'%';mark.style.top=(9+(i%3)*7)+'px';mapTrack.append(mark)}
 for(const r of allEvents){const day=ganttEventDay(r);if(day===null||day<mapStart||day>mapEnd)continue;const mark=e('i',undefined,'r-gantt-map-event');mark.style.left=100*(day-mapStart+.5)/mapDays+'%';mapTrack.append(mark)}
 mapWindow.append(e('i',undefined,'r-gantt-map-handle'),e('i',undefined,'r-gantt-map-handle'));mapTrack.append(mapWindow);mapTrack.tabIndex=0;mapTrack.setAttribute('role','slider');mapTrack.setAttribute('aria-label','Navigate season timeline');mapTrack.setAttribute('aria-valuemin',String(mapStart));mapTrack.setAttribute('aria-valuemax',String(mapEnd));
 let mapDrag=null;function mapDay(ev){const rect=mapTrack.getBoundingClientRect();return mapStart+(ev.clientX-rect.left)/Math.max(1,rect.width)*mapDays}
 function mapTarget(day){return Math.max(mapStart,Math.min(mapEnd-viewDays+1,Math.round(day)))}
 function mapPreview(day){mapWindow.style.left=100*(mapTarget(day)-mapStart)/mapDays+'%'}
 mapTrack.onpointerdown=ev=>{if(ev.button!==0)return;const day=mapDay(ev);mapDrag={id:ev.pointerId,offset:mapWindow.contains(ev.target)?day-state.first:viewDays/2,target:state.first};mapDrag.target=mapTarget(day-mapDrag.offset);mapTrack.setPointerCapture(ev.pointerId);mapPreview(mapDrag.target);ev.preventDefault()};
 mapTrack.onpointermove=ev=>{if(!mapDrag||ev.pointerId!==mapDrag.id)return;mapDrag.target=mapTarget(mapDay(ev)-mapDrag.offset);mapPreview(mapDrag.target)};
 mapTrack.onpointerup=ev=>{if(!mapDrag||ev.pointerId!==mapDrag.id)return;const target=mapDrag.target;mapDrag=null;state.first=target;redraw()};
 mapTrack.onpointercancel=()=>{mapDrag=null;mapPreview(state.first)};
 mapTrack.onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();state.first=mapTarget(ev.key==='Home'?mapStart:ev.key==='End'?mapEnd:state.first+(ev.key==='ArrowLeft'?-7:7));redraw()};
 map.append(e('small',ganttFormat(mapStart,{month:'short',year:'numeric'})),mapTrack,e('small',ganttFormat(mapEnd,{month:'short',year:'numeric'})));card.append(map);
  const competition=allEvents.map(r=>({r,day:ganttEventDay(r)})).filter(x=>x.day!==null&&x.day>=today&&(x.r.robotics_options?.ftc_key||x.r.robotics_options?.category==='competition')).sort((a,b)=>a.day-b.day)[0];
 if(competition){const countdown=b((competition.day===today?'Today':competition.day-today+((competition.day-today)===1?' day until':' days until'))+' · '+competition.r.title,()=>viewEvent(competition.r));countdown.classList.add('r-gantt-countdown');left.append(countdown)}
 function attachScheduleDrag(bar,r,span,track){
 let gesture=null,suppress=false;bar.dataset.editable='true';
 if(!span.point){for(const edge of ['start','end']){if((edge==='start'&&span.start<first)||(edge==='end'&&span.end>last))continue;const handle=e('span',undefined,'r-gantt-resize');handle.dataset.edge=edge;handle.title=edge==='start'?'Drag to change start date':'Drag to change due date';bar.append(handle)}}
 bar.addEventListener('click',ev=>{if(suppress){ev.preventDefault();ev.stopImmediatePropagation();suppress=false}},true);
 bar.addEventListener('pointerdown',ev=>{if(ev.button!==0||!actions.editable)return;gesture={id:ev.pointerId,x:ev.clientX,mode:ev.target.closest('[data-edge]')?.dataset.edge||'move',delta:0,moved:false,originalLeft:bar.style.left,originalWidth:bar.style.width};bar.setPointerCapture(ev.pointerId);ev.stopPropagation()});
 function dates(g){let start=span.start,end=span.end;if(g.mode==='start')start=Math.min(end,start+g.delta);else if(g.mode==='end')end=Math.max(start,end+g.delta);else{start+=g.delta;end+=g.delta}return {start,end}}
 bar.addEventListener('pointermove',ev=>{if(!gesture||ev.pointerId!==gesture.id)return;const dx=ev.clientX-gesture.x;if(Math.abs(dx)>5)gesture.moved=true;if(!gesture.moved)return;gesture.delta=Math.round(dx/dayWidth());const {start,end}=dates(gesture);bar.classList.add('r-gantt-moving');bar.style.left=pct(Math.max(first,Math.min(last,start))-first+(span.point?.5:0))+'%';if(!span.point)bar.style.width=pct(Math.max(1,Math.min(last,end)-Math.max(first,start)+1))+'%';bar.dataset.preview=isoDay(start)+(start===end?'':' → '+isoDay(end));ev.preventDefault();ev.stopPropagation()});
 function finish(ev,cancel=false){if(!gesture||gesture.id!==ev.pointerId)return;const g=gesture;gesture=null;bar.classList.remove('r-gantt-moving');delete bar.dataset.preview;bar.style.left=g.originalLeft;bar.style.width=g.originalWidth;if(bar.hasPointerCapture(ev.pointerId))bar.releasePointerCapture(ev.pointerId);if(g.moved){suppress=true;setTimeout(()=>{suppress=false},400)}if(!cancel&&g.moved&&g.delta){const {start,end}=dates(g);const data={start:r.data?.start?isoDay(start):'',due:r.data?.due?isoDay(end):''};void actions.saveDates(r,data)}}
 bar.addEventListener('pointerup',ev=>finish(ev));bar.addEventListener('pointercancel',ev=>finish(ev,true));bar.addEventListener('lostpointercapture',ev=>finish(ev,true));
 }

 const undated=items.filter(r=>!ganttSpan(r));if(undated.length){const fold=e('details',undefined,'r-gantt-undated');fold.append(e('summary','Unscheduled tasks · '+undated.length));for(const r of undated)fold.append(b(r.title+' — set dates',()=>openDetails(r)));card.append(fold)}
 card.append(e('p','Drag to pan · Move or resize tasks · Double-click a date to add a task · Pinch to zoom','r-gantt-note'));workspace.append(card,details);host.append(workspace);

 // Each rendered range has a buffer on either side, so swiping works even at the default zoom.
 let ready=false,rebaseTimer=0,drag=null,pinch=null,wheelAmount=0,lastWheel=0;
 const rail=()=>headLabel.getBoundingClientRect().width;
 const dayWidth=()=>Math.max(1,(grid.getBoundingClientRect().width-rail())/days);
 const viewportDays=()=>Math.max(1,(scroll.clientWidth-rail())/dayWidth());
 const visibleStart=()=>first+scroll.scrollLeft/dayWidth();
 function updateRange(){const from=Math.floor(visibleStart()+.001),to=Math.min(last,Math.max(from,Math.ceil(visibleStart()+viewportDays()-.001)-1));visibleRange.textContent=ganttFormat(from,{month:'short',day:'numeric',year:'numeric'})+' – '+ganttFormat(to,{month:'short',day:'numeric',year:'numeric'});state.first=from;mapWindow.style.left=100*(from-mapStart)/mapDays+'%';mapWindow.style.width=100*viewportDays()/mapDays+'%';mapTrack.setAttribute('aria-valuenow',String(from));mapTrack.setAttribute('aria-valuetext',visibleRange.textContent);actions.persist(state)}
 function layout(anchor=state.first){const usable=Math.max(1,scroll.clientWidth-rail());const pixels=Math.max(usable/viewDays,viewDays<=14?30:10);grid.style.width=(rail()+pixels*days)+'px';scroll.scrollLeft=(anchor-first)*dayWidth();updateRange()}
 function zoomTo(value,fraction=.5){if(!levels.includes(value)||value===viewDays)return;const old=viewportDays(),anchor=visibleStart()+old*fraction;state.days=value;state.first=Math.round(anchor-value*fraction);redraw()}
 function zoomStep(direction,fraction=.5){const index=levels.indexOf(viewDays),next=levels[Math.max(0,Math.min(levels.length-1,index+direction))];zoomTo(next,fraction)}
 function pointerFraction(x){const rect=scroll.getBoundingClientRect();return Math.max(0,Math.min(1,(x-rect.left-rail())/Math.max(1,scroll.clientWidth-rail())))}
 function rebase(){clearTimeout(rebaseTimer);if(!scroll.isConnected||drag||pinch)return;const max=scroll.scrollWidth-scroll.clientWidth;if(scroll.scrollLeft<dayWidth()*3||max-scroll.scrollLeft<dayWidth()*3){state.first=Math.round(visibleStart());redraw()}}
 scroll.addEventListener('scroll',()=>{if(!ready)return;updateRange();clearTimeout(rebaseTimer);rebaseTimer=setTimeout(rebase,180)},{passive:true});
 scroll.addEventListener('wheel',ev=>{if(ev.ctrlKey||ev.metaKey){ev.preventDefault();const now=performance.now();if(now-lastWheel>220)wheelAmount=0;lastWheel=now;wheelAmount+=ev.deltaY;if(Math.abs(wheelAmount)>=25){const dir=wheelAmount>0?1:-1;wheelAmount=0;zoomStep(dir,pointerFraction(ev.clientX))}}else if(ev.shiftKey&&Math.abs(ev.deltaY)>Math.abs(ev.deltaX)){ev.preventDefault();scroll.scrollLeft+=ev.deltaY*(ev.deltaMode===1?16:1)}},{passive:false});
 scroll.addEventListener('pointerdown',ev=>{if(ev.pointerType!=='mouse'||ev.button!==0||ev.target.closest('button,a,input,select,summary,.r-gantt-label'))return;drag={id:ev.pointerId,x:ev.clientX,left:scroll.scrollLeft,moved:false};scroll.setPointerCapture(ev.pointerId)});
 scroll.addEventListener('pointermove',ev=>{if(!drag||drag.id!==ev.pointerId)return;const delta=ev.clientX-drag.x;if(Math.abs(delta)>4)drag.moved=true;if(drag.moved){scroll.classList.add('r-gantt-dragging');scroll.scrollLeft=drag.left-delta;ev.preventDefault()}});
 function endDrag(ev){if(!drag||drag.id!==ev.pointerId)return;drag=null;scroll.classList.remove('r-gantt-dragging');if(scroll.hasPointerCapture(ev.pointerId))scroll.releasePointerCapture(ev.pointerId);clearTimeout(rebaseTimer);rebaseTimer=setTimeout(rebase,180)}
 scroll.addEventListener('pointerup',endDrag);scroll.addEventListener('pointercancel',endDrag);scroll.addEventListener('lostpointercapture',endDrag);
 const distance=touches=>Math.hypot(touches[0].clientX-touches[1].clientX,touches[0].clientY-touches[1].clientY);
 scroll.addEventListener('touchstart',ev=>{if(ev.touches.length===2){const x=(ev.touches[0].clientX+ev.touches[1].clientX)/2;pinch={distance:Math.max(1,distance(ev.touches)),ratio:1,fraction:pointerFraction(x)};ev.preventDefault()}},{passive:false});
 scroll.addEventListener('touchmove',ev=>{if(pinch&&ev.touches.length===2){pinch.ratio=distance(ev.touches)/pinch.distance;ev.preventDefault()}},{passive:false});
 scroll.addEventListener('touchend',ev=>{if(!pinch||ev.touches.length>=2)return;const p=pinch;pinch=null;if(p.ratio>1.15)zoomStep(-1,p.fraction);else if(p.ratio<.87)zoomStep(1,p.fraction);else rebase()},{passive:true});
 scroll.addEventListener('touchcancel',()=>{pinch=null},{passive:true});
 scroll.addEventListener('keydown',ev=>{if(ev.target!==scroll)return;if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();scroll.scrollLeft+=(ev.key==='ArrowLeft'?-1:1)*dayWidth()*7}else if(ev.key==='+'||ev.key==='='||ev.key==='-'){ev.preventDefault();zoomStep(ev.key==='-'?1:-1)}});
 layout();ready=true;if(state.expanded)workspace.focus({preventScroll:true});
 if(typeof ResizeObserver!=='undefined'){let lastWidth=scroll.clientWidth;const observer=new ResizeObserver(()=>{if(!scroll.isConnected){observer.disconnect();return}if(scroll.clientWidth===lastWidth)return;lastWidth=scroll.clientWidth;layout(state.first)});observer.observe(scroll);const cleanup=new MutationObserver(()=>{if(!scroll.isConnected){observer.disconnect();cleanup.disconnect();clearTimeout(rebaseTimer)}});cleanup.observe(host,{childList:true});}

}

function renderTaskBoard(main){
 const id=team.id,who=session.user.id,editable=operationWrite('task'),manager=manage(),defaults=operationConfigs.task.statuses;
 let rows=[],columns=[...defaults],version=0,loaded=false,moving=false,dragged='',timelineEvents=scheduleTeam===id?[...scheduleRows]:[];const prefKey='doweo-gantt:'+who+':'+id;let savedPref={};try{savedPref=JSON.parse(localStorage.getItem(prefKey)||'{}')||{}}catch{}const timelineState={first:ganttMonday(ganttToday()),days:[7,14,28,56,112].includes(savedPref.days)?savedPref.days:28,group:['department','member','status'].includes(savedPref.group)?savedPref.group:'department',collapsed:new Set(),expanded:false,selected:''};
 const info=parse(team.name),hero=e('section',undefined,'r-task-hero'),copy=e('div'),actions=e('div',undefined,'r-actions');copy.append(e('span',info.program+' #'+info.number+' · '+info.name,'r-task-eyebrow'),e('h1',t('Tasks')),e('p',t('Plan work, assign responsibilities and track deadlines.')));hero.append(copy,actions);
 const form=(record=null,stage='todo',extra={})=>operationForm('task',record,rows,load,{columns,stage,...extra});
 if(editable)actions.append(b('+ New task',()=>form(),true));if(manager)actions.append(b('+ Add column',()=>{const {d,f}=modal('Add column'),name=field(f,'Column name',input('column-name','text',{required:true,maxLength:50,placeholder:'Review'}),true);formActions(f,d,async()=>{await api(operationPath('task_column',id),'POST',{title:name.value});await load()})}));main.append(hero);
 const tabs=e('nav',undefined,'r-task-tabs'),tools=e('div',undefined,'r-task-tools'),search=input('operations-search','search',{placeholder:t('Search tasks…')}),assignee=select('task-member',[['','All members'],['__none','Unassigned'],...(team.members||[]).map(m=>[m.id,m.name])]),department=select('task-department',[['','All departments'],['__none','Unassigned'],...departmentNames().map(x=>[x,x])]),priority=select('task-priority',[['','All priorities'],['high','High'],['normal','Normal'],['low','Low']]),status=e('p',t('Loading tasks…'),'r-task-status'),board=e('div',undefined,'r-task-board');
 status.setAttribute('role','status');search.setAttribute('aria-label',t('Search tasks'));assignee.setAttribute('aria-label',t('Filter member'));department.setAttribute('aria-label',t('Filter department'));priority.setAttribute('aria-label',t('Filter priority'));
 if(taskMine)assignee.value=who;
 const filterMenu=e('details',undefined,'r-task-filters'),summary=e('summary',t('Filters'),'r-button'),filterPanel=e('div',undefined,'r-task-filter-panel');filterPanel.append(e('span',t('Department')),department,e('span',t('Priority')),priority,b('Clear filters',()=>{department.value='';priority.value='';assignee.value='';draw()}),b('Done',()=>{filterMenu.open=false}));filterMenu.append(summary,filterPanel);tools.append(search,assignee,department,filterMenu);filterPanel.querySelector('span')?.remove();
 for(const [key,label] of [['board','Board'],['list','List'],['timeline','Timeline']]){const button=b(label,()=>{operationTabs.task=key;draw()});button.dataset.view=key;tabs.append(button)}
 const mine=b('My Tasks',()=>{assignee.value=assignee.value===who?'':who;draw();mine.setAttribute('aria-pressed',String(assignee.value===who))});mine.setAttribute('aria-pressed',String(assignee.value===who));tabs.append(mine);assignee.addEventListener('change',()=>mine.setAttribute('aria-pressed',String(assignee.value===who)));
 const mobileProgress=e('section',undefined,'r-task-mobile-progress'),mobileStages=e('nav',undefined,'r-task-mobile-stages');mobileStages.setAttribute('aria-label',t('Task columns'));const mobileActions=e('div',undefined,'r-simple-task-actions'),mobileMore=e('details',undefined,'r-simple-task-more'),morePanel=e('div',undefined,'r-task-filter-panel');mobileMore.append(e('summary',t('More filters'),'r-button'),morePanel);const mobileRange=select('mobile-task-range',[['current','This week'],['previous','Last week'],['next','Next week']]);mobileRange.className='r-simple-range';mobileRange.setAttribute('aria-label',t('Timeline week'));mobileRange.onchange=()=>{timelineState.mobileWeek=ganttMonday(ganttToday())+({current:0,previous:-7,next:7}[mobileRange.value]||0);draw()};tools.append(mobileRange);if(editable)mobileActions.append(b('+ New task',()=>form(),true));if(manager){const add=b('+ Add column',()=>actions.lastElementChild?.click());morePanel.append(add)}mobileActions.append(mobileMore);main.append(mobileProgress,tabs,tools,status,mobileStages,board,mobileActions);
 const mobileMedia=matchMedia('(max-width:760px)');const onLayout=()=>{if(valid())draw();else mobileMedia.removeEventListener('change',onLayout)};mobileMedia.addEventListener('change',onLayout);
 const valid=()=>board.isConnected&&id===team?.id&&who===session?.user?.id;
 function currentStage(r){return columns.some(c=>c[0]===taskStage(r))?taskStage(r):(r.data?.status||'todo')}
 async function move(r,stage){if(!editable||moving||!valid()||currentStage(r)===stage||!columns.some(c=>c[0]===stage))return;moving=true;status.textContent=t('Saving task…');try{await api(operationPath('task',id),'PATCH',{id:r.id,expected_updated_at:r.updated_at,data:{status:defaults.some(c=>c[0]===stage)?stage:'doing',stage:defaults.some(c=>c[0]===stage)?'':stage}});await load()}catch(err){if(valid())status.textContent=err.message}finally{moving=false}}
 function viewTask(r){if(editable){form(r);return}const {d,f}=modal(r.title),data=r.data||{};f.append(e('p',data.notes||t('No description'),'r-wide'),row('Status',columns.find(c=>c[0]===currentStage(r))?.[1]||''),row('Assigned member',operationPerson(data.assignee)),row('Start date',data.start||'—'),row('Due date',data.due||'—'));for(const x of data.checklist||[])f.append(e('p',(x.done?'✓ ':'○ ')+x.text,'r-wide'));for(const x of data.attachments||[]){const link=operationLink(x.name||'Open file',x.url);if(link)f.append(link)}for(const x of data.comments||[])f.append(e('p',operationPerson(x.author_id)+': '+x.text,'r-wide'));f.append(b('Close',()=>d.close()))}
 function tile(r){const data=r.data||{},card=e('article',undefined,'r-task-card'),tags=e('div',undefined,'r-task-tags'),title=b(r.title,()=>viewTask(r));title.classList.add('r-task-title');if(data.department){const dep=e('span',data.department,'r-task-department');let hash=0;for(const ch of data.department)hash=(hash*31+ch.charCodeAt(0))>>>0;dep.dataset.tint=String(hash%4);tags.append(dep)}if(data.priority==='high'||data.priority==='low'){const p=e('span',data.priority==='high'?t('High priority'):t('Low priority'),'r-task-priority');p.dataset.priority=data.priority;tags.append(p)}if(tags.children.length)card.append(tags);card.append(title);if(data.notes)card.append(e('p',data.notes,'r-task-note'));if(data.dependency)card.append(e('small',t('Depends on')+': '+(rows.find(x=>x.id===data.dependency)?.title||t('Removed task')),'r-task-dependency'));
 const footer=e('div',undefined,'r-task-card-footer'),details=e('div',undefined,'r-task-card-meta');if(data.due){const due=e('span','◷ '+data.due);due.dataset.overdue=String(data.status!=='done'&&data.due<new Date().toLocaleDateString('en-CA'));details.append(due)}if(data.checklist?.length)details.append(e('span','✓ '+data.checklist.filter(x=>x.done).length+'/'+data.checklist.length));if(data.comments?.length)details.append(e('span','☏ '+data.comments.length));if(data.attachments?.length)details.append(e('span','↗ '+data.attachments.length));footer.append(details);const member=(team.members||[]).find(m=>m.id===data.assignee);if(member){const face=memberAvatar(member);face.title=member.name;footer.append(face)}else footer.append(e('small',t('Unassigned')));card.append(footer);
 if(editable){const menu=e('details',undefined,'r-task-card-menu'),toggle=e('summary','⋯'),items=e('div',undefined,'r-task-card-menu-items'),stage=select('move-stage',columns);stage.value=currentStage(r);stage.setAttribute('aria-label',t('Move task')+' · '+r.title);stage.onchange=()=>{const target=stage.value;menu.open=false;void move(r,target)};items.append(e('small',t('Move to')),stage,b('Edit',()=>form(r)),b('Delete',()=>task(async()=>{if(!valid()||!confirm('Delete this task?'))return;await api(operationPath('task',id),'DELETE',{id:r.id});await load()})));toggle.setAttribute('aria-label',t('Task options')+' · '+r.title);menu.append(toggle,items);card.append(menu);card.draggable=true;card.ondragstart=ev=>{dragged=r.id;ev.dataTransfer.setData('text/plain',r.id);ev.dataTransfer.effectAllowed='move';card.classList.add('r-task-dragging')};card.ondragend=()=>{dragged='';card.classList.remove('r-task-dragging');for(const col of board.querySelectorAll('[data-drop=true]'))col.removeAttribute('data-drop')}}
 return card}
 function draw(){if(!valid())return;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n.dataset.view===operationTabs.task));const q=search.value.trim().toLowerCase(),filtered=rows.filter(r=>{const d=r.data||{};return (!assignee.value||(assignee.value==='__none'?!d.assignee:d.assignee===assignee.value))&&(!department.value||(department.value==='__none'?!d.department:d.department===department.value))&&(!priority.value||d.priority===priority.value)&&[r.title,d.notes,d.department,operationPerson(d.assignee)].join(' ').toLowerCase().includes(q)});board.replaceChildren();board.dataset.view=operationTabs.task;main.dataset.taskView=operationTabs.task;
 const isMobile=mobileMedia.matches;
 if(isMobile){if(search.parentNode!==morePanel)morePanel.prepend(search);if(filterMenu.parentNode!==morePanel)morePanel.append(filterMenu);const delta=(timelineState.mobileWeek??ganttMonday(ganttToday()))-ganttMonday(ganttToday());mobileRange.value=delta===0?'current':delta===-7?'previous':delta===7?'next':'';}else{if(search.parentNode!==tools)tools.prepend(search);if(filterMenu.parentNode!==tools)tools.insertBefore(filterMenu,mobileRange)}
 const complete=rows.filter(r=>currentStage(r)==='done').length,pct=rows.length?Math.round(complete*100/rows.length):0;
 const progressCopy=e('div',undefined,'r-task-mobile-progress-copy'),progressTrack=e('div',undefined,'r-task-mobile-progress-track'),progressFill=e('span');
 progressCopy.append(e('strong',complete+' / '+rows.length+' '+t('Completed').toLowerCase()),e('span',pct+'%'));progressTrack.setAttribute('role','progressbar');progressTrack.setAttribute('aria-label',t('Task completion'));progressTrack.setAttribute('aria-valuemin','0');progressTrack.setAttribute('aria-valuemax','100');progressTrack.setAttribute('aria-valuenow',String(pct));progressFill.style.width=pct+'%';progressTrack.append(progressFill);const ring=e('div',undefined,'r-simple-progress-ring');ring.style.setProperty('--progress',pct+'%');ring.setAttribute('role','progressbar');ring.setAttribute('aria-label',t('Task completion'));ring.setAttribute('aria-valuemin','0');ring.setAttribute('aria-valuemax','100');ring.setAttribute('aria-valuenow',String(pct));const progressText=e('div',undefined,'r-simple-progress-text');progressText.append(e('strong',complete+' '+t('of')+' '+rows.length+' '+t('Completed').toLowerCase()),e('small',pct+'%'));const total=e('div',undefined,'r-simple-progress-total');total.append(e('strong',String(rows.length)),e('small',t('Total tasks')));mobileProgress.replaceChildren(ring,progressText,total);
 mobileStages.replaceChildren();mobileStages.hidden=operationTabs.task!=='board';
 if(operationTabs.task==='board'){for(const [key,label] of columns){const chip=b(label,()=>{const lane=[...board.children].find(x=>x.dataset.stage===key);lane?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});chip.classList.add('r-task-stage-chip');chip.dataset.stage=key;chip.append(e('span',String(filtered.filter(r=>currentStage(r)===key).length),'r-task-stage-number'));mobileStages.append(chip)}}
 if(operationTabs.task==='board'){for(const [key,label] of columns){const group=filtered.filter(r=>currentStage(r)===key),col=e('section',undefined,'r-task-column'),head=e('div',undefined,'r-task-column-head'),body=e('div',undefined,'r-task-column-body');col.dataset.stage=key;head.append(e('i'),e('h2',label),e('span',String(group.length),'r-task-count'));if(editable){const quick=b('+',()=>form(null,key));quick.setAttribute('aria-label',t('Add task')+' · '+label);quick.classList.add('r-task-lane-quick');head.append(quick)}col.append(head,body);for(const r of group)body.append(tile(r));if(!group.length)body.append(e('p',t(loaded?'No tasks yet':'Loading…'),'r-task-empty'));if(editable){const add=b('+ Add task',()=>form(null,key));add.classList.add('r-task-add');col.append(add);col.ondragover=ev=>{if(dragged){ev.preventDefault();ev.dataTransfer.dropEffect='move';col.dataset.drop='true'}};col.ondragleave=ev=>{if(!col.contains(ev.relatedTarget))col.removeAttribute('data-drop')};col.ondrop=ev=>{ev.preventDefault();col.removeAttribute('data-drop');const r=rows.find(x=>x.id===dragged&&x.id===ev.dataTransfer.getData('text/plain'));if(r)void move(r,key);dragged=''}}board.append(col)}}
 else if(operationTabs.task==='timeline'){renderTaskTimeline(board,filtered,timelineEvents,timelineState,draw,viewTask,r=>scheduleDetails(r,!!eventType(r)),loaded,{editable,stage:currentStage,stageLabel:key=>columns.find(c=>c[0]===key)?.[1]||key,taskName:key=>rows.find(r=>r.id===key)?.title||'Removed task',getTask:key=>rows.find(r=>r.id===key),blocked:key=>rows.filter(r=>r.data?.dependency===key),patch:async(r,data)=>{if(!editable||moving||!valid())return false;moving=true;status.textContent='Saving task…';try{await api(operationPath('task',id),'PATCH',{id:r.id,expected_updated_at:r.updated_at,data});await load();return true}catch(err){if(valid())status.textContent=err.message;return false}finally{moving=false}},groups:mode=>mode==='status'?columns:mode==='member'?(team.members||[]).filter(m=>!assignee.value||assignee.value===m.id).map(m=>[m.id,m.name||'Member']):departmentNames().filter(n=>!department.value||department.value===n).map(n=>[n,n]),create:(date,mode,key)=>{if(editable&&valid())form(null,mode==='status'?key:'todo',{date,department:mode==='department'?key:'',assignee:mode==='member'?key:''})},complete:r=>void move(r,'done'),saveDates:async(r,data)=>{if(!editable||moving||!valid())return;moving=true;status.textContent='Saving task dates…';try{await api(operationPath('task',id),'PATCH',{id:r.id,expected_updated_at:r.updated_at,data});await load()}catch(err){if(valid())status.textContent=err.message}finally{moving=false}},persist:state=>{try{localStorage.setItem(prefKey,JSON.stringify({days:state.days,group:state.group}))}catch{}}})}
 else{for(const r of filtered){const line=e('div',undefined,'r-task-list-row');line.append(e('span',columns.find(c=>c[0]===currentStage(r))?.[1]||'', 'r-task-list-stage'),tile(r));board.append(line)}if(!filtered.length)board.append(e('p',t('No tasks to show.'),'r-task-empty'))}}
 async function load(){const ticket=++version;status.dataset.ready='false';status.textContent=t('Loading tasks…');try{const [result,extra]=await Promise.all([api(operationPath('task',id)),api(operationPath('task_column',id))]);if(!valid()||ticket!==version)return;rows=Array.isArray(result)?result:[];columns=[...defaults,...(Array.isArray(extra)?extra:[]).map(x=>[x.id,x.title])];loaded=true;status.dataset.ready='true';status.textContent=rows.length+' '+t(rows.length===1?'Task':'Tasks').toLowerCase()+' · '+rows.filter(r=>r.data?.status==='done').length+' '+t('Completed').toLowerCase();draw()}catch(err){if(valid()&&ticket===version){status.replaceChildren(e('span',err.message),b('Retry',load))}}}
 search.oninput=draw;assignee.onchange=draw;department.onchange=draw;priority.onchange=draw;draw();void load();void api('events?tracker_id='+encodeURIComponent(id)).then(result=>{if(!valid())return;timelineEvents=Array.isArray(result)?result:[];if(operationTabs.task==='timeline')draw()}).catch(()=>{});
}

function renderOperations(main,kind){if(kind==='task'){renderTaskBoard(main);return}operationPanel(kind,main)}
function outreachMetrics(events){
 const finished=events.filter(r=>!!eventType(r)&&Date.parse(r.ends_at)<=Date.now()),impact=finished.reduce((x,r)=>{const d=r.robotics_options?.impact||{};x.people+=Number(d.people)||0;x.hours+=Number(d.hours)||0;for(const p of String(d.partners||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean))x.partners.add(p);return x},{people:0,hours:0,partners:new Set()});
 return {finished,people:impact.people,hours:impact.hours,partners:impact.partners};
}
let liveReport=null,reportCache=null,reportRevision=0;
const reportKey=()=>session?.user?.id+':'+team?.id;
function reportActive(r){return !!r&&r.panel.isConnected&&r.key===reportKey()}
function publishReportEvents(rows){if(!team||!session)return;reportCache={key:reportKey(),rows,at:Date.now()};reportRevision++;if(reportActive(liveReport))liveReport.draw(rows)}
function confirmedReportEvent(row,removedId){const key=reportKey();const old=reportCache?.key===key?reportCache.rows:null;if(!old)return;const rows=old.filter(r=>r.id!==(removedId||row?.id));if(row?.id)rows.push({...old.find(r=>r.id===row.id),...row});publishReportEvents(rows)}
async function refreshReportData(r=liveReport){if(!reportActive(r)||r.pending)return;const id=team.id,key=r.key,rev=reportRevision;r.pending=true;try{
 const [events,details,finance]=await Promise.all([api('events?tracker_id='+encodeURIComponent(id)),api('trackers/'+encodeURIComponent(id)),api('trackers/'+encodeURIComponent(id)+'/robotics')]);
 if(!reportActive(r)||r.key!==key||rev!==reportRevision)return;
 if(details?.id===id&&Array.isArray(finance)){team={...team,budget:details.budget??details.budget_amount??null};records=finance}
 if(Array.isArray(events))publishReportEvents(events);
 }catch(err){if(reportActive(r)){if(reportCache?.key===key){r.status.textContent='Showing last saved data · refresh unavailable'}else r.status.textContent=err.message}}finally{r.pending=false}}
function operationsEvents(panel,draw){const status=e('small','Refreshing team data…','r-note r-report-sync');panel.before(status);const r={panel,key:reportKey(),pending:false,status,draw:rows=>{if(!reportActive(r))return;draw(rows);status.textContent='Updated '+new Date().toLocaleTimeString(loc(),{hour:'numeric',minute:'2-digit'});}};liveReport=r;if(reportCache?.key===r.key)r.draw(reportCache.rows);void refreshReportData(r)}
window.addEventListener('focus',()=>{if(!document.hidden)void refreshReportData()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshReportData()});
setInterval(()=>{if(!document.hidden)void refreshReportData()},15000);

function renderImpact(main){
 heading(main,'Outreach & Impact',b('Outreach events',()=>{eventsSection='outreach';go('events')}),...(add()?[b('Create Outreach Event',()=>{eventsSection='outreach';go('events');scheduleForm(true)},true)]:[]));
 const panel=e('div',undefined,'r-op-report');panel.append(e('p','Loading outreach records…'));main.append(panel);
 void operationsEvents(panel,events=>{const m=outreachMetrics(events),grid=e('div',undefined,'r-grid r-op-metrics');grid.append(metric('Completed outreach events',String(m.finished.length)),metric('People reached',String(m.people),true),metric('Volunteer hours',String(m.hours)),metric('Partner organizations',String(m.partners.size)));const c=homeSection('Completed outreach');for(const r of m.finished){const i=r.robotics_options?.impact||{},row=e('div',undefined,'r-op-tile');row.append(e('strong',r.title),e('small',scheduleDate(r)+' · '+(i.people||0)+' people · '+(i.hours||0)+' hours'));row.append(b('View event',()=>scheduleDetails(r,true)));c.append(row)}if(!m.finished.length)c.append(e('p','Complete outreach events and record their impact to build this report.'));if(m.partners.size)c.append(e('p','Partners: '+[...m.partners].join(', ')));panel.replaceChildren(grid,c)});
}
function committedBudgetCard(){
 const s=stats(),c=homeSection('Budget allocation');c.classList.add('r-op-budget');c.append(e('strong',money(s.budget),'r-value'));const bar=e('div',undefined,'r-op-budget-bar');const parts=[['Recorded expenses',s.spent,'spent'],['Committed purchases',s.committed,'committed'],['Available to spend',s.available,'available']],den=Math.max(0,s.budget||0,s.spent+s.committed);
 for(const [label,value,key] of parts){const fill=e('span');fill.dataset.segment=key;fill.style.width=(den?100*Math.max(0,value||0)/den:0)+'%';bar.append(fill)}c.append(bar);
 for(const [label,value,key] of parts){const line=e('div',undefined,'r-op-budget-line'),dot=e('i');dot.dataset.segment=key;line.append(dot,e('span',label),e('strong',money(value)));c.append(line)}if(s.available!==null&&s.available<0)c.append(e('p','Approved commitments exceed the available budget.','r-error'));
 const deps=e('div',undefined,'r-op-dep-progress');deps.append(e('h3','Department spending'));for(const d of departments()){const spent=depSpent(d.title),committed=total('request',r=>r.department===d.title&&r.status==='approved'),allocation=Number(d.amount)||0,line=e('div',undefined,'r-op-budget-line'),pct=allocation?Math.round((spent+committed)/allocation*100):null,p=e('div',undefined,'r-op-progress'),fill=e('div');line.append(e('span',d.title),e('strong',pct===null?'No allocation':pct+'% used or committed'));fill.style.width=Math.min(100,pct||0)+'%';p.append(fill);deps.append(line,p)}if(!departments().length)deps.append(e('p','Add a department allocation to see its progress.','r-note'));c.append(deps);return c;
}
const studioFields={budget:'Season budget',spent:'Recorded expenses',committed:'Committed purchases',available:'Available budget',funding:'Funding received',savings:'Cost savings',people:'People reached',hours:'Volunteer hours',events:'Outreach events',partners:'Partner organizations',members:'Team members'};
const studioTopics={season:'Season impact',outreach:'Community impact',finance:'Season finances',fundraising:'Funding & sponsorships',team:'Team at a glance'};
const studioPresets={season:['people','hours','events','partners','budget','spent'],outreach:['people','hours','events','partners'],finance:['budget','spent','committed','available'],fundraising:['funding','budget','savings'],team:['members','events','people','hours']};
const studioSizes={landscape:[1200,640],square:[1080,1080],portrait:[1080,1350],story:[1080,1920]};
const studioColors={navy:['#0A1B2E','#102B40','#F3F8FC','#ABC6D7','#60F1AD','#355E72'],light:['#F7F8F5','#FFFFFF','#122A39','#51636B','#17694E','#D5D9D1'],blue:['#10243C','#183957','#FFFFFF','#B7D7F1','#80C7FF','#355E72'],mono:['#16191E','#262B32','#FFFFFF','#B9C2CD','#E7EDF3','#434A55']};
function studioValues(m){const s=stats();return {budget:money(s.budget),spent:money(s.spent),committed:money(s.committed),available:money(s.available),funding:money(s.funding),savings:money(total('saving')),people:String(m.people),hours:String(m.hours),events:String(m.finished.length),partners:String(m.partners.size),members:String((team?.members||[]).length)}}
function portfolioGraphic(m,design){
 const info=parse(team.name),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),[W,H]=studioSizes[design.format]||studioSizes.landscape,[bg,panel,ink,muted,accent,line]=studioColors[design.palette]||studioColors.navy;
 svg.setAttribute('xmlns',ns);svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('width',String(W));svg.setAttribute('height',String(H));svg.setAttribute('role','img');svg.setAttribute('aria-label','Team portfolio graphic');
 function shape(tag,attrs){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));svg.append(n);return n}
 function rect(x,y,w,h,fill,rx=0){return shape('rect',{x,y,width:w,height:h,fill,rx})}
 function label(x,y,value,size,fill=ink,weight=500,max=W-100){const str=String(value??''),fit=Math.min(size,max/(Math.max(1,str.length)*.58));const n=shape('text',{x,y,fill,'font-size':Math.max(10,fit),'font-weight':weight,'font-family':'Inter,Arial,sans-serif'});n.textContent=str;return n}
 const pad=60,logo=team.robotics_profile?.logo,hasLogo=/^data:image\/(?:png|jpeg|webp);base64,/.test(logo||'');
 rect(0,0,W,H,bg,0);rect(pad,48,62,7,accent,3);
 if(hasLogo)shape('image',{href:logo,x:W-150,y:48,width:90,height:90,preserveAspectRatio:'xMidYMid meet'});
 label(pad,102,info?.name||'Robotics team',34,ink,700,W-(hasLogo?240:120));
 label(pad,137,[info?.program+' #'+info?.number,info?.season].filter(Boolean).join('  ·  '),20,muted,500,W-140);
 const title=(design.title||studioTopics[design.topic]||'Season impact').slice(0,85);label(pad,203,title,52,ink,750,W-120);
 const data=studioValues(m),items=[...new Set(design.metrics)].filter(k=>k in studioFields).map(k=>[studioFields[k],data[k]]);
 let top=235,bottom=H-65,space=bottom-top,gap=16;
 if(design.style==='hero'&&items.length){const [k,v]=items.shift(),heroH=Math.max(110,space*(items.length?.43:.9));rect(pad,top,W-pad*2,heroH,panel,14);label(pad+25,top+35,k,24,muted,600,W-170);label(pad+25,top+heroH*.73,v,Math.min(100,heroH*.44),accent,750,W-170);top+=heroH+gap;space=bottom-top;}
 if(items.length){
 const cols=design.style==='stripes'?1:W>H?Math.min(3,items.length):Math.min(2,items.length),rows=Math.ceil(items.length/cols),width=(W-2*pad-gap*(cols-1))/cols,height=(space-gap*(rows-1))/rows;
 items.forEach(([k,v],i)=>{const x=pad+i%cols*(width+gap),y=top+Math.floor(i/cols)*(height+gap);if(design.style==='editorial'){rect(x,y,width,2,line);rect(x,y,44,3,accent)}else rect(x,y,width,height,panel,12);const textX=x+18;if(design.style==='stripes'){label(textX,y+height*.6,k,23,muted,600,width*.53);label(x+width*.57,y+height*.64,v,Math.min(39,height*.46),accent,750,width*.40)}else{label(textX,y+Math.min(37,height*.31),k,21,muted,600,width-36);label(textX,y+height*.75,v,Math.min(45,height*.38),accent,750,width-36)}});
 }
 label(pad,H-27,'Team-reported statistics · DoWeo Robotics',16,muted,500,W-120);return svg;
}
async function studioPng(svg){const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));try{const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});const canvas=e('canvas');canvas.width=Number(svg.getAttribute('width'));canvas.height=Number(svg.getAttribute('height'));canvas.getContext('2d').drawImage(img,0,0);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Unable to export image');const u=URL.createObjectURL(blob),a=e('a');a.href=u;a.download='doweo-portfolio.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}finally{URL.revokeObjectURL(url)}}
function renderPortfolio(main){
 heading(main,'Reports & Portfolio',b('Financial reports',()=>go('reports')),b('Export finance CSV',exportCSV));
 const header=main.lastElementChild?.firstElementChild;header?.append(e('p','Create portfolio visuals, social posts, and sponsor updates using your live team statistics.','r-portfolio-description'));
 const panel=e('section',undefined,'r-portfolio-studio'),layout=e('div',undefined,'r-portfolio-layout');
 const controls=e('section',undefined,'r-portfolio-card r-portfolio-controls'),preview=e('section',undefined,'r-portfolio-card r-portfolio-preview'),templates=e('section',undefined,'r-portfolio-card r-portfolio-templates');
 const tabs=e('div',undefined,'r-portfolio-tabs'),form=e('div',undefined,'r-form r-portfolio-form'),appearance=e('div',undefined,'r-form r-portfolio-form');
 const contentTab=b('Content',()=>setTab('content')),appearanceTab=b('Appearance',()=>setTab('appearance'));
 tabs.append(contentTab,appearanceTab);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Graphic settings');
 function setTab(which){const content=which==='content';form.hidden=!content;appearance.hidden=content;contentTab.setAttribute('aria-pressed',String(content));appearanceTab.setAttribute('aria-pressed',String(!content))}
 form.append(e('h3','Graphic details','r-wide'));
 const title=field(form,'Title',input('studio-title','text',{maxLength:85,placeholder:'Season impact'}),true);
 const topic=field(form,'Template',select('studio-topic',Object.entries(studioTopics)),true),format=field(form,'Format',select('studio-format',[['landscape','Landscape · portfolio'],['square','Square · social post'],['portrait','Portrait · poster'],['story','Story · vertical']]),true);
 const metricBox=e('div',undefined,'r-wide r-portfolio-metrics'),checks=new Map();metricBox.append(e('h3','Statistics to include'));
 const metricOrder=['budget','spent','people','hours','events','partners','committed','available','funding','savings','members'];
 const additional=e('details',undefined,'r-portfolio-extra'),additionalBody=e('div',undefined,'r-portfolio-extra-body');additional.append(e('summary','More statistics'),additionalBody);
 for(const key of metricOrder){checks.set(key,eventOptionCheck(metricOrder.indexOf(key)<6?metricBox:additionalBody,studioFields[key],studioPresets.season.includes(key)))}metricBox.append(additional);form.append(metricBox);
 appearance.append(e('h3','Graphic appearance','r-wide'));
 const style=field(appearance,'Layout',select('studio-style',[['hero','Big statistic'],['editorial','Editorial'],['grid','Metric grid'],['stripes','Comparison rows']]),true),palette=field(appearance,'Color palette',select('studio-palette',[['navy','DoWeo navy & mint'],['light','Light editorial'],['blue','Blueprint blue'],['mono','Monochrome']]),true);
 const aiFold=e('details',undefined,'r-portfolio-ai'),aiBody=e('div',undefined,'r-form r-portfolio-form'),prompt=field(aiBody,'Describe your graphic',Object.assign(e('textarea'),{rows:3,maxLength:500,placeholder:'Create an outreach infographic highlighting people reached and volunteer hours.'}),true);
 const status=e('p','AI chooses the layout and statistics. Exact values stay in DoWeo. Your typed prompt is sent to the AI service; do not include private information.','r-note r-wide'),ai=b('Generate AI design',async()=>{},true);ai.classList.add('r-wide');aiBody.append(ai,status);aiFold.append(e('summary','Create with AI'),aiBody);if(matchMedia('(max-width:760px)').matches)aiFold.open=true;
 const wrap=e('div',undefined,'r-op-portfolio-preview r-portfolio-art'),download=e('details',undefined,'r-portfolio-download'),downloadMenu=e('div',undefined,'r-portfolio-download-menu');
 const downloadToggle=e('summary','Download graphic');downloadToggle.className='r-button r-primary';downloadToggle.setAttribute('aria-disabled','true');
 const svgButton=b('Download SVG',()=>{if(svg){operationDownload('doweo-portfolio.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml');download.open=false}}),pngButton=b('Download PNG',()=>{if(svg){download.open=false;void task(()=>studioPng(svg))}});
 downloadMenu.append(pngButton,svgButton);download.append(downloadToggle,downloadMenu);
 let metrics=null,svg=null,request=0;const owner=session.user.id,id=team.id,templateButtons=new Map();
 const design=()=>({topic:topic.value,format:format.value,style:style.value,palette:palette.value,title:title.value.trim(),metrics:[...checks].filter(([,n])=>n.checked).map(([k])=>k).slice(0,6)});
 function syncControls(){title.placeholder=studioTopics[topic.value]||'Season impact';for(const [key,btn] of templateButtons)btn.setAttribute('aria-pressed',String(key===topic.value));const count=[...checks.values()].filter(n=>n.checked).length;for(const n of checks.values())n.disabled=!n.checked&&count>=6;if([...checks].some(([k,n])=>metricOrder.indexOf(k)>=6&&n.checked))additional.open=true}
 function draw(){syncControls();if(!metrics)return;const d=design();if(!d.metrics.length){wrap.replaceChildren(e('p','Choose at least one statistic.'));svg=null}else{svg=portfolioGraphic(metrics,d);wrap.replaceChildren(svg)}svgButton.disabled=pngButton.disabled=!svg;downloadToggle.setAttribute('aria-disabled',String(!svg));if(!svg)download.open=false}
 function applyTopic(key){topic.value=key;title.value='';for(const [k,n] of checks)n.checked=(studioPresets[key]||[]).includes(k);draw()}
 ai.onclick=async()=>{if(ai.disabled)return;const ticket=++request,description=prompt.value.trim();if(!description){status.textContent='Describe the graphic you want first.';prompt.focus();return}ai.disabled=true;status.textContent='Creating an AI design…';try{const plan=await api('robotics-graphic-ai','POST',{prompt:description});if(ticket!==request||!panel.isConnected||team?.id!==id||session?.user?.id!==owner)return;topic.value=plan.topic;format.value=plan.format;style.value=plan.style;palette.value=plan.palette;for(const [k,n] of checks)n.checked=plan.metrics.includes(k);title.value='';draw();status.textContent='AI design ready. Review the statistics and adjust the layout before downloading.'}catch(err){if(panel.isConnected)status.textContent=err.message+' You can still customize and export a graphic manually.'}finally{ai.disabled=false}};
 topic.onchange=()=>applyTopic(topic.value);for(const n of [format,style,palette,...checks.values()])n.onchange=draw;title.oninput=draw;
 const templateHeader=e('div',undefined,'r-portfolio-template-head');templateHeader.append(e('h3','Choose a template'),e('small','Season-impact graphics for outreach, sponsors, and portfolio.','r-note'));const templateRow=e('div',undefined,'r-portfolio-template-row');
 for(const [key,label,description,iconKey] of [['season','Season impact','Key stats and team impact','portfolio'],['outreach','Community reach','Outreach and people reached','impact'],['team','Team summary','Budget, events, and partnerships','teams']]){const btn=b(label,()=>applyTopic(key));btn.classList.add('r-portfolio-template');const copy=e('span',undefined,'r-portfolio-template-copy');copy.append(e('strong',label),e('small',description));btn.replaceChildren(icon(iconKey),copy,e('span','✓','r-portfolio-template-check'));templateButtons.set(key,btn);templateRow.append(btn)}
 templates.append(templateHeader,templateRow);
 controls.append(tabs,form,appearance,aiFold,download);setTab('content');
 const previewHead=e('div',undefined,'r-portfolio-preview-head');previewHead.append(e('h3','Live preview'));preview.append(previewHead,wrap);svgButton.disabled=pngButton.disabled=true;wrap.append(e('p','Loading team statistics…'));
 const left=e('div',undefined,'r-portfolio-left');left.append(preview,templates);layout.append(left,controls);panel.append(layout);main.append(panel);syncControls();
 operationsEvents(panel,events=>{metrics=outreachMetrics(events);draw()});
 if(liveReport?.panel===panel)previewHead.append(liveReport.status);
 if(manage()){operationPanel('archive',main);main.lastElementChild?.classList.add('r-portfolio-archive')}
}
function calendarSubscription(){
 const id=team?.id,who=session?.user?.id,{d,f}=modal('Calendar subscription'),status=e('p','Loading…','r-wide'),buttons=e('div',undefined,'r-actions r-wide');f.append(e('p','Subscribe to this team calendar in Apple Calendar, Google Calendar or Outlook. The private URL contains an access token; anyone with it can see event titles and dates. Do not share it. Location, notes and attendee details are excluded.','r-wide'),status,buttons);
 const path=operationPath('calendar',id);const draw=active=>{buttons.replaceChildren();status.textContent=active?'A private subscription is active. Generate a new URL to replace it, or revoke it.':'No active calendar subscription.';
 buttons.append(b(active?'Replace subscription link':'Create subscription link',async()=>{try{if(team?.id!==id||session?.user?.id!==who)return;const result=await api(path,'POST',{});if(!d.open)return;const url=location.origin+'/api/robotics-operations?feed='+encodeURIComponent(result.token);draw(true);const field=input('calendar-feed','text',{readOnly:true,value:url});status.replaceChildren(e('span','Copy this private link into your calendar app.'));buttons.prepend(field,b('Copy link',async()=>{try{await navigator.clipboard.writeText(url);status.textContent='Link copied. Keep it private.'}catch{field.select()}}))}catch(err){status.textContent=err.message}},true));
 if(active)buttons.append(b('Revoke link',async()=>{try{await api(path,'DELETE',{});if(d.open)draw(false)}catch(err){status.textContent=err.message}}));buttons.append(b('Close',()=>d.close()))};
 void api(path).then(r=>{if(d.open)draw(r.active)}).catch(err=>{status.textContent=err.message;buttons.append(b('Close',()=>d.close()))});
}

function render(){if(!session){renderAuth();return}const main=shell();if(team&&teamRoutes.includes(page))teamWorkspaceTabs(main);if(matchMedia('(max-width:760px)').matches&&['budgets','sponsors','events','impact','portfolio','teams','members'].includes(page)){overviewGreeting(main);main.lastElementChild.classList.add('r-mobile-greeting')}if(page==='notifications'){renderRoboticsNotifications(main);return}if(page==='teams'){renderTeams(main);return}if(page==='settings'){renderSettings(main);return}if(page==='more'){heading(main,t('More'));renderMore(main);return}if(!team&&page!=='overview'){renderTeams(main);return}switch(page){case 'setup':renderTeamSetup(main);break;case 'overview':renderOverview(main);break;case 'my-work':renderMyWork(main);break;case 'budgets':renderBudgets(main);break;case 'purchases':renderRecords(main,'purchase','Purchases');break;case 'approvals':renderRecords(main,'request','Approvals');break;case 'reimbursements':renderRecords(main,'reimbursement','Reimbursements');break;case 'dues':renderDues(main);break;case 'sponsors':renderSponsors(main);break;case 'reports':renderReports(main);break;case 'members':renderMembers(main);break;case 'chat':renderChat(main);break;case 'events':renderSchedule(main,false);break;case 'tasks':renderOperations(main,'task');break;case 'impact':renderImpact(main);break;case 'portfolio':renderPortfolio(main);break;case 'resources':renderOperations(main,'resource');break;case 'announcements':renderOperations(main,'announcement');break;case 'inbox':renderOperations(main,'correspondence');break}}
function renderTeams(main){heading(main,t('teams'),b('Find a team',openFtcDirectory),b('refresh',()=>task(async()=>{await refreshTeams();render()})),b('Join team',joinTeamForm),b('create',createTeam,true));if(!teams.length){const c=homeSection('empty');c.append(e('p',t('emptyHint')),b('create',createTeam,true));main.append(c,homeQuickActions());return}const list=e('div',undefined,'r-list');for(const x of teams){const info=parse(x.name),n=e('button',undefined,'r-card');n.type='button';n.append(e('div',info.program+' #'+info.number+' · '+info.season,'r-eyebrow'),e('h2',info.name),e('small',String(x.memberCount||0)+' · '+t('Members')));n.onclick=()=>task(()=>loadTeam(x.id));const tile=e('article',undefined,'r-team-record');
 const badge=e('span',undefined,'r-team-number r-team-art');if(x.robotics_profile?.logo){badge.append(sponsorLogo({sponsor_logo:x.robotics_profile.logo},true));}else badge.append(icon('teams'));tile.dataset.current=String(x.id===team?.id);
 tile.append(badge,n);const meta=e('div',undefined,'r-team-trailing');const count=Number(x.memberCount||0);meta.append(e('span',String(count)+' '+t('Members'),'r-team-member-count'),e('span','›','r-team-arrow'));tile.append(meta);
 if(x.role==='owner'){
  const menu=e('details',undefined,'r-team-menu'),toggle=e('summary','⋯','r-team-menu-toggle');toggle.setAttribute('aria-label',t('Team options')+' · '+info.name);toggle.title=t('Team options');
  const actions=e('div',undefined,'r-team-menu-panel'),edit=b('Edit team',()=>{menu.open=false;editTeam(x)}),remove=b('Delete team',()=>{menu.open=false;removeTeam(x)});remove.classList.add('r-team-menu-danger');actions.append(edit);if(info.program==='FTC')actions.append(b('Edit public profile',()=>{menu.open=false;editPublicTeam(x)}));actions.append(remove);menu.append(toggle,actions);tile.append(menu);
  menu.addEventListener('toggle',()=>{if(menu.open)for(const other of list.querySelectorAll('.r-team-menu[open]'))if(other!==menu)other.open=false});
 }
 list.append(tile)}main.append(list)}
function editTeam(x){
 const info=parse(x.name),{d,f}=modal('Edit team'),profile=x.robotics_profile||{};d.classList.add('r-team-edit-dialog','r-polished-dialog');
 d.insertBefore(e('p',t('Manage your team details, branding and settings.'),'r-dialog-subtitle'),f);
 const tabs=e('div',undefined,'r-editor-tabs r-wide');tabs.setAttribute('role','tablist');const panes={},buttons={};
 function choose(key){for(const k of Object.keys(panes)){panes[k].hidden=k!==key;buttons[k].setAttribute('aria-selected',String(k===key));buttons[k].tabIndex=k===key?0:-1}}
 for(const [key,label,ico] of [['details','Details','teams'],['branding','Branding','sponsors'],['settings','Settings','settings']]){
  const btn=b(label,()=>choose(key));btn.replaceChildren(icon(ico),e('span',t(label)));btn.setAttribute('role','tab');btn.id='r-editor-tab-'+key;btn.setAttribute('aria-controls','r-editor-pane-'+key);
  const pane=e('section',undefined,'r-editor-pane r-wide r-form');pane.id='r-editor-pane-'+key;pane.setAttribute('role','tabpanel');pane.setAttribute('aria-labelledby',btn.id);buttons[key]=btn;panes[key]=pane;tabs.append(btn);
 }
 tabs.onkeydown=ev=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const keys=Object.keys(buttons),i=keys.findIndex(k=>buttons[k]===document.activeElement),next=ev.key==='Home'?0:ev.key==='End'?2:(i+(ev.key==='ArrowRight'?1:2))%3;choose(keys[next]);buttons[keys[next]].focus()};
 f.append(tabs,...Object.values(panes));
 const preview=e('div',undefined,'r-edit-team-preview r-wide'),copy=e('div');copy.append(e('strong',info.name),e('small',info.program+' #'+info.number+' · '+info.season));preview.append(sponsorLogo({sponsor_logo:profile.logo},true),copy);panes.details.append(preview);
 const name=field(panes.details,'name',input('name','text',{required:true,maxLength:45,value:info.name}),true);
 const number=field(panes.details,'number',input('number','text',{required:true,pattern:'[0-9]{1,7}',inputMode:'numeric',value:info.number}));
 const season=field(panes.details,'season',input('season','text',{required:true,pattern:'[0-9]{4}[–-][0-9]{2}',value:info.season}));
 const description=field(panes.details,'Description (optional)',Object.assign(e('textarea'),{name:'description',maxLength:500,value:profile.description||''}),true);
 const logo=sponsorLogoField(panes.branding,{sponsor_logo:profile.logo},'Team logo');
 panes.branding.append(e('p',t('Your logo appears on the Robotics teams page.'),'r-wide r-dialog-subtitle'));
 const setting=e('label',undefined,'r-default-team r-wide'),defaultTeam=input('default-team','checkbox',{checked:localStorage.getItem(defaultTeamKey())===x.id}),label=e('div');label.append(e('strong',t('Default team')),e('small',t('Open this team by default on this device.')));setting.append(defaultTeam,label);panes.settings.append(setting,row('Currency',x.currency||'USD'));
 f.addEventListener('invalid',ev=>{if(panes.details.contains(ev.target))choose('details')},true);
 choose('details');
 formActions(f,d,async()=>{
  const title=info.program+' #'+number.value+' · '+name.value.trim()+' · '+season.value.trim().replace('-','–');
  if(!parse(title)||title.length>80){choose('details');throw Error('Check the team name, number and season.')}
  const logoPatch=await logo.payload(),robotics_profile={description:description.value.trim()};if('sponsor_logo' in logoPatch)robotics_profile.logo=logoPatch.sponsor_logo;
  const saved=await api('trackers/'+x.id,'PATCH',{name:title,robotics_profile});
  x.name=title;x.robotics_profile=saved?.robotics_profile||{...profile,...robotics_profile};if(team?.id===x.id){team.name=title;team.robotics_profile=x.robotics_profile}
  if(defaultTeam.checked)localStorage.setItem(defaultTeamKey(),x.id);else if(localStorage.getItem(defaultTeamKey())===x.id)localStorage.removeItem(defaultTeamKey());
  await refreshTeams();render();
 });
}
function removeTeam(x){
 const info=parse(x.name),{d,f}=modal('Delete team');
 f.append(e('p','Deleting '+info.name+' removes the shared tracker for every member.','r-wide'));
 const confirm=field(f,'Type the team name to confirm',input('confirmation','text',{required:true}),true);
 formActions(f,d,async()=>{
   if(confirm.value!==info.name)throw Error('Enter the team name exactly as shown.');
   await api('trackers/'+x.id,'DELETE');
   if(team?.id===x.id){++seq;team=null;permissions=null;records=[];chatRows=[];localStorage.removeItem(teamKey())}
   teams=teams.filter(item=>item.id!==x.id);go('teams',true);
 });
 const submit=f.querySelector('[type=submit]');submit.textContent=t('Delete team');submit.classList.add('r-danger');
}
/* UI_RELEASE: doweo-robotics-home-20261203-v4. All finance values come from the selected team's ledger. */
/* UI_RELEASE: doweo-robotics-overview-wide-v1 */
function homeHero(main){
 const hero=e('section',undefined,'r-home-hero r-wide-hero'),copy=e('div',undefined,'r-home-copy');
 const info=team?parse(team.name):null,backdrop=window.DoWeoBackdropCatalog?.[team?.backdrop?.preset],local=roboticsBg();
 const chosen=local||backdrop;
 if(chosen?.id===DEFAULT_ROBOTICS_BACKGROUND)hero.style.backgroundImage=chosen.hero;
 else if(chosen?.css)hero.style.backgroundImage=(roboticsTheme()==='dark'?'linear-gradient(90deg,rgba(10,27,46,.98),rgba(10,27,46,.90) 48%,rgba(10,27,46,.43)), ':'linear-gradient(90deg,rgba(245,242,235,.99),rgba(245,242,235,.94) 48%,rgba(245,242,235,.46)), ')+chosen.css;
 copy.append(e('span',info?info.program+' #'+info.number:'FTC · FRC · FLL','r-wide-team-tag'),e('h1',info?info.name:t('Overview')));
 if(info){copy.append(e('p',info.season.replace('–',' – 20')+' '+t('season')+'  ·  '+info.program,'r-wide-season'),e('p',t('Team workspace'),'r-wide-tagline'))}else copy.append(e('p',t('intro'),'r-home-intro'));
 const actions=e('div',undefined,'r-actions');if(team){const refreshButton=b('refresh',()=>task(async()=>{await refresh();await loadSchedule()}));refreshButton.textContent='↻';refreshButton.title=t('refresh');refreshButton.setAttribute('aria-label',t('refresh'));actions.append(refreshButton,b('Add',newMenu,true))}else actions.append(b('create',createTeam,true),b('Join team',joinTeamForm),b('teams',()=>go('teams')));
 if(info&&!local&&!backdrop)hero.append(e('span',info.number,'r-wide-hero-number'));
 hero.append(copy,actions);main.append(hero);
}
function homeSection(title,action,fn){const c=e('section',undefined,'r-card r-home-section'),head=e('div',undefined,'r-home-section-head');head.append(e('h2',t(title)));if(action){const link=b(action,fn);link.className='r-text-link';head.append(link)}c.append(head);return c}
function homeMetric(key,value,route,primary=false){
 const c=e('button',undefined,'r-card r-home-stat'+(primary?' r-home-stat-primary':''));c.type='button';const cap=e('small',t(key)),body=e('div',undefined,'r-stat-body'),val=e('strong',value,primary?'r-hero-metric':'r-value'),badge=e('span',undefined,'r-stat-icon');badge.append(icon(route));if(primary&&team&&stats().remaining<0)val.classList.add('r-over');body.append(val,badge);c.append(cap,body);c.onclick=()=>team?go(route):createTeam();return c
}
function homeTeamRail(){
 const c=homeSection('teams','View all',()=>go('teams')),rail=e('div',undefined,'r-team-rail');if(!teams.length)c.append(e('p',t('emptyHint'),'r-note'));
 for(const x of teams){const i=parse(x.name),tile=e('button',undefined,'r-team-tile');tile.type='button';if(x.id===team?.id)tile.setAttribute('aria-current','true');const symbol=e('span',undefined,'r-team-icon');symbol.append(icon('teams'));const text=e('div');text.append(e('strong',i.name),e('small',i.program+' #'+i.number+' · '+i.season));tile.append(symbol,text);tile.onclick=()=>task(()=>loadTeam(x.id));rail.append(tile)}
 const create=e('button',undefined,'r-team-tile r-team-create');create.type='button';create.append(e('span','+','r-team-icon'),e('strong',t('create')));create.onclick=createTeam;const join=e('button',undefined,'r-team-tile r-team-create');join.type='button';const joinIcon=e('span',undefined,'r-team-icon');joinIcon.append(icon('teams'));join.append(joinIcon,e('strong',t('Join team')));join.onclick=joinTeamForm;rail.append(create,join);c.append(rail);return c
}
function homeQuickActions(){
 const c=homeSection('Quick Actions'),grid=e('div',undefined,'r-home-actions');
 for(const [key,kind,label] of [['purchases','purchase','Log purchase'],['approvals','request','Request approval'],['sponsors','funding','Add sponsorship'],['reimbursements','reimbursement','Request reimbursement']]){
  const n=e('button',undefined,'r-quick-action');n.type='button';const symbol=e('span',undefined,'r-quick-icon');symbol.append(icon(key));n.append(symbol,e('span',t(label)));n.onclick=()=>{if(!team){if(teams.length)go('teams');else createTeam();return}if(kind==='funding'?manage():add())recordForm(kind);else go(key)};grid.append(n)
 }if(team&&add()){const n=e('button',undefined,'r-quick-action');n.type='button';const symbol=e('span',undefined,'r-quick-icon');symbol.append(icon('events'));n.append(symbol,e('span',t('Create Event')));n.onclick=()=>scheduleForm(false);grid.append(n)}if(team&&allowed('manage_members')){const n=e('button',undefined,'r-quick-action');n.type='button';const symbol=e('span',undefined,'r-quick-icon');symbol.append(icon('members'));n.append(symbol,e('span',t('invite')));n.onclick=()=>task(invite);grid.append(n)}c.append(grid);return c
}
function homeCashFlow(){
 const c=homeSection('Cash Flow','View all',()=>go('reports'));const months=[],today=new Date();for(let offset=5;offset>=0;offset--){const d=new Date(today.getFullYear(),today.getMonth()-offset,1),key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');months.push({key,label:new Intl.DateTimeFormat(loc(),{month:'short'}).format(d),income:0,spent:0})}
 for(const r of records){const m=months.find(x=>String(r.date||'').startsWith(x.key));if(!m)continue;const amount=Math.round(Number(r.amount)*100)/100;if(!Number.isFinite(amount))continue;if(r.kind==='funding'&&r.status==='received')m.income+=amount;if(r.kind==='purchase'||r.kind==='request'&&r.status==='completed')m.spent+=amount}
 for(const m of months)m.income+=(duesSummary()?.monthly?.[m.key]||0)/100;
 const max=Math.max(1,...months.flatMap(m=>[m.income,m.spent])),chart=e('div',undefined,'r-flow-chart');chart.setAttribute('role','img');chart.setAttribute('aria-label',months.map(m=>m.label+': '+t('Funding received')+' '+money(m.income)+', '+t('spent')+' '+money(m.spent)).join('; '));
 for(const m of months){const col=e('div',undefined,'r-flow-col'),bars=e('div',undefined,'r-flow-bars');for(const [value,cls] of [[m.income,'r-flow-income'],[m.spent,'r-flow-spent']]){const bar=e('span',undefined,cls);bar.style.height=(value?Math.max(3,value/max*100):0)+'%';bar.title=money(value);bars.append(bar)}col.append(bars,e('small',m.label));chart.append(col)}
 const legend=e('div',undefined,'r-flow-legend');for(const [label,cls] of [['Funding received','r-flow-income'],['spent','r-flow-spent']]){const item=e('span'),dot=e('i',undefined,cls);item.append(dot,e('span',t(label)));legend.append(item)}c.append(chart,legend);return c
}
function homeRecent(){
 const c=homeSection('Recent activity','View all',()=>go('purchases')),rows=records.filter(r=>r.kind!=='department').slice(0,5);
 if(!rows.length){c.append(e('p',t('noExpenses'),'r-home-empty'));return c}
 const kindRoute={purchase:'purchases',request:'approvals',reimbursement:'reimbursements',funding:'sponsors',saving:'reports'};
 for(const r of rows){const route=kindRoute[r.kind]||'reports',n=e('button',undefined,'r-home-activity'),symbol=e('span',undefined,'r-quick-icon');symbol.append(icon(route));const text=e('div');text.append(e('strong',r.title),e('small',[r.department?t(r.department):t(labels[route]),r.date].filter(Boolean).join(' · ')));const sign=r.kind==='funding'&&r.status==='received'?'+':r.kind==='purchase'||(r.kind==='request'&&r.status==='completed')?'−':'';n.append(symbol,text,e('strong',sign+money(Number(r.amount)),r.kind==='funding'&&r.status==='received'?'r-positive':''));n.type='button';n.onclick=()=>go(route);c.append(n)}
 return c
}
function attentionCard(){
 const c=homeSection('Needs attention');
 for(const [key,label,count] of [['approvals','Pending requests',records.filter(r=>r.kind==='request'&&r.status==='pending').length],['reimbursements','Outstanding reimbursements',records.filter(r=>r.kind==='reimbursement'&&['pending','approved'].includes(r.status)).length],['sponsors','Pending sponsorships',records.filter(r=>r.kind==='funding'&&r.status==='pledged').length]]){
  const button=e('button',undefined,'r-attention-row');button.type='button';button.append(icon(key),e('span',t(label)),e('strong',String(count)),e('span','›'));button.onclick=()=>go(key);c.append(button);
 }return c;
}

function wideSection(c,key){const heading=c.querySelector('.r-home-section-head h2');if(heading)heading.prepend(icon(key));return c}
function wideMetric(label,value,route,kind){const n=e('button',undefined,'r-card r-wide-metric r-wide-'+kind);n.type='button';const symbol=e('span',undefined,'r-wide-metric-icon');symbol.append(icon(route));const text=e('div',undefined,'r-wide-metric-copy');text.append(e('small',t(label)),e('strong',value,kind==='remaining'?'r-hero-metric':'r-value'));n.append(symbol,text);if(kind==='budget')n.append(e('span','›','r-wide-metric-arrow'));if(kind==='remaining'&&stats().remaining<0)text.lastChild.classList.add('r-over');n.onclick=()=>go(route);return n}
function seasonChart(s){
 const c=wideSection(homeSection('Season spending','View details',()=>go('reports')),'reports');c.classList.add('r-wide-season-chart');
 c.append(e('strong',money(s.spent),'r-wide-spend'),e('small',t('spent')));
 const months=[],now=new Date(),startYear=Number(parse(team.name)?.season.slice(0,4)),start=new Date(startYear,6,1);
 const expenseRows=records.filter(r=>r.kind==='purchase'||(r.kind==='request'&&r.status==='completed'));
 const end=new Date(startYear+1,5,1);const last=new Date(Math.min(+end,Math.max(+start,+new Date(now.getFullYear(),now.getMonth(),1),...expenseRows.map(r=>{const d=new Date(String(r.date||'').slice(0,7)+'-01T00:00:00');return Number.isFinite(+d)?+d:+start}))));
 for(let i=0;i<12;i++){const d=new Date(startYear,6+i,1);if(d>last&&i>0)break;months.push({key:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),label:new Intl.DateTimeFormat(loc(),{month:'short'}).format(d),value:0})}
 for(const r of expenseRows){const m=months.find(x=>String(r.date||'').startsWith(x.key));if(m)m.value+=Number(r.amount)||0}
 let sum=0;for(const m of months){sum+=m.value;m.value=sum}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 600 148');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('role','img');svg.setAttribute('aria-label',months.map(m=>m.label+': '+money(m.value)).join('; '));svg.classList.add('r-wide-chart-svg');
 const el=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [key,value] of Object.entries(attrs))n.setAttribute(key,String(value));return n};
 const max=Math.max(1,...months.map(x=>x.value)),points=months.map((m,i)=>[8+(months.length===1?0:i/(months.length-1))*584,125-m.value/max*104]);if(points.length===1)points.push([592,points[0][1]]);
 const defs=el('defs',{}),grad=el('linearGradient',{id:'r-wide-chart-fill',x1:'0',x2:'0',y1:'0',y2:'1'});grad.append(el('stop',{'stop-color':'#60f1ad','stop-opacity':'.30'}),el('stop',{offset:'100%','stop-color':'#60f1ad','stop-opacity':'0'}));defs.append(grad);svg.append(defs);
 for(const y of [23,57,91,125])svg.append(el('path',{d:'M8 '+y+'H592',stroke:roboticsTheme()==='dark'?'#355E72':'#d5d9d1','stroke-width':'1','vector-effect':'non-scaling-stroke'}));
 const d='M'+points.map(p=>p.join(',')).join(' L');svg.append(el('path',{d:d+' L592,125 L8,125 Z',fill:'url(#r-wide-chart-fill)'}),el('path',{d,fill:'none',stroke:roboticsTheme()==='dark'?'#60F1AD':'#24875f','stroke-width':'2.5','stroke-linejoin':'round','stroke-linecap':'round','vector-effect':'non-scaling-stroke'}));for(const [i,p] of points.entries())svg.append(el('circle',{cx:p[0],cy:p[1],r:3,fill:roboticsTheme()==='dark'?'#60F1AD':'#24875f'}));
 const dates=e('div',undefined,'r-wide-chart-dates');for(const m of months)dates.append(e('span',m.label));c.append(svg,dates);return c
}
const roboticsGreetingWords={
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

const roboticsGreetingIcons={
  morning:'<circle cx="12" cy="12" r="4.1"/><path d="M12 2v2.5m0 15V22M4.9 4.9l1.8 1.8m10.6 10.6 1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  afternoon:'<circle cx="12" cy="11" r="4.4"/><path d="M12 1.8v2.3M3.7 11H1.8m20.4 0h-1.9M5.8 4.8 4.2 3.2m14 1.6 1.6-1.6M4 19h16M8 22h8"/>',
  evening:'<path d="M2 18h20M5 21h14M5 14.5a7 7 0 0 1 14 0M12 3v2m-7-1 1.6 1.6M19 4l-1.6 1.6"/>',
  night:'<path d="M20 15.2A8.7 8.7 0 0 1 8.8 4a8.8 8.8 0 1 0 11.2 11.2Z"/><path d="M17.6 3v4M15.6 5h4m-1.3 5v2.4m-1.2-1.2h2.4"/>'
 };
 function roboticsGreetingPhase(hour){
  return hour>=5&&hour<12?'morning':hour>=12&&hour<17?'afternoon':hour>=17&&hour<21?'evening':'night';
 }

function refreshRoboticsGreeting(now=new Date()){
 const banner=app.querySelector('.r-overview-greeting');if(!banner)return;
 const phase=roboticsGreetingPhase(now.getHours()),raw=loc(),lang=raw==='he-script'?'he':raw,words=roboticsGreetingWords[lang]||roboticsGreetingWords[String(lang).split('-')[0]]||roboticsGreetingWords.en;
 const meta=session?.user?.user_metadata||{},member=team?.members?.find(m=>m.id===session?.user?.id),name=String(profile?.displayName||meta.display_name||meta.full_name||meta.name||member?.name||'').trim().split(/\s+/)[0];
 const safeName=name.includes('@')?'':name;
 banner.querySelector('.r-greeting-title').textContent=words[{morning:0,afternoon:1,evening:2,night:3}[phase]]+(safeName?', '+safeName:'')+'!';
 const icon=banner.querySelector('.r-greeting-icon');if(banner.dataset.phase!==phase){icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+roboticsGreetingIcons[phase]+'</svg>';banner.dataset.phase=phase}
 const date=banner.querySelector('time');try{date.textContent=new Intl.DateTimeFormat(lang,{weekday:'long',month:'long',day:'numeric'}).format(now)}catch{date.textContent=new Intl.DateTimeFormat('en',{weekday:'long',month:'long',day:'numeric'}).format(now)}date.dateTime=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
}
function overviewGreeting(main){
 const banner=e('section',undefined,'r-overview-greeting'),symbol=e('span',undefined,'r-greeting-icon'),copy=e('div',undefined,'r-greeting-copy'),context=e('div',undefined,'r-greeting-context');
 copy.append(e('strong',undefined,'r-greeting-title'),e('time',undefined,'r-greeting-date'));
 const info=team?parse(team.name):null;
 const notifications=e('button',undefined,'r-greeting-notifications'),badge=e('span',undefined,'r-notification-badge r-greeting-notification-count');notifications.type='button';notifications.setAttribute('aria-label',t('Notifications'));notifications.title=t('Notifications');badge.hidden=true;badge.setAttribute('aria-hidden','true');notifications.append(bellIcon(),badge);notifications.onclick=()=>go('notifications');
 context.append(e('span',info?info.program+' #'+info.number:'DoWeo Robotics','r-greeting-tag'),notifications);queueMicrotask(paintNotificationBadge);
 banner.append(symbol,copy,context);main.append(banner);refreshRoboticsGreeting();
}
window.addEventListener('focus',()=>refreshRoboticsGreeting());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRoboticsGreeting()});
setInterval(()=>refreshRoboticsGreeting(),60000);


let smartRows=[],smartKey='',smartRequest=0,smartInFlight=null;
function workspaceKey(){return session?.user?.id&&team?.id?session.user.id+':'+team.id:''}
function smartRead(){try{return new Set(JSON.parse(localStorage.getItem('doweo-smart-read:'+workspaceKey())||'[]'))}catch{return new Set()}}
function markSmart(keys){const read=smartRead();for(const key of keys)read.add(key);try{localStorage.setItem('doweo-smart-read:'+workspaceKey(),JSON.stringify([...read].slice(-500)))}catch{}paintNotificationBadge()}
function smartUnread(){const read=smartRead();return smartKey===workspaceKey()?smartRows.filter(x=>!read.has(x.key)).length:0}
async function fetchWorkspace(){const key=workspaceKey(),id=team?.id;if(!key)return null;if(smartInFlight?.key===key)return smartInFlight.promise;const serial=++smartRequest;const promise=(async()=>{const {data:auth}=await sb.auth.getSession();if(!auth.session||auth.session.user.id!==session?.user?.id)return null;const res=await fetch('/api/'+operationPath('workspace',id),{headers:{Authorization:'Bearer '+auth.session.access_token},cache:'no-store'});if(!res.ok)throw Error('Team activity is temporarily unavailable.');const data=await res.json();if(key!==workspaceKey()||serial!==smartRequest)return null;if(!Array.isArray(data?.alerts)||!Array.isArray(data?.tasks))return null;smartRows=data.alerts;smartKey=key;paintNotificationBadge();return data})();smartInFlight={key,promise};try{return await promise}finally{if(smartInFlight?.promise===promise)smartInFlight=null}}
function workLink(title,detail,route){const n=e('button',undefined,'r-work-row');n.type='button';const copy=e('span');copy.append(e('strong',title),e('small',detail));n.append(icon(route),copy,e('span','›'));n.onclick=()=>go(route);return n}
function renderMyWork(main){main.classList.add('r-my-work-page');heading(main,'My Work',b('Team overview',()=>go('overview')),b('Refresh',()=>render()));const id=team.id,who=session.user.id,host=e('div',undefined,'r-work-layout');host.append(e('p','Loading your responsibilities…','r-note'));main.append(host);void(async()=>{try{const data=await fetchWorkspace();if(!host.isConnected||team?.id!==id||session?.user?.id!==who)return;if(!data)throw Error('Your workspace is temporarily unavailable.');const tasks=data.tasks.filter(r=>r.data?.status!=='done'),today=date(),overdue=tasks.filter(r=>r.data?.due&&r.data.due<today),grid=e('div',undefined,'r-work-metrics');for(const [label,value,route] of [['Open tasks',tasks.length,'tasks'],['Overdue',overdue.length,'tasks'],['Upcoming events',data.events.length,'events']])grid.append(financeMetric(label,String(value),route));host.replaceChildren(grid);const cols=e('div',undefined,'r-work-columns'),taskCard=homeSection('My tasks','Open tasks',()=>go('tasks')),eventCard=homeSection('Upcoming meetings & events','Calendar',()=>go('events')),announceCard=homeSection('Announcements','View all',()=>go('announcements'));taskCard.append(e('p',data.departments.length?'Departments: '+data.departments.join(', '):'No department assigned','r-note'));for(const r of tasks.sort((a,b)=>(a.data?.due||'9999').localeCompare(b.data?.due||'9999')))taskCard.append(workLink(r.title,[r.data?.department,r.data?.due?'Due '+r.data.due:'No deadline'].filter(Boolean).join(' · '),'tasks'));if(!tasks.length)taskCard.append(e('p','No open assigned tasks.','r-note'));for(const r of data.events.slice(0,8))eventCard.append(workLink(r.title,new Date(r.starts_at).toLocaleString(loc(),{dateStyle:'medium',timeStyle:'short'}),'events'));if(!data.events.length)eventCard.append(e('p','No upcoming events.','r-note'));for(const r of data.announcements.slice(0,8))announceCard.append(workLink(r.title,r.data?.department||'Entire team','announcements'));if(!data.announcements.length)announceCard.append(e('p','No recent announcements.','r-note'));const side=e('div',undefined,'r-work-side');side.append(eventCard,announceCard);cols.append(taskCard,side);host.append(cols)}catch(err){if(host.isConnected)host.replaceChildren(e('p',err.message,'r-error'),b('Retry',()=>render()))}})()}
function renderSmartNotifications(main){if(!team)return;const panel=homeSection('Team activity','Mark activity read',()=>{markSmart(smartRows.map(x=>x.key));draw()}),status=e('p','Loading team activity…','r-note'),list=e('div',undefined,'r-work-alert-list');panel.append(status,list);main.append(panel);function draw(){list.replaceChildren();if(smartKey!==workspaceKey()){status.textContent='No activity loaded.';return}status.textContent=smartRows.length?'':'No current reminders.';const read=smartRead();for(const r of smartRows){const n=workLink(r.title,r.detail,r.route);n.dataset.unread=String(!read.has(r.key));n.onclick=()=>{markSmart([r.key]);go(r.route)};list.append(n)}}void fetchWorkspace().then(()=>{if(panel.isConnected)draw()}).catch(err=>{if(panel.isConnected)status.textContent=err.message})}


function renderOverview(main){
 overviewGreeting(main);homeHero(main);const s=stats();
 if(!team){const budget=homeSection('budget','View all',createTeam);budget.classList.add('r-budget-focus');budget.append(e('div','—','r-hero-metric'),e('small',t('remaining')));main.append(budget,homeTeamRail());return}
 const top=e('div',undefined,'r-reference-metrics r-wide-metrics'),use=e('button',undefined,'r-card r-wide-metric r-wide-use'),copy=e('div',undefined,'r-wide-metric-copy');use.type='button';copy.append(e('small',t('Budget Used')),e('strong',s.budget>0?Math.round(s.spent/s.budget*100)+'%':'—','r-value'));use.append(budgetRing(s),copy);use.onclick=()=>go('budgets');
 top.append(wideMetric('remaining',money(s.remaining),'budgets','remaining'),wideMetric('budget',money(s.budget),'budgets','budget'),wideMetric('spent',money(s.spent),'purchases','spent'));main.append(top);
 const grid=e('div',undefined,'r-wide-home-grid r-compact-overview-grid'),events=wideSection(upcomingCard(),'events'),season=seasonChart(s),recent=wideSection(homeRecent(),'overview');events.classList.add('r-wide-upcoming');recent.classList.add('r-wide-recent');grid.append(events,season,recent);main.append(grid);
}
let sponsorTab='summary',sponsorScope=[],sponsorSnapshot=null,sponsorTicket=0,sponsorPending=false,sponsorError='';
const stages=[['potential','Potential'],['contacted','Contacted'],['pledged','Pledged'],['received','Confirmed']];
const teamLabel=x=>parse(x.name)?.name||x.name;
const fundScope=r=>Array.isArray(r.funding_team_ids)&&r.funding_team_ids.length?r.funding_team_ids:[r.tracker_id||team?.id];
const fundMeta=r=>r.funding_meta||{};
const SPONSOR_TIER_DEFAULTS=[{"id":"bronze","name":"Bronze","minimum":100,"color":"#B58052"},{"id":"silver","name":"Silver","minimum":250,"color":"#94A3B8"},{"id":"gold","name":"Gold","minimum":500,"color":"#C99A29"},{"id":"platinum","name":"Platinum","minimum":1000,"color":"#64748B"},{"id":"diamond","name":"Diamond","minimum":2000,"color":"#529BD4"},{"id":"title","name":"Title sponsor","minimum":5000,"color":"#328E70"},{"id":"inkind","name":"In-kind sponsor","minimum":null,"color":"#9475CA"}];
function sponsorTierConfig(profile){
 const cfg=profile?.sponsorship_tiers;
 if(!cfg||!Array.isArray(cfg.tiers))return {automatic:true,tiers:SPONSOR_TIER_DEFAULTS};
 // Upgrade the old, unchanged Diamond default without overwriting customized thresholds.
 const diamond=cfg.tiers.find(x=>x.id==='diamond'),legacy=diamond?.name==='Diamond'&&diamond.minimum===2500&&String(diamond.color).toUpperCase()==='#529BD4'&&!cfg.tiers.some(x=>x.id!=='diamond'&&x.minimum===2000);
 return legacy?{...cfg,tiers:cfg.tiers.map(x=>x.id==='diamond'?{...x,minimum:2000}:x)}:cfg;
}
function automaticSponsorTier(cfg,amount){return cfg.tiers.filter(x=>x.minimum!==null&&Number(amount)>=x.minimum).sort((a,b)=>b.minimum-a.minimum)[0]||null}

function tierProfile(id){return id===team?.id?team.robotics_profile:sponsorSnapshot?.profiles?.[id]||teams.find(x=>x.id===id)?.robotics_profile}
function sponsorTier(r){const meta=fundMeta(r),cfg=sponsorTierConfig(tierProfile(r.tracker_id||team?.id));if(meta.tier_mode==='auto')return automaticSponsorTier(cfg,r.amount);return cfg.tiers.find(x=>x.id===meta.tier_id)||cfg.tiers.find(x=>x.name.toLowerCase()===String(meta.tier||'').toLowerCase())||(meta.tier?{name:meta.tier,color:'#7892a3'}:null)}
function sponsorTierBadge(r){const tier=sponsorTier(r);if(!tier)return null;const badge=e('span',undefined,'r-sponsor-tier-badge'),dot=e('i');dot.style.background=/^#[0-9a-f]{6}$/i.test(tier.color)?tier.color:'#7892a3';badge.append(dot,e('span',tier.name));return badge}
function manageSponsorshipTiers(){
 if(!team||!manage())return;const id=team.id,{d,f}=modal('Manage sponsorship tiers');d.classList.add('r-polished-dialog','r-tier-dialog');
 const cfg=sponsorTierConfig(team.robotics_profile),auto=input('auto-tier','checkbox',{checked:cfg.automatic}),toggle=e('label',undefined,'r-tier-toggle r-wide');toggle.append(auto,e('span','Automatically assign tiers from contribution amounts'));f.append(e('p','Customize the tiers for '+teamLabel(team)+'. Amounts are in '+currency()+'. Leave a minimum blank for a manual-only tier. Existing custom names are preserved.','r-wide r-note'),toggle);
 const list=e('div',undefined,'r-tier-editor r-wide'),head=e('div',undefined,'r-tier-edit-head');head.append(e('span','Color'),e('span','Tier name'),e('span','Minimum ('+currency()+')'),e('span',''));f.append(head,list);
 function addTier(tier={id:'custom-'+crypto.randomUUID(),name:'',minimum:null,color:'#328E70'}){if(list.children.length>=30)return;const line=e('div',undefined,'r-tier-edit-row');line.dataset.id=tier.id;const color=input('tier-color','color',{value:tier.color}),name=input('tier-name','text',{required:true,maxLength:80,value:tier.name,placeholder:'Tier name'}),min=input('tier-min','number',{min:0,max:1e10,step:.01,value:tier.minimum??'',placeholder:'Manual only'}),remove=b('×',()=>line.remove());color.setAttribute('aria-label','Tier color');name.setAttribute('aria-label','Tier name');min.setAttribute('aria-label','Minimum contribution');remove.setAttribute('aria-label','Remove tier');line.append(color,name,min,remove);list.append(line)}
 cfg.tiers.forEach(addTier);const buttons=e('div',undefined,'r-actions r-wide');buttons.append(b('+ Add tier',()=>addTier()),b('Restore defaults',()=>{if(confirm('Restore the default tier names, colors and thresholds?')){list.replaceChildren();SPONSOR_TIER_DEFAULTS.forEach(addTier);auto.checked=true}}));f.append(buttons);
 formActions(f,d,async()=>{if(team?.id!==id||!manage())throw Error('Team changed');const tiers=[...list.children].map(n=>({id:n.dataset.id,name:n.querySelector('[name=tier-name]').value.trim(),minimum:n.querySelector('[name=tier-min]').value===''?null:Number(n.querySelector('[name=tier-min]').value),color:n.querySelector('[name=tier-color]').value}));if(tiers.some(x=>!x.name)||new Set(tiers.map(x=>x.name.toLowerCase())).size!==tiers.length)throw Error('Use unique tier names.');const thresholds=tiers.filter(x=>x.minimum!==null).map(x=>x.minimum);if(new Set(thresholds).size!==thresholds.length)throw Error('Use unique contribution thresholds.');await api('trackers/'+id,'PATCH',{sponsorship_tiers:{automatic:auto.checked,tiers}});await refreshSponsorships()});
}
const sponsorSum=(rows,status)=>Math.round(rows.filter(r=>!status||r.status===status).reduce((n,r)=>n+Number(r.amount||0),0)*100)/100;
const sponsorMoney=n=>new Intl.NumberFormat(loc(),{style:'currency',currency:team?.currency||'USD'}).format(n);
function scopeTeams(){return teams.filter(x=>(x.currency||'USD')===(team?.currency||'USD'))}
function effectiveScope(){const valid=sponsorScope.filter(id=>scopeTeams().some(x=>x.id===id));return valid.length?valid:team?[team.id]:[]}
function sponsorKey(){return (session?.user?.id||'')+'|'+effectiveScope().slice().sort().join(',')}
function resetSponsors(){sponsorTicket++;sponsorSnapshot=null;sponsorPending=false;sponsorError=''}
function currentSponsorRows(){return sponsorSnapshot?.key===sponsorKey()?sponsorSnapshot.rows:[]}
function editableSponsor(r){const ids=fundScope(r);return ids.length>1?ids.every(id=>teams.some(x=>x.id===id&&x.role==='owner')):ids[0]===team?.id?manage():teams.some(x=>x.id===ids[0]&&x.role==='owner')}
function canCreateSponsor(){const ids=effectiveScope();return ids.length===1&&ids[0]===team?.id?manage():ids.length>0&&ids.every(id=>teams.some(x=>x.id===id&&x.role==='owner'))}
async function loadSponsorScope(){
 const key=sponsorKey(),ids=effectiveScope(),who=session?.user?.id,ticket=++sponsorTicket;
 if(!ids.length)return;
 sponsorPending=true;sponsorError='';
 try{
  const result=await Promise.all(ids.map(async id=>({id,detail:id===team?.id?team:await api('trackers/'+id),rows:id===team?.id?records:await api('trackers/'+id+'/robotics')})));
  if(ticket!==sponsorTicket||who!==session?.user?.id||key!==sponsorKey())return;
  const unique=new Map();
  for(const entry of result)for(const r of entry.rows)if(r.kind==='funding'&&!unique.has(r.id))unique.set(r.id,{...r,tracker_id:r.tracker_id||entry.id});
  sponsorSnapshot={key,rows:[...unique.values()].sort((a,b)=>String(b.created_at||b.date||'').localeCompare(String(a.created_at||a.date||''))),profiles:Object.fromEntries(result.map(x=>[x.id,x.detail.robotics_profile||{}])),goal:result.reduce((n,x)=>n+Number(x.detail.budget||0),0),allocations:result.flatMap(x=>x.rows.filter(r=>r.kind==='department').map(r=>({name:r.title,amount:Number(r.amount||0)})))};
 }catch(err){if(ticket===sponsorTicket)sponsorError=err.message||t('error')}
 finally{if(ticket===sponsorTicket){sponsorPending=false;if(page==='sponsors'&&who===session?.user?.id)render()}}
}
function sponsorName(r){return r.vendor?.trim()||r.title}
function sponsorLogo(r,large=false){
 const node=e('span',undefined,'r-sponsor-logo'+(large?' r-sponsor-logo-large':''));
 if(r?.sponsor_logo&&/^data:image\/(?:png|jpeg|webp);base64,/.test(r.sponsor_logo)){
  const img=e('img');img.src=r.sponsor_logo;img.alt='';img.decoding='async';img.addEventListener('error',()=>node.replaceChildren(icon('sponsors')),{once:true});node.append(img);
 }else node.append(icon('sponsors'));
 return node;
}
async function encodeSponsorLogo(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error(t('Choose a PNG, JPEG or WebP logo under 5 MB.'));
 const url=URL.createObjectURL(file);
 try{
  const image=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(t('Unable to read logo.')));im.src=url});
  if(!image.naturalWidth||!image.naturalHeight)throw Error(t('Unable to read logo.'));
  for(const size of [192,144,96]){
   const canvas=document.createElement('canvas'),scale=Math.min(1,size/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   const png=canvas.toDataURL('image/png');if(png.length<=100000)return png;
   const webp=canvas.toDataURL('image/webp',.82);if(webp.length<=100000&&webp.startsWith('data:image/webp;'))return webp;
  }throw Error(t('Logo is too large. Try a simpler image.'));
 }finally{URL.revokeObjectURL(url)}
}
function sponsorLogoField(f,existing,label='Sponsor logo'){
 const section=e('div',undefined,'r-wide r-logo-upload'),title=e('strong',t(label)),controls=e('div',undefined,'r-logo-controls'),preview=e('div',undefined,'r-logo-preview'),file=input('sponsor-logo','file',{accept:'image/png,image/jpeg,image/webp'}),status=e('small',undefined,'r-logo-status');
 file.setAttribute('aria-label',t(label));status.setAttribute('role','status');
 let value=existing?.sponsor_logo||null,dirty=false,pending=null,serial=0,error='';
 const remove=b('Remove logo',()=>{serial++;value=null;dirty=true;pending=null;error='';file.value='';status.textContent='';paint()});
 function paint(){preview.replaceChildren(sponsorLogo({sponsor_logo:value},true));remove.hidden=!value}
 file.onchange=()=>{const chosen=file.files?.[0];if(!chosen)return;const ticket=++serial;error='';status.textContent=t('Preparing logo…');pending=encodeSponsorLogo(chosen).then(encoded=>{if(ticket!==serial)return;value=encoded;dirty=true;status.textContent=t('Logo ready');paint()}).catch(err=>{if(ticket===serial){error=err.message;status.textContent=error;file.value=''}}).finally(()=>{if(ticket===serial)pending=null})};
 controls.append(file,remove,e('small',t('Optional · PNG, JPEG or WebP · up to 5 MB')),status);section.append(title,preview,controls);f.append(section);paint();
 return {async payload(){if(pending)await pending;if(error)throw Error(error);return dirty?{sponsor_logo:value}:{}}};
}
function sponsorTeamTags(r){const tags=e('div',undefined,'r-fund-tags');for(const id of fundScope(r)){const x=teams.find(x=>x.id===id);if(x)tags.append(e('span',parse(x.name)?.number||teamLabel(x)))}if(fundScope(r).length>1)tags.append(e('span',t('Shared funding'),'r-fund-shared'));return tags}
function sponsorStatus(r){const tag=e('span',t(stages.find(([v])=>v===r.status)?.[1]||r.status),'r-tag');tag.dataset.state=r.status;return tag}
function fundingPicker(){
 const n=e('details',undefined,'r-fund-picker'),label=e('summary',undefined,'r-fund-picker-toggle');label.append(icon('teams'),e('span',t('Funding for')+': '+effectiveScope().length+' '+t(effectiveScope().length===1?'Team':'Teams')),financeChevron());n.append(label);
 const panel=e('div',undefined,'r-fund-picker-panel');panel.append(e('strong',t('Select funding teams')),e('small',t('Same currency teams only')));
 const picks=new Map();
 for(const x of scopeTeams()){const check=input('funding-team','checkbox',{value:x.id,checked:effectiveScope().includes(x.id)}),l=e('label',undefined,'r-fund-check');l.append(check,e('span',teamLabel(x)+' · '+parse(x.name)?.program+' #'+parse(x.name)?.number));panel.append(l);picks.set(x.id,check)}
 const apply=b('Apply',()=>{const ids=[...picks].filter(([,check])=>check.checked).map(([id])=>id);if(!ids.length){status.textContent=t('Select at least one team');return}n.open=false;sponsorScope=ids;resetSponsors();render()},true);
 const status=e('small');status.setAttribute('role','status');panel.append(status,apply);n.append(panel);return n;
}
function sponsorCSV(rows){
 const quote=x=>'"'+String(x??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';
 const data=[['Sponsor','Title','Amount','Currency','Status','Date','Teams','Contact','Tier','Follow-up','Grant deadline','Notes'],...rows.map(r=>[sponsorName(r),r.title,r.amount,team?.currency||'USD',r.status,r.date,fundScope(r).map(id=>teamLabel(teams.find(x=>x.id===id)||{name:'Shared team'})).join('; '),fundMeta(r).contact,sponsorTier(r)?.name||'',fundMeta(r).followUp,fundMeta(r).deadline,r.notes])];
 const url=URL.createObjectURL(new Blob([data.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),link=e('a');link.href=url;link.download='doweo-sponsorships.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function refreshSponsorships(){resetSponsors();await refresh()}
function sponsorPath(r){return 'trackers/'+(fundScope(r).find(id=>teams.some(x=>x.id===id))||team.id)+'/robotics/'+r.id}
const sponsorMovesPending=new Set();
function moveSponsor(r,status){
 if(!editableSponsor(r)||r.status===status||!stages.some(([key])=>key===status)||sponsorMovesPending.has(r.id))return;
 const reversal=r.status==='received'&&status!=='received';
 if(reversal&&!confirm(t('Move this confirmed sponsorship back? Its amount will no longer count as confirmed funding.')))return;
 const owner=session?.user?.id,teamId=team?.id,path=sponsorPath(r);sponsorMovesPending.add(r.id);
 void (async()=>{const done=beginLoading();try{
  await api(path,'PATCH',{status,expected_status:r.status,...(reversal?{confirm_received_reversal:true}:{})});
  if(owner===session?.user?.id&&teamId===team?.id)await refreshSponsorships();
 }catch(err){if(owner===session?.user?.id&&teamId===team?.id)msg(err.message,true)}
 finally{sponsorMovesPending.delete(r.id);done()}})();
}
function sponsorForm(existing=null,stage='pledged',initialIds=null,initialType='sponsor'){
 if(!team)return;
 const {d,f}=modal(existing?'Edit sponsorship':stage==='potential'?'Add prospect':'Add sponsorship'),meta=fundMeta(existing||{});d.classList.add('r-sponsor-edit-dialog','r-polished-dialog');d.insertBefore(e('p',t('Track funding, sponsor details and team assignments.'),'r-dialog-subtitle'),f);
 const title=field(f,'Sponsorship or grant name',input('title','text',{required:true,maxLength:120,value:existing?.title||''}),true);
 const vendor=field(f,'Sponsor',input('vendor','text',{maxLength:120,value:existing?.vendor||''}),true);
 const logo=sponsorLogoField(f,existing);
 const amount=field(f,'Amount',input('amount','number',{required:true,min:'0.01',step:'0.01',max:'10000000000',value:existing?.amount??''}));
 const status=field(f,existing?'Stage (pipeline status)':'Status',select('status',stages));status.value=existing?.status||stage;
 const when=field(f,'Date',input('date','date',{required:true,value:existing?.date||date()}));
 const type=field(f,'Type',select('type',[['sponsor','Sponsor'],['grant','Grant']]));type.value=meta.type||initialType;
 const optional=e('details',undefined,'r-sponsor-optional r-wide'),optionalFields=e('div',undefined,'r-form');optional.append(e('summary',t('Contact, tier and follow-up details')),optionalFields);f.append(optional);if(meta.contact||meta.email||meta.tier||meta.followUp||meta.deadline||meta.followUpNote||existing?.notes)optional.open=true;
 const tier=field(optionalFields,'Tier',select('tier',[])),customTier=field(optionalFields,'Custom tier name',input('custom-tier','text',{maxLength:120,value:meta.tier||''})),tierHint=e('small','','r-wide r-note');optionalFields.append(tierHint);
 let tierCfg=sponsorTierConfig(tierProfile(existing?.tracker_id||team.id)),tierInitialized=false,manualTierChosen=false;const amountTier=e('small',undefined,'r-sponsor-amount-tier');amountTier.setAttribute('aria-live','polite');amount.closest('label').append(amountTier);
 function tierPrimary(selected){return existing?.tracker_id&&selected.includes(existing.tracker_id)?existing.tracker_id:selected.includes(team.id)?team.id:selected[0]||team.id}
 function fillTier(selected){const prev=tier.value;const cfg=sponsorTierConfig(tierProfile(tierPrimary(selected)));tierCfg=cfg;tier.replaceChildren(new Option('No tier assigned',''),new Option('Automatic (by contribution)','__auto'),...cfg.tiers.map(x=>new Option(x.name+(x.minimum===null?'':' · '+sponsorMoney(x.minimum)+'+'),x.id)),new Option('+ Custom tier','__custom'));if(!tierInitialized){const match=cfg.tiers.find(x=>x.id===meta.tier_id)||cfg.tiers.find(x=>x.name.toLowerCase()===String(meta.tier||'').toLowerCase());tier.value=meta.tier_mode==='auto'?'__auto':match?.id||(meta.tier?'__custom':!existing&&cfg.automatic&&type.value==='sponsor'?'__auto':'');tierInitialized=true}else{tier.value=[...tier.options].some(x=>x.value===prev)?prev:'__custom'}paintTier()}
 function paintTier(){customTier.closest('label').hidden=tier.value!=='__custom';customTier.required=tier.value==='__custom';const match=tier.value==='__auto'?automaticSponsorTier(tierCfg,Number(amount.value)):tierCfg.tiers.find(x=>x.id===tier.value);const autoOption=[...tier.options].find(x=>x.value==='__auto');if(autoOption)autoOption.textContent='Automatic · '+(automaticSponsorTier(tierCfg,Number(amount.value))?.name||'No tier assigned');tierHint.textContent=tier.value==='__auto'?(match?'Automatic tier: '+match.name:'No matching contribution tier'):(match&&match.minimum!==null?'Suggested minimum: '+sponsorMoney(match.minimum):'');amountTier.replaceChildren();if(amount.value!==''&&Number(amount.value)>0){const selected=match?.name||(tier.value==='__custom'?customTier.value.trim():'')||'No tier assigned';const dot=e('i');dot.style.background=match?.color||'#7892a3';amountTier.append(dot,e('span',(tier.value==='__auto'?'Automatic tier: ':'Tier: ')+selected))}}
 tier.onchange=()=>{manualTierChosen=tier.value!=='__auto';paintTier()};customTier.addEventListener('input',paintTier);amount.addEventListener('input',()=>{const current=tierCfg.tiers.find(x=>x.id===tier.value);if(tierCfg.automatic&&type.value==='sponsor'&&!manualTierChosen&&tier.value!=='__custom'&&!(current&&current.minimum===null))tier.value='__auto';paintTier()});type.addEventListener('change',()=>{if(!manualTierChosen&&tierCfg.automatic&&type.value==='sponsor'&&!existing)tier.value='__auto';paintTier()});
 const contact=field(optionalFields,'Contact',input('contact','text',{maxLength:120,value:meta.contact||''}));
 const email=field(optionalFields,'Email',input('email','email',{maxLength:120,value:meta.email||''}));
 const followUp=field(optionalFields,'Follow-up date',input('followUp','date',{value:meta.followUp||''}));
 const deadline=field(optionalFields,'Grant deadline',input('deadline','date',{value:meta.deadline||''}));
 const followUpNote=field(optionalFields,'Follow-up task',input('followUpNote','text',{maxLength:250,value:meta.followUpNote||''}),true);
 const notes=field(optionalFields,'Notes',Object.assign(e('textarea'),{name:'notes',maxLength:1000,value:existing?.notes||''}),true);
 const selection=e('fieldset',undefined,'dw-mode-choices r-wide');selection.append(e('legend',t('Funding for')));
 const ids=existing?fundScope(existing):initialIds||effectiveScope(),checks=new Map();
 const choices=scopeTeams().filter(x=>x.role==='owner'||ids.includes(x.id));
 for(const x of choices){const check=input('funding-team','checkbox',{value:x.id,checked:ids.includes(x.id)}),l=e('label',undefined,'dw-mode-check');if(x.role!=='owner')check.disabled=true;l.append(check,e('span',teamLabel(x)));selection.append(l);checks.set(x.id,check)}
 f.append(selection,e('small',t('Shared funding is recorded once across selected teams.'),'r-wide'));const selectedIds=()=>[...checks].filter(([,v])=>v.checked).map(([k])=>k);fillTier(selectedIds());for(const check of checks.values())check.addEventListener('change',()=>fillTier(selectedIds()));f.addEventListener('invalid',ev=>{if(optionalFields.contains(ev.target))optional.open=true},true);
 formActions(f,d,async()=>{
  const selected=[...checks].filter(([,v])=>v.checked).map(([k])=>k);if(!selected.length)throw Error(t('Select at least one team'));
  if(existing&&fundScope(existing).some(id=>!checks.has(id)))throw Error('Some funding teams are unavailable. Ask the team owner to edit this record.');
  const body={kind:'funding',title:title.value.trim(),vendor:vendor.value.trim(),amount:Number(amount.value),status:status.value,date:when.value,notes:notes.value,funding_team_ids:selected,funding_meta:{type:type.value,tier:tier.value==='__custom'?customTier.value.trim():tier.value==='__auto'?(automaticSponsorTier(tierCfg,Number(amount.value))?.name||''):(tierCfg.tiers.find(x=>x.id===tier.value)?.name||''),tier_id:tierCfg.tiers.some(x=>x.id===tier.value)?tier.value:'',tier_mode:tier.value==='__auto'?'auto':'manual',contact:contact.value,email:email.value,followUp:followUp.value,deadline:deadline.value,followUpNote:followUpNote.value}};
  if(existing&&status.value!==existing.status){body.expected_status=existing.status;if(existing.status==='received'){if(!confirm(t('Move this confirmed sponsorship back? Its amount will no longer count as confirmed funding.')))throw Error(t('Status change cancelled'));body.confirm_received_reversal=true;}}
  Object.assign(body,await logo.payload());
  await api(existing?sponsorPath(existing):'trackers/'+(selected.includes(team.id)?team.id:selected[0])+'/robotics',existing?'PATCH':'POST',body);
  await refreshSponsorships();
 });
 if(existing){
  d.classList.add('r-sponsor-compact');
  const heading=d.querySelector(':scope > h2'),subtitle=d.querySelector(':scope > .r-dialog-subtitle');
  heading.textContent=t('Edit Sponsorship');subtitle.textContent=t('Update the details for this sponsorship.');
  const header=e('div',undefined,'r-sponsor-compact-header'),symbol=e('span',undefined,'r-sponsor-compact-icon'),copy=e('div');symbol.append(icon('sponsors'));copy.append(heading,subtitle);
  const close=b('Close',()=>d.close());close.className='r-sponsor-compact-x';close.textContent='×';close.setAttribute('aria-label',t('Close'));header.append(symbol,copy,close);d.insertBefore(header,f);
  const summary=e('div',undefined,'r-sponsor-compact-summary r-wide'),identity=e('div',undefined,'r-sponsor-compact-identity');identity.append(e('strong',sponsorName(existing)),e('small',t('Sponsor')));summary.append(sponsorLogo(existing,true),identity,sponsorStatus(existing));f.prepend(summary);
  const actions=f.querySelector(':scope > .r-actions'),save=actions.querySelector('button[type=submit]'),cancel=actions.querySelector('button[type=button]');
  save.textContent=t('Save changes');cancel.textContent=t('Cancel');cancel.className='r-button r-sponsor-cancel';
  const teamField=e('div',undefined,'r-sponsor-team-field'),teamLabelNode=e('span',t('Teams supported')),teamDetails=e('details',undefined,'r-sponsor-team-select'),teamSummary=e('summary');
  teamDetails.append(teamSummary,selection);teamField.append(teamLabelNode,teamDetails);selection.querySelector('legend').textContent=t('Funding for');
  function updateTeamSummary(){teamSummary.replaceChildren();for(const id of selectedIds()){const x=teams.find(teamItem=>teamItem.id===id);teamSummary.append(e('span',x?(parse(x.name)?.number||teamLabel(x)):id,'r-sponsor-team-chip'));}if(!selectedIds().length)teamSummary.append(e('span',t('Select at least one team')));teamSummary.append(financeChevron());}
  for(const check of checks.values())check.addEventListener('change',updateTeamSummary);updateTeamSummary();
  const extra=e('details',undefined,'r-sponsor-extra r-wide'),extraFields=e('div',undefined,'r-form');extra.append(e('summary',t('More sponsorship details')),extraFields);optional.open=false;
  const titleField=title.closest('label'),vendorField=vendor.closest('label'),amountField=amount.closest('label'),dateField=when.closest('label'),statusField=status.closest('label'),tierField=tier.closest('label'),customField=customTier.closest('label');
  for(const node of [vendorField,amountField,dateField,tierField,statusField,teamField]){node.classList.remove('r-wide');f.insertBefore(node,actions);}
  f.insertBefore(customField,actions);customField.classList.add('r-wide');
  extraFields.append(titleField,type.closest('label'),f.querySelector('.r-logo-upload'),tierHint,optional);f.insertBefore(extra,actions);
  for(const node of f.querySelectorAll(':scope > small.r-wide'))node.hidden=true;
  f.addEventListener('invalid',ev=>{if(extra.contains(ev.target)){extra.open=true;optional.open=true;}},true);
  const move=b('Move sponsorship',()=>{if(status.value===existing.status){status.focus();return;}f.requestSubmit(save)});move.classList.add('r-sponsor-move');
  const remove=b('Delete sponsorship',()=>{if(confirm(t('Delete')+'?')){d.close();task(async()=>{await api(sponsorPath(existing),'DELETE');await refreshSponsorships()})}});remove.classList.add('r-sponsor-delete');
  actions.replaceChildren(save,move,cancel,remove);
 }
}
function showSponsor(r){
 if(editableSponsor(r)){sponsorForm(r);return;}
 const {d,f}=modal(r.title),meta=fundMeta(r);f.append(sponsorLogo(r,true),row('Sponsor',sponsorName(r)),row('Amount',sponsorMoney(Number(r.amount))),row('Status',t(stages.find(([v])=>v===r.status)?.[1]||r.status)),row('Date',r.date||'—'),sponsorTeamTags(r));
 for(const [label,key] of [['Contact','contact'],['Email','email'],['Tier','tier'],['Follow-up date','followUp'],['Grant deadline','deadline'],['Follow-up task','followUpNote']])if(key==='tier'){const tier=sponsorTier(r);if(tier)f.append(row(label,tier.name))}else if(meta[key])f.append(row(label,meta[key]));
 if(r.notes)f.append(e('p',r.notes,'r-wide r-sponsor-notes'));

 f.append(b('Close',()=>d.close()));
}
function sponsorRecord(r){
 const item=e('div',undefined,'r-sponsor-record'),info=e('button',undefined,'r-sponsor-info'),text=e('div');info.type='button';const sponsorCopy=e('div'),identity=e('div',undefined,'r-sponsor-identity');sponsorCopy.append(e('strong',r.title),e('small',[sponsorName(r),r.date].filter(Boolean).join(' · ')),sponsorTeamTags(r));const tierBadge=sponsorTierBadge(r);if(tierBadge)sponsorCopy.append(tierBadge);identity.append(sponsorLogo(r),sponsorCopy);text.append(identity);info.append(text,sponsorStatus(r),e('strong',sponsorMoney(Number(r.amount))));info.onclick=()=>showSponsor(r);item.append(info);
 if(editableSponsor(r)&&r.status==='pledged'){const actions=e('div',undefined,'r-actions');actions.append(b('Mark received',()=>moveSponsor(r,'received')));item.append(actions)}return item;
}
function sponsorDateSection(rows,key,title){
 const c=homeSection(title),items=rows.filter(r=>fundMeta(r)[key]&&r.status!=='received'&&(key!=='deadline'||fundMeta(r).type==='grant')).sort((a,b)=>fundMeta(a)[key].localeCompare(fundMeta(b)[key])).slice(0,6);
 if(!items.length)c.append(e('p',t('Nothing scheduled'),'r-home-empty'));
 for(const r of items){const n=e('button',undefined,'r-fund-date-row');n.type='button';n.append(icon('approvals'),e('span',sponsorName(r)+(key==='followUp'&&fundMeta(r).followUpNote?' · '+fundMeta(r).followUpNote:'')),e('small',fundMeta(r)[key]));n.onclick=()=>showSponsor(r);c.append(n)}return c;
}
function sponsorMetric(label,value,key,green=false){
 const node=metric(label,value,green),symbol=e('span',undefined,'r-fund-metric-icon');symbol.append(icon(key));node.prepend(symbol);return node;
}
function fundSubtitle(card,copy){card.append(e('p',t(copy),'r-fund-subtitle'))}
function allocationCard(goal){
 const card=homeSection('Funding Allocation');fundSubtitle(card,'Planned season budget by department');
 const grouped=new Map();for(const x of sponsorSnapshot?.allocations||[])if(x.amount>0)grouped.set(x.name,(grouped.get(x.name)||0)+x.amount);
 const entries=[...grouped].sort((a,b)=>b[1]-a[1]),assigned=entries.reduce((n,x)=>n+x[1],0);
 if(goal>assigned)entries.push(['Unallocated',goal-assigned]);
 if(!entries.length){card.append(e('p',t('Add department budgets to see allocations.'),'r-home-empty'));return card}
 const total=entries.reduce((n,x)=>n+x[1],0),colors=['#60F1AD','#32B9AF','#287F8B','#78A9BE','#8D9ACB','#ABC6D7'],bar=e('div',undefined,'r-allocation-bar'),legend=e('div',undefined,'r-allocation-legend');
 entries.forEach(([label,amount],i)=>{const color=label==='Unallocated'?'#355E72':colors[i%colors.length],part=e('span');part.style.flex=String(amount/total);part.style.background=color;part.title=label+' · '+sponsorMoney(amount);bar.append(part);const line=e('div',undefined,'r-allocation-line'),dot=e('span',undefined,'r-fund-dot');dot.style.background=color;line.append(dot,e('span',t(label)),e('strong',sponsorMoney(amount)),e('small',Math.round(amount/total*100)+'%'));legend.append(line)});
 card.append(bar,legend);if(assigned>goal&&goal>0)card.append(e('small',t('Department budgets exceed the season budget.'),'r-fund-subtitle'));return card;
}
function recentSponsorTable(rows){
 const recent=homeSection('Recent Sponsorships','View all',()=>{sponsorTab='dashboard';render()});
 if(!rows.length){recent.append(e('p',t('No sponsorships yet'),'r-home-empty'));return recent}
 const scroll=e('div',undefined,'r-fund-table-scroll'),table=e('table',undefined,'r-fund-table'),thead=e('thead'),hr=e('tr'),tbody=e('tbody');
 for(const label of ['Sponsor','Category','Amount','Status','Date'])hr.append(e('th',t(label)));thead.append(hr);table.append(thead,tbody);
 for(const r of rows.slice(0,5)){const tr=e('tr'),identity=e('button',undefined,'r-fund-table-sponsor');identity.type='button';identity.append(sponsorLogo(r),e('span',sponsorName(r)));identity.onclick=()=>showSponsor(r);const first=e('td');first.append(identity);const cat=e('td');cat.append(e('span',t(fundMeta(r).type==='grant'?'Grant':'Sponsor'),'r-tag'));const tierBadge=sponsorTierBadge(r);if(tierBadge)cat.append(tierBadge);const status=e('td');status.append(sponsorStatus(r));tr.append(first,cat,e('td',sponsorMoney(Number(r.amount))),status,e('td',r.date||'—'));tbody.append(tr)}
 scroll.append(table);recent.append(scroll);return recent;
}
function summarySponsors(main,rows,goal){
 const received=sponsorSum(rows,'received'),pledged=sponsorSum(rows,'pledged'),total=received+pledged,grid=e('section',undefined,'r-fund-metrics r-fund-reference-metrics');
 grid.append(sponsorMetric('Total funding',sponsorMoney(total),'budgets',true),sponsorMetric('Confirmed',sponsorMoney(received),'sponsors'),sponsorMetric('Pledged',sponsorMoney(pledged),'approvals'),sponsorMetric('Season budget target',sponsorMoney(goal),'reports'));main.append(grid);
 const mid=e('div',undefined,'r-fund-summary-grid r-fund-reference-mid'),goalCard=homeSection('Funding Goal'),quick=homeSection('Action Center');
 fundSubtitle(goalCard,'Season sponsorship goal and progress by category.');
 const body=e('div',undefined,'r-fund-goal-body'),progressSide=e('div',undefined,'r-fund-goal-progress');
 const value=e('div',undefined,'r-fund-goal-value');value.append(e('strong',sponsorMoney(received)),e('span',' / '+sponsorMoney(goal)));progressSide.append(value);progress(progressSide,received,goal);progressSide.append(e('small',goal?Math.round(received/goal*100)+'% '+t('of season goal'):t('Set a season budget to track progress')));
 const category=e('div',undefined,'r-fund-category'),funded=rows.filter(r=>['received','pledged'].includes(r.status)),grants=sponsorSum(funded.filter(r=>fundMeta(r).type==='grant')),sponsors=total-grants,ratio=total?Math.max(0,Math.min(100,sponsors/total*100)):0;
 const ring=e('div',undefined,'r-fund-ring');ring.style.background=total?'conic-gradient(#60F1AD 0 '+ratio+'%, #43818B '+ratio+'% 100%)':'#355E72';const inner=e('div',undefined,'r-fund-ring-inner');inner.append(e('strong',sponsorMoney(total)),e('small',t('Total funding')));ring.append(inner);
 const legend=e('div',undefined,'r-fund-category-legend');legend.append(e('strong',t('By sponsorship category')));
 for(const [label,amount,color] of [['Sponsors',sponsors,'#60F1AD'],['Grants',grants,'#43818B']]){const line=e('div',undefined,'r-fund-category-line'),dot=e('span',undefined,'r-fund-dot');dot.style.background=color;line.append(dot,e('span',t(label)),e('small',sponsorMoney(amount)+' ('+(total?Math.round(amount/total*100):0)+'%)'));legend.append(line)}
 category.append(ring,legend);body.append(progressSide,category);goalCard.append(body);
 fundSubtitle(quick,'Keep your sponsorship pipeline moving.');
 const qa=e('div',undefined,'r-fund-action-list');for(const [label,key,fn] of [['Add sponsorship','sponsors',()=>sponsorForm()],['Add prospect','teams',()=>sponsorForm(null,'potential')],['Add grant','approvals',()=>sponsorForm(null,'potential',null,'grant')],['View records','reports',()=>{sponsorTab='dashboard';render()}]]){if(label!=='View records'&&!canCreateSponsor())continue;const n=b(label,fn);n.replaceChildren(icon(key),e('span',t(label)),e('span','›'));qa.append(n)}quick.append(qa);mid.append(goalCard,quick);main.append(mid);
 const lower=e('div',undefined,'r-fund-summary-grid r-fund-reference-lower');lower.append(allocationCard(goal),recentSponsorTable(rows));main.append(lower);
 const due=e('div',undefined,'r-fund-summary-grid r-fund-reference-due');due.append(sponsorDateSection(rows,'followUp','Upcoming follow-ups'),sponsorDateSection(rows,'deadline','Grant deadlines'));main.append(due);
}
function kanbanSponsors(main,rows){
 const board=e('section',undefined,'r-kanban');let dragged=null;
 function clearDrag(){dragged=null;for(const col of board.querySelectorAll('[data-drag-over]'))col.removeAttribute('data-drag-over');for(const tile of board.querySelectorAll('.r-kanban-dragging'))tile.classList.remove('r-kanban-dragging')}
 function validDrop(stage){return !!dragged&&dragged.status!==stage&&editableSponsor(dragged)&&!sponsorMovesPending.has(dragged.id)}
 for(const [stage,label] of stages){const col=e('section',undefined,'r-kanban-col');col.dataset.stage=stage;const heading=e('div',undefined,'r-kanban-head'),items=rows.filter(r=>r.status===stage);heading.append(e('strong',t(label)+' ('+items.length+')'),e('span',sponsorMoney(sponsorSum(items))));col.append(heading);
  col.ondragover=ev=>{if(!validDrop(stage))return;ev.preventDefault();ev.dataTransfer.dropEffect='move';for(const other of board.querySelectorAll('[data-drag-over]'))if(other!==col)other.removeAttribute('data-drag-over');col.dataset.dragOver='true'};
  col.ondragleave=ev=>{if(!col.contains(ev.relatedTarget))col.removeAttribute('data-drag-over')};
  col.ondrop=ev=>{if(!validDrop(stage))return;ev.preventDefault();const r=dragged,recordId=ev.dataTransfer.getData('text/plain');clearDrag();if(r.id===recordId)moveSponsor(r,stage)};
  for(const r of items){const tile=e('button',undefined,'r-kanban-tile');tile.type='button';const identity=e('div',undefined,'r-sponsor-identity');identity.append(sponsorLogo(r),e('strong',sponsorName(r)));tile.append(identity,e('span',sponsorMoney(Number(r.amount))),sponsorTeamTags(r));const tierBadge=sponsorTierBadge(r);if(tierBadge)tile.append(tierBadge);if(fundMeta(r).followUp)tile.append(e('small',t('Follow-up date')+' · '+fundMeta(r).followUp));tile.onclick=()=>showSponsor(r);tile.draggable=editableSponsor(r);tile.dataset.record=r.id;
   if(tile.draggable){tile.title=t('Drag to move sponsorship, or click for details');const grip=e('span','⠿','r-kanban-grip');grip.setAttribute('aria-hidden','true');tile.append(grip);tile.ondragstart=ev=>{if(sponsorMovesPending.has(r.id)){ev.preventDefault();return}dragged=r;ev.dataTransfer.setData('text/plain',r.id);ev.dataTransfer.effectAllowed='move';tile.classList.add('r-kanban-dragging')};tile.ondragend=clearDrag}
   col.append(tile)}
  if(canCreateSponsor())col.append(b('+ '+t('Add'),()=>sponsorForm(null,stage)));board.append(col);
 }main.append(board);
}
function dashboardSponsors(main,rows){
 const section=homeSection('Sponsor directory'),tools=e('div',undefined,'r-sponsor-filters'),q=input('search','search',{placeholder:t('Search')});q.setAttribute('aria-label',t('Search'));const filter=select('status',[['all','All'],...stages]);filter.setAttribute('aria-label',t('Status'));tools.append(q,filter);const grid=e('div',undefined,'r-sponsor-directory'),list=e('div',undefined,'r-sponsor-list');section.append(tools,grid);const ledger=homeSection('Sponsorship records');ledger.append(list);
 function draw(){const term=q.value.trim().toLowerCase(),filtered=rows.filter(r=>(filter.value==='all'||r.status===filter.value)&&[r.title,r.vendor,r.notes,sponsorTier(r)?.name,fundMeta(r).contact].join(' ').toLowerCase().includes(term));grid.replaceChildren();list.replaceChildren();
  if(!filtered.length){grid.append(e('p',t('No sponsorships yet'),'r-home-empty'));return}
  for(const r of filtered){const tile=e('button',undefined,'r-sponsor-tile r-directory-tile');tile.type='button';const head=e('div',undefined,'r-sponsor-tile-head'),symbol=sponsorLogo(r);head.append(symbol,e('strong',sponsorName(r)));tile.append(head,sponsorStatus(r),e('strong',sponsorMoney(Number(r.amount)),'r-value'),sponsorTeamTags(r));const tierBadge=sponsorTierBadge(r);if(tierBadge)tile.append(tierBadge);tile.onclick=()=>showSponsor(r);grid.append(tile);list.append(sponsorRecord(r))}
 }q.oninput=draw;filter.onchange=draw;draw();main.append(section,ledger);
}

function renderSponsorRelationships(main,sourceRows){
 const id=team?.id,who=session?.user?.id;
 const rows=sourceRows.filter(r=>fundScope(r).includes(id));
 const panel=e('section',undefined,'r-card r-lab-panel'),summary=e('div',undefined,'r-lab-summary'),tools=e('div',undefined,'r-actions'),list=e('div',undefined,'r-lab-list'),status=e('p','Loading contact history…','r-note');
 const search=input('relationship-search','search',{placeholder:'Search sponsors or contacts',maxLength:100});search.setAttribute('aria-label','Search sponsors or contacts');
 const filter=select('relationship-filter',[['all','All sponsors'],['due','Follow-up due'],['upcoming','Upcoming follow-ups'],['none','No follow-up set']]);filter.setAttribute('aria-label','Filter follow-ups');
 let history=[],loaded=false,version=0;
 const valid=()=>panel.isConnected&&team?.id===id&&session?.user?.id===who&&sponsorTab==='relationships';
 const norm=x=>String(x||'').trim().toLowerCase();
 const today=date();
 const historyFor=r=>history.filter(x=>norm(x.data?.organization)===norm(sponsorName(r))&&x.data?.category==='sponsor');
 function nextDue(r){return [fundMeta(r).followUp,...historyFor(r).filter(x=>x.data?.status!=='closed').map(x=>x.data?.due)].filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(String(x||''))).sort()[0]||''}
 function template(r){
  const {d,f}=modal('Sponsor email templates');const type=select('template',[['intro','Introduction'],['followup','Follow-up'],['thanks','Thank you'],['renewal','Renewal']]);const text=Object.assign(e('textarea'),{readOnly:true,rows:9});text.style.width='100%';
  const person=String(fundMeta(r).contact||sponsorName(r)||'there'),teamName=teamLabel(team);
  const templates={intro:'Subject: Partnership opportunity with '+teamName+'\n\nHi '+person+',\n\nI’m reaching out on behalf of '+teamName+' to explore a possible partnership. We would love to share more about our robotics team, our season goals, and ways your organization could support our work.\n\nWould you be available for a brief conversation?\n\nThank you,\n[Your name]',followup:'Subject: Following up — '+teamName+'\n\nHi '+person+',\n\nI wanted to follow up on our previous conversation about supporting '+teamName+'. We would be happy to provide any additional information about our team or sponsorship opportunities.\n\nThank you for your time,\n[Your name]',thanks:'Subject: Thank you from '+teamName+'\n\nHi '+person+',\n\nThank you for supporting our robotics team. Your partnership helps us pursue our season goals and grow as students. We look forward to keeping you updated on our progress.\n\nBest,\n[Your name]',renewal:'Subject: Continuing our partnership with '+teamName+'\n\nHi '+person+',\n\nAs we plan our next robotics season, we would love to discuss continuing our partnership. Thank you for considering supporting our team again.\n\nBest,\n[Your name]'};
  function update(){text.value=templates[type.value]||templates.intro}type.onchange=update;update();f.append(e('p','Review and personalize before sending. DoWeo does not send emails automatically.','r-wide'),type,text,b('Copy template',async()=>{try{await navigator.clipboard.writeText(text.value);window.dwInteraction?.feedback('Template copied')}catch{text.focus();text.select()}}),b('Close',()=>d.close()));
 }
 function draw(){
  if(!valid())return;summary.replaceChildren();const due=rows.filter(r=>nextDue(r)&&nextDue(r)<=today),upcoming=rows.filter(r=>nextDue(r)>today);
  for(const [title,value] of [['Relationships',rows.length],['Follow-up due',due.length],['Upcoming',upcoming.length]]){const tile=e('div',undefined,'r-lab-metric');tile.append(e('small',title),e('strong',String(value)));summary.append(tile)}
  list.replaceChildren();const q=norm(search.value);let visible=rows.filter(r=>{const m=fundMeta(r),when=nextDue(r);return (!q||norm([r.title,sponsorName(r),m.contact,m.email].join(' ')).includes(q))&&(filter.value==='all'||filter.value==='due'&&when&&when<=today||filter.value==='upcoming'&&when>today||filter.value==='none'&&!when)});
  visible.sort((a,b)=>(nextDue(a)||'9999').localeCompare(nextDue(b)||'9999')||sponsorName(a).localeCompare(sponsorName(b)));
  for(const r of visible){const m=fundMeta(r),tile=e('article',undefined,'r-lab-relationship'),head=e('div',undefined,'r-lab-row'),copy=e('div'),when=nextDue(r),tag=e('span',when?(when<=today?'Follow-up due · ':'Upcoming · ')+when:'No follow-up','r-lab-tag');copy.append(e('h3',sponsorName(r)),e('small',[m.contact,m.email].filter(Boolean).join(' · ')||'No contact saved'));head.append(copy,tag);tile.append(head);
   if(m.followUpNote)tile.append(e('p',m.followUpNote,'r-note'));
   const actions=e('div',undefined,'r-actions');actions.append(b('View sponsorship',()=>showSponsor(r)),b('Email templates',()=>template(r)));
   if(operationWrite('correspondence'))actions.append(b('Log contact',()=>operationForm('correspondence',null,history,load,{title:'Contact with '+sponsorName(r),organization:sponsorName(r),due:m.followUp||''}),true));
   tile.append(actions);
   const logs=historyFor(r).sort((a,b)=>String(b.updated_at||b.created_at||'').localeCompare(String(a.updated_at||a.created_at||'')));
   const detail=e('details',undefined,'r-lab-history');detail.append(e('summary','Contact history · '+logs.length));if(!loaded)detail.append(e('p','Contact history not loaded.','r-note'));else if(!logs.length)detail.append(e('p','No contact logged yet.','r-note'));
   for(const log of logs){const x=log.data||{},line=e('div',undefined,'r-lab-log');line.append(e('strong',log.title),e('small',[x.status,x.due?'Follow up '+x.due:'',operationPerson(x.assignee)].filter(Boolean).join(' · ')));if(x.notes)line.append(e('p',x.notes));if(operationWrite('correspondence'))line.append(b('Edit log',()=>operationForm('correspondence',log,history,load)));detail.append(line)}tile.append(detail);list.append(tile)
  }
  if(!visible.length)list.append(e('p','No matching sponsors in this team.','r-note'));
 }
 async function load(){const ticket=++version;status.textContent='Loading contact history…';try{const result=await api(operationPath('correspondence',id));if(!valid()||ticket!==version)return;history=Array.isArray(result)?result:[];loaded=true;status.textContent='Shared contact log for this team. Follow-ups are displayed in-app.';draw()}catch(err){if(!valid()||ticket!==version)return;history=[];loaded=false;status.replaceChildren(e('span','Contact history unavailable: '+err.message+' '),b('Retry',load));draw()}}
 panel.append(e('h2','Sponsor relationship manager'),e('p','Manage contacts, follow-up dates, and outreach history for sponsorships linked to the current team.','r-note'),summary,tools,status,list);tools.append(search,filter);search.oninput=draw;filter.onchange=draw;main.append(panel);draw();void load();
}

function renderSponsors(main){
 const key=sponsorKey(),ready=sponsorSnapshot?.key===key,rows=currentSponsorRows();
 heading(main,t('Sponsorships'),fundingPicker(),...(manage()?[b('Manage sponsorship tiers',manageSponsorshipTiers)]:[]),b('Export CSV',()=>{if(ready)sponsorCSV(rows)}),...(canCreateSponsor()?[b('Add sponsorship',()=>sponsorForm(),true)]:[]));
 const tabs=e('nav',undefined,'r-fund-tabs');tabs.setAttribute('aria-label',t('Sponsorships'));for(const [key,label] of [['summary','Summary'],['kanban','Kanban'],['dashboard','Directory'],['relationships','Relationships'],['campaigns','Campaigns']]){const n=b(label,()=>{sponsorTab=key;render()});if(sponsorTab===key)n.setAttribute('aria-current','page');tabs.append(n)}main.append(tabs);
 if(sponsorTab==='campaigns'){operationPanel('campaign',main,true);return}
 if(!ready){if(sponsorError){main.append(e('p',sponsorError,'r-error'),b('Refresh',()=>{resetSponsors();render()}));return}main.append(e('p',t('loading'),'r-home-empty'));if(!sponsorPending)void loadSponsorScope();return;}
 if(rows.some(r=>fundScope(r).length>1))main.append(e('p',t('Shared sponsorships are counted once; funds are not allocated to individual teams.'),'r-fund-scope-note'));
 if(sponsorTab==='relationships')renderSponsorRelationships(main,rows);else if(sponsorTab==='kanban')kanbanSponsors(main,rows);else if(sponsorTab==='dashboard')dashboardSponsors(main,rows);else summarySponsors(main,rows,sponsorSnapshot.goal);
}

const departmentIconCatalog=[["mechanics","Mechanics","Technical"],["programming","Programming","Technical"],["operations","Operations","Team"],["administrative","Administrative","Team"],["tools","Tools","Technical","M14 6l4 4m-7 3-7 7-2-2 7-7m3 1a6 6 0 0 1 7-9l-4 4 2 2 4-4a6 6 0 0 1-9 7"],["bolt","Electrical","Technical","M13 2 4 14h7l-1 8 10-12h-8z"],["chip","Electronics","Technical","M6 6h12v12H6zM9 9h6v6H9zM9 2v4m6-4v4m-6 12v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"],["robot","Robot","Technical","M5 7h14v13H5zM12 3v4M2 10v6m20-6v6M9 11h.01M15 11h.01M9 16h6"],["design","CAD / Design","Technical","M3 3h18v18H3zM3 8h18M8 3v18m5-8 4-3m-4 3 4 4"],["cube","Fabrication","Technical","M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5m-9 5v10"],["flask","Research","Technical","M9 3h6m-5 0v7L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-9V3M7 15h10"],["wrench","Maintenance","Technical","M14 6a5 5 0 0 0-6 6L3 17l4 4 5-5a5 5 0 0 0 6-6l-3 3-4-4z"],["teams","Team members","Team"],["outreach","Outreach","Team"],["chat","Communications","Team"],["events","Events","Team"],["sponsors","Sponsorships","Business"],["budgets","Finance","Business"],["purchases","Purchasing","Business"],["reports","Analytics","Business"],["approvals","Planning","Business"],["camera","Media","Team","M3 6h5l2-3h4l2 3h5v14H3zM12 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8"],["megaphone","Marketing","Team","M3 10v4h4l12 5V5L7 10H3m4 4 2 6h3l-2-5"],["book","Education","Team","M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"],["trophy","Competitions","Team","M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4m-5 3v5m-4 1h8"],["truck","Logistics","Business","M2 5h13v13H2zM15 10h4l3 4v4h-7M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4m11 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4"],["shield","Safety","Business","M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6zM8 12l3 3 5-6"],["box","Supplies","Business","M3 6h18v15H3zM3 6l2-3h14l2 3M9 11h6"],["more","Other","Business"]];
function departmentIconKey(record){const stored=record?.funding_meta?.department_icon;return departmentIconCatalog.some(x=>x[0]===stored)?stored:departmentIconCatalog.some(x=>x[0]===String(record?.title||'').toLowerCase())?String(record.title).toLowerCase():'more'}
function departmentSymbol(key){const spec=departmentIconCatalog.find(x=>x[0]===key);const n=financeSymbol(spec?.[3]?'more':spec?.[0]||'more');if(spec?.[3])n.firstChild.setAttribute('d',spec[3]);return n}
function departmentIconPicker(initial='more'){
 const wrap=e('div',undefined,'r-dept-icon-picker r-wide'),label=e('span',t('Department icon'),'r-dept-icon-label'),toggle=b('Choose icon',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden))}),panel=e('section',undefined,'r-dept-icon-panel'),tabs=e('div',undefined,'r-dept-icon-tabs'),grid=e('div',undefined,'r-dept-icon-grid');
 let value=departmentIconCatalog.some(x=>x[0]===initial)?initial:'more',category='All';
 panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.classList.add('r-dept-icon-toggle');
 function renderChoice(){const selected=departmentIconCatalog.find(x=>x[0]===value);toggle.replaceChildren(departmentSymbol(value),e('span',t(selected[1])),e('span','⌄'))}
 function draw(){tabs.replaceChildren();for(const group of ['All','Technical','Team','Business']){const tab=b(group,()=>{category=group;draw()});tab.setAttribute('aria-pressed',String(group===category));tabs.append(tab)}grid.replaceChildren();for(const [key,name,group] of departmentIconCatalog){if(category!=='All'&&group!==category)continue;const option=b(name,()=>{value=key;renderChoice();panel.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()});option.classList.add('r-dept-icon-option');option.replaceChildren(departmentSymbol(key),e('span',t(name)));option.title=t(name);option.setAttribute('aria-pressed',String(key===value));grid.append(option)}}
 panel.append(tabs,grid);wrap.append(label,toggle,panel);renderChoice();draw();return {element:wrap,get value(){return value}};
}

function departmentForm(existing=null){
 const {d,f}=modal(existing?'Edit department':'Add department');d.classList.add('r-department-dialog','r-polished-dialog');
 d.insertBefore(e('p',t('Set a department budget and assign team members.'),'r-dialog-subtitle'),f);
 const details=e('div',undefined,'r-dept-fields r-form'),members=e('section',undefined,'r-dept-members'),layout=e('div',undefined,'r-dept-editor r-wide');
 const name=field(details,'Department name',input('title','text',{required:true,maxLength:80,value:existing?.title||'',readOnly:!!existing}),true);
 const iconPicker=departmentIconPicker(departmentIconKey(existing));details.append(iconPicker.element);
 const amount=field(details,'Budget amount',input('amount','number',{required:true,min:'0',step:'0.01',max:'10000000000',value:existing?.amount??''}),true);
 const notes=field(details,'Description (optional)',Object.assign(e('textarea'),{name:'notes',maxLength:1000,value:existing?.notes||''}),true);
 const list=e('div',undefined,'r-dept-member-list'),search=input('member-search','search',{placeholder:t('Search members...')}),counter=e('span',undefined,'r-dept-count'),head=e('div',undefined,'r-dept-member-heading');head.append(e('strong',t('Assign team members')),counter);search.setAttribute('aria-label',t('Search members'));
 const roster=[...(team.members||[])],valid=new Set(roster.map(m=>m.id)),selected=new Set((existing?.funding_meta?.member_ids||existing?.member_ids||[]).filter(id=>valid.has(id)));
 function draw(){counter.textContent=selected.size+' '+t('selected');list.replaceChildren();const q=search.value.trim().toLowerCase();for(const m of roster.filter(m=>String(m.name||'').toLowerCase().includes(q))){const row=e('label',undefined,'r-dept-member-option'),check=input('department-member','checkbox',{value:m.id,checked:selected.has(m.id)}),avatar=memberAvatar(m),text=e('div');text.append(e('strong',m.name),e('small',t(m.role)));check.onchange=()=>{if(check.checked)selected.add(m.id);else selected.delete(m.id);counter.textContent=selected.size+' '+t('selected')};row.append(avatar,text,check);list.append(row)}if(!list.children.length)list.append(e('p',t(roster.length?'No matching members':'Invite members to your team first.'),'r-home-empty'))}
 search.oninput=draw;draw();members.append(head,search,list,e('small',t('Members become selectable after joining the team.')));layout.append(details,members);f.append(layout);
 formActions(f,d,async()=>{const body={kind:'department',title:name.value.trim(),amount:Number(amount.value),notes:notes.value,member_ids:[...selected],department_icon:iconPicker.value,date:existing?.date||date()};if(!body.title)throw Error('Enter a department name.');if(!existing&&departments().some(r=>r.title.toLowerCase()===body.title.toLowerCase()))throw Error('A department with that name already exists.');await api(endpoint('robotics'+(existing?'/'+existing.id:'')),existing?'PATCH':'POST',body);await refresh()});
}
function departmentAllocations(){
 const list=homeSection('Department allocations');list.classList.add('r-department-allocations','r-finance-panel');
 if(!departments().length){list.append(financeEmpty('operations','No departments yet','Create departments to allocate your budget and track spending.','Add allocation',manage()?()=>departmentForm():null));return list}
 for(const r of departments()){const item=e('div',undefined,'r-dept-allocation'),copy=e('div'),ids=new Set(r.funding_meta?.member_ids||r.member_ids||[]),assigned=(team.members||[]).filter(m=>ids.has(m.id));copy.append(e('strong',r.title),e('small',money(Number(r.amount))+' · '+assigned.length+' '+t('Members')));if(r.notes)copy.append(e('small',r.notes));const people=e('div',undefined,'r-dept-people');for(const m of assigned)people.append(e('span',m.name,'r-tag'));copy.append(people);const iconBadge=e('span',undefined,'r-dept-allocation-icon');iconBadge.append(departmentSymbol(departmentIconKey(r)));const info=e('div',undefined,'r-dept-allocation-info');info.append(iconBadge,copy);item.append(info);if(manage()){const actions=e('div',undefined,'r-actions');actions.append(b('Edit department',()=>departmentForm(r)),b('Delete',()=>task(async()=>{if(!confirm(t('Delete')+'?'))return;await api(endpoint('robotics/'+r.id),'DELETE');await refresh()})));item.append(actions)}list.append(item)}
 return list;
}
function departments(){return records.filter(r=>r.kind==='department')}
function departmentNames(){return [...new Set(departments().map(x=>x.title).filter(Boolean))]}
function spendingDepartmentNames(){return [...new Set([...departmentNames(),...records.filter(r=>r.kind==='purchase'||(r.kind==='request'&&r.status==='completed')).map(r=>r.department).filter(Boolean)])]}
function depSpent(name){return total('purchase',r=>r.department===name)+total('request',r=>r.department===name&&r.status==='completed')}
/* UI_RELEASE: robotics-finance-polish-v1 */
function financeChevron(){const n=icon('more');n.firstChild.setAttribute('d','M6 9l6 6 6-6');n.classList.add('r-fund-chevron');return n}
function financeSymbol(key){const paths={mechanics:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',programming:'M8 5l-6 7 6 7m8-14 6 7-6 7M14 4l-4 16',operations:'M3 8l9-5 9 5-9 5-9-5zm0 5 9 5 9-5M3 18l9 5 9-5',administrative:'M5 4h14v17H5zM9 4V2h6v2M8 10h8m-8 4h8m-8 4h5',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 5 5'};if(!paths[key])return icon(key);const n=icon('more');n.firstChild.setAttribute('d',paths[key]);return n}
function financeMetric(label,value,key,green=false){const c=metric(label,value,green);c.classList.add('r-finance-metric');const text=e('div',undefined,'r-finance-metric-copy');text.append(...c.childNodes);c.append(financeSymbol(key),text);return c}
function financeEmpty(key,title,description,action,handler){const n=e('div',undefined,'r-finance-empty'),symbol=e('span',undefined,'r-finance-empty-icon');symbol.append(financeSymbol(key));n.append(symbol,e('strong',t(title)),e('p',t(description)));if(handler)n.append(b(action,handler,true));return n}
function departmentCard(){const c=homeSection('Department spending');c.classList.add('r-finance-panel','r-department-spending');const grid=e('div',undefined,'r-department-grid');for(const name of departmentNames()){const alloc=departments().filter(x=>x.title===name).reduce((n,x)=>n+Number(x.amount),0),spent=depSpent(name),tile=e('div',undefined,'r-department-tile'),copy=e('div'),key=name.toLowerCase();copy.append(e('small',t(name)),e('strong',money(spent)));if(alloc>0)copy.append(e('small',t('budget')+' '+money(alloc)));tile.append(departmentSymbol(departmentIconKey(departments().find(x=>x.title===name)||{title:name})),copy);if(alloc>0)progress(tile,spent,alloc);grid.append(tile)}if(!grid.children.length)c.append(financeEmpty('operations','No departments yet','Create a department to track its spending.','Add department',manage()?()=>departmentForm():null));else c.append(grid);return c}
function budgetRing(s){const wrap=e('div',undefined,'r-reference-ring');const percent=s.budget>0?Math.max(0,Math.min(100,s.spent/s.budget*100)):0;wrap.style.setProperty('--used',percent+'%');wrap.setAttribute('role','img');wrap.setAttribute('aria-label',t('spent')+' '+Math.round(percent)+'%');return wrap}
function financeTabs(active){const n=e('nav',undefined,'r-finance-tabs');for(const [key,label] of [['budgets','Overview'],['purchases','Expenses'],['approvals','Approvals'],['reimbursements','Reimbursements'],['dues','Team Dues'],['reports','Reports']]){const btn=b(label,()=>go(key));if(key===active)btn.setAttribute('aria-current','page');n.append(btn)}return n}
function breakdown(){const c=homeSection('Spending by Category'),values=spendingDepartmentNames().map(name=>[name,depSpent(name)]).filter(x=>x[1]>0);const sum=values.reduce((a,x)=>a+x[1],0);if(!sum){c.append(e('p',t('noExpenses')));return c}const colors=['#60F1AD','#4DC7C0','#83B7D8','#7296B3','#ABC6D7','#3985A0'];let offset=0;for(const [index,[name,value]] of values.entries()){const line=e('div',undefined,'r-breakdown-line'),dot=e('i'),pct=value/sum*100;dot.style.background=colors[index%colors.length];line.append(dot,e('span',t(name)),e('strong',Math.round(pct)+'%'));c.append(line);offset+=pct}return c}

let duesSnapshot=null,duesLoading=false,duesTicket=0,duesError='',duesFee='season',duesQuery='',duesFilter='all';
function duesSummary(){return team&&duesSnapshot&&duesSnapshot.team===team.id?duesSnapshot.value?.summary||null:null}
function duesCollected(){return (duesSummary()?.collected||0)/100}
async function loadDuesSummary(id=team?.id,who=session?.user?.id){if(!id)return;const ticket=++duesTicket;duesLoading=true;duesError='';try{const value=await api(operationPath('dues',id));if(!value||!value.summary||typeof value.summary.collected!=='number')throw Error('Team dues are temporarily unavailable.');if(ticket!==duesTicket||team?.id!==id||session?.user?.id!==who)return;duesSnapshot={team:id,value}}catch(err){if(ticket===duesTicket)duesError=err.message}finally{if(ticket===duesTicket){duesLoading=false;if(team?.id===id&&session?.user?.id===who&&['dues','budgets','reports'].includes(page)&&!dialog?.open)render()}}}
function duesFinanceCard(){const c=homeSection('Team funding','Team Dues',()=>go('dues')),s=duesSummary(),grid=e('div',undefined,'r-dues-funding');for(const [label,value] of [['Sponsorships and grants',money(total('funding',r=>r.status==='received'))],['Collected team dues',s?money(s.collected/100):'—'],['Total received',s?money(stats().funding):'—']]){const cell=e('div');cell.append(e('small',label),e('strong',value));grid.append(cell)}c.append(grid);return c}
function duesMemberName(id){return (team.members||[]).find(m=>m.id===id)?.name|| (id===session?.user?.id?(profile?.displayName||'You'):'Former or unavailable member')}
function duesPaid(data,fee,member){return data.payments.filter(p=>p.fee===fee&&p.member===member).reduce((sum,p)=>sum+p.cents,0)}
async function duesWrite(action,values){const id=team.id,who=session?.user?.id,snap=duesSnapshot;if(!snap||snap.team!==id||!manage())throw Error('Reload Team Dues first.');const value=await api(operationPath('dues',id),'POST',{revision:snap.value.revision,action,...values});if(team?.id!==id||session?.user?.id!==who)return;duesSnapshot={team:id,value};render()}
function duesFeeForm(fee){const {d,f}=modal(fee?'Edit fee':'Add additional fee');d.classList.add('r-polished-dialog');const name=field(f,'Fee name',input('fee-name','text',{required:true,maxLength:80,value:fee?.name||''}),true),amount=field(f,'Amount per member ('+currency()+')',input('fee-amount','number',{required:true,min:0,max:1000000,step:.01,value:fee?fee.cents/100:''}),true);f.append(e('small','Applies to current team members. Waive individual fees as needed. Changing the amount does not change payment history.','r-wide r-note'));formActions(f,d,()=>duesWrite('save_fee',{fee:fee?.id,name:name.value.trim(),cents:Math.round(Number(amount.value)*100)}))}
function duesPaymentForm(fee,member,data){const {d,f}=modal('Log dues payment');d.classList.add('r-polished-dialog');const outstanding=Math.max(0,fee.cents-duesPaid(data,fee.id,member));f.append(e('p',duesMemberName(member)+' · '+fee.name,'r-wide'),e('small','Outstanding: '+money(outstanding/100),'r-wide r-note'));const amount=field(f,'Amount received',input('dues-amount','number',{required:true,min:.01,max:outstanding/100,step:.01,value:outstanding/100})),when=field(f,'Date received',input('dues-date','date',{required:true,value:date(),max:date()})),method=field(f,'Payment method',select('dues-method',[['school','School payment'],['cash','Cash'],['check','Check'],['transfer','Bank transfer'],['other','Other']])),receipt=field(f,'Receipt reference (optional)',input('dues-receipt','text',{maxLength:200,placeholder:'Receipt number or reference'}),true),notes=field(f,'Notes (optional)',Object.assign(e('textarea'),{maxLength:500}),true);f.append(e('small','Record payments already received. Do not enter card or bank account details.','r-wide r-note'));formActions(f,d,()=>duesWrite('payment',{fee:fee.id,member,cents:Math.round(Number(amount.value)*100),date:when.value,method:method.value,receipt:receipt.value,notes:notes.value}))}
function renderDues(main){
 main.classList.add('r-finance-page','r-dues-page');
 // Keep this small, page-specific layout with the markup so it cannot be lost
 // when an older shared stylesheet is cached during a release.
 if(!document.getElementById('r-dues-layout-v2')){
 const style=e('style');style.id='r-dues-layout-v2';style.textContent=`
 body.dw-robotics #r-app main[data-page="dues"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:14px!important}
 body.dw-robotics #r-app main[data-page="dues"]>section.r-card,body.dw-robotics #r-app main[data-page="dues"]>.r-dues-metrics{margin:0!important}
 body.dw-robotics #r-app main[data-page="dues"]>.r-titlebar,body.dw-robotics #r-app main[data-page="dues"]>.r-finance-tabs{margin-bottom:0!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-progress-summary{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin-bottom:10px!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-progress-amount{display:flex!important;align-items:baseline!important;gap:5px!important;margin:0 0 5px!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-progress-amount strong{font-size:23px!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-progress-percent{font-size:24px!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-fee-row{display:flex!important;align-items:center!important;gap:12px!important;padding-bottom:12px!important;border-bottom:1px solid var(--r-border)}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-fee-label{font-size:12px!important;font-weight:600}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-fee-tabs .r-button{display:inline-flex!important;gap:8px!important;min-height:34px!important;padding:6px 10px!important;font-size:12px!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-member{display:flex!important;align-items:center!important;gap:10px!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-member .r-person-avatar{display:grid!important;place-items:center!important;box-sizing:border-box!important;width:34px!important;min-width:34px!important;max-width:34px!important;height:34px!important;min-height:34px!important;max-height:34px!important;flex:0 0 34px!important;aspect-ratio:1!important;border-radius:50%!important;overflow:hidden!important;padding:0!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-member .r-person-avatar img{display:block!important;width:34px!important;height:34px!important;max-width:34px!important;max-height:34px!important;object-fit:cover!important;object-position:center!important;border-radius:50%!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-table th:last-child{text-align:right!important}
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-row-actions{display:flex!important;justify-content:flex-end!important;align-items:center!important;gap:5px!important}
 @media(max-width:760px){body.dw-robotics #r-app main[data-page="dues"]{gap:10px!important}body.dw-robotics #r-app main[data-page="dues"] .r-dues-fee-row{align-items:flex-start!important}}
 `;document.head.append(style);
 }
const value=duesSnapshot?.team===team.id?duesSnapshot.value:null,data=value?.data;
 heading(main,'Team Dues',...(manage()&&data?[b('Edit season fee',()=>duesFeeForm(data.fees.find(f=>f.id==='season'))),b('+ Add fee',()=>duesFeeForm(null),true)]:[]));main.append(financeTabs('dues'));
 if(!value){const c=homeSection('Team dues');c.append(e('p',duesError||'Loading team dues…','r-note'));if(duesError)c.append(b('Retry',()=>{void loadDuesSummary()}));main.append(c);if(!duesLoading&&!duesError)void loadDuesSummary();return}
 const s=value.summary,grid=e('div',undefined,'r-dues-metrics');for(const [label,amount,ico] of [['Expected funding',money(s.expected/100),'budgets'],['Collected',money(s.collected/100),'budgets'],['Outstanding',money(s.outstanding/100),'approvals'],['Members fully paid',s.fullyPaid+' / '+s.members,'teams']])grid.append(financeMetric(label,amount,ico,label==='Collected'));main.append(grid);
 const progressCard=homeSection('Collection progress'),ratio=s.expected?Math.min(100,Math.round(s.collected/s.expected*100)):0;progressCard.classList.add('r-dues-progress-card');const progressSummary=e('div',undefined,'r-dues-progress-summary'),progressCopy=e('div'),progressAmount=e('div',undefined,'r-dues-progress-amount');progressAmount.append(e('strong',money(s.collected/100)),e('span',' / '+money(s.expected/100)));progressCopy.append(progressAmount,e('small','Season fee: '+money(s.seasonFee/100)+' per member · '+s.waived+' fully waived','r-note'));progressSummary.append(progressCopy,e('strong',ratio+'%','r-dues-progress-percent'));progressCard.append(progressSummary);progress(progressCard,s.collected,s.expected);main.append(progressCard);
 if(!manage()||!data){const info=homeSection('Payment records');info.append(e('p','Individual member payments and waivers are available only to authorized team managers.','r-note'));main.append(info);return}
 if(!data.fees.some(f=>f.id===duesFee))duesFee='season';const fees=e('div',undefined,'r-dues-fee-tabs');fees.setAttribute('aria-label','Select fee');for(const fee of data.fees){const tab=b(fee.name+' · '+money(fee.cents/100),()=>{duesFee=fee.id;duesQuery='';duesFilter='all';render()});tab.replaceChildren(e('span',fee.name),e('strong',money(fee.cents/100)));tab.setAttribute('aria-pressed',String(fee.id===duesFee));fees.append(tab)}
 const fee=data.fees.find(f=>f.id===duesFee),roster=value.roster||[],card=homeSection('Member payments','Edit selected fee',()=>duesFeeForm(fee)),toolbar=e('div',undefined,'r-dues-tools'),q=input('dues-search','search',{placeholder:'Search team members…',value:duesQuery}),filter=select('dues-filter',[['all','All statuses'],['paid','Paid'],['partial','Partially paid'],['unpaid','Unpaid'],['waived','Waived']]);filter.value=duesFilter;q.setAttribute('aria-label','Search team members');filter.setAttribute('aria-label','Filter payment status');card.classList.add('r-dues-member-card');const feeRow=e('div',undefined,'r-dues-fee-row');feeRow.append(e('span','Fee','r-dues-fee-label'),fees);toolbar.append(q,filter);card.append(feeRow,toolbar);const wrap=e('div',undefined,'r-scroll'),table=e('table',undefined,'r-data r-dues-table'),head=e('thead'),header=e('tr'),body=e('tbody');for(const label of ['Member','Required','Received','Outstanding','Status','Actions'])header.append(e('th',label));head.append(header);table.append(head,body);wrap.append(table);card.append(wrap);main.append(card);
 function draw(){body.replaceChildren();for(const member of [...roster].sort((a,b)=>duesMemberName(a).localeCompare(duesMemberName(b)))){const got=duesPaid(data,fee.id,member),waived=data.waivers.some(w=>w.fee===fee.id&&w.member===member),left=waived?0:Math.max(0,fee.cents-got),state=waived?'waived':fee.cents===0?'unpaid':left===0?'paid':got?'partial':'unpaid';if(!duesMemberName(member).toLowerCase().includes(duesQuery.toLowerCase())||(duesFilter!=='all'&&duesFilter!==state))continue;const tr=e('tr'),name=e('td'),person=(team.members||[]).find(m=>m.id===member),identity=e('div',undefined,'r-dues-member');if(person)identity.append(memberAvatar(person));identity.append(e('strong',duesMemberName(member)));name.append(identity);const status=e('td'),tag=e('span',({paid:'Paid',partial:'Partially paid',unpaid:fee.cents===0?'Not configured':'Unpaid',waived:'Waived'})[state],'r-dues-status');tag.dataset.state=state;status.append(tag);const actions=e('td'),actionGroup=e('div',undefined,'r-dues-row-actions');actions.append(actionGroup);if(left>0)actionGroup.append(b('Log payment',()=>duesPaymentForm(fee,member,data),true));actionGroup.append(b(waived?'Undo waiver':'Waive',()=>task(async()=>{if(!(window.dwInteraction?await window.dwInteraction.confirm(waived?'Restore this fee?':'Waive the remaining fee for this member?','hold'):confirm(waived?'Restore this fee?':'Waive the remaining fee for this member?')))return;await duesWrite('waive',{fee:fee.id,member,waived:!waived})})));tr.append(name,e('td',money(fee.cents/100)),e('td',money(got/100)),e('td',money(left/100)),status,actions);['Member','Required','Received','Outstanding','Status','Actions'].forEach((x,i)=>tr.children[i].dataset.label=x);body.append(tr)}if(!body.children.length){const tr=e('tr'),td=e('td','No matching members');td.colSpan=6;tr.append(td);body.append(tr)}}
 q.oninput=()=>{duesQuery=q.value;draw()};filter.onchange=()=>{duesFilter=filter.value;draw()};draw();
 const history=homeSection('Payment history'),payments=data.payments.filter(p=>p.fee===fee.id).sort((a,b)=>b.date.localeCompare(a.date));history.classList.add('r-dues-history');if(!payments.length)history.append(e('p','No payments recorded yet.','r-note r-dues-empty'));for(const p of payments){const line=e('div',undefined,'r-dues-payment'),copy=e('div');copy.append(e('strong',duesMemberName(p.member)),e('small',[p.date,p.method,p.receipt?'Receipt: '+p.receipt:'',p.notes].filter(Boolean).join(' · ')));line.append(copy,e('strong',money(p.cents/100)),b('Remove',()=>task(async()=>{if(confirm('Remove this payment record? This does not refund money.'))await duesWrite('delete_payment',{payment:p.id})})));history.append(line)}main.append(history)
}

function renderBudgets(main){main.classList.add('r-finance-page');heading(main,t('budget'),...(manage()?[b('Edit season budget',editBudget,true)]:[]));main.append(financeTabs('budgets'));const s=stats(),grid=e('div',undefined,'r-grid r-reference-finance-metrics');grid.append(financeMetric('spent',money(s.spent),'purchases'),financeMetric('remaining',money(s.remaining),'budgets',true),financeMetric('budget',money(s.budget),'budgets'));const sections=e('div',undefined,'r-budget-sections');sections.append(grid);const layout=e('div',undefined,'r-finance-overview'),focus=homeSection('Budget Used'),ring=budgetRing(s);ring.append(e('strong',s.budget>0?Math.round(s.spent/s.budget*100)+'%':'—'));focus.append(ring,e('p',money(s.spent)+' / '+money(s.budget)));layout.append(focus,breakdown());sections.append(committedBudgetCard(),duesFinanceCard(),layout,departmentAllocations());main.append(sections)}
function renderRecords(main,kind,title){main.classList.add('r-finance-page');const canAdd=['funding','saving','department'].includes(kind)?manage():add();heading(main,t(title),...(canAdd?[b('Add',()=>recordForm(kind),true)]:[]));main.append(financeTabs(page));const config=({purchase:{key:'purchases',total:'Total expenses',empty:'No purchases yet',desc:'Record a purchase to start tracking expenses.',action:'Add purchase'},request:{key:'approvals',total:'Total requested',empty:'No approval requests yet',desc:'Request spending approval for your team.',action:'Request approval'},reimbursement:{key:'reimbursements',total:'Total reimbursements',empty:'No reimbursements yet',desc:'Submit a reimbursement to track team payments.',action:'Add reimbursement'}})[kind]||{key:'budgets',total:'Total',empty:'No records yet',desc:'Add a record to get started.',action:'Add record'};
 const grid=e('div',undefined,'r-grid r-reference-finance-metrics');grid.append(financeMetric(config.total,money(total(kind)),config.key));if(kind==='purchase')grid.append(financeMetric('Purchases',String(records.filter(r=>r.kind===kind).length),'reimbursements'),financeMetric('remaining',money(stats().remaining),'budgets',true));if(kind==='request'||kind==='reimbursement')grid.append(financeMetric('Pending',money(total(kind,r=>r.status==='pending')),'events'),financeMetric('Approved',money(total(kind,r=>r.status==='approved')),'approvals',true));main.append(grid);
 const tools=e('div',undefined,'r-finance-filters r-finance-toolbar'),searchWrap=e('div',undefined,'r-finance-search'),q=input('search','search',{placeholder:t('Search '+title.toLowerCase()+'...')});q.value=search;q.setAttribute('aria-label',t('Search'));searchWrap.append(financeSymbol('search'),q);const filter=select('filter',[['',kind==='purchase'?'All categories':'All statuses'],...(kind==='purchase'?spendingDepartmentNames().map(x=>[x,x]):['pending','approved','completed','rejected'].map(x=>[x,x]))]);filter.setAttribute('aria-label',t('Filter'));const period=select('period',[['','All time'],['month','This month'],['30','Last 30 days'],['90','Last 90 days']]);period.setAttribute('aria-label',t('Date range'));tools.append(searchWrap,filter,period);main.append(tools);
 const c=card();c.classList.add('r-finance-panel','r-finance-records');const draw=()=>{const now=new Date(),cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(period.value==='month')cutoff.setDate(1);else if(period.value)cutoff.setDate(cutoff.getDate()-Number(period.value)+1);const all=records.filter(r=>r.kind===kind),rows=all.filter(r=>{const d=new Date(String(r.date||'')+'T00:00:00');return (!filter.value||(kind==='purchase'?r.department:r.status)===filter.value)&&(!period.value||(Number.isFinite(+d)&&d>=cutoff&&d<=now))&&[r.title,r.department,r.vendor,r.notes,r.status].join(' ').toLowerCase().includes(search.toLowerCase())});c.replaceChildren(rows.length?recordTable(rows):all.length?financeEmpty(config.key,'No matching records','Try changing your search or filters.','Clear filters',()=>{q.value='';search='';filter.value='';period.value='';draw()}):financeEmpty(config.key,config.empty,config.desc,config.action,canAdd?()=>recordForm(kind):null))};q.oninput=()=>{search=q.value;draw()};filter.onchange=draw;period.onchange=draw;draw();main.append(c)
}
function recordTable(rows){if(!rows.length)return e('p',t('noExpenses'));const wrap=e('div',undefined,'r-scroll'),table=e('table',undefined,'r-data'),head=e('thead'),tr=e('tr');for(const label of ['Name','Department','Amount','Status','Date','Actions'])tr.append(e('th',t(label)));head.append(tr);table.append(head);const tbody=e('tbody');for(const r of rows){const line=e('tr'),name=e('td');name.append(e('strong',r.title));if(r.vendor||r.notes)name.append(e('small',r.vendor||r.notes));line.append(name,e('td',r.department?t(r.department):'—'),e('td',money(Number(r.amount))));const state=e('td'),tag=e('span',t(r.status),'r-tag');tag.dataset.state=r.status;state.append(tag);line.append(state,e('td',r.date||'—'));const action=e('td');if(r.hasReceipt)action.append(b('Receipt',()=>task(()=>showReceipt(r))));if(manage()){if(['request','reimbursement'].includes(r.kind)&&r.status==='pending')action.append(b('Approve',()=>changeStatus(r,'approved')),b('Reject',()=>changeStatus(r,'rejected')));if(['request','reimbursement'].includes(r.kind)&&r.status==='approved')action.append(b('Complete',()=>changeStatus(r,'completed')));if(r.kind==='funding'&&r.status==='pledged')action.append(b('Received',()=>changeStatus(r,'received')));action.append(b('Delete',()=>task(async()=>{if(!confirm(t('Delete')+'?'))return;await api(endpoint('robotics/'+r.id),'DELETE');await refresh()})))}line.append(action);for(const [idx,key] of ['Name','Department','Amount','Status','Date','Actions'].entries())line.children[idx].dataset.label=t(key);tbody.append(line)}table.append(tbody);wrap.append(table);return wrap}
function changeStatus(r,status){task(async()=>{
 const teamId=team?.id,who=session?.user?.id;
 const updated=await api(endpoint('robotics/'+r.id),'PATCH',{status});
 if(team?.id!==teamId||session?.user?.id!==who)return;
 // Reflect the confirmed server response before the follow-up read. Never
 // treat a click or an optimistic status as a completed financial transaction.
 if(updated?.id===r.id&&updated.status===status){
  records=records.map(item=>item.id===r.id?{...item,...updated}:item);
 }
 try{await refresh()}catch(err){if(team?.id===teamId&&session?.user?.id===who)render();throw err}
})}
function modal(title){if(dialog?.open)dialog.close();const d=e('dialog',undefined,'r-dialog');const heading=e('h2',t(title));heading.id='r-dialog-title';d.setAttribute('aria-labelledby',heading.id);d.append(heading);const f=e('form',undefined,'r-form');d.append(f);const status=e('p',undefined,'r-message');status.setAttribute('role','status');d.append(status);document.body.append(d);d.addEventListener('close',()=>{if(loadingNode.parentNode===d)document.body.append(loadingNode);d.remove();syncLoaderHost()});d.showModal();dialog=d;syncLoaderHost();return{d,f,status}}
function formActions(f,d,handler){const formOwner=session?.user?.id,formTeam=team?.id;const actions=e('div',undefined,'r-actions r-wide'),save=b('Save',()=>{},true);save.type='submit';actions.append(b('Close',()=>d.close()),save);f.append(actions);f.onsubmit=async ev=>{ev.preventDefault();if(!f.reportValidity()||save.disabled)return;if(formOwner!==session?.user?.id||formTeam!==team?.id){d.close();return}save.disabled=true;window.dwInteraction?.busy(save,true);const done=beginLoading();try{await handler();window.dwInteraction?.success(save);d.close();window.dwInteraction?.feedback(t('Saved'))}catch(err){window.dwInteraction?.error(save);d.querySelector(':scope > .r-message').textContent=err.message}finally{window.dwInteraction?.busy(save,false);save.disabled=false;done()}}}
const duplicateTeamMessage="Team Tracker is already created. To access this team's tracker, please contact the owner or a member to be added to it.";

let roboticsNotificationCount=0,roboticsNotificationUser='',roboticsNotificationSeq=0;
function bellIcon(){const n=icon('more');n.firstChild.setAttribute('d','M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4');return n}
let sidebarChatSnapshot=null,sidebarChatSeq=0;
function paintSidebarChatBadge(){const key=session?.user?.id+':'+team?.id,count=sidebarChatSnapshot?.key===key?sidebarChatSnapshot.count:0;for(const badge of app.querySelectorAll('.r-chat-count')){badge.hidden=!count;badge.textContent=count?(count>99?'99+':String(count)):'';badge.setAttribute('aria-label',count+' unread team messages')}}
function sidebarChatNav(){const n=navButton('chat');n.append(e('span',undefined,'r-notification-badge r-chat-count'));n.lastChild.hidden=true;queueMicrotask(paintSidebarChatBadge);return n}
async function refreshSidebarChatBadge(){const who=session?.user?.id,id=team?.id,ticket=++sidebarChatSeq;if(!who||!id){sidebarChatSnapshot=null;paintSidebarChatBadge();return}try{const {data}=await sb.auth.getSession();if(!data.session||data.session.user.id!==who)return;const res=await fetch('/api/trackers/'+encodeURIComponent(id)+'/chat',{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});if(!res.ok)return;const messages=await res.json();if(ticket!==sidebarChatSeq||who!==session?.user?.id||id!==team?.id||!Array.isArray(messages))return;let read=0;try{read=Number(localStorage.getItem('dw-chat-seen:'+who+':'+id)||0)}catch{}sidebarChatSnapshot={key:who+':'+id,count:messages.filter(m=>String(m.senderId)!==String(who)&&Date.parse(m.createdAt)>read).length};paintSidebarChatBadge()}catch{}}
function paintNotificationBadge(){const count=(roboticsNotificationUser===session?.user?.id?roboticsNotificationCount:0)+smartUnread();for(const badge of app.querySelectorAll('.r-notification-badge:not(.r-chat-count)')){badge.hidden=!count;badge.textContent=count>99?'99+':String(count);if(badge.classList.contains('r-greeting-notification-count')){const label=t('Notifications')+(count?' ('+count+' '+t('unread')+')':'');badge.parentElement.setAttribute('aria-label',label);badge.parentElement.title=label}}}
function notificationNav(){const n=navButton('notifications');n.firstChild.replaceWith(bellIcon());n.append(e('span',undefined,'r-notification-badge'));queueMicrotask(paintNotificationBadge);return n}
async function roboticsRequest(path='',method='GET',body){
 const {data}=await sb.auth.getSession();if(!data.session)throw Error('Sign in to continue.');
 const response=await fetch('/api/robotics-join-requests'+path,{method,headers:{Authorization:'Bearer '+data.session.access_token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const value=await response.json().catch(()=>null);if(!response.ok||!value)throw Error(value?.error||'Team requests unavailable.');return value;
}
async function refreshNotificationBadge(){void refreshSidebarChatBadge();if(team)void fetchWorkspace().catch(()=>{});const who=session?.user?.id;if(!who)return;const ticket=++roboticsNotificationSeq;try{const data=await roboticsRequest();if(who!==session?.user?.id||ticket!==roboticsNotificationSeq)return;roboticsNotificationUser=who;roboticsNotificationCount=(data.requests||[]).filter(x=>x.unread).length;paintNotificationBadge()}catch{}}
function joinTeamForm(){
 const {d,f,status}=modal('Join team');d.classList.add('r-polished-dialog');d.insertBefore(e('p',t('Request access to an existing team tracker. Its owner will receive a notification.'),'r-dialog-subtitle'),f);
 const program=field(f,'Robotics program',select('program',[['FTC','FTC'],['FRC','FRC'],['FLL','FLL']]),true);
 const number=field(f,'Team number',input('team_number','text',{required:true,inputMode:'numeric',pattern:'[0-9]{1,7}',placeholder:'18657'}),true);
 const actions=e('div',undefined,'r-actions r-wide'),send=b('Send join request',()=>{},true);send.type='submit';actions.append(b('Close',()=>d.close()),send);f.append(actions);
 f.onsubmit=async ev=>{ev.preventDefault();if(!f.reportValidity()||send.disabled)return;send.disabled=true;status.textContent='';try{const result=await roboticsRequest('','POST',{program:program.value,number:number.value.trim()});f.replaceChildren(e('p',result.already_pending?t('You already have a pending request for this team.'):t('Request sent. The team owner will be notified. You can follow its status in Notifications.'),'r-wide'));const next=e('div',undefined,'r-actions r-wide');next.append(b('Close',()=>d.close()),b('View notifications',()=>{d.close();go('notifications')},true));f.append(next);void refreshNotificationBadge()}catch(err){status.textContent=err.message;send.disabled=false}};
}
function renderRoboticsNotifications(main){
 main.classList.add('r-notification-center');
 const who=session.user.id,teamId=team?.id,valid=()=>main.isConnected&&session?.user?.id===who&&team?.id===teamId;
 const header=e('header',undefined,'r-notice-header'),identity=e('div',undefined,'r-notice-identity'),symbol=e('span',undefined,'r-notice-hero-icon'),copy=e('div'),info=team?parse(team.name):null;symbol.append(bellIcon());if(info)copy.append(e('div',info.program+' #'+info.number+' · '+info.season,'r-eyebrow'));copy.append(e('h1',t('Notifications')),e('p','Team updates, requests, and important activity.'));identity.append(symbol,copy);
 const tools=e('div',undefined,'r-notice-header-actions'),join=b('Join team',joinTeamForm),refreshButton=b('Refresh',()=>void load());join.prepend(icon('teams'));const refreshIcon=icon('more');refreshIcon.firstChild.setAttribute('d','M20 11a8 8 0 1 0-2 6M20 4v7h-7');refreshButton.prepend(refreshIcon);tools.append(join,refreshButton);header.append(identity,tools);
 const tabs=e('nav',undefined,'r-notice-tabs'),content=e('div',undefined,'r-notice-content'),feedback=e('p',undefined,'r-note r-notice-feedback');feedback.setAttribute('role','status');feedback.hidden=true;tabs.setAttribute('aria-label','Notification filters');main.append(header,tabs,feedback,content);
 let active='all',requestRows=[],activityRows=[],requestError='',activityError='',loaded=false,loading=false,marking=false,ticket=0;
 const tabButtons=new Map();
 for(const [key,label] of [['all','All'],['activity','Team activity'],['requests','Requests'],['announcements','Announcements']]){const n=b(label,()=>{active=key;draw()});n.classList.add('r-notice-tab');tabButtons.set(key,n);tabs.append(n)}
 function setFeedback(message){feedback.textContent=message||'';feedback.hidden=!message}
 function formatDetail(value){return String(value||'').replace(/\b\d{4}-\d{2}-\d{2}\b/g,v=>{const d=new Date(v+'T12:00:00');return Number.isFinite(d.getTime())?d.toLocaleDateString(loc(),{month:'short',day:'numeric',year:'numeric'}):v})}
 function section(title,kind){const panel=e('section',undefined,'r-card r-notice-section'),head=e('div',undefined,'r-notice-section-head'),label=e('div',undefined,'r-notice-section-title'),glyph=icon(kind);label.append(glyph,e('h2',t(title)));head.append(label);panel.append(head);return {panel,head}}
 function markButton(){const n=b('Mark all as read',()=>void markAll());const tick=icon('more');tick.firstChild.setAttribute('d','M5 12l4 4L19 6');n.prepend(tick);n.disabled=marking||loading||(!requestRows.some(r=>r.unread)&&!activityRows.some(r=>!smartRead().has(r.key)));return n}
 function activityPanel(announcementOnly=false){const {panel,head}=section(announcementOnly?'Announcements':'Team activity',announcementOnly?'announcements':'tasks');head.append(markButton());const list=e('div',undefined,'r-notice-list r-work-alert-list');panel.append(list);
  if(activityError)list.append(e('p',activityError,'r-note r-notice-empty'),b('Retry',()=>void load()));else if(!team)list.append(e('p','Select a team to view team activity.','r-note r-notice-empty'));else if(!loaded)list.append(e('p','Loading team activity…','r-note r-notice-empty'));else{
   const rows=activityRows.filter(r=>!announcementOnly||r.route==='announcements'),read=smartRead();
   if(!rows.length)list.append(e('p',announcementOnly?'No announcement notifications.':'No current reminders.','r-note r-notice-empty'));
   for(const r of rows){const n=e('button',undefined,'r-notice-row r-notice-activity'),dot=e('span',undefined,'r-notice-dot'),glyph=e('span',undefined,'r-notice-row-icon'),text=e('span',undefined,'r-notice-row-copy'),arrow=e('span','›','r-notice-chevron');n.type='button';n.dataset.unread=String(!read.has(r.key));dot.setAttribute('aria-hidden','true');glyph.append(icon(r.route));text.append(e('strong',r.title),e('small',formatDetail(r.detail)));arrow.setAttribute('aria-hidden','true');n.append(dot,glyph,text,arrow);n.onclick=()=>{markSmart([r.key]);go(r.route)};list.append(n)}
  }return panel
 }
 function requestsPanel(){const {panel,head}=section('Team join requests','teams');if(active==='requests'||!team)head.append(markButton());const list=e('div',undefined,'r-notice-list r-join-notifications');panel.append(list);
  if(requestError){list.append(e('p',requestError,'r-note r-notice-empty'),b('Retry',()=>void load()));return panel}
  if(!loaded){list.append(e('p','Loading notifications…','r-note r-notice-empty'));return panel}
  if(!requestRows.length)list.append(e('p','No team join requests yet.','r-note r-notice-empty'));
  for(const row of requestRows){const item=e('article',undefined,'r-notice-row r-notice-request r-join-notification'),dot=e('span',undefined,'r-notice-dot'),glyph=e('span',undefined,'r-notice-row-icon'),top=e('div',undefined,'r-notice-row-copy r-join-notification-copy'),info=parse(row.team_name),teamName=info?info.name+' · '+info.program+' #'+info.number:row.team_name;item.dataset.unread=String(!!row.unread);dot.setAttribute('aria-hidden','true');glyph.append(icon('teams'));
   const title=row.direction==='incoming'?(row.applicant_name||'DoWeo member')+' requested to join':row.status==='pending'?'Join request sent':row.status==='approved'?'Join request approved':'Join request declined';
   top.append(e('strong',title),e('span',teamName),e('small',new Date(row.updated_at).toLocaleDateString(loc(),{month:'short',day:'numeric',year:'numeric'})));const buttons=e('div',undefined,'r-actions r-notice-request-actions'),label=e('span',t(row.status),'r-notice-state');label.dataset.status=row.status;buttons.append(label);
   if(row.direction==='incoming'&&row.status==='pending'){for(const [action,title] of [['decline','Decline'],['approve','Approve']]){const btn=b(title,async()=>{for(const x of buttons.querySelectorAll('button'))x.disabled=true;try{await roboticsRequest('/'+encodeURIComponent(row.id)+'/'+action,'POST',{});if(valid())await load()}catch(err){if(valid())setFeedback(err.message);for(const x of buttons.querySelectorAll('button'))x.disabled=false}},action==='approve');buttons.append(btn)}}
   if(row.direction==='outgoing'&&row.status==='approved')buttons.append(b('Open team',()=>task(async()=>{await refreshTeams();const target=teams.find(x=>parse(x.name)?.program===info?.program&&Number(parse(x.name)?.number)===Number(info?.number));if(target)await loadTeam(target.id);else msg('Team access is no longer available.',true)}),true));
   item.append(dot,glyph,top,buttons);list.append(item)
  }return panel
 }
 function draw(){if(!valid())return;for(const [key,n] of tabButtons)n.setAttribute('aria-pressed',String(key===active));content.replaceChildren();if(active==='all'||active==='activity'||active==='announcements')content.append(activityPanel(active==='announcements'));if(active==='all'||active==='requests')content.append(requestsPanel());refreshButton.disabled=loading}
 async function load(){const serial=++ticket;loading=true;setFeedback('');draw();const [requests,workspace]=await Promise.allSettled([roboticsRequest(),teamId?fetchWorkspace():Promise.resolve(null)]);if(!valid()||serial!==ticket)return;loading=false;loaded=true;requestError=requests.status==='rejected'?requests.reason.message:'';activityError=workspace.status==='rejected'?workspace.reason.message:'';
  if(requests.status==='fulfilled'){requestRows=Array.isArray(requests.value.requests)?requests.value.requests:[];roboticsNotificationUser=who;roboticsNotificationCount=requestRows.filter(x=>x.unread).length}
  if(workspace.status==='fulfilled'&&workspace.value)activityRows=workspace.value.alerts;else if(smartKey===workspaceKey())activityRows=smartRows;else activityRows=[];paintNotificationBadge();draw()
 }
 async function markAll(){if(marking||loading||!valid())return;marking=true;setFeedback('');markSmart(activityRows.map(x=>x.key));draw();try{if(requestRows.some(r=>r.unread)){await roboticsRequest('/read','PATCH',{});if(!valid())return;requestRows=requestRows.map(r=>({...r,unread:false}));roboticsNotificationUser=who;roboticsNotificationCount=0;paintNotificationBadge()}}catch(err){if(valid())setFeedback(err.message)}finally{if(valid()){marking=false;draw()}}}
 draw();void load()
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session)void refreshNotificationBadge()});
window.addEventListener('focus',()=>{if(session)void refreshNotificationBadge()});
setInterval(()=>{if(session&&!document.hidden){if(roboticsNotificationUser!==session.user.id){roboticsNotificationCount=0;paintNotificationBadge()}void refreshNotificationBadge()}},30000);

function createTeam(){
 const {d,f,status}=modal('create');d.classList.add('r-polished-dialog');
 const program=field(f,'program',select('program',[['FTC','FTC'],['FRC','FRC'],['FLL','FLL']]));
 const searchHost=e('section',undefined,'r-wide');f.append(searchHost);
 const name=field(f,'name',input('name','text',{required:true,maxLength:45}),true),number=field(f,'number',input('number','text',{required:true,pattern:'[0-9]{1,7}',inputMode:'numeric'}));
 const availability=e('p',undefined,'r-wide r-message');availability.setAttribute('aria-live','polite');f.append(availability);
 const y=new Date().getMonth()>=6?new Date().getFullYear():new Date().getFullYear()-1;
 const season=field(f,'season',input('season','text',{required:true,pattern:'[0-9]{4}[–-][0-9]{2}',value:y+'–'+String(y+1).slice(-2)}));
 const cur=field(f,'currency',select('currency',['USD','CAD','EUR','GBP','ILS','AUD','JPY','CNY','INR','MXN','BRL','KRW','CHF','SEK','NOK','PLN','TRY','AED','ZAR'].map(c=>[c,c]))),budget=field(f,'budget',input('budget','number',{required:true,min:'0.01',step:'0.01',max:'10000000000'}));
 let created=null,version=0,timer;
 const identity=()=>program.value+':'+Number(number.value);
 const clearAvailability=()=>{availability.textContent='';availability.classList.remove('r-error');status.textContent='';number.setCustomValidity('')};
 async function checkAvailability(){
  const ticket=++version,key=identity(),n=number.value;
  clearAvailability();
  if(!/^[0-9]{1,7}$/.test(n)||Number(n)<1||created)return;
  try{
   const {data}=await sb.auth.getSession();if(!data.session)return;
   const q=new URLSearchParams({program:program.value,number:n});
   const res=await fetch('/api/robotics-team-availability?'+q,{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});
   if(!res.ok)return;
   const result=await res.json();
   if(ticket!==version||key!==identity()||!d.open||created)return;
   if(result.available===false){availability.textContent=duplicateTeamMessage;availability.classList.add('r-error');number.setCustomValidity(duplicateTeamMessage);}
  }catch{/* The database unique index still enforces availability on submit. */}
 }
 const search=ftcSearchBox(item=>{name.value=String(item.name).slice(0,45);number.value=String(item.team_number);clearTimeout(timer);checkAvailability();});
 searchHost.append(e('h3','Find your FTC team'),search);
 const changeProgram=()=>{searchHost.hidden=program.value!=='FTC';clearTimeout(timer);checkAvailability()};
 program.addEventListener('change',changeProgram);
 number.addEventListener('input',()=>{version++;clearAvailability();clearTimeout(timer);timer=setTimeout(checkAvailability,400)});
 number.addEventListener('blur',()=>{clearTimeout(timer);checkAvailability()});
 changeProgram();
 formActions(f,d,async()=>{
  if(Number(number.value)<1)throw Error('Invalid team number.');
  const title=program.value+' #'+Number(number.value)+' · '+name.value.trim()+' · '+season.value.replace('-','–');
  if(!parse(title)||title.length>80)throw Error('Invalid team name');
  if(!created)created=await api('trackers','POST',{name:title,currency:cur.value,entries:[]});
  version++;
  await api('trackers/'+created.id+'/budget','PATCH',{amount:Number(budget.value)});
  await refreshTeams();await loadTeam(created.id);go('setup');
 });
 const save=f.querySelector('button[type=submit]');if(save)save.textContent=t('create');
}
function editBudget(){const {d,f}=modal('budget');const amount=field(f,'budget',input('amount','number',{required:true,min:'0.01',max:'10000000000',step:'0.01',value:team.budget??''}),true);formActions(f,d,async()=>{await api(endpoint('budget'),'PATCH',{amount:Number(amount.value)});await refresh()})}
function recordForm(kind){if(!team)return;if(kind==='department'){departmentForm();return;}if(kind==='funding'){sponsorForm(null,'pledged',page==='sponsors'?effectiveScope():[team.id]);return;}const {d,f}=modal(({department:'Add department',purchase:'Purchases',request:'Approvals',reimbursement:'Reimbursements',funding:'Add sponsorship',saving:'Cost savings'})[kind]);const title=field(f,kind==='funding'?'Sponsorship or grant name':'Name',input('title','text',{required:true,maxLength:120}),true),amount=field(f,'Amount',input('amount','number',{required:true,min:kind==='department'?'0':'0.01',step:'0.01',max:'10000000000'}));let dep=null,vendor=null,when=null,notes=null,file=null,status=null;if(!['department','funding'].includes(kind))dep=field(f,'Department',select('department',[['','uncategorized'],...departmentNames().map(n=>[n,n])]));if(kind!=='department'){vendor=field(f,kind==='funding'?'Sponsor':'Vendor',input('vendor','text',{maxLength:120}));when=field(f,'Date',input('date','date',{required:true,value:date()}));notes=field(f,kind==='funding'?'Contact and follow-up notes':'Notes',Object.assign(e('textarea'),{name:'notes',maxLength:1000}),true)}if(kind==='funding')status=field(f,'Status',select('status',[['pledged','Pledged'],['received','Received']]));if(['purchase','request','reimbursement'].includes(kind))file=field(f,'Receipt',input('receipt','file',{accept:'image/png,image/jpeg,image/webp'}),true);formActions(f,d,async()=>{let receipt=null;if(file?.files?.[0]){const item=file.files[0];if(item.size>1000000||!['image/png','image/jpeg','image/webp'].includes(item.type))throw Error('Choose a PNG, JPEG or WebP image under 1 MB.');receipt=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(item)})}await api(endpoint('robotics'),'POST',{kind,title:title.value.trim(),amount:Number(amount.value),department:dep?.value||'',vendor:vendor?.value||'',date:when?.value||date(),notes:notes?.value||'',status:status?.value,receipt});await refresh()})}
function newMenu(){if(!team){createTeam();return}const {d,f}=modal('Add');d.classList.add('r-add-menu-dialog','r-polished-dialog');d.insertBefore(e('p',t('What would you like to create?'),'r-dialog-subtitle'),f);
 const menu=e('div',undefined,'r-create-menu r-wide');
 for(const [kind,label,key,description] of [['purchase','Purchases','purchases','Record a purchase'],['request','Approvals','approvals','Request spending approval'],['reimbursement','Reimbursements','reimbursements','Submit a reimbursement'],['funding','Add sponsorship','sponsors','Track sponsorship funding'],['department','Add department','teams','Set a budget and assign members'],['saving','Cost savings','reports','Record savings'],['event','Create Event','events','Schedule a team event']]){
  if(!(['funding','department','saving'].includes(kind)?manage():add()))continue;
  const n=b(label,()=>{d.close();if(kind==='event')scheduleForm(false);else recordForm(kind)}),copy=e('div');copy.append(e('strong',t(label)),e('small',t(description)));n.replaceChildren(icon(key),copy,e('span','›'));n.className='r-create-action';n.setAttribute('aria-label',t(label));menu.append(n)
 }if(allowed('manage_members')){const n=b('Invite member',()=>{d.close();void invite()}),copy=e('div');copy.append(e('strong',t('Invite member')),e('small',t('Invite a new team member')));n.replaceChildren(icon('members'),copy,e('span','›'));n.className='r-create-action';n.setAttribute('aria-label',t('Invite member'));menu.append(n)}f.append(menu,b('Close',()=>d.close()));f.lastChild.classList.add('r-wide')}
async function showReceipt(r){const data=await api(endpoint('robotics/'+r.id+'/receipt'));if(!/^data:image\/(?:png|jpeg|webp);base64,/.test(data.receipt||''))throw Error('Invalid receipt');const {d,f}=modal('Receipt'),img=e('img');img.src=data.receipt;img.alt=t('Receipt');img.style.cssText='max-width:100%;grid-column:1/-1';f.append(img,b('Close',()=>d.close()))}
/* Shared account avatars and invitations. */
function memberAvatar(m){const face=e('span',Array.from(m.name||m.displayName||'?')[0].toUpperCase(),'r-avatar r-person-avatar');if(m.photo&&m.id){const user=session?.user?.id;void (async()=>{try{const {data}=await sb.auth.getSession();if(!data.session)return;const res=await fetch('/api/profile/photo/'+encodeURIComponent(m.id)+'?v='+encodeURIComponent(m.photo),{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});if(!res.ok||user!==session?.user?.id)return;const url=URL.createObjectURL(await res.blob()),img=e('img');img.alt='';img.onload=()=>URL.revokeObjectURL(url);img.onerror=()=>URL.revokeObjectURL(url);img.src=url;face.replaceChildren(img)}catch(_){}})()}return face}
function openSharedChat(memberId){const url=new URL('/',location.origin);url.searchParams.set('roboticsChat','1');url.searchParams.set('roboticsTheme',roboticsTheme());if(team)url.searchParams.set('team',team.id);if(memberId)url.searchParams.set('member',memberId);location.assign(url.href)}
function memberDetails(m){const {d,f}=modal(m.name);f.append(memberAvatar(m),row('Role',roleName(m)),row('Username',m.username?'@'+m.username:'—'),row('Email',m.email||'—'),row('Joined',m.joinedAt||m.joined_at?new Intl.DateTimeFormat(loc(),{dateStyle:'medium'}).format(new Date(m.joinedAt||m.joined_at)):'—'));if(m.id!==session.user.id)f.append(b('Message',()=>openSharedChat(m.id),true));else f.append(b('Edit profile',()=>{d.close();go('settings')}));f.append(b('Close',()=>d.close()))}
/* UI_RELEASE: robotics-roster-v2 */
function rosterIcon(key){const paths={owner:'M3 7l4 4 5-7 5 7 4-4-2 12H5zM5 16h14',editor:'M4 17l-1 4 4-1L20 7l-3-3L4 17zm11-11 3 3',viewer:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6',link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 5 5'};if(!paths[key])return icon(key);const s=icon('more');s.firstChild.setAttribute('d',paths[key]);return s}

function memberRequestsPanel(teamId,info,badge,openRequests){
 const panel=card(),title=e('h2'),head=e('div',undefined,'r-members-requests-heading'),count=b('Join requests',openRequests),status=e('p',t('Loading requests…'),'r-note'),list=e('div',undefined,'r-members-request-list');panel.classList.add('r-members-requests');title.append(icon('members'),document.createTextNode(t('Join requests')));count.className='r-members-request-count-button';head.append(title,count);panel.append(head,status,list);let ticket=0;const who=session?.user?.id;
 panel.reloadRequests=async()=>{const version=++ticket;try{const data=await roboticsRequest();if(!panel.isConnected||session?.user?.id!==who||team?.id!==teamId||version!==ticket)return;const rows=(Array.isArray(data.requests)?data.requests:[]).filter(r=>{const key=parse(r.team_name);return r.direction==='incoming'&&r.status==='pending'&&key?.program===info.program&&Number(key.number)===Number(info.number)});badge.textContent=String(rows.length);badge.hidden=!rows.length;count.textContent=rows.length+' '+t(rows.length===1?'pending request':'pending requests')+' ›';status.textContent=rows.length?'':t('No pending join requests.');list.replaceChildren();for(const r of rows){const item=e('article',undefined,'r-members-request'),copy=e('div',undefined,'r-members-request-person'),name=r.applicant_name||t('DoWeo member'),text=e('div');text.append(e('strong',name),e('small',t('Requested to join')));copy.append(memberAvatar({name}),text);const actions=e('div',undefined,'r-actions');for(const [action,label] of [['approve','Approve'],['decline','Decline']]){const button=b(label,async()=>{for(const n of actions.querySelectorAll('button'))n.disabled=true;try{await roboticsRequest('/'+encodeURIComponent(r.id)+'/'+action,'POST',{});if(session?.user?.id!==who||team?.id!==teamId)return;void refreshNotificationBadge();await refresh()}catch(err){status.textContent=err.message;for(const n of actions.querySelectorAll('button'))n.disabled=false}},action==='approve');button.classList.add('r-request-'+action);actions.append(button)}item.append(copy,actions);list.append(item)}}catch(err){if(panel.isConnected&&version===ticket)status.textContent=err.message}};
 return panel;
}
let memberViewState={key:'',tab:'roster'};
function memberRoleLabel(role){const label=String(t(role)||'');return label.charAt(0).toLocaleUpperCase()+label.slice(1)}
function renderMembers(main){
 const info=parse(team.name),members=team.members||[],teamId=team.id,owner=session.user.id;const memberDepartments=m=>departments().filter(r=>(r.funding_meta?.member_ids||r.member_ids||[]).includes(m.id)).map(r=>r.title);
 const hero=e('section',undefined,'r-roster-hero r-members-balanced-hero'),heroCopy=e('div');heroCopy.append(e('span',info.program+' #'+info.number,'r-wide-team-tag'),e('h1',t('Team')),e('p',t('Manage your team, roles, and access.')));hero.append(heroCopy);if(allowed('manage_members'))hero.append(b('+ Add people',()=>invite(),true));main.append(hero);
 const summary=e('div',undefined,'r-member-summary r-roster-summary'),c=card();c.classList.add('r-roster-card');c.setAttribute('aria-label',t('Team roster'));const ownerAccess=team.role==='owner';
 const tools=e('div',undefined,'r-roster-tools'),searchWrap=e('div',undefined,'r-roster-search'),query=input('member-search','search',{placeholder:t('Search members...')});query.setAttribute('aria-label',t('Search members'));searchWrap.append(rosterIcon('search'),query);const filter=select('member-role',[['','All roles'],['owner',memberRoleLabel('owner')],['editor',memberRoleLabel('editor')],['viewer',memberRoleLabel('viewer')],...roleTemplates().map(r=>['custom:'+r.name,r.name])]);filter.setAttribute('aria-label',t('Role'));const depFilter=select('member-department',[['','All departments'],...departments().map(r=>[r.title,r.title]),['__unassigned','Unassigned']]);depFilter.setAttribute('aria-label',t('Department'));const filters=e('details',undefined,'r-members-filters'),filterToggle=e('summary',undefined,'r-button'),filterIcon=icon('more'),filterCount=e('span',undefined,'r-members-filter-count'),filterPanel=e('div',undefined,'r-members-filter-panel');filterIcon.firstChild.setAttribute('d','M4 7h16M4 17h16M9 4v6m6 4v6');filterToggle.append(filterIcon,e('span',t('Filters')),filterCount);filterToggle.setAttribute('aria-label',t('Filters'));const roleLabel=e('label'),depLabel=e('label');roleLabel.append(e('span',t('Role')),filter);depLabel.append(e('span',t('Department')),depFilter);filterPanel.append(roleLabel,depLabel,b('Clear filters',()=>{filter.value='';depFilter.value='';draw()}),b('Done',()=>{filters.open=false},true));filters.append(filterToggle,filterPanel);tools.append(searchWrap,filters);if(ownerAccess){const menu=e('details',undefined,'r-roster-menu r-roster-toolbar-menu'),toggle=e('summary','⋯'),choices=e('div',undefined,'r-roster-menu-panel');toggle.setAttribute('aria-label',t('More member actions'));choices.append(b('Manage roles',()=>{menu.open=false;manageRosterRoles()}),b('Import',()=>{menu.open=false;invite(true)}));menu.append(toggle,choices);tools.append(menu);filters.ontoggle=()=>{if(filters.open)menu.open=false};menu.ontoggle=()=>{if(menu.open)filters.open=false}}c.append(tools);
 const table=e('div',undefined,'r-roster-table');table.setAttribute('role','table');table.setAttribute('aria-label',t('Team roster'));const headers=e('div',undefined,'r-roster-table-head');headers.setAttribute('role','row');for(const label of ['Member','Role','Departments','Joined','Actions']){const n=e('span',t(label));n.setAttribute('role','columnheader');headers.append(n)}table.append(headers);const list=e('div',undefined,'r-roster-list');list.setAttribute('role','rowgroup');table.append(list);c.append(table);
 const draw=()=>{list.replaceChildren();const count=Number(!!filter.value)+Number(!!depFilter.value);filterCount.hidden=!count;filterCount.textContent=String(count);for(const n of summary.children)n.setAttribute('aria-pressed',String(n.dataset.role===filter.value));const rows=members.filter(m=>(!filter.value||m.role===filter.value||('custom:'+m.robotics_role)===filter.value)&&(!depFilter.value||(depFilter.value==='__unassigned'?!memberDepartments(m).length:memberDepartments(m).includes(depFilter.value)))&&[m.name,m.username,m.email,m.role,m.robotics_role,...memberDepartments(m)].join(' ').toLowerCase().includes(query.value.trim().toLowerCase()));if(!rows.length){list.append(e('p',t('No matching members'),'r-roster-empty'));return}
 for(const m of rows.sort((a,b)=>Number(b.role==='owner')-Number(a.role==='owner')||String(a.name).localeCompare(String(b.name)))){const line=e('div',undefined,'r-roster-line');line.setAttribute('role','row');const identity=e('div',undefined,'r-roster-head'),copy=e('div');copy.append(e('strong',m.name),e('small',(m.username?'@'+m.username:m.email||'')+(m.id===owner?' · '+t('You'):'')));identity.append(memberAvatar(m),copy);
 const role=e('div',undefined,'r-roster-role-cell');role.append(rosterIcon(m.role));role.dataset.role=m.role;if(team.role==='owner'&&m.role!=='owner'){const picker=select('role',roleOptions());if(m.robotics_role&&!roleTemplates().some(r=>r.name===m.robotics_role))picker.add(new Option(m.robotics_role+' (saved assignment)','custom:'+m.robotics_role));picker.value=m.robotics_role?'custom:'+m.robotics_role:roleValue(m);picker.setAttribute('aria-label',t('Role')+' · '+m.name);picker.onchange=()=>task(()=>assignRosterRole(m,picker.value));role.append(picker)}else role.append(e('span',roleName(m)));

 const actions=e('div',undefined,'r-roster-row-actions');if(m.id!==owner){const message=b('Message',()=>openSharedChat(m.id));message.replaceChildren(icon('chat'));message.setAttribute('aria-label',t('Message')+' · '+m.name);message.title=t('Message');actions.append(message)}
 const menu=e('details',undefined,'r-roster-menu'),toggle=e('summary','⋯');toggle.setAttribute('aria-label',t('Member options')+' · '+m.name);const choices=e('div',undefined,'r-roster-menu-panel'),action=(label,fn)=>b(label,()=>{menu.open=false;fn()});choices.append(action('View profile',()=>memberDetails(m)));if(m.id===owner)choices.append(action('Edit profile',()=>go('settings')));if(m.id!==owner)choices.append(action('Message',()=>openSharedChat(m.id)));if(allowed('manage_members')&&m.role!=='owner'&&m.id!==owner)choices.append(action('Remove',()=>task(async()=>{if(!confirm(t('Remove')+' '+m.name+'?'))return;await api(endpoint('members/'+encodeURIComponent(m.id)),'DELETE');await refresh()})));menu.append(toggle,choices);menu.ontoggle=()=>{if(menu.open)for(const other of list.querySelectorAll('.r-roster-menu[open]'))if(other!==menu)other.open=false};actions.append(menu);
 const assigned=e('div',undefined,'r-roster-departments');const names=memberDepartments(m);for(const name of names){const chip=e('span',undefined,'r-tag');chip.append(departmentSymbol(departmentIconKey(departments().find(r=>r.title===name))),e('span',name));assigned.append(chip)}if(!names.length)assigned.append(e('small',t('Unassigned')));const joinedValue=m.joinedAt||m.joined_at,joined=e('span',joinedValue&&Number.isFinite(Date.parse(joinedValue))?new Intl.DateTimeFormat(loc(),{dateStyle:'medium'}).format(new Date(joinedValue)):'—','r-roster-joined');for(const cell of [identity,role,assigned,joined,actions]){cell.setAttribute('role','cell');line.append(cell)}list.append(line)}};
 for(const [key,label,count,which] of [['','Total members',members.length,'teams'],['owner','Owners',members.filter(m=>m.role==='owner').length,'owner'],['editor','Editors',members.filter(m=>m.role==='editor').length,'editor'],['viewer','Viewers',members.filter(m=>m.role==='viewer').length,'viewer']]){const n=e('button',undefined,'r-card r-roster-stat');n.type='button';n.dataset.role=key;const text=e('div');text.append(e('small',t(label)),e('strong',String(count),'r-value'));n.append(rosterIcon(which),text);n.onclick=()=>{selectTab('roster');filter.value=key;draw()};summary.append(n)}query.oninput=draw;filter.onchange=draw;depFilter.onchange=draw;draw();main.append(summary);
 const tabBar=e('div',undefined,'r-members-tabs'),workspace=e('div',undefined,'r-members-workspace'),footer=e('div',undefined,'r-members-footer r-members-balanced-footer');tabBar.setAttribute('role','tablist');tabBar.setAttribute('aria-label',t('Member views'));const tabButtons=new Map();
 const depPanel=card();depPanel.classList.add('r-members-departments');depPanel.append(e('h2',t('Departments')));
 for(const record of departments()){const group=e('section',undefined,'r-members-department'),heading=e('div',undefined,'r-members-department-heading'),assigned=members.filter(m=>memberDepartments(m).includes(record.title));heading.append(departmentSymbol(departmentIconKey(record)),e('strong',record.title),e('small',String(assigned.length)+' '+t('Members')));if(manage())heading.append(b('Edit',()=>departmentForm(record)));group.append(heading);for(const m of assigned){const person=e('div',undefined,'r-members-department-person');person.append(memberAvatar(m),e('span',m.name),e('small',roleName(m)));group.append(person)}if(!assigned.length)group.append(e('p',t('No members assigned.'),'r-note'));depPanel.append(group)}
 if(!departments().length)depPanel.append(e('p',t('No departments yet.'),'r-note'));if(manage())depPanel.append(b('Add department',()=>departmentForm(),true));
 const unassigned=members.filter(m=>!memberDepartments(m).length);if(unassigned.length){const group=e('section',undefined,'r-members-department');group.append(e('strong',t('Unassigned')));for(const m of unassigned){const person=e('div',undefined,'r-members-department-person');person.append(memberAvatar(m),e('span',m.name),e('small',roleName(m)));group.append(person)}depPanel.append(group)}
 const viewKey=owner+':'+teamId;let active=memberViewState.key===viewKey?memberViewState.tab:'roster',requestPanel=null;const requestCount=e('span','0','r-members-request-count');requestCount.hidden=true;
 function selectTab(key){if(!tabButtons.has(key))key='roster';active=key;memberViewState={key:viewKey,tab:key};for(const [id,button] of tabButtons){button.setAttribute('aria-selected',String(id===key));button.tabIndex=id===key?0:-1}summary.hidden=key!=='roster';c.hidden=key!=='roster';depPanel.hidden=key!=='departments';footer.hidden=key!=='roster';if(requestPanel){(key==='requests'?workspace:footer).append(requestPanel);requestPanel.hidden=key==='departments';if(key==='requests')void requestPanel.reloadRequests()}}
 for(const [key,label,which] of [['roster','Members','teams'],['departments','Departments','operations'],...(ownerAccess?[['requests','Requests','members']]:[])]){const button=b(label,()=>selectTab(key));button.replaceChildren(key==='departments'?departmentSymbol('operations'):icon(which),e('span',t(label)));if(key==='requests')button.append(requestCount);button.setAttribute('role','tab');button.setAttribute('aria-selected',String(key==='roster'));button.tabIndex=key==='roster'?0:-1;tabButtons.set(key,button);tabBar.append(button)}
 tabBar.addEventListener('keydown',ev=>{const keys=[...tabButtons.keys()],i=keys.indexOf(active);if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const next=ev.key==='Home'?keys[0]:ev.key==='End'?keys.at(-1):keys[(i+(ev.key==='ArrowRight'?1:keys.length-1))%keys.length];selectTab(next);tabButtons.get(next).focus()});
 workspace.append(c,depPanel);main.append(tabBar,workspace,footer);
 if(allowed('manage_members')){const banner=card('Invite teammates');banner.classList.add('r-roster-invite','r-members-invite-preview');const heading=banner.querySelector('h2');heading.prepend(rosterIcon('link'));banner.append(e('p',t('Share a secure team invitation link.')));appendTeamInviteControls(banner,teamId,owner);if(ownerAccess)banner.append(b('Invite friends',()=>invite()));footer.append(banner)}
 if(ownerAccess){requestPanel=memberRequestsPanel(teamId,info,requestCount,()=>selectTab('requests'));footer.append(requestPanel)}
 selectTab(active);
 if(requestPanel&&active!=='requests')void requestPanel.reloadRequests();
}

const roboticsRoleKeys=[['add_expenses','Add expenses and edit tasks'],['edit_own_expenses','Edit own expenses'],['edit_all_expenses','Edit all expenses'],['log_payments','Log payments'],['delete_expenses','Delete expenses'],['manage_members','Invite and remove members'],['change_settings','Manage team settings, finance, dues, resources and announcements']];
function roleFlags(...keys){return Object.fromEntries(roboticsRoleKeys.map(([key])=>[key,keys.includes(key)]))}
const roleSuggestions=[{name:'Captain',permissions:roleFlags('add_expenses','edit_own_expenses','log_payments','manage_members')},{name:'Advisor',permissions:roleFlags('add_expenses','edit_own_expenses','edit_all_expenses','log_payments','delete_expenses','manage_members','change_settings')},{name:'Finance Lead',permissions:roleFlags('add_expenses','edit_own_expenses','edit_all_expenses','log_payments')},{name:'Department Lead',permissions:roleFlags('add_expenses','edit_own_expenses')},{name:'Member',permissions:roleFlags('add_expenses','edit_own_expenses')}];
function roleTemplates(){return team?.robotics_profile?.role_templates||[]}
function roleName(m){return m.role==='owner'?memberRoleLabel('owner'):m.robotics_role||memberRoleLabel(m.role)}
function roleOptions(){return [['editor',memberRoleLabel('editor')],['viewer',memberRoleLabel('viewer')],...roleTemplates().map(r=>['custom:'+r.name,r.name])]}
function roleValue(m){return m.robotics_role&&roleTemplates().some(r=>r.name===m.robotics_role)?'custom:'+m.robotics_role:m.role==='viewer'?'viewer':'editor'}
async function assignRosterRole(m,value){const id=team.id;if(value.startsWith('custom:')){const preset=roleTemplates().find(x=>x.name===value.slice(7));if(!preset)throw Error('Save this role first.');await api('trackers/'+id+'/permissions/'+encodeURIComponent(m.id),'PATCH',{role:Object.values(preset.permissions).some(Boolean)?'editor':'viewer',robotics_role:preset.name,permissions:preset.permissions})}else await api('trackers/'+id+'/members/'+encodeURIComponent(m.id)+'/role','PATCH',{role:value});await refresh()}
function manageRosterRoles(){if(!team||team.role!=='owner')return;const id=team.id,{d,f}=modal('Manage roles');d.classList.add('r-polished-dialog','r-role-dialog');const list=e('div',undefined,'r-wide r-role-template-list');let drafts=roleTemplates().map(r=>({name:r.name,permissions:{...r.permissions}}));
 f.append(e('p','Create reusable permission presets and assign them from the member roster. The owner always retains full access. Saving a preset does not change permissions already assigned; reassign it to apply changes.','r-wide r-note'),list);
 function draw(){list.replaceChildren();for(const [index,preset] of drafts.entries()){const card=e('details',undefined,'r-role-preset'),head=e('summary',preset.name||'New role'),name=input('role-name','text',{value:preset.name,maxLength:80,required:true,placeholder:'Role name'});card.append(head,name);name.setAttribute('aria-label','Role name');name.oninput=()=>{preset.name=name.value;head.textContent=name.value||'New role'};for(const [key,label] of roboticsRoleKeys){const row=e('label',undefined,'r-role-permission'),check=input('permission-'+key,'checkbox',{checked:preset.permissions[key]===true});check.onchange=()=>{preset.permissions[key]=check.checked};row.append(check,e('span',label));card.append(row)}card.append(b('Remove preset',()=>{drafts.splice(index,1);draw()}));list.append(card)}}
 const actions=e('div',undefined,'r-actions r-wide');actions.append(b('+ Custom role',()=>{if(drafts.length<30){drafts.push({name:'',permissions:roleFlags()});draw();list.lastChild.open=true}}),b('Add suggested roles',()=>{for(const r of roleSuggestions)if(!drafts.some(x=>x.name.toLowerCase()===r.name.toLowerCase())&&drafts.length<30)drafts.push({name:r.name,permissions:{...r.permissions}});draw()}));f.append(actions);draw();
 formActions(f,d,async()=>{if(team?.id!==id||team.role!=='owner')throw Error('Team changed');await api('trackers/'+id,'PATCH',{robotics_role_templates:drafts.map(x=>({name:x.name.trim(),permissions:x.permissions}))});await refresh()})}

function appendTeamInviteControls(container,id,who){
 const link=input('team-invite','text',{readOnly:true,placeholder:t('Generate a secure team invite link')}),status=e('small',undefined,'r-roster-invite-status'),actions=e('div',undefined,'r-invite-link-actions');link.setAttribute('aria-label',t('Team invite link'));status.setAttribute('role','status');let creating=false;
 const current=()=>team?.id===id&&session?.user?.id===who?team.inviteToken||'':'';
 const url=()=>current()?location.origin+'/robotics/?join='+encodeURIComponent(current()):'';
 const masked=()=>current()?location.origin+'/robotics/?join=••••••••':'';
 const copyLink=b('Copy link',async()=>{const value=url();if(!value||creating)return;try{await navigator.clipboard.writeText(value);status.textContent=t('copied')}catch(_){link.value=value;link.focus();link.select();status.textContent=t('Select and copy the link.')}});
 const createLink=b('Create link',async()=>{if(creating||team?.id!==id||session?.user?.id!==who)return;creating=true;sync();status.textContent=t('Creating link…');try{const r=await api('trackers/'+encodeURIComponent(id)+'/invite','POST',{});if(team?.id!==id||session?.user?.id!==who)return;if(!r.token)throw Error('Invite link unavailable');team.inviteToken=r.token;status.textContent=t('Invite link ready to copy.')}catch(err){status.textContent=err.message}finally{creating=false;for(const node of document.querySelectorAll('.r-roster-invite'))node.syncTeamInvite?.();sync()}},true);
 function sync(){link.value=masked();createLink.disabled=creating;copyLink.disabled=creating||!current()}
 container.syncTeamInvite=sync;link.addEventListener('blur',()=>{link.value=masked()});actions.append(createLink,copyLink);container.append(link,actions,status);sync();
}

async function invite(importMode=false){
 if(!team||!allowed('manage_members'))return;const id=team.id,who=session.user.id,{d,f,status}=modal('Add people');d.classList.add('r-invite-dialog','r-polished-dialog');f.classList.add('r-invite-form');const hero=e('div',undefined,'r-invite-hero r-wide');hero.append(icon('teams'),e('strong',parse(team.name).name),e('small',t('Share a link or invite DoWeo friends.')));f.append(hero);
 const share=card('Invite link');share.classList.add('r-wide','r-roster-invite');appendTeamInviteControls(share,id,who);f.append(share);const close=b('Close',()=>d.close());close.classList.add('r-wide');f.append(close);
 if(team.role==='owner'){const panel=card('Invite DoWeo friends'),q=input('friend-search','search',{placeholder:t('Search friends')});q.setAttribute('aria-label',t('Search friends'));const list=e('div',undefined,'r-friend-invite-list');list.textContent=t('loading');panel.append(q,list);panel.classList.add('r-wide');f.insertBefore(panel,close);try{const {data,error}=await sb.rpc('sq_list_friends');if(error)throw error;if(!d.open||team?.id!==id||session?.user?.id!==who)return;const friends=(data||[]).filter(x=>x.status==='accepted'&&!team.members.some(m=>m.id===x.user_id));const sent=new Set();let imported=null;const draw=()=>{list.replaceChildren();for(const x of friends.filter(x=>(!imported||imported.has(String(x.username||'').toLowerCase()))&&[x.display_name,x.username].join(' ').toLowerCase().includes(q.value.toLowerCase()))){const row=e('div',undefined,'r-roster-head'),copy=e('div');copy.append(e('strong',x.display_name||x.username),e('small',x.username?'@'+x.username:''));const send=b(sent.has(x.user_id)?'Invited':'Invite',async()=>{send.disabled=true;try{await api('social/invitations','POST',{trackerId:id,recipientId:x.user_id});sent.add(x.user_id);send.textContent=t('Invited')}catch(err){status.textContent=err.message;send.disabled=false}},true);send.disabled=sent.has(x.user_id);row.append(memberAvatar({name:x.display_name||x.username}),copy,send);list.append(row)}if(!list.children.length)list.append(e('p',t('No available friends. Share an invite link instead.')))};q.oninput=draw;if(importMode===true){const file=input('invite-import','file',{accept:'.csv,.txt,text/csv,text/plain'}),caption=e('p',t('Import a list of DoWeo usernames (one per line). Review matching friends and invite them individually.'));panel.insertBefore(caption,q);panel.insertBefore(file,q);file.onchange=async()=>{const selected=file.files?.[0];if(!selected)return;if(selected.size>1024*1024){status.textContent=t('Choose a file smaller than 1 MB.');return}try{const value=await selected.text();imported=new Set(value.split(/[,;\r\n]+/).map(x=>x.trim().replace(/^"|"$/g,'').replace(/^@/,'').toLowerCase()).filter(x=>x&&x!=='username'));q.value='';draw();status.textContent=friends.filter(x=>imported.has(String(x.username||'').toLowerCase())).length+' '+t('matching friends')}catch(err){status.textContent=err.message}}}draw()}catch(err){list.textContent=err.message}}
}

async function loadChat(){if(!team)return;const id=team.id;try{const rows=await api(endpoint('chat'));if(team?.id===id&&page==='chat'){chatRows=rows;render()}}catch(err){msg(err.message,true)}}
function renderChat(main){heading(main,t('Chat'));const c=card('DoWeo Chat');c.append(e('p',t('Open your shared team conversations, direct messages and pinned chats.')),b('Open chats',()=>openSharedChat(),true));main.append(c)}
async function loadProfile(){const who=session?.user?.id;try{const p=await api('profile');if(who===session?.user?.id&&page==='settings'){profile=p;render()}}catch(err){msg(err.message,true)}}
let settingsTab='profile';
function settingsSection(title,desc,key){
 const c=card(),head=e('div',undefined,'r-as-section-head'),symbol=e('span',undefined,'r-as-icon'),copy=e('div');
 symbol.append(icon(key));copy.append(e('h2',t(title)));if(desc)copy.append(e('small',t(desc)));head.append(symbol,copy);c.append(head);c.classList.add('r-as-panel');return c
}
function settingsFold(title,desc,key,content,danger=false){
 const d=e('details',undefined,'r-card r-as-fold'+(danger?' r-as-danger':'')),s=e('summary'),head=settingsSection(title,desc,key).firstChild;
 s.append(head,e('span','⌄','r-as-chevron'));d.append(s,content);content.classList.add('r-as-fold-content');return d
}
function selectSettingsTab(key){settingsTab=key;render()}
function settingsTabs(main){
 const tabs=e('nav',undefined,'r-settings-tabs r-as-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',t('Settings'));
 const choices=[['profile','Profile'],['payments','Payments'],['notifications','Notifications'],['account','Account']];
 for(const [key,label] of choices){const n=b(label,()=>selectSettingsTab(key));n.setAttribute('role','tab');n.setAttribute('aria-selected',String(settingsTab===key));n.setAttribute('aria-pressed',String(settingsTab===key));n.id='r-settings-tab-'+key;n.setAttribute('aria-controls','r-settings-content');n.tabIndex=settingsTab===key?0:-1;tabs.append(n)}
 tabs.onkeydown=ev=>{const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(ev.key))return;ev.preventDefault();const index=choices.findIndex(x=>x[0]===settingsTab),next=ev.key==='Home'?0:ev.key==='End'?3:(index+(ev.key==='ArrowRight'?1:3))%4;selectSettingsTab(choices[next][0]);document.getElementById('r-settings-tab-'+choices[next][0])?.focus()};main.append(tabs)
}
function paymentSummary(p){
 const c=settingsSection('Payment Handles','Add the ways your shared tracker members can pay you outside DoWeo.','budgets'),list=e('div',undefined,'r-as-payment-list');
 for(const [label,key,mark,cls] of [['Venmo','venmo','V','venmo'],['Cash App','cashapp','$','cashapp'],['Apple Cash','appleCash','','apple']]){
  const item=e('div',undefined,'r-as-payment-row'),brand=e('span',mark,'r-as-service r-as-'+cls);if(!mark)brand.append(icon('budgets'));item.append(brand,e('strong',label),e('span',p[key]||t('Not added')));list.append(item)
 }c.append(list,b('Manage payment handles',()=>selectSettingsTab('payments')));return c
}
function settingsPaymentForm(p){
 const c=settingsSection('Payment Accounts','Manage your saved payment handles.','budgets');
 const f=e('form',undefined,'r-form r-as-fields'),venmo=field(f,'Venmo',input('venmo','text',{value:p.venmo||''}),true),cashapp=field(f,'Cash App',input('cashapp','text',{value:p.cashapp||''}),true),apple=field(f,'Apple Cash',input('appleCash','text',{value:p.appleCash||''}),true),save=b('Save Changes',()=>{},true);save.type='submit';save.disabled=!profile;f.append(save);
 f.onsubmit=ev=>{ev.preventDefault();task(async()=>{await api('profile','PATCH',{venmo:venmo.value,cashapp:cashapp.value,appleCash:apple.value});await loadProfile();msg(t('Save'))})};c.append(f);return c
}
function settingsTeamCard(){
 const c=settingsSection('Team Management','Manage your current Robotics team.','teams');
 if(team){const identity=e('div',undefined,'r-as-team-identity');identity.append(sponsorLogo({sponsor_logo:team.robotics_profile?.logo}),e('strong',parse(team.name).name));c.append(identity);
 if(team.role==='owner'){const n=settingsLink('settings','Edit team');n.onclick=()=>editTeam(team);c.append(n)}
 if(manage()){const n=settingsLink('budgets','Edit season budget');n.onclick=editBudget;c.append(n)}
 c.append(settingsLink('members','Members'),settingsLink('budgets','Budget & Finance'))}
 c.append(settingsLink('teams','Team Info'));return c
}
const roboticsCompetitionPhotos=[{"id":"roboticsCrescendo","label":"Crescendo Arena","file":"FIRST_Robotics_Competition_(FRC)_2024_Crescendo_Playing_Field.jpg","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/FIRST_Robotics_Competition_%28FRC%29_2024_Crescendo_Playing_Field.jpg/1280px-FIRST_Robotics_Competition_%28FRC%29_2024_Crescendo_Playing_Field.jpg","author":"Dmhll","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},{"id":"roboticsDecode","label":"DECODE Competition","file":"FTC_Decode_Triple_Base_Zone_Park.webp","url":"https://upload.wikimedia.org/wikipedia/commons/8/8b/FTC_Decode_Triple_Base_Zone_Park.webp","author":"Quicklearn234132","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},{"id":"roboticsBuild","label":"Competition Robot","file":"FIRST_Robotics_robot.jpg","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/FIRST_Robotics_robot.jpg/1280px-FIRST_Robotics_robot.jpg","author":"Canoe1967","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/"}];
const roboticsLegacyBackgrounds={'r-bg-ocean':{label:'Ocean',css:'linear-gradient(120deg,#071b2b,#245472)'},'r-bg-forest':{label:'Forest',css:'linear-gradient(120deg,#071b2b,#245343)'},'r-bg-night':{label:'Night',css:'linear-gradient(120deg,#071b2b,#3c4568)'}};
function roboticsBackgrounds(){
 const items=Object.values(window.DoWeoBackdropCatalog||{}).filter(x=>x.group!=='animals');
 for(const p of roboticsCompetitionPhotos){const css='linear-gradient(180deg,#0a1b2e18,#0a1b2e88),url("'+p.url+'"),linear-gradient(135deg,#173750,#0A1B2E)';items.push({...p,group:'competition',css,preview:css,source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file)})}
 return items;
}
function roboticsThemeKey(){return 'doweo-robotics-theme'+(session?.user?.id?':'+session.user.id:'')}
function roboticsTheme(){try{const saved=localStorage.getItem(roboticsThemeKey());if(saved==='dark'||saved==='light')return saved;return session?.user?.id&&localStorage.getItem('doweo-personal-theme:'+session.user.id)==='light'?'light':'dark'}catch{return 'dark'}}
function themeSetting(){const section=e('section',undefined,'r-theme-setting'),options=e('div',undefined,'r-theme-options');section.append(e('h3',t('Theme')),e('p',t('Choose the appearance of your Robotics workspace.')),options);for(const [mode,label,symbol] of [['light','Light theme','☀'],['dark','Dark theme','☾']]){const button=b(label,()=>{try{localStorage.setItem(roboticsThemeKey(),mode);paintBackground();render()}catch(err){msg(err.message,true)}});button.replaceChildren(e('span',symbol),e('span',t(label)));button.type='button';button.setAttribute('aria-pressed',String(roboticsTheme()===mode));options.append(button)}return section}
function roboticsBgKey(){return 'doweo-robotics-bg'+(session?.user?.id?':'+session.user.id:'')}
const DEFAULT_ROBOTICS_BACKGROUND='roboticsNeutral';
function defaultRoboticsBackdrop(){
 const dark=roboticsTheme()==='dark',base=dark?'#181923':'#f6f6f9';
 const css='linear-gradient('+base+','+base+')';
 return {id:DEFAULT_ROBOTICS_BACKGROUND,label:'Default',group:'gradients',kind:'design',css,preview:css,hero:css};
}
function roboticsBgId(){return localStorage.getItem(roboticsBgKey())??localStorage.getItem('doweo-robotics-bg')??''}
function roboticsBg(id=roboticsBgId()){if(!id||id===DEFAULT_ROBOTICS_BACKGROUND)return defaultRoboticsBackdrop();return roboticsBackgrounds().find(x=>x.id===id)||roboticsLegacyBackgrounds[id]||defaultRoboticsBackdrop()}
function backgroundCredits(item){
 const line=e('small',undefined,'r-bg-credit');
 if(item?.source){const source=e('a',item.author+' · Wikimedia Commons');source.href=item.source;source.target='_blank';source.rel='noopener noreferrer';const license=e('a',item.license);license.href=item.licenseUrl;license.target='_blank';license.rel='noopener noreferrer';line.append(source,document.createTextNode(' · '),license,document.createTextNode(' · '+t('Cropped and darkened for display.')))}
 else if(item?.provider)line.textContent=item.provider;
 return line;
}
function backgroundTile(item,selected,choose){
 const tile=e('button',undefined,'r-bg-tile'),preview=e('span',undefined,'r-bg-preview'),label=e('span',t(item.label),'r-bg-label');tile.type='button';tile.dataset.preset=item.id;tile.setAttribute('aria-pressed',String(item.id===selected));preview.style.backgroundImage=item.preview||item.css||'linear-gradient(135deg,#0A1B2E,#173750)';tile.append(preview,label);tile.onclick=()=>choose(item.id);return tile
}
function openBackgroundPicker(){
 const {d,f}=modal('Choose background');d.classList.add('r-bg-dialog','r-polished-dialog');let selected=roboticsBgId(),category='all';const all=roboticsBackgrounds(),categories=[['all','All'],...(window.DoWeoBackdropCategories||[]).filter(x=>!['all','animals'].includes(x.id)).map(x=>[x.id,x.label]),['competition','Robotics & Competitions']];
 const filters=e('nav',undefined,'r-bg-filters r-wide'),grid=e('div',undefined,'r-bg-grid r-wide'),chosen=e('div',undefined,'r-bg-chosen r-wide'),actions=e('div',undefined,'r-actions r-wide');
 function draw(){
  filters.replaceChildren();for(const [id,label] of categories){const n=b(label,()=>{category=id;draw()});n.setAttribute('aria-pressed',String(id===category));filters.append(n)}
  const defaultItem=defaultRoboticsBackdrop();const options=category==='all'?[{...defaultItem,id:'',label:'Default'},...all]:all.filter(x=>x.group===category);grid.replaceChildren();
  for(const item of options)grid.append(backgroundTile(item,selected,id=>{selected=id;draw()}));
  chosen.replaceChildren(e('strong',t('Selected background')+': '+t(roboticsBg(selected)?.label||'Default')),backgroundCredits(roboticsBg(selected)));
 }
 const apply=b('Apply',()=>{try{localStorage.setItem(roboticsBgKey(),selected);d.close();paintBackground();render()}catch(err){d.querySelector('[role=status]').textContent=err.message}},true);
 actions.append(b('Close',()=>d.close()),apply);f.append(filters,grid,chosen,actions);draw();
}
function languageCard(){
 const c=settingsSection('Language','Choose your preferred DoWeo language.','settings'),f=e('div',undefined,'r-form r-as-fields');field(f,'Language',lang(),true);c.append(f);return c
}
function roboticsAppearance(){
 const current=roboticsBg(),section=e('div',undefined,'r-bg-setting'),preview=e('div',undefined,'r-bg-current-preview'),copy=e('div');preview.style.backgroundImage=current?.preview||current?.css||'linear-gradient(135deg,#0A1B2E,#173750)';copy.append(e('strong',t(current?.label||'Default')),e('small',t('Choose a background for your Robotics workspace.')));section.append(preview,copy,b('Change background',openBackgroundPicker));const wrap=e('div',undefined,'r-appearance-controls');wrap.append(e('h3',t('Background')),section,backgroundCredits(current),themeSetting());return wrap
}
function settingsPreferences(){
 const c=languageCard();if(!matchMedia('(max-width:760px)').matches)c.append(roboticsAppearance());return c
}
function settingsNotifications(){
 const c=settingsSection('Notification preferences','Preferences sync across devices.','approvals'),list=e('div',undefined,'r-as-notifications'),status=e('p',t('loading'),'r-as-muted');status.setAttribute('role','status');c.append(list,status);
 const keys=[['expenses','New expenses'],['payments','Payments and confirmations'],['messages','Group chat messages'],['mentions','Mentions in group chat'],['reminders','Due-date reminders']],who=session?.user?.id;
 api('notification-preferences').then(prefs=>{if(!c.isConnected||who!==session?.user?.id)return;status.textContent=t('Preferences synced with your account.');
 for(const [key,label] of keys){const row=e('label',undefined,'r-as-notification-row'),control=input(key,'checkbox',{checked:prefs[key]!==false});row.append(e('span',t(label)),control);list.append(row);control.onchange=async()=>{const value=control.checked;control.disabled=true;try{await api('notification-preferences','PATCH',{[key]:value});if(c.isConnected)status.textContent=t('Saved to your account.')}catch(err){control.checked=!value;status.textContent=err.message}finally{control.disabled=false}}}
 }).catch(err=>{status.textContent=err.message});return c
}
function settingsAccount(){
 const c=settingsSection('Account & security','Manage your sign-in and account security.','settings');c.append(e('p',session.user.email||'','r-as-muted'));
 const pw=settingsLink('settings','Change password');pw.onclick=()=>task(async()=>{const {error}=await sb.auth.resetPasswordForEmail(session.user.email,{redirectTo:location.origin+'/robotics/'});if(error)throw error;msg('Check your email.')});c.append(pw);
 if(profile?.photo){const n=settingsLink('members','Remove profile photo');n.onclick=()=>task(async()=>{await api('profile/photo','DELETE');await loadProfile()});c.append(n)}
 const out=settingsLink('settings','Log out');out.onclick=()=>task(()=>sb.auth.signOut());c.append(out);
 return c
}
function settingsPrivacy(){
 const c=e('div');c.append(e('p',t('Your payment handles are shared with members of your shared trackers.'),'r-as-muted'));
 for(const [label,href] of [['Privacy policy','/privacy/'],['Terms of service','/terms/']]){const a=e('a',t(label),'r-button');a.href=href;c.append(a)}
 c.append(b('Notification preferences',()=>selectSettingsTab('notifications')));return settingsFold('Privacy','Review how your information is used and shared.','settings',c)
}
function renderSettings(main){
 const title=e('div',undefined,'r-as-heading');title.append(e('h1',t('Account Settings')),e('p',t('Manage your profile, payments, privacy, and account preferences.')));main.append(title);if(matchMedia('(max-width:760px)').matches){const appearance=card('Appearance');appearance.classList.add('r-mobile-appearance');appearance.append(roboticsAppearance());main.append(appearance)}settingsTabs(main);
 const panel=e('div',undefined,'r-as-content');panel.id='r-settings-content';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','r-settings-tab-'+settingsTab);main.append(panel);
 const p=profile||{};
 if(settingsTab==='profile'){
  const grid=e('div',undefined,'r-settings-grid r-as-profile-grid'),display=p.displayName||session.user.user_metadata?.full_name||session.user.email||'',hero=card();hero.classList.add('r-as-hero','r-as-panel');
  const identity=e('div',undefined,'r-as-identity');identity.append(e('h2',display),e('small',p.username?'@'+p.username:session.user.email||''));
  const photo=input('profile-photo','file',{accept:'image/jpeg,image/png,image/webp'});photo.hidden=true;const upload=b('Change profile picture',()=>photo.click()),photoActions=e('div',undefined,'r-as-photo-actions');photoActions.append(upload,e('small',t('JPG, PNG or WebP · up to 2 MB')),photo);
  photo.onchange=()=>task(async()=>{const file=photo.files?.[0];if(!file)return;if(file.size>2*1024*1024)throw Error('Choose an image under 2 MB.');const {data}=await sb.auth.getSession();if(!data.session)throw Error('Sign in again.');const r=await fetch('/api/profile/photo',{method:'PUT',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':file.type},body:file});if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'Photo upload failed');await loadProfile()});
  hero.append(memberAvatar({id:session.user.id,name:display,photo:p.photo}),identity,photoActions);
  const personal=settingsSection('Personal Info','Your basic profile information and how others see you on DoWeo.','members'),form=e('form',undefined,'r-form r-as-fields');form.id='r-as-profile-form';
  const name=field(form,'Display name',input('name','text',{required:true,maxLength:60,value:p.displayName||''})),username=field(form,'Username',input('username','text',{maxLength:24,pattern:'[a-z0-9_]{3,24}',value:p.username||''}));username.parentElement.append(e('small',t('3–24 letters, numbers, or underscores.'),'r-as-muted'));
  const bio=field(form,'Bio',Object.assign(e('textarea'),{name:'bio',maxLength:180,value:p.bio||'',placeholder:t('A little about you (optional)')}),true),counter=e('small',bio.value.length+' / 180','r-as-counter');bio.parentElement.append(counter);bio.oninput=()=>counter.textContent=bio.value.length+' / 180';field(form,'Email',input('email','email',{readOnly:true,value:session.user.email||''}),true);
  const save=b('Save Changes',()=>{},true);save.classList.add('r-as-save');save.type='submit';save.setAttribute('form',form.id);save.disabled=!profile;hero.append(save);form.onsubmit=ev=>{ev.preventDefault();task(async()=>{const body={displayName:name.value,bio:bio.value};if(username.value.trim())body.username=username.value.trim();await api('profile','PATCH',body);await loadProfile();msg(t('Save'))})};
  if(profile)personal.append(form);else personal.append(e('p',t('loading')),b('refresh',loadProfile));
  const teamCard=settingsTeamCard(),prefs=settingsPreferences(),mode=modeCard();mode.classList.add('r-as-mode','r-as-panel');const modeHeading=settingsSection('DoWeo Experience','Choose which versions of DoWeo you use.','settings').firstChild;mode.firstChild.replaceWith(modeHeading);mode.classList.add('r-as-full');
  grid.append(hero,personal,paymentSummary(p),teamCard,prefs,mode,settingsPrivacy());panel.append(grid)
 }else if(settingsTab==='payments'){
  const grid=e('div',undefined,'r-as-two');grid.append(settingsPaymentForm(p),paymentSummary(p));panel.append(grid)
 }else if(settingsTab==='notifications'){panel.append(settingsNotifications())}
 else {panel.append(settingsAccount(),languageCard(),settingsPrivacy())}
}

/* Shared team schedules: outreach categories are stored in a namespaced description prefix. */
let scheduleRows=[],scheduleTeam=null,scheduleRequest=0,scheduleError='',scheduleLoaded=false,scheduleFilter='upcoming',outreachFilter='all',eventsSection='competitions',competitionScope='world',outreachPeriod='upcoming';
let privateEventView='list',privateEventQuery='',privateEventMonth=new Date(),privateEventDay='';
const outreachTypes=[['programs','Programs'],['recruiting','Recruiting'],['partnerships','Partnerships'],['workshops','Workshops & mentoring'],['volunteering','Volunteering'],['demonstrations','Robot demonstrations'],['fundraising','Fundraising'],['other','Other outreach']];
const marker=/^\[DoWeo Outreach: (programs|recruiting|partnerships|workshops|volunteering|demonstrations|fundraising|other)\]\n?/;
const eventType=r=>marker.exec(r.description||'')?.[1]||'';
const eventNotes=r=>String(r.description||'').replace(marker,'');
function scheduleDate(r){const o=r.robotics_options||{};if(!Number.isFinite(Date.parse(r.starts_at)))return 'Date to be confirmed';return new Intl.DateTimeFormat(loc(),o.all_day?{dateStyle:'medium',...(o.ftc_key?{timeZone:'UTC'}:{})}:{dateStyle:'medium',timeStyle:'short'}).format(new Date(r.starts_at))}
async function loadSchedule(){
 if(!team)return;const id=team.id,who=session?.user?.id,ticket=++scheduleRequest;
 if(scheduleTeam!==id){scheduleRows=[];scheduleTeam=id;scheduleError='';scheduleLoaded=false;privateEventQuery='';privateEventDay=''}
 try{const rows=await api('events?tracker_id='+encodeURIComponent(id));if(ticket!==scheduleRequest||team?.id!==id||session?.user?.id!==who)return;if(!Array.isArray(rows))throw Error('Calendar returned an invalid response. Please retry.');scheduleRows=rows;scheduleLoaded=true;scheduleError='';publishReportEvents(scheduleRows);}
 catch(err){if(ticket!==scheduleRequest||team?.id!==id||session?.user?.id!==who)return;scheduleError=err.message;}
 if((page==='overview'||(page==='events'&&eventsSection!=='competitions'))&&!dialog?.open)render();
}
function upcomingCard(){
 const c=homeSection('Upcoming Events','View all',()=>{eventsSection='team';go('events')}),upcoming=(scheduleTeam===team?.id?scheduleRows:[]).filter(r=>Date.parse(r.ends_at)>=Date.now()).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at)),events=[...upcoming.filter(r=>r.robotics_options?.ftc_key),...upcoming.filter(r=>!r.robotics_options?.ftc_key).slice(0,3)].sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));
 if(!events.length){const empty=e('div',undefined,'r-wide-empty-event');const symbol=e('span',undefined,'r-wide-empty-icon');symbol.append(icon('events'));empty.append(symbol,e('p',scheduleError?t('Unable to load events'):t('No upcoming events')));if(add())empty.append(b('Create Event',()=>scheduleForm(false)));c.append(empty);return c}
 for(const r of events){const n=scheduleRow(r,!!eventType(r)),d=new Date(r.starts_at),art=n.querySelector('.r-schedule-art'),copy=n.querySelector(':scope > div');if(copy){const details=[...copy.querySelectorAll('small')].slice(1);const labels=details.map(x=>x.textContent).filter(x=>x!=='FIRST FTC · Added to dashboard');details.forEach(x=>x.remove());if(labels.length)copy.append(e('small',labels.join(' · '),'r-overview-event-meta'))}art.replaceChildren(e('small',new Intl.DateTimeFormat(loc(),{month:'short',...(r.robotics_options?.ftc_key&&r.robotics_options?.all_day?{timeZone:'UTC'}:{})}).format(d)),e('strong',String(r.robotics_options?.ftc_key&&r.robotics_options?.all_day?d.getUTCDate():d.getDate())));art.classList.add('r-wide-date-tile');c.append(n)}return c
}
function scheduleRow(r,outreach){const n=e('button',undefined,'r-schedule-row');n.type='button';const art=e('span',undefined,'r-schedule-art'+(outreach?' r-outreach-art':''));art.append(icon(outreach?'outreach':'events'));const copy=e('div');copy.append(e('strong',r.title),e('small',scheduleDate(r)+(r.location?' · '+r.location:'')));if(outreach)copy.append(e('small',t(outreachTypes.find(x=>x[0]===eventType(r))?.[1]||'Programs')));n.append(art,copy,e('span','›','r-schedule-chevron'));const o=r.robotics_options||{};if(o.ftc_key)copy.append(e('small','FIRST FTC · Added to dashboard'));if(o.color&&o.color!=='default')n.dataset.eventColor=o.color;if(o.series_id)copy.append(e('small','Repeats · '+o.repeat));if(o.all_day)copy.append(e('small','All day'));if(o.require_rsvp)copy.append(e('small','RSVP requested'));if(!outreach&&o.category)copy.append(e('small',teamEventTypes.find(x=>x[0]===o.category)?.[1]||o.category));n.onclick=()=>scheduleDetails(r,outreach);return n}
function renderSchedule(main,outreach){

 if(outreach)eventsSection='outreach';
 const mode=eventsSection,privateMode=mode!=='competitions';
 heading(main,t('Events'),b('Subscribe to calendar',calendarSubscription),...(privateMode?[b('refresh',()=>task(loadSchedule))]:[]),...(add()?[b(mode==='outreach'?'Create Outreach Event':'Create Event',()=>{if(mode==='competitions'){eventsSection='team';scheduleFilter='upcoming';privateEventDay='';render()}scheduleForm(mode==='outreach')},true)]:[]));
 const nav=e('nav',undefined,'r-event-sections');nav.setAttribute('aria-label','Event sections');
 for(const [key,label,description,ico] of [['competitions','Competitions','Worldwide FTC events','events'],['outreach','Outreach','Community & partnerships','outreach'],['team','Team Events','Your private calendar','teams']]){
  const n=b(label,()=>{eventsSection=key;privateEventQuery='';privateEventDay='';render();if(key!=='competitions')loadSchedule()});n.className='r-event-section';const copy=e('span');copy.append(e('strong',t(label)),e('small',t(description)));n.replaceChildren(icon(ico),copy);if(mode===key)n.setAttribute('aria-current','page');nav.append(n);
 }main.append(nav);
 if(mode==='competitions'){
  const area=e('section',undefined,'r-event-workspace'),head=e('div',undefined,'r-event-workspace-head'),copy=e('div'),info=team?parse(team.name):null;
  copy.append(e('h2','FTC Competitions'),e('p','Discover scheduled FIRST Tech Challenge competitions worldwide and see their official participating teams.'));head.append(copy);
  const scope=e('div',undefined,'r-event-subtabs');const choices=[['world','Worldwide']];if(info?.program==='FTC'&&/^[1-9][0-9]{0,4}$/.test(String(info.number)))choices.push(['my','My team']);else competitionScope='world';
  for(const [key,label] of choices){const n=b(label,()=>{competitionScope=key;render()});if(competitionScope===key)n.setAttribute('aria-pressed','true');scope.append(n)}head.append(scope);area.append(head,ftcEventsPanel(competitionScope==='my'?String(info.number):'',true));main.append(area);return;
 }
 const isOutreach=mode==='outreach',area=e('section',undefined,'r-event-workspace'),head=e('div',undefined,'r-event-workspace-head'),copy=e('div');copy.append(e('h2',isOutreach?'Outreach events':'Team calendar'),e('p',isOutreach?'Plan workshops, mentoring, recruiting and community initiatives with your team.':'Manage meetings, practice, travel and other internal events.'));head.append(copy);
 const tabs=e('div',undefined,'r-event-subtabs'),active=isOutreach?outreachPeriod:scheduleFilter;
 for(const [key,label] of [['upcoming','Upcoming'],['past','Past'],['all','All']]){const n=b(label,()=>{if(isOutreach)outreachPeriod=key;else scheduleFilter=key;render()});if(active===key)n.setAttribute('aria-pressed','true');tabs.append(n)}head.append(tabs);area.append(head);
 if(isOutreach){const cat=select('outreachCategory',[['all','All categories'],...outreachTypes]);cat.value=outreachFilter;cat.setAttribute('aria-label','Outreach category');cat.onchange=()=>{outreachFilter=cat.value;render()};const filter=e('div',undefined,'r-event-category');filter.append(cat);area.append(filter)}
 const controls=e('div',undefined,'r-events-view-controls'),searchBox=input('private-event-search','search',{placeholder:'Search by name or location',value:privateEventQuery}),viewButtons=e('div',undefined,'r-event-subtabs');searchBox.setAttribute('aria-label','Search team events');
 for(const [key,label] of [['list','List'],['month','Month']]){const n=b(label,()=>{privateEventView=key;privateEventDay='';render()});n.setAttribute('aria-pressed',String(privateEventView===key));viewButtons.append(n)}
 controls.append(searchBox,viewButtons);area.append(controls);
 const c=e('section',undefined,'r-schedule-list');
 const allRows=(scheduleTeam===team?.id?scheduleRows:[]).filter(r=>isOutreach?!!eventType(r)&&(outreachFilter==='all'||eventType(r)===outreachFilter):!eventType(r));
 const matchQuery=r=>[r.title,r.location,eventNotes(r)].some(x=>String(x||'').toLocaleLowerCase().includes(privateEventQuery.trim().toLocaleLowerCase()));
 function drawPrivate(){c.replaceChildren();if(scheduleError){const error=e('div',undefined,'r-event-empty');error.append(e('p',scheduleError,'r-error'),b('Retry',()=>task(loadSchedule)));c.append(error)}else if(!scheduleLoaded){const loading=e('p','Loading team events…','r-note');loading.setAttribute('role','status');c.append(loading);return}
 const matching=allRows.filter(matchQuery);
 if(privateEventView==='month'){renderPrivateEventMonth(c,matching,isOutreach,()=>drawPrivate());return}
 
 const list=matching.filter(r=>active==='all'||(active==='past'?Date.parse(r.ends_at)<Date.now():Date.parse(r.ends_at)>=Date.now())).sort((a,b)=>active==='past'?Date.parse(b.starts_at)-Date.parse(a.starts_at):Date.parse(a.starts_at)-Date.parse(b.starts_at));
 if(!list.length&&!scheduleError){const empty=e('div',undefined,'r-event-empty');empty.append(icon(isOutreach?'outreach':'events'),e('strong',privateEventQuery?'No matching events':isOutreach?'No outreach events to show':'No team events to show'),e('p',privateEventQuery?'Try a different search.':'Create an event to keep your team organized.'));if(add()&&!privateEventQuery)empty.append(b(isOutreach?'Create Outreach Event':'Create Event',()=>scheduleForm(isOutreach),true));c.append(empty)}else for(const r of list)c.append(scheduleRow(r,isOutreach));}
 searchBox.addEventListener('input',()=>{privateEventQuery=searchBox.value;drawPrivate()});area.append(c);main.append(area);drawPrivate();
}
function renderPrivateEventMonth(host,rows,outreach,redraw){
 const month=new Date(privateEventMonth.getFullYear(),privateEventMonth.getMonth(),1),year=month.getFullYear(),m=month.getMonth(),days=new Date(year,m+1,0).getDate(),offset=month.getDay();
 const localKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 const rowDay=(r,value)=>r.robotics_options?.ftc_key&&r.robotics_options?.all_day?new Date(value).toISOString().slice(0,10):localKey(new Date(value));
 const matches=(r,key)=>Number.isFinite(Date.parse(r.starts_at))&&Number.isFinite(Date.parse(r.ends_at))&&rowDay(r,r.starts_at)<=key&&rowDay(r,Date.parse(r.ends_at)-1)>=key;
 const nav=e('div',undefined,'r-event-month-nav'),prev=b('‹',()=>{privateEventMonth=new Date(year,m-1,1);privateEventDay='';redraw()}),next=b('›',()=>{privateEventMonth=new Date(year,m+1,1);privateEventDay='';redraw()});prev.setAttribute('aria-label','Previous month');next.setAttribute('aria-label','Next month');nav.append(prev,e('strong',new Intl.DateTimeFormat(loc(),{month:'long',year:'numeric'}).format(month)),b('Today',()=>{privateEventMonth=new Date();privateEventDay=localKey(new Date());redraw()}),next);host.append(nav);
 const grid=e('div',undefined,'r-event-month-grid');for(let i=0;i<7;i++)grid.append(e('small',new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(new Date(2026,0,4+i)),'r-event-weekday'));
 for(let i=0;i<offset;i++)grid.append(e('span',undefined,'r-event-day-blank'));
 for(let i=1;i<=days;i++){const key=localKey(new Date(year,m,i)),items=rows.filter(r=>matches(r,key)),n=b(String(i),()=>{privateEventDay=key;redraw()});n.className='r-event-day';n.setAttribute('aria-label',key+' · '+items.length+' events');n.setAttribute('aria-pressed',String(privateEventDay===key));if(key===localKey(new Date()))n.classList.add('r-event-today');if(items.length)n.append(e('small',items.length+' event'+(items.length===1?'':'s')));grid.append(n)}
 host.append(grid);const list=e('div',undefined,'r-event-month-results');list.append(e('h3',privateEventDay||'Events this month'));const selected=rows.filter(r=>privateEventDay?matches(r,privateEventDay):Number.isFinite(Date.parse(r.starts_at))&&Number.isFinite(Date.parse(r.ends_at))&&rowDay(r,r.starts_at)<=localKey(new Date(year,m,days))&&rowDay(r,Date.parse(r.ends_at)-1)>=localKey(month)).sort((a,b)=>Date.parse(a.starts_at)-Date.parse(b.starts_at));if(!selected.length)list.append(e('p','No events in this selection.','r-note'));for(const r of selected)list.append(scheduleRow(r,outreach));host.append(list);
}
function toLocalInput(value){const d=new Date(value);if(!Number.isFinite(d.getTime()))return '';return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}


function attachVenueSearch(place,d){
 const wrap=e('div',undefined,'r-venue-wrap'),list=e('div',undefined,'r-venue-suggestions'),status=e('small',undefined,'r-venue-status'),credit=e('small',undefined,'r-venue-credit');
 place.before(wrap);wrap.append(place,list,status,credit);list.hidden=true;list.id='r-venue-results';list.setAttribute('role','listbox');place.setAttribute('role','combobox');place.setAttribute('aria-autocomplete','list');place.setAttribute('aria-controls',list.id);place.setAttribute('aria-expanded','false');place.autocomplete='off';place.placeholder=t('Search venue or address');status.setAttribute('aria-live','polite');
 credit.append(document.createTextNode(t('Venue suggestions use Photon')+' · '));const attribution=e('a','© OpenStreetMap contributors');attribution.href='https://www.openstreetmap.org/copyright';attribution.target='_blank';attribution.rel='noopener noreferrer';credit.append(attribution);
 let timer=null,controller=null,serial=0,options=[],active=-1;const cache=new Map();
 const close=()=>{list.hidden=true;place.setAttribute('aria-expanded','false');place.removeAttribute('aria-activedescendant');active=-1};
 const stop=()=>{clearTimeout(timer);controller?.abort();serial++;close()};
 function choose(i){const item=options[i];if(!item)return;stop();place.value=item.value;status.textContent='';place.focus()}
 function highlight(i){if(!options.length)return;active=(i+options.length)%options.length;for(const [n,el] of [...list.children].entries())el.setAttribute('aria-selected',String(n===active));place.setAttribute('aria-activedescendant',list.id+'-'+active);list.children[active]?.scrollIntoView({block:'nearest'})}
 function show(items){options=items;active=-1;list.replaceChildren();for(const [i,item] of items.entries()){const n=e('div',undefined,'r-venue-option');n.id=list.id+'-'+i;n.setAttribute('role','option');n.setAttribute('aria-selected','false');n.append(e('strong',item.name),e('small',item.address));n.addEventListener('pointerdown',ev=>ev.preventDefault());n.onclick=()=>choose(i);list.append(n)}list.hidden=!items.length;place.setAttribute('aria-expanded',String(!!items.length));status.textContent=items.length?'':t('No matches. You can enter the location manually.')}
 function results(data){const found=new Map();for(const feature of (Array.isArray(data?.features)?data.features:[]).slice(0,8)){const p=feature?.properties||{},street=[p.housenumber,p.street].filter(Boolean).join(' '),name=String(p.name||street||p.city||p.locality||''),address=[street,p.city||p.town||p.village||p.locality,p.state,p.postcode,p.country].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i&&v!==name).join(', '),value=[name,address].filter(Boolean).join(', ').slice(0,300);if(name&&value&&!found.has(value))found.set(value,{name,address,value})}return [...found.values()].slice(0,6)}
 place.addEventListener('input',()=>{stop();status.textContent='';const q=place.value.trim();if(q.length<4)return;const key=q.toLocaleLowerCase(),ticket=serial;timer=setTimeout(async()=>{if(ticket!==serial||!d.open)return;if(cache.has(key)){show(cache.get(key));return}const request=new AbortController();controller=request;const timeout=setTimeout(()=>request.abort(),8000);status.textContent=t('Searching locations…');try{const url=new URL('https://photon.komoot.io/api/');url.searchParams.set('q',q);url.searchParams.set('limit','6');const res=await fetch(url,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('Location search unavailable');const items=results(await res.json());if(ticket!==serial||!d.open)return;if(cache.size>=30)cache.delete(cache.keys().next().value);cache.set(key,items);show(items)}catch(err){if(ticket===serial&&d.open){close();status.textContent=t('Location suggestions unavailable. Enter the address manually.')}}finally{clearTimeout(timeout)}},650)});
 place.addEventListener('keydown',ev=>{if(list.hidden)return;if(ev.key==='ArrowDown'){ev.preventDefault();highlight(active+1)}else if(ev.key==='ArrowUp'){ev.preventDefault();highlight(active<0?options.length-1:active-1)}else if(ev.key==='Enter'&&active>=0){ev.preventDefault();choose(active)}else if(ev.key==='Escape'){ev.preventDefault();ev.stopPropagation();stop();status.textContent=''}});
 place.addEventListener('blur',()=>{stop();status.textContent=''});d.addEventListener('close',stop,{once:true});
}
function parseEventLocal(value){
 const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value||'');if(!m)return null;
 const [y,mo,da,hr,mi,se]=[...m.slice(1,6),m[6]||'0'].map(Number);const parsed=new Date(0);parsed.setFullYear(y,mo-1,da);parsed.setHours(hr,mi,se,0);if(parsed.getFullYear()!==y||parsed.getMonth()!==mo-1||parsed.getDate()!==da||parsed.getHours()!==hr||parsed.getMinutes()!==mi||parsed.getSeconds()!==se)return null;return parsed
}

const teamEventTypes=[['build','Build session'],['meeting','Team meeting'],['competition','Competition'],['training','Training'],['travel','Travel'],['social','Social event'],['other','Other']];
const eventColors=[['default','Default'],['mint','Mint'],['blue','Blue'],['purple','Purple'],['orange','Orange'],['red','Red']];
function eventOptionCheck(parent,label,checked=false){const l=e('label',undefined,'r-event-check'),n=input('','checkbox',{checked});l.append(n,e('span',t(label)));parent.append(l);return n}
function eventOptionFold(parent,label){const fold=e('details',undefined,'r-event-options r-wide'),summary=e('summary',t(label)),body=e('div',undefined,'r-form r-event-options-body');fold.append(summary,body);parent.append(fold);return body}
function eventOccurrenceDates(start,end,unit,step,until){
 if(!unit||unit==='none')return [];
 const limit=new Date(until+'T23:59:59');if(!Number.isFinite(+limit)||+limit<+start)throw Error('Choose a repeat end date on or after the start.');
 const result=[],shift=(base,i)=>{const d=new Date(base);if(unit==='months'){const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+i*step);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}else d.setDate(d.getDate()+i*step*(unit==='weeks'?7:1));return d};
 for(let i=1;i<=105;i++){const a=shift(start,i),z=shift(end,i);if(a>limit)break;if(i===105||+a>+start+366*86400000)throw Error('Limit recurring events to 104 additional dates within one year.');if(z<=a)throw Error('A repeated event has invalid dates.');result.push({starts_at:a.toISOString(),ends_at:z.toISOString()})}return result;
}
function scheduleForm(outreach,record=null){
 if(!team||(!record&&!add()))return;const id=team.id,{d,f}=modal(record?'Edit':outreach?'Create Outreach Event':'Create Event');d.classList.add('r-expanded-event-dialog');const opt=record?.robotics_options||{};
 const title=field(f,'Name',input('title','text',{required:true,maxLength:120,value:record?.title||''}),true);
 const type=field(f,'Category',select('category',outreach?outreachTypes:teamEventTypes),true);type.value=outreach?(eventType(record||{})||'programs'):(opt.category||'build');if(!type.value)type.selectedIndex=0;
 const dayBox=e('div',undefined,'r-wide'),allDay=eventOptionCheck(dayBox,'All-day event',!!opt.all_day);f.append(dayBox);
 const start=field(f,'Start',input('starts_at','datetime-local',{required:true,value:toLocalInput(record?.starts_at||Date.now())}));
 const end=field(f,'End',input('ends_at','datetime-local',{required:true,value:toLocalInput(record?.ends_at||Date.now()+3600000)}));
 function dayMode(){const a=start.value,z=end.value;start.type=end.type=allDay.checked?'date':'datetime-local';start.value=allDay.checked?a.slice(0,10):a.length===10?a+'T09:00':a;end.value=allDay.checked?z.slice(0,10):z.length===10?z+'T10:00':z}
 if(allDay.checked&&record){if(opt.ftc_key){start.value=new Date(record.starts_at).toISOString().slice(0,10)+'T00:00';end.value=new Date(+new Date(record.ends_at)-1).toISOString().slice(0,10)+'T00:00'}else end.value=toLocalInput(+new Date(record.ends_at)-1)}dayMode();allDay.onchange=()=>{dayMode();validateDates()};
 const dates=()=>{if(allDay.checked){const a=new Date(start.value+'T00:00:00'+(opt.ftc_key?'Z':'')),z=new Date(end.value+'T00:00:00'+(opt.ftc_key?'Z':''));if(opt.ftc_key)z.setUTCDate(z.getUTCDate()+1);else z.setDate(z.getDate()+1);return [a,z]}return [parseEventLocal(start.value),parseEventLocal(end.value)]};
 function validateDates(){const [a,z]=dates();end.setCustomValidity(a&&z&&+z<=+a?'End must be after start.':'')}
 start.addEventListener('input',validateDates);end.addEventListener('input',validateDates);start.addEventListener('change',()=>{const [a,z]=dates();if(a&&(!z||+z<=+a))end.value=allDay.checked?start.value:toLocalInput(+a+3600000);validateDates();repeatMode()});
 const repeat=field(f,'Repeat',select('repeat',[['none','Does not repeat'],['daily','Every day'],['weekly','Every week'],['biweekly','Every two weeks'],['monthly','Every month'],['custom','Custom']]),true);
 const repeatBox=e('div',undefined,'r-form r-wide r-event-repeat'),interval=field(repeatBox,'Every',input('repeat_interval','number',{min:1,max:52,value:'1'})),unit=field(repeatBox,'Unit',select('repeat_unit',[['days','Days'],['weeks','Weeks'],['months','Months']])),until=field(repeatBox,'Repeat until',input('repeat_until','date'),true);f.append(repeatBox);unit.value='weeks';
 const repeatMode=()=>{repeatBox.hidden=repeat.value==='none';until.required=!repeatBox.hidden;interval.disabled=unit.disabled=repeat.value!=='custom';interval.parentElement.hidden=unit.parentElement.hidden=repeat.value!=='custom';until.min=start.value.slice(0,10)};repeat.onchange=repeatMode;repeatMode();
 if(record){repeat.parentElement.hidden=true;repeatBox.hidden=true;until.required=false;if(opt.series_id)f.append(e('small','Editing this occurrence only; other dates stay unchanged.','r-wide'))}
 const place=field(f,'Location',input('location','text',{maxLength:300,value:record?.location||''}),true);attachVenueSearch(place,d);
 const invite=field(f,'Invite attendees',select('invite_mode',[['all','Entire team'],['departments','Specific departments'],['selected','Selected members']]),true);invite.value=opt.invite_mode||'all';
 const choices=e('div',undefined,'r-event-choices r-wide'),memberChecks=new Map(),deptChecks=new Map(),roster=team.members||[],depts=departments();
 for(const m of roster)memberChecks.set(m.id,eventOptionCheck(choices,m.name||'Member',(opt.invite_ids||[]).includes(m.id)));
 for(const dep of depts)deptChecks.set(dep.title,eventOptionCheck(choices,dep.title,(opt.departments||[]).includes(dep.title)));
 function showInvite(){choices.hidden=invite.value==='all';for(const n of memberChecks.values())n.parentElement.hidden=invite.value!=='selected';for(const n of deptChecks.values())n.parentElement.hidden=invite.value!=='departments'}invite.onchange=showInvite;f.append(choices);showInvite();if(record){invite.disabled=true;choices.hidden=true;f.append(e('small','Attendee invitations are set when an event is created.','r-wide'))}
 const desc=field(f,'Notes',Object.assign(e('textarea'),{name:'description',maxLength:1900,value:record?eventNotes(record):''}),true);
 const advanced=eventOptionFold(f,'Additional options');
 const reminder=field(advanced,'Reminder (calendar alert)',select('reminder',[[0,'None'],[15,'15 minutes before'],[30,'30 minutes before'],[60,'1 hour before'],[1440,'1 day before'],[10080,'1 week before']]),true);reminder.value=String(opt.reminder||0);advanced.append(e('small','Alerts are included when exporting to your calendar.','r-wide'));
 const requireRsvp=eventOptionCheck(advanced,'Require RSVP',!!opt.require_rsvp),attendance=eventOptionCheck(advanced,'Track attendance',!!opt.track_attendance);requireRsvp.parentElement.classList.add('r-wide');attendance.parentElement.classList.add('r-wide');
 const budget=field(advanced,'Event budget ('+currency()+')',input('event_budget','number',{min:0,max:1000000,step:'.01',value:opt.budget||'',placeholder:'0.00'}),true);
 const meeting=field(advanced,'Meeting link',input('meeting_url','url',{value:opt.meeting_url||'',placeholder:'https://',maxLength:1000}),true);
 const attachment=field(advanced,'Attachment link',input('attachment_url','url',{value:opt.attachment_url||'',placeholder:'https://',maxLength:1000}),true);
 const checklist=field(advanced,'Preparation checklist (one item per line)',Object.assign(e('textarea'),{name:'event_checklist',maxLength:4000,value:(opt.checklist||[]).map(x=>x.title).join('\n')}),true);
 const color=field(advanced,'Event color',select('event_color',eventColors),true);color.value=opt.color||'default';
 let people,hours,partners;if(outreach){const impact=eventOptionFold(f,'Outreach impact');people=field(impact,'People reached',input('people_reached','number',{min:0,max:1000000,value:opt.impact?.people||''}));hours=field(impact,'Volunteer hours',input('volunteer_hours','number',{min:0,max:1000000,step:'.25',value:opt.impact?.hours||''}));partners=field(impact,'Partner organizations',input('partners','text',{maxLength:500,value:opt.impact?.partners||''}),true)}
 formActions(f,d,async()=>{if(team?.id!==id)throw Error('Team changed.');const [a,z]=dates();if(!a||!z||!Number.isFinite(+a)||!Number.isFinite(+z)||+z<=+a)throw Error('Choose valid start and end dates.');
 const selectedDepts=[...deptChecks].filter(([,n])=>n.checked).map(([k])=>k),selectedMembers=invite.value==='departments'?depts.filter(x=>selectedDepts.includes(x.title)).flatMap(x=>x.funding_meta?.member_ids||x.member_ids||[]):[...memberChecks].filter(([,n])=>n.checked).map(([k])=>k);
 if(!record&&invite.value!=='all'&&!selectedMembers.length)throw Error('Select at least one attendee.');
 const recurrence={daily:['days',1],weekly:['weeks',1],biweekly:['weeks',2],monthly:['months',1],custom:[unit.value,Number(interval.value)]}[repeat.value]||['none',1];
 if(!record&&(!Number.isInteger(recurrence[1])||recurrence[1]<1||recurrence[1]>52))throw Error('Choose a valid repeat interval.');
 const occurrences=record?[]:eventOccurrenceDates(a,z,...recurrence,until.value);
 const options={...opt,category:type.value,all_day:allDay.checked,invite_mode:record?opt.invite_mode||'all':invite.value,invite_ids:record?opt.invite_ids||[]:selectedMembers,departments:record?opt.departments||[]:selectedDepts,reminder:Number(reminder.value),require_rsvp:requireRsvp.checked,track_attendance:attendance.checked,budget:Number(budget.value)||0,meeting_url:meeting.value.trim(),attachment_url:attachment.value.trim(),checklist:checklist.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30).map(title=>({title,done:!!opt.checklist?.find(x=>x.title===title)?.done})),color:color.value,repeat:record?opt.repeat||'none':repeat.value,impact:{people:Number(people?.value)||0,hours:Number(hours?.value)||0,partners:partners?.value||''}};
 const data={tracker_id:id,title:title.value.trim(),starts_at:a.toISOString(),ends_at:z.toISOString(),location:place.value.trim(),description:(outreach?'[DoWeo Outreach: '+type.value+']\n':'')+desc.value.trim(),robotics_options:options,...(occurrences.length?{occurrences}:{})};
 const saved=await api('events'+(record?'/'+encodeURIComponent(record.id):''),record?'PATCH':'POST',data);if(team?.id!==id)return;d.close();confirmedReportEvent(saved);await loadSchedule();});
}
function exportEventCalendar(r){
 const o=r.robotics_options||{},esc=v=>String(v||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;'),stamp=v=>new Date(v).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const day=v=>(o.ftc_key&&o.all_day?new Date(v).toISOString().slice(0,10):toLocalInput(v).slice(0,10)).replace(/-/g,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DoWeo//Robotics//EN','BEGIN:VEVENT','UID:'+r.id+'@doweo.app','DTSTAMP:'+stamp(Date.now()),o.all_day?'DTSTART;VALUE=DATE:'+day(r.starts_at):'DTSTART:'+stamp(r.starts_at),o.all_day?'DTEND;VALUE=DATE:'+day(r.ends_at):'DTEND:'+stamp(r.ends_at),'SUMMARY:'+esc(r.title),'LOCATION:'+esc(r.location),'DESCRIPTION:'+esc(eventNotes(r)+(o.meeting_url?'\n'+o.meeting_url:''))];
 if(o.reminder)lines.push('BEGIN:VALARM','TRIGGER:-PT'+Number(o.reminder)+'M','ACTION:DISPLAY','DESCRIPTION:'+esc(r.title),'END:VALARM');lines.push('END:VEVENT','END:VCALENDAR');const u=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'})),a=e('a');a.href=u;a.download='doweo-event.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function scheduleDetails(r,outreach){const {d,f}=modal(r.title),o=JSON.parse(JSON.stringify(r.robotics_options||{})),organizer=r.created_by===session?.user?.id;
 f.append(e('p',scheduleDate(r)+(o.all_day?' · All day':''),'r-wide'),e('p',r.location||'','r-wide'),e('p',eventNotes(r)||'','r-wide'));if(o.series_id)f.append(e('small','Recurring event · individual occurrence','r-wide'));if(o.budget)f.append(e('p','Event budget: '+money(o.budget),'r-wide'));if(o.require_rsvp)f.append(e('p','RSVP requested · '+(r.going_count||0)+' going','r-wide'));
 for(const [label,url] of [['Open in Maps',r.location?'https://www.openstreetmap.org/search?query='+encodeURIComponent(r.location):''],['Join meeting',o.meeting_url],['Open attachment',o.attachment_url]]){if(!url)continue;try{if(new URL(url).protocol!=='https:')continue;const link=e('a',t(label),'r-button r-wide');link.href=url;link.target='_blank';link.rel='noopener noreferrer';f.append(link)}catch{}}
 const checks=e('div',undefined,'r-event-choices r-wide');if(o.checklist?.length){checks.append(e('strong','Preparation checklist'));for(const item of o.checklist){const n=eventOptionCheck(checks,item.title,item.done);n.disabled=!organizer;n.onchange=()=>{item.done=n.checked}}f.append(checks)}
 if(o.track_attendance){const box=e('div',undefined,'r-event-choices r-wide');box.append(e('strong','Attendance'));for(const m of team.members||[]){const n=eventOptionCheck(box,m.name||'Member',(o.attendance||[]).includes(m.id));n.disabled=!organizer;n.onchange=()=>{const ids=new Set(o.attendance||[]);if(n.checked)ids.add(m.id);else ids.delete(m.id);o.attendance=[...ids]}}f.append(box)}
 if(outreach&&o.impact)f.append(e('p','Outreach impact: '+(o.impact.people||0)+' people · '+(o.impact.hours||0)+' volunteer hours'+(o.impact.partners?' · '+o.impact.partners:''),'r-wide'));
 if(o.ftc_key&&o.ftc_code&&o.ftc_season)f.append(b('View competition teams',()=>{d.close();ftcRoster({name:r.title,code:o.ftc_code,season:o.ftc_season,start:o.ftc_start||r.starts_at,end:o.ftc_end||r.ends_at,venue:r.location})}));f.append(b('Export to calendar',()=>exportEventCalendar(r)));
 if(organizer){if(o.checklist?.length||o.track_attendance)f.append(b('Save checklist / attendance',()=>task(async()=>{const saved=await api('events/'+encodeURIComponent(r.id),'PATCH',{robotics_options:o});d.close();confirmedReportEvent(saved);await loadSchedule()})));f.append(b('Edit',()=>{d.close();scheduleForm(outreach,r)}),b('Delete',()=>task(async()=>{if(!confirm('Delete this event only?'))return;await api('events/'+encodeURIComponent(r.id),'DELETE');d.close();confirmedReportEvent(null,r.id);await loadSchedule()})))}else{const response=select('rsvp',[['','RSVP'],['going','Going'],['maybe','Maybe'],['declined','Declined']]);response.value=r.my_rsvp||'';f.append(response,b('Save',()=>task(async()=>{if(!response.value)return;await api('events/'+encodeURIComponent(r.id)+'/rsvp','POST',{status:response.value});d.close();await loadSchedule()})))}f.append(b('Close',()=>d.close()))}

function settingsLink(key,label){const n=e('button',undefined,'r-settings-link');n.type='button';n.append(icon(key),e('span',t(label)),e('span','›'));n.onclick=()=>go(key);return n}
function roboticsFeedbackButton(sidebar=false){
 const n=e('button',undefined,sidebar?'r-nav-item':'r-settings-link');n.type='button';n.append(icon('chat'),e('span',t('Send feedback')));if(!sidebar)n.append(e('span','›'));n.title=t('Send feedback');n.setAttribute('aria-label',t('Send feedback'));n.setAttribute('aria-haspopup','dialog');n.onclick=()=>openRoboticsFeedback();return n
}
function openRoboticsFeedback(){
 if(!session)return;
 const owner=session.user.id,sourcePage=String(page||'overview').replace(/[^a-z0-9-]/gi,'').slice(0,60);
 const {d,f,status}=modal('Help improve DoWeo Robotics');d.classList.add('r-robotics-feedback');
 const intro=e('p',t('Tell us what works, what needs fixing, or what your team would like next.'),'r-wide r-note');f.append(intro);
 const category=field(f,'Feedback type',select('feedback-type',[['bug','Report a bug'],['idea','Suggest a feature'],['rating','Rate DoWeo Robotics']]),true);
 const rating=field(f,'Your rating',select('feedback-rating',[['','Choose a rating'],['5','★★★★★ — Excellent'],['4','★★★★ — Good'],['3','★★★ — Okay'],['2','★★ — Needs improvement'],['1','★ — Poor']]),true);
 const subject=field(f,'Subject',input('feedback-subject','text',{required:true,minLength:3,maxLength:120,placeholder:t('A short description')}),true);
 const details=field(f,'Details',Object.assign(e('textarea'),{name:'feedback-details',required:true,minLength:3,maxLength:2000,rows:5,placeholder:t('What happened, or how can we improve?')}),true);
 const count=e('small','0 / 2000','r-note');details.parentElement.append(count);details.oninput=()=>{count.textContent=details.value.length+' / 2000'};
 const privacy=e('p',t('Feedback goes privately to DoWeo support with your account email and the current page. Please do not include passwords, payment information, or other private details.'),'r-wide r-note');f.append(privacy);
 function updateCategory(){const active=category.value==='rating';rating.parentElement.hidden=!active;rating.disabled=!active;rating.required=active;if(!active)rating.value='';subject.placeholder=t(category.value==='bug'?'What is broken?':category.value==='idea'?'What should we add?':'Summarize your experience');details.placeholder=t(category.value==='bug'?'What did you expect, and what happened instead?':category.value==='idea'?'How would this help your team?':'What worked well, and what could be better?')}
 category.onchange=updateCategory;updateCategory();rating.parentElement.style.display='none';category.addEventListener('change',()=>{rating.parentElement.style.display=category.value==='rating'?'':'none'});
 const actions=e('div',undefined,'r-wide r-actions'),cancel=b('Close',()=>d.close()),send=b('Send feedback',()=>{},true);send.type='submit';send.disabled=true;actions.append(cancel,send);f.append(actions);
 let busy=false,saved=false;status.textContent=t('Checking feedback availability…');
 const check=async()=>{send.disabled=true;try{const ready=await api('beta-feedback');if(!d.open||saved)return;if(ready.ready===true){status.textContent='';send.disabled=false}else{status.replaceChildren(e('span',t('Feedback is temporarily unavailable. ')));const mail=e('a','help.doweo@gmail.com');mail.href='mailto:help.doweo@gmail.com';status.append(mail)}}catch(err){if(d.open){status.replaceChildren(e('span',t('Could not connect to feedback. ')),b('Retry',check))}}};
 f.onsubmit=async ev=>{ev.preventDefault();if(busy||saved||send.disabled||!f.reportValidity())return;if(owner!==session?.user?.id){d.close();return}if(subject.value.trim().length<3||details.value.trim().length<3){status.textContent=t('Please enter a subject and details.');return}busy=true;send.disabled=true;cancel.disabled=true;status.textContent=t('Sending feedback…');try{const response=await api('beta-feedback','POST',{category:category.value,title:subject.value.trim(),details:details.value.trim(),rating:category.value==='rating'?Number(rating.value):null,page_path:'/robotics/#'+sourcePage,device_info:matchMedia('(max-width:760px)').matches?'Mobile':'Desktop'});if(!d.open)return;if(response.ok!==true){if(response.error&&response.error.includes('saved')){saved=true;status.textContent=response.error;return}throw Error(response.error||'Feedback could not be confirmed.')}saved=true;f.replaceChildren(e('p',t('Thank you for helping improve DoWeo Robotics!'),'r-wide'),b('Close',()=>d.close(),true));status.textContent=response.notice||t('Your feedback was saved.')}catch(err){if(d.open)status.textContent=err.message||t('Could not send feedback. Please try again.')}finally{busy=false;send.disabled=saved;cancel.disabled=false}};
 d.addEventListener('cancel',ev=>{if(busy)ev.preventDefault()});void check();
}
function renderMore(main){
 const groups=[['Workspace',[['sponsors','Sponsorships'],['tasks','Tasks'],['members','Team'],['events','Events']]],['Account',[['notifications','Notifications'],['settings','Settings']]]];
 for(const [title,items] of groups){const c=card(title);c.classList.add('r-settings-links','r-mobile-more-group');for(const [key,label] of items)c.append(settingsLink(key,label));if(title==='Workspace')c.append(b('Directory',openFtcDirectory));if(title==='Account'){if(matchMedia('(max-width:760px)').matches)c.append(themeSetting());if(preferred()==='both')c.append(dualSwitch());c.append(roboticsFeedbackButton(),b('Log out',()=>task(()=>sb.auth.signOut())))}main.append(c)}
}

function paintBackground(){const dark=roboticsTheme()==='dark';document.body.classList.toggle('r-theme-dark',dark);const darkSheet=document.getElementById('r-dark-theme-stylesheet');if(darkSheet)darkSheet.media=dark?'all':'not all';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#181923':'#f6f6f9');document.body.classList.remove('r-bg-ocean','r-bg-forest','r-bg-night');const item=session?roboticsBg():null;document.body.classList.toggle('r-bg-custom',!!item);document.body.classList.toggle('r-bg-selected',!!item?.css&&item.id!==DEFAULT_ROBOTICS_BACKGROUND);if(item?.id===DEFAULT_ROBOTICS_BACKGROUND)document.body.style.setProperty('--r-workspace-bg',item.css);else if(item?.css)document.body.style.setProperty('--r-workspace-bg',(dark?'linear-gradient(180deg,rgba(10,27,46,.26),rgba(10,27,46,.48)), ':'linear-gradient(180deg,rgba(245,242,235,.36),rgba(245,242,235,.56)), ')+item.css);else document.body.style.removeProperty('--r-workspace-bg')}
function renderDesktopAuth(){app.replaceChildren();const header=e('header',undefined,'r-header'),nav=e('nav',undefined,'r-nav');nav.append(lang(),b('main',()=>location.assign('/')));header.append(brand(),nav);const main=e('main',undefined,'r-main'),hero=e('section',undefined,'r-hero'),copy=e('div');copy.append(e('div','FTC · FRC · FLL','r-eyebrow'),e('h1',t('headline')),e('p',t('intro')));const c=e('section',undefined,'r-card r-auth'),f=e('form',undefined,'r-form');c.append(e('h2',t(authView==='signup'?'Create account':authView==='reset'?'Change password':'Sign in')));let name=null,mode=null;if(authView==='signup'){name=field(f,'Display name',input('name','text',{required:true,maxLength:60}));mode=experienceChoices(f,'robotics');}const email=field(f,'Email',input('email','email',{required:true,autocomplete:'email'}));let password=null;if(authView!=='reset')password=field(f,'Password',input('password','password',{required:true,minLength:6,autocomplete:authView==='signup'?'new-password':'current-password'}));const submit=b(authView==='signup'?'Create account':authView==='reset'?'Send':'Sign in',()=>{},true);submit.type='submit';f.append(submit);const status=e('p',notice,'r-message');status.id='r-status';status.setAttribute('role','status');f.onsubmit=async ev=>{ev.preventDefault();submit.disabled=true;const done=beginLoading();try{let response;if(authView==='signup'&&!mode.value)throw Error(t('selectExperience'));if(authView==='signup')response=await sb.auth.signUp({email:email.value,password:password.value,options:{data:{full_name:name.value,doweo_experience:mode.value},emailRedirectTo:location.origin+(mode.value==='personal'?'/?setup=1':'/robotics/')}});else if(authView==='reset')response=await sb.auth.resetPasswordForEmail(email.value,{redirectTo:location.origin+'/robotics/'});else response=await sb.auth.signInWithPassword({email:email.value,password:password.value});if(response.error)throw response.error;if(authView!=='login')msg('Check your email.')}catch(err){msg(err.message,true)}finally{submit.disabled=false;done()}};c.append(f,b('Continue with Google',()=>task(async()=>{const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/robotics/'}});if(error)throw error})),b(authView==='signup'?'Sign in':'Create account',()=>{authView=authView==='signup'?'login':'signup';renderAuth()}),b(authView==='reset'?'Sign in':'Change password',()=>{authView=authView==='reset'?'login':'reset';renderAuth()}),status);hero.append(copy,c);main.append(hero);app.append(header,main)}
let mobileAuthMode='robotics',mobileAuthWelcome=true;
function mobileModeChoices(form,initial){
 const group=e('fieldset',undefined,'r-mobile-mode-choices r-wide'),choices=[['personal','Personal','Manage expenses and personal trackers.','members'],['robotics','Robotics','Manage your team, budget, events and projects.','teams'],['both','Both','Use Personal and Robotics together.','overview']];group.append(e('legend',t('Choose your mode')));const inputs=[];
 for(const [key,label,description,ico] of choices){const row=e('label',undefined,'r-mobile-mode-option'),control=input('experience-mode','radio',{value:key,checked:initial===key}),symbol=e('span',undefined,'r-mobile-mode-icon'),copy=e('span',undefined,'r-mobile-mode-copy');symbol.append(icon(ico));copy.append(e('strong',t(label)),e('small',t(description)));row.append(control,symbol,copy,e('span','›','r-mobile-mode-arrow'));group.append(row);inputs.push(control)}
 form.append(group);return {get value(){return inputs.find(x=>x.checked)?.value||'robotics'}}
}
function renderAuth(){if(!matchMedia('(max-width:760px)').matches){renderDesktopAuth();return}renderMobileAuth()}
function renderMobileAuth(){
 app.replaceChildren();const main=e('main',undefined,'r-mobile-auth'),head=e('header',undefined,'r-mobile-auth-head'),card=e('section',undefined,'r-mobile-auth-card'),status=e('p',notice,'r-message');status.id='r-status';status.setAttribute('role','status');
 const switchView=view=>{authView=view;mobileAuthWelcome=false;notice='';renderAuth();scrollTo(0,0)};
 if(!mobileAuthWelcome){const back=b('‹',()=>{mobileAuthWelcome=true;notice='';renderAuth()});back.className='r-button r-mobile-auth-back';back.setAttribute('aria-label','Back');head.append(back)}
 head.append(brand());main.append(head,card);
 if(mobileAuthWelcome){card.append(e('h1',t('Welcome to DoWeo Robotics')),e('p',t('Manage team budgets, sponsors and tasks.')));const art=e('div',undefined,'r-mobile-auth-wave');art.setAttribute('aria-hidden','true');card.append(art);const f=e('div',undefined,'r-mobile-auth-mode');const mode=mobileModeChoices(f,mobileAuthMode);card.append(f,b('Continue',()=>{mobileAuthMode=mode.value;switchView('signup')},true),b('Already have an account? Sign in',()=>{mobileAuthMode=mode.value;switchView('login')}),status);app.append(main);return}
 const signup=authView==='signup',reset=authView==='reset';card.append(e('h1',t(signup?'Create Account':reset?'Reset password':'Sign In')),e('p',t(signup?'Set up your DoWeo account to get started.':reset?'Enter your email to receive a password reset link.':'Welcome back! Sign in to your DoWeo account.')));
 const form=e('form',undefined,'r-form r-mobile-auth-form');let name=null,mode=null;if(signup){name=field(form,'Display name',input('name','text',{required:true,maxLength:60,autocomplete:'name',placeholder:'Enter your full name'}),true)}
 const email=field(form,'Email',input('email','email',{required:true,autocomplete:'email',placeholder:'Enter your email'}),true);let password=null;
 if(!reset){password=field(form,'Password',input('password','password',{required:true,minLength:6,autocomplete:signup?'new-password':'current-password',placeholder:signup?'Create a password':'Enter your password'}),true);const holder=e('div',undefined,'r-mobile-password');password.before(holder);const show=b('Show',()=>{const reveal=password.type==='password';password.type=reveal?'text':'password';show.textContent=t(reveal?'Hide':'Show');show.setAttribute('aria-pressed',String(reveal))});show.setAttribute('aria-label','Toggle password visibility');holder.append(password,show);if(!signup){const forgot=b('Forgot password?',()=>switchView('reset'));forgot.classList.add('r-mobile-auth-link');form.append(forgot)}}
 if(signup){const selected=e('div',undefined,'r-mobile-auth-selection');selected.append(e('span',t('Experience')),e('strong',t(mobileAuthMode==='both'?'Both':mobileAuthMode==='personal'?'Personal':'Robotics')),b('Change',()=>{mobileAuthWelcome=true;renderAuth()}));form.append(selected);mode={value:mobileAuthMode}}
 const submit=b(signup?'Create Account':reset?'Send reset link':'Continue',()=>{},true);submit.type='submit';form.append(submit);form.onsubmit=async ev=>{ev.preventDefault();submit.disabled=true;const done=beginLoading();try{let response;if(signup)response=await sb.auth.signUp({email:email.value,password:password.value,options:{data:{full_name:name.value,doweo_experience:mode.value},emailRedirectTo:location.origin+(mode.value==='personal'?'/?setup=1':'/robotics/')}});else if(reset)response=await sb.auth.resetPasswordForEmail(email.value,{redirectTo:location.origin+'/robotics/'});else response=await sb.auth.signInWithPassword({email:email.value,password:password.value});if(response.error)throw response.error;if(signup||reset)msg('Check your email.')}catch(err){msg(err.message,true)}finally{submit.disabled=false;done()}};
 card.append(form);
 if(!reset){const divider=e('div',t('Or sign in with'),'r-mobile-auth-divider'),google=b('Continue with Google',()=>task(async()=>{const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+'/robotics/'}});if(error)throw error}));google.classList.add('r-mobile-google');const g=e('span','G','r-mobile-google-mark');g.setAttribute('aria-hidden','true');google.prepend(g);card.append(divider,google)}
 card.append(b(signup||reset?'Already have an account? Sign in':'Don’t have an account? Create account',()=>switchView(signup||reset?'login':'signup')),status);const foot=e('div',undefined,'r-mobile-auth-foot');foot.append(lang(),b('main',()=>location.assign('/')));main.append(foot);app.append(main)
}

async function recovery(){const {d,f}=modal('Change password');const password=field(f,'Password',input('password','password',{required:true,minLength:8}),true);formActions(f,d,async()=>{const {error}=await sb.auth.updateUser({password:password.value});if(error)throw error;msg('Password updated.')})}
async function onSession(next){const old=session?.user?.id,oldMode=preferred();session=next;paintBackground();if(old===next?.user?.id&&old){if(oldMode!==preferred()&&page!=='settings'&&!app.querySelector('.dw-mode-choices'))render();return;}if(dialog?.open)dialog.close();seq++;scheduleRequest++;scheduleRows=[];scheduleTeam=null;scheduleError='';resetSponsors();settingsTab='profile';sponsorScope=[];sponsorTab='summary';team=null;teams=[];records=[];permissions=null;profile=null;chatRows=[];notice='';roboticsNotificationCount=0;roboticsNotificationUser='';roboticsNotificationSeq++;if(!next){renderAuth();return}if(authView==='signup'&&preferred()==='personal'&&!inviteToken){location.replace('/?setup=1');return}app.replaceChildren();loadingNode.classList.add('r-loading-startup');const done=beginLoading(true);try{let join=inviteToken;try{if(join)sessionStorage.setItem('doweo-robotics-invite',join);else join=sessionStorage.getItem('doweo-robotics-invite')}catch(_){}if(join){try{const joined=await api('join/'+encodeURIComponent(join),'POST',{});sessionStorage.removeItem('doweo-robotics-invite');if(joined?.id)localStorage.setItem(teamKey(),joined.id)}catch(err){msg(err.message,true)}}const created=Date.parse(next.user.created_at||'');if(!next.user.user_metadata?.doweo_experience&&next.user.app_metadata?.provider==='google'&&Date.now()-created>=0&&Date.now()-created<86400000&&!location.hash.includes('type=recovery')){chooseFirstExperience();return}await load();void refreshNotificationBadge()}catch(err){render();msg(err.message,true)}finally{done()}}
if(inviteToken)try{sessionStorage.setItem('doweo-robotics-invite',inviteToken)}catch(_){}
document.addEventListener('doweo:languagechange',()=>{document.documentElement.dir=['he','ar'].includes(loc())?'rtl':'ltr';if(!dialog?.open)render()});
window.addEventListener('popstate',()=>{if(!session)return;const route=new URL(location.href),id=route.searchParams.get('team');if(id&&id!==team?.id&&teams.some(x=>x.id===id)){task(async()=>{await loadTeam(id,false);go(route.hash.slice(1),true)})}else{const raw=route.hash.slice(1),next=canonicalRoute(raw);taskMine=raw==='my-work';page=routes.includes(next)||next==='more'?next:'overview';if(raw!==page){route.hash=page;history.replaceState({},'',route)}render();if(['overview','events'].includes(page)&&team)loadSchedule();if(page==='chat')loadChat();if(page==='settings')loadProfile()}});
showLoading();
paintBackground();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
sb.auth.onAuthStateChange((event,next)=>{setTimeout(async()=>{await onSession(next);if(event==='PASSWORD_RECOVERY')recovery()},0)});
try{const {data,error}=await sb.auth.getSession();if(error)throw error;await onSession(data.session)}catch(err){renderAuth();msg(err.message,true)}finally{finishBoot()}

function renderReports(main){main.classList.add('r-finance-page');heading(main,t('Analytics & Reports'),b('Export CSV',exportCSV,true),...(manage()?[b('Cost savings',()=>recordForm('saving'))]:[]));const s=stats(),g=e('div',undefined,'r-grid r-reference-finance-metrics');g.append(financeMetric('spent',money(s.spent),'purchases'),financeMetric('Funding received',money(s.funding),'sponsors',true),financeMetric('Cost savings',money(total('saving')),'reports'));main.append(financeTabs('reports'),g);const layout=e('div',undefined,'r-finance-overview');const flow=homeCashFlow();flow.querySelector('.r-text-link')?.remove();layout.append(flow,breakdown());main.append(layout,departmentCard());const c=homeSection('Cost savings');c.classList.add('r-finance-panel');const rows=records.filter(r=>r.kind==='saving');c.append(rows.length?recordTable(rows):financeEmpty('reports','No cost savings yet','Record savings from reused parts and other cost reductions.','Add cost savings',manage()?()=>recordForm('saving'):null));main.append(c)}

function exportCSV(){const quote=x=>'"'+String(x??'').replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';const rows=[['Type','Title','Department','Amount','Currency','Status','Date','Vendor','Notes'],...records.map(r=>[r.kind,r.title,r.department,r.amount,currency(),r.status,r.date,r.vendor,r.notes])];const blob=new Blob([rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=e('a');a.href=url;a.download='doweo-robotics-finance.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}


/* Official FIRST FTC team and competition directory, separate from private workspaces. */
async function ftcRequest(params){
 const {data}=await sb.auth.getSession();if(!data.session)throw Error('Sign in first.');
 const query=new URLSearchParams(params);
 const res=await fetch('/api/ftc-directory?'+query,{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});
 let value;
 try{value=await res.json()}catch{throw Error('FTC directory returned an unexpected response (HTTP '+res.status+').');}
 if(!res.ok)throw Error(typeof value?.error==='string'?value.error:'FTC directory unavailable (HTTP '+res.status+').');
 if(!value||typeof value!=='object')throw Error('FTC directory returned invalid data.');return value;
}
function ftcAttribution(){
 const line=e('small','', 'r-ftc-credit'),a=e('a','FIRST FTC Events API');a.href='https://ftc-events.firstinspires.org/services/API';a.target='_blank';a.rel='noopener noreferrer';line.append(document.createTextNode('Official team and event data: '),a);return line;
}
function ftcTeamRow(item,choose){
 const n=e('button',undefined,'r-ftc-row');n.type='button';
 n.append(e('span','#'+item.team_number,'r-ftc-number'),e('strong',item.name),e('span','›'));n.onclick=()=>choose(item);return n;
}
function ftcSearchBox(choose){
 const panel=e('section',undefined,'r-ftc-search'),q=input('ftcSearch','search',{placeholder:'Search team name or number',maxLength:80}),status=e('p','Type at least two characters.','r-ftc-status'),list=e('div',undefined,'r-ftc-list');status.setAttribute('role','status');panel.append(q,status,list,ftcAttribution());let timer,version=0;
 async function search(live=false){const id=++version,term=q.value.trim();list.replaceChildren();if(term.length<2){status.textContent='Type at least two characters.';return}status.textContent='Searching…';try{const data=await ftcRequest({mode:'search',q:term,live:live?'1':'0'});if(id!==version||!panel.isConnected)return;status.textContent=data.teams.length?'Select an official FTC team.':'No indexed teams match. Try an exact team number.';for(const item of data.teams)list.append(ftcTeamRow(item,choose));if(/^#?[1-9][0-9]{0,4}$/.test(term)&&!data.teams.some(x=>String(x.team_number)===term.replace('#','')))list.append(b('Look up exact number',()=>search(true)));}catch(err){if(id===version)status.textContent=err.message}}
 q.addEventListener('input',()=>{version++;clearTimeout(timer);timer=setTimeout(()=>search(),350)});q.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();clearTimeout(timer);search(true)}});
 return panel;
}
function attachFtcAutocomplete(f,name,number,program){
 const panel=e('div',undefined,'r-ftc-autocomplete r-wide'),status=e('small','Search official FTC teams by name or number.','r-ftc-status'),list=e('div',undefined,'r-ftc-list');status.setAttribute('role','status');panel.append(status,list,ftcAttribution());f.append(panel);let version=0,timer;
 const selectItem=item=>{name.value=item.name.slice(0,name.maxLength>0?name.maxLength:160);number.value=String(item.team_number);version++;list.replaceChildren();status.textContent='Selected official FTC team #'+item.team_number+'.'};
 async function run(field,live=false){const id=++version,q=field.value.trim();list.replaceChildren();if(program.value!=='FTC'||q.length<2)return;status.textContent='Searching FTC teams…';try{const data=await ftcRequest({mode:'search',q,live:live?'1':'0'});if(id!==version||!panel.isConnected)return;status.textContent=data.teams.length?'Select your team to fill in its name and number.':'No indexed matches. You can still enter your team manually.';for(const item of data.teams)list.append(ftcTeamRow(item,selectItem));if(field===number&&/^[1-9][0-9]{0,4}$/.test(q)&&!data.teams.some(x=>String(x.team_number)===q))list.append(b('Look up exact number',()=>run(number,true)));}catch(err){if(id===version)status.textContent=err.message+' Manual entry is still available.'}}
 for(const field of [name,number])field.addEventListener('input',()=>{version++;clearTimeout(timer);timer=setTimeout(()=>run(field),350)});
 program.addEventListener('change',()=>{version++;clearTimeout(timer);panel.hidden=program.value!=='FTC';list.replaceChildren()});
}

function publicTeamStyles(){
 if(document.getElementById('r-public-team-style'))return;
 const css=e('style');css.id='r-public-team-style';css.textContent=
 '.r-dialog.r-public-team-dialog{width:min(760px,calc(100vw - 24px))!important;max-width:760px!important;max-height:calc(100dvh - 24px);overflow:auto!important;padding:24px!important;color:var(--rp-ink,inherit)}'+
 '.r-public-team-dialog .r-form{display:block!important}.r-public-team-dialog .r-profile-banner{background:#102b40;color:#f3f8fc;min-height:105px;display:grid;align-content:center;text-align:center;gap:6px;border-radius:12px;padding:16px;margin:10px 0 18px}.r-profile-banner strong{font-size:20px}.r-profile-banner small{color:#abc6d7}'+
 '.r-public-team-dialog .r-profile-identity{display:flex;align-items:center;gap:14px;margin:14px 0}.r-profile-avatar{width:64px;height:64px;border-radius:12px;display:grid;place-items:center;background:#173750;color:#60f1ad;font-weight:800;font-size:22px;flex:none}.r-profile-identity h3{margin:0;font-size:22px}.r-profile-identity small{display:block;margin-top:5px}.r-profile-status{color:var(--rp-link,#60f1ad);font-size:13px}'+
 '.r-profile-facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;gap:8px;margin:22px 0}.r-profile-facts strong,.r-profile-facts small{display:block;overflow-wrap:anywhere}.r-profile-facts strong{font-size:16px;margin-bottom:5px}.r-profile-facts small{opacity:.72}'+
 '.r-profile-tabs{display:flex;gap:4px;border-top:1px solid var(--rp-line,#567080);border-bottom:1px solid var(--rp-line,#567080);overflow-x:auto;scrollbar-width:thin;margin:8px 0 18px}.r-profile-tabs button{flex:1;white-space:nowrap;border:0;background:none;color:inherit;padding:12px 8px;font:inherit;cursor:pointer;border-bottom:2px solid transparent}.r-profile-tabs button[aria-selected=true]{border-bottom-color:var(--rp-accent,#60f1ad);font-weight:700}'+
 '.r-profile-pane{min-height:130px;display:grid;gap:12px;align-content:start}.r-profile-pane h3,.r-profile-pane p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.r-profile-link,.r-profile-award{display:flex;align-items:center;gap:10px;justify-content:space-between;border-bottom:1px solid var(--rp-line,#567080);padding:12px 0;color:inherit;text-decoration:none;overflow-wrap:anywhere}.r-profile-award div{display:grid;gap:4px}.r-profile-award small{opacity:.72}.r-profile-tags{display:flex;gap:8px;flex-wrap:wrap}.r-profile-tags span{border:1px solid var(--rp-line,#567080);border-radius:8px;padding:6px 10px;font-size:13px}.r-profile-editor{display:grid;gap:12px}.r-profile-editor label{display:grid;gap:5px}.r-profile-editor input:not([type=checkbox]),.r-profile-editor textarea{width:100%;box-sizing:border-box}.r-profile-editor textarea{min-height:68px}.r-profile-editor label:has(input[type=checkbox]){display:flex;align-items:center;gap:8px}.r-profile-footer{display:flex;gap:8px;justify-content:flex-end;margin-top:20px;flex-wrap:wrap}.r-public-team-dialog .r-ftc-credit{display:block;margin-top:14px}.r-profile-empty{opacity:.72}'+
 '@media(max-width:600px){.r-dialog.r-public-team-dialog{padding:16px!important}.r-profile-banner{min-height:85px!important}.r-profile-identity h3{font-size:19px}.r-profile-facts strong{font-size:14px}.r-profile-tabs button{font-size:13px;padding:10px 6px}}';
 document.head.append(css);
}
const publicSocialNames={instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',website:'Team website',github:'GitHub'};
function publicSocialLinks(host,links){
 let count=0;
 for(const [key,label] of Object.entries(publicSocialNames)){
  const raw=links?.[key];if(!raw)continue;
  let url;try{url=new URL(raw);if(url.protocol!=='https:'||url.username||url.password)continue}catch{continue}
  const a=e('a',undefined,'r-profile-link');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.append(e('strong',label),e('span',url.hostname+' ↗'));host.append(a);count++;
 }
 if(!count)host.append(e('p','No official team links have been added.','r-profile-empty'));
}
function ftcTeamDetails(item){
 publicTeamStyles();const number=String(item.team_number),{d,f}=modal('Team profile');d.classList.add('r-public-team-dialog','r-polished-dialog');
 const banner=e('div',undefined,'r-profile-banner');banner.append(e('strong',item.name.toUpperCase()),e('small','FIRST Tech Challenge'));
 const identity=e('div',undefined,'r-profile-identity'),avatar=e('div',item.name.split(/\s+/).slice(0,3).map(w=>w[0]).join('').toUpperCase().slice(0,3)||'FTC','r-profile-avatar'),copy=e('div'),name=e('h3',item.name),meta=e('small','FTC #'+number),availability=e('small','','r-profile-status');copy.append(name,meta,availability);identity.append(avatar,copy);
 const facts=e('div',undefined,'r-profile-facts'),tabs=e('div',undefined,'r-profile-tabs'),pane=e('section',undefined,'r-profile-pane');tabs.setAttribute('role','tablist');pane.setAttribute('role','tabpanel');const footer=e('div',undefined,'r-profile-footer');footer.append(b('Back to Directory',openFtcDirectory),b('Close',()=>d.close()));
 let detail=null,profile=null,current='Overview',loadVersion=0,selectedSeason=null;
 function drawFacts(){facts.replaceChildren();for(const [value,label] of [['FTC','Program'],[detail?.region||detail?.state||'—','Region'],[detail?.country||'—','Country']]){const cell=e('div');cell.append(e('strong',value),e('small',label));facts.append(cell)}}
 function draw(tab){current=tab;const version=++loadVersion;for(const n of tabs.children)n.setAttribute('aria-selected',String(n.textContent===tab));pane.replaceChildren();
  if(tab==='Overview'){pane.append(e('h3','About our team'),e('p',profile?.bio||'This FTC team has not published a biography yet.','r-profile-empty'));if(profile?.interests){pane.append(e('h3','Collaboration interests'));const tags=e('div',undefined,'r-profile-tags');for(const x of profile.interests.split(',').map(x=>x.trim()).filter(Boolean))tags.append(e('span',x));pane.append(tags)}if(profile?.collaboration)pane.append(b('Team collaboration contacts',()=>draw('Contact'),true));}
  else if(tab==='Projects'){pane.append(e('h3','Team projects'),e('p',profile?.projects||'No projects published yet.','r-profile-empty'));}
  else if(tab==='Socials'||tab==='Contact'){pane.append(e('h3',tab==='Socials'?'Team socials':'Official team contact links'));if(tab==='Contact')pane.append(e('p','Use the team’s published organization channels. No individual member contacts are shown.','r-profile-empty'));publicSocialLinks(pane,{website:detail?.website,...profile?.links});}
  else if(tab==='Competitions'){pane.append(ftcEventsPanel(number));}
  else if(tab==='Awards'){
   const bar=e('div',undefined,'r-actions'),status=e('p','Loading official season awards…','r-profile-empty'),list=e('div');pane.append(bar,status,list);
   if(!selectedSeason){status.textContent='Loading the official season…';return}
   const picker=select('awardSeason',Array.from({length:Math.max(1,selectedSeason-2019+1)},(_,i)=>[String(selectedSeason-i),String(selectedSeason-i)+'–'+String(selectedSeason-i+1).slice(-2)]));picker.setAttribute('aria-label','Award season');picker.value=String(selectedSeason);bar.append(picker);
   let queryVersion=0;async function awards(){const id=++queryVersion;status.textContent='Loading official season awards…';list.replaceChildren();try{const data=await ftcRequest({mode:'awards',number,season:picker.value});if(!d.open||version!==loadVersion||id!==queryVersion)return;status.textContent=data.awards.length?data.awards.length+' published team awards · Updated '+new Date(data.syncedAt).toLocaleDateString():'No team awards published for this season yet.';for(const award of data.awards){const row=e('div',undefined,'r-profile-award'),info=e('div');info.append(e('strong',award.name),e('small',[award.event,award.date?.slice(0,10)].filter(Boolean).join(' · ')));row.append(info);list.append(row)}}catch(err){if(d.open&&version===loadVersion&&id===queryVersion){status.textContent=err.message;list.append(b('Retry',awards))}}}picker.onchange=awards;awards();
  }
 }
 for(const tab of ['Overview','Projects','Awards','Socials','Contact','Competitions']){const btn=b(tab,()=>draw(tab));btn.setAttribute('role','tab');tabs.append(btn)}
 f.append(banner,identity,facts,tabs,pane,ftcAttribution(),footer);drawFacts();draw(current);
 ftcRequest({mode:'profile',number}).then(data=>{if(!d.open)return;detail=data.team;profile=data.profile;selectedSeason=data.season;name.textContent=detail.name;banner.firstElementChild.textContent=detail.name.toUpperCase();meta.textContent=['FTC #'+number,[detail.city,detail.state,detail.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ');availability.textContent=profile?.collaboration?'Open to collaboration':'';drawFacts();draw(current)}).catch(err=>{if(!d.open)return;availability.textContent='Official profile unavailable: '+err.message;});
}
function editPublicTeam(x){
 const info=parse(x.name);if(!info||info.program!=='FTC')return;
 publicTeamStyles();const {d,f,status}=modal('Edit public team profile');d.classList.add('r-public-team-dialog','r-polished-dialog');
 const editor=e('div',undefined,'r-profile-editor');f.append(e('p','Publish only official team information and team-managed links. Private finances, member details, and tasks are never included.','r-note'),editor);
 const publish=field(editor,'Visible to other signed-in DoWeo users',input('publish','checkbox'),true),collab=field(editor,'Open to collaboration',input('collab','checkbox'),true);
 const bio=field(editor,'About the team',Object.assign(e('textarea'),{maxLength:500}),true),interests=field(editor,'Collaboration interests (comma-separated)',input('interests','text',{maxLength:240}),true),projects=field(editor,'Projects and highlights',Object.assign(e('textarea'),{maxLength:1000}),true);
 const fields={};for(const [key,label] of Object.entries(publicSocialNames))fields[key]=field(editor,label+' (official HTTPS link)',input(key,'url',{maxLength:500,placeholder:'https://'}),true);
 const footer=e('div',undefined,'r-profile-footer'),save=b('Save public profile',async()=>{save.disabled=true;status.textContent='Saving…';try{if(!f.reportValidity())return;await api('ftc-directory?mode=publish-profile&number='+encodeURIComponent(info.number),'POST',{trackerId:x.id,published:publish.checked,collaboration:collab.checked,bio:bio.value,interests:interests.value,projects:projects.value,links:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]))});if(d.open)status.textContent=publish.checked?'Public profile saved.':'Profile hidden from other teams.'}catch(err){if(d.open)status.textContent=err.message}finally{save.disabled=false}},true);save.disabled=true;footer.append(b('Close',()=>d.close()),save);f.append(footer);
 status.textContent='Loading profile…';ftcRequest({mode:'profile',number:String(info.number)}).then(data=>{if(!d.open)return;const p=data.editable||{};publish.checked=p.published===true;collab.checked=p.collaboration===true;bio.value=p.bio||'';interests.value=p.interests||'';projects.value=p.projects||'';for(const [k,v] of Object.entries(fields))v.value=p.links?.[k]||'';status.textContent='';save.disabled=false}).catch(err=>{if(d.open)status.textContent=err.message});
}
function ftcRoster(event){
 const {d,f}=modal(event.name);const list=e('div',undefined,'r-ftc-list r-wide'),status=e('p','Loading published roster…','r-wide r-ftc-status'),actions=e('div',undefined,'r-actions r-wide');let page=1,max=1;
 const trackerId=team?.id,who=session?.user?.id,key=event.season+':'+String(event.code).toUpperCase(),saveArea=e('div',undefined,'r-wide'),saveStatus=e('small','','r-ftc-status');saveStatus.setAttribute('role','status');const saved=()=>scheduleTeam===trackerId&&scheduleRows.some(r=>r.robotics_options?.ftc_key===key);const save=b('Add to team calendar',async()=>{if(team?.id!==trackerId||session?.user?.id!==who||save.disabled)return;save.disabled=true;saveStatus.textContent='Saving to team calendar…';try{await api('events/import-ftc','POST',{tracker_id:trackerId,season:event.season,code:event.code});if(team?.id!==trackerId||session?.user?.id!==who)return;await loadSchedule();if(d.open){save.textContent='Added to team calendar';saveStatus.textContent='Saved in Team Events. This does not register your team with FIRST.'}}catch(err){if(d.open){save.disabled=false;saveStatus.textContent=err.message}}},true);save.style.width='100%';function syncSaved(){if(d.open&&saved()){save.disabled=true;save.textContent='Added to team calendar';saveStatus.textContent='Already in your team calendar.'}}if(trackerId&&add()&&event.season&&event.start){saveArea.append(save,saveStatus);syncSaved();if(!saved())void loadSchedule().then(syncSaved)}
 f.append(e('p',[event.code,event.start?.slice(0,10)||'Date TBD',event.city,event.state,event.country,event.venue].filter(Boolean).join(' · '),'r-wide'),saveArea,e('p','Official team roster when available; registration may change before the event.','r-wide'),status,list,actions,ftcAttribution());
 async function load(){list.replaceChildren();status.textContent='Loading published roster…';actions.replaceChildren(b('Close',()=>d.close()));try{const data=await ftcRequest({mode:'roster',code:event.code,page:String(page)});if(!d.open)return;max=data.pageTotal;status.textContent=data.teams.length?'Published participating teams · Page '+page+' of '+max:'No participating teams have been published yet.';for(const item of data.teams){list.append(ftcTeamRow(item,ftcTeamDetails))}if(page>1)actions.prepend(b('Previous',()=>{page--;load()}));if(page<max)actions.prepend(b('Next',()=>{page++;load()}));}catch(err){if(d.open){status.textContent=err.message;actions.prepend(b('Retry',load))}}}load();
}
function ftcEventsPanel(number='',full=false){
 const panel=e('section',undefined,'r-ftc-events'+(full?' r-ftc-full':'')),filters=e('div',undefined,'r-ftc-filters'),query=input('ftcEventSearch','search',{placeholder:'Search event, code, city or country',maxLength:80}),scope=select('ftcScope',[['all','All season'],['upcoming','Upcoming'],['past','Past'],['undated','Date TBD']]),country=select('ftcCountry',[['','All countries']]),region=select('ftcRegion',[['','All regions']]),type=select('ftcType',[['','All event types']]),status=e('p','Loading competitions…','r-ftc-status'),list=e('div',undefined,'r-ftc-list'),pages=e('div',undefined,'r-actions');let p=1,timer,version=0;
 for(const [field,label] of [[query,'Search competitions'],[scope,'Time period'],[country,'Country'],[region,'Region'],[type,'Event type']])field.setAttribute('aria-label',label);
 status.setAttribute('role','status');filters.append(query,scope,country,region,type);panel.append(filters,status,list,pages,ftcAttribution());
 function options(field,values,label){const selected=field.value;const entries=[...new Set([...(values||[]),...(selected?[selected]:[])])].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}));field.replaceChildren(new Option(label,''),...entries.map(v=>new Option(v,v)));field.value=selected}
 async function load(){const id=++version;status.textContent='Loading competitions…';list.replaceChildren();pages.replaceChildren();try{
  const data=await ftcRequest({mode:'events',number,q:query.value,scope:scope.value,country:country.value,region:region.value,type:type.value,page:String(p)});
  if(id!==version||!panel.isConnected)return;
  options(country,data.countries,'All countries');options(region,data.regions,'All regions');options(type,data.types,'All event types');
  const count=data.worldwideCounts||data.seasonCounts;status.textContent=(data.total?data.total.toLocaleString()+' matching events':'No events match your filters.')+' · '+data.season+'–'+String(data.season+1).slice(-2)+' season'+(count?' · '+count.all.toLocaleString()+' worldwide · '+count.upcoming.toLocaleString()+' upcoming':'');
  for(const event of data.events){const row=e('button',undefined,'r-ftc-row r-ftc-event-row');row.type='button';const date=e('span',undefined,'r-ftc-event-date'),start=event.start?.slice(0,10)||'';date.append(e('strong',start.slice(8,10)||'—'),e('small',start?new Date(start+'T12:00:00Z').toLocaleDateString(loc(),{month:'short',timeZone:'UTC'}):'TBD'));const copy=e('div',undefined,'r-ftc-event-copy');const location=[event.city,event.state,event.country].filter(Boolean).join(', ');copy.append(e('strong',event.name),e('small',[location||event.region,event.venue].filter(Boolean).join(' · ')),e('small',[event.type,event.code,start&&event.end?.slice(0,10)!==start?start+' – '+event.end?.slice(0,10):start].filter(Boolean).join(' · ')));row.append(date,copy,e('span','View teams ›','r-ftc-roster-link'));row.onclick=()=>ftcRoster({...event,season:data.season});const tile=e('article',undefined,'r-mobile-ftc-card');tile.append(row);if(team&&add()&&event.start){const action=b('Add to team calendar',()=>ftcRoster({...event,season:data.season}),true);action.classList.add('r-mobile-ftc-add');tile.append(action)}list.append(tile)}
  if(p>1)pages.append(b('Previous',()=>{p--;load()}));if(data.total)pages.append(e('small','Page '+p+' of '+Math.ceil(data.total/30)));if(p*30<data.total)pages.append(b('Next',()=>{p++;load()}));
 }catch(err){if(id===version&&panel.isConnected){status.textContent=err.message;const link=e('a','Browse official FIRST events');link.href='https://ftc-events.firstinspires.org/';link.target='_blank';link.rel='noopener noreferrer';list.append(b('Retry',()=>load()),link)}}}
 query.addEventListener('input',()=>{version++;clearTimeout(timer);timer=setTimeout(()=>{p=1;load()},350)});for(const control of [scope,country,region,type])control.addEventListener('change',()=>{clearTimeout(timer);p=1;load()});queueMicrotask(load);return panel;
}
function openFtcDirectory(){
 const {d,f}=modal('FTC Team Directory');d.classList.add('r-polished-dialog');const box=ftcSearchBox(ftcTeamDetails);box.classList.add('r-wide');f.append(box);const actions=e('div',undefined,'r-actions r-wide');actions.append(b('Close',()=>d.close()));f.append(actions);
}
function openFtcCompetitions(){
 const {d,f}=modal('FTC Competitions');d.classList.add('r-polished-dialog');const info=team?parse(team.name):null,tabs=e('div',undefined,'r-ftc-filters r-wide'),host=e('div',undefined,'r-wide');function show(number){host.replaceChildren(ftcEventsPanel(number))}tabs.append(b('All competitions',()=>show('')));if(info?.program==='FTC'&&/^[1-9][0-9]{0,4}$/.test(String(info.number)))tabs.append(b('My team',()=>show(String(info.number))));f.append(tabs,host);show('');const actions=e('div',undefined,'r-actions r-wide');actions.append(b('Close',()=>d.close()));f.append(actions);
}

function renderTeamSetup(main){
 heading(main,'Team setup',b('Team overview',()=>go('overview')));if(!manage()){main.append(e('p','Team manager access required.'));return}
 const steps=[['Set your season budget','Choose a spending limit for the season.',Number(team.budget)>0,'budgets'],['Create departments','Organize your team into working groups.',departmentNames().length>0,'budgets'],['Invite team members','Bring your teammates into DoWeo.',(team.members||[]).length>1,'members'],['Configure roles','Create custom roles and permissions.',roleTemplates().length>0,'members'],['Review sponsorship tiers','Review donation levels and sponsor benefits.',null,'sponsors'],['Organize competition tasks','Assign preparation work on the task board.',null,'tasks']];
 const host=e('section',undefined,'r-card r-launch-panel');main.append(host);
 const id=team.id,who=session.user.id;function draw(){host.replaceChildren();const done=steps.filter(x=>x[2]===true).length;host.append(e('h2','Get your team ready'),e('p',done+' of '+steps.length+' setup steps completed','r-note'));const p=e('progress');p.max=steps.length;p.value=done;host.append(p);for(const [title,desc,ok,route] of steps){const row=e('div',undefined,'r-launch-row'),copy=e('div');copy.append(e('strong',title),e('small',desc));row.append(e('span',ok===true?'✓':'○','r-launch-check'),copy,b(ok===true?'Review':'Set up',()=>go(route)));host.append(row)}}
 steps[4][2]=!!team.robotics_profile?.sponsor_tiers;draw();
}
