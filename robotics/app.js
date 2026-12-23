import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
const sb=createClient('https://pajrdqarszbnrlstoyly.supabase.co','sb_publishable_iyr6Jv8Xa4FjmkQNANtVUA_xaguZX5q');
// Eligibility is a self-reported age screen, not identity or parental-consent verification.
const LEGAL_VERSION = '2026-12-22';
const AGE_BLOCK_KEY = 'doweo-signup-age-blocked';
function signupAgeBlocked(){try{return sessionStorage.getItem(AGE_BLOCK_KEY)==='1'}catch{return false}}
let ageBlockedHere=false;
function signupEligibility(ageValue, accepted){
 if(ageBlockedHere||signupAgeBlocked())throw Error('Registration is unavailable. Contact help@doweo.app if you need assistance.');
 const value=String(ageValue??'').trim(),age=Number(value);
 if(!/^\d{1,3}$/.test(value)||!Number.isInteger(age)||age<0||age>120)throw Error('Enter your age in years.');
 if(age<13){ageBlockedHere=true;try{sessionStorage.setItem(AGE_BLOCK_KEY,'1')}catch{};throw Error('Registration is unavailable. Contact help@doweo.app if you need assistance.');}
 if(!accepted)throw Error('Please review and accept the Terms of Service and Privacy Policy, and confirm any required guardian permission.');
 return {doweo_age_band:age<18?'13-17':'18+',doweo_legal_version:LEGAL_VERSION,doweo_legal_accepted:true};
}

const app=document.getElementById('r-app'), loc=()=>window.DoWeoI18n?.resolve(window)||'en';
const roboticsPublicPage=app.querySelector('#dw-robotics-public-home');
function roboticsPublicEligible(){
 const params=new URLSearchParams(location.search),target=location.hash.slice(1);
 // Saved team/workspace links are ordinary entry points for guests. Keep their
 // destinations intact for post-login routing, but skip invitations and auth callbacks.
 const workspaceTarget=!target||routes.includes(target)||['more','my-work','attendance','competition-prep',...Object.keys(retiredRoutes)].includes(target);
 return !!roboticsPublicPage&&!pendingRobotInvite()&&workspaceTarget&&[...params.keys()].every(k=>k.startsWith('utm_')||['v','gclid','fbclid','team','ftcTeam','search','teamOnboarding'].includes(k));
}
async function signOutRobotics(){
 const previous=authView;
 authView=roboticsPublicEligible()?'landing':'login';
 try{const {error}=await sb.auth.signOut();if(error)throw error}
 catch(err){authView=previous;throw err}
}
function openRoboticsPublicAuth(view){
 authView=view;notice='';renderAuth();app.scrollTop=0;window.scrollTo(0,0);
 const target=app.querySelector(view==='landing'?'[data-lp-auth]':'.ra26-card h2');
 if(target){if(view!=='landing')target.tabIndex=-1;target.focus({preventScroll:true})}
}
function renderRoboticsPublic(){
 if(!roboticsPublicPage)return false;
 app.append(roboticsPublicPage);
 const art=roboticsPublicPage.querySelector('.lp-device-art'),plane=art.querySelector('.lp-device-plane');
 const size=()=>{const width=art.getBoundingClientRect().width;if(width>0)plane.style.setProperty('--dw-device-scale',String(width/1706))};
 size();
 if(!roboticsPublicPage.dataset.wired){
  roboticsPublicPage.dataset.wired='1';
  if(typeof ResizeObserver==='function')new ResizeObserver(size).observe(art);else addEventListener('resize',size);
  roboticsPublicPage.addEventListener('click',ev=>{
   const auth=ev.target.closest('[data-lp-auth]');if(auth){openRoboticsPublicAuth(auth.dataset.lpAuth);return}
   const section=ev.target.closest('[data-lp-section]');if(section)document.getElementById(section.dataset.lpSection)?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
 }
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#0a1b2e');
 return true;
}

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
let publicProfileTeamId='',publicProfileEditing=false;
const publicSocialNames={instagram:'Instagram',tiktok:'TikTok',youtube:'YouTube',website:'Team website',github:'GitHub'};
const routes=['public-profile','setup','overview','teams','budgets','allocations','purchases','approvals','reimbursements','reimbursement-approvals','dues','sponsors','reports','members','chat','events','settings','notifications','tasks','resources','announcements'];
// Retired records remain in existing team-scoped storage; no destructive migration.
const retiredRoutes={inbox:'notifications',impact:'events',portfolio:'reports'};
let taskMine=false;
const teamRoutes=['members','resources','announcements','setup'];
function canonicalRoute(next){if(next==='attendance'||next==='competition-prep')return 'events';return retiredRoutes[next]||(next==='my-work'?'tasks':next==='outreach'?'events':next)}
const labels={setup:'Team setup',overview:'Overview','my-work':'My Work',teams:'teams','public-profile':'Public Profile',budgets:'budget',purchases:'Purchases',approvals:'Workflow',reimbursements:'Reimbursements',dues:'Team Dues',sponsors:'Sponsorships',reports:'Analytics & Reports',members:'Members',chat:'Chat',settings:'Settings',notifications:'Notifications',events:'Events',outreach:'Outreach',tasks:'Tasks',impact:'Outreach & Impact',portfolio:'Reports & Portfolio',resources:'Documents',announcements:'Announcements',inbox:'Inbox',more:'More'};
const iconPaths={'sidebar-directory':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c-2.5 2.5-3.5 5.5-3.5 9s1 6.5 3.5 9c2.5-2.5 3.5-5.5 3.5-9S14.5 5.5 12 3z','sidebar-feedback':'M4 4h16v12h-9l-5 4v-4H4zM12 7v4m0 2h.01','sidebar-switch':'M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4','sidebar-settings':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM9.5 3h5l.6 2.5 2 .9 2.3-1.3 2.5 4.3-1.9 1.8v2.2l1.9 1.8-2.5 4.3-2.3-1.3-2 .9-.6 2.5h-5L9 19l-2-.9-2.3 1.3-2.5-4.3 1.9-1.8v-2.2L2.2 9.3 4.7 5 7 6.3l2-.9z','my-work':'M5 4h14v16H5zM8 9l2 2 4-4M8 15h8',setup:'M4 4h16v16H4zM7 12l3 3 7-7',tasks:'M3 6h2m3 0h13M3 12h2m3 0h13M3 18h2m3 0h13',impact:'M3 10v4h4l11 5V5L7 10H3m4 4 2 6h3l-2-5',portfolio:'M3 3v18h18M7 16v-5m5 5V6m5 10v-8',resources:'M3 5h7l2 3h9v12H3z',announcements:'M3 10v4h4l11 5V5L7 10H3m4 4 2 6h3l-2-5',inbox:'M3 5h18v14H3zM3 6l9 7 9-7',events:'M3 5h18v16H3zM3 9h18M7 3v4m10-4v4',outreach:'M3 10v4h4l11 5V5L7 10H3m4 4 2 6h3l-2-5',overview:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',teams:'M16 21v-3a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v3M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m10 11v-3a4 4 0 0 0-3-4m0-12a4 4 0 0 1 0 8',budgets:'M3 5h18v14H3zM3 9h18m-6 5h3',purchases:'M3 4h3l3 12h10l3-9H7m3 13h.01M19 20h.01',approvals:'M5 4h14v17H5zM9 12l2 2 4-4M9 4V2h6v2',reimbursements:'M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6m-6 4h6',sponsors:'M3 8l4-4 5 4 5-4 4 4-9 12z',reports:'M3 3v18h18M7 16v-5m5 5V6m5 10v-8',members:'M3 4h18v16H3zM7 9a2 2 0 1 0 4 0 2 2 0 0 0-4 0m-1 7a3 3 0 0 1 6 0m3-7h3m-3 4h3',chat:'M4 4h16v12h-9l-5 4v-4H4z',settings:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2',more:'M4 6h16M4 12h16M4 18h16'};
Object.assign(iconPaths,{'social-instagram':'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM17.5 6.5h.01','social-tiktok':'M14 3v13a4 4 0 1 1-4-4M14 3c0 4 2 6 6 6','social-youtube':'M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM10 9l5 3-5 3z','social-github':'M8 20c-4 1-4-2-6-2m14 4v-4a3 3 0 0 0-1-2c4-.5 6-2 6-6 0-2-1-3-2-4 0-1 0-2-1-3l-4 2a10 10 0 0 0-4 0L6 3C5 4 5 5 5 6 4 7 3 8 3 10c0 4 2 5.5 6 6a3 3 0 0 0-1 2v4','social-website':'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z'});
Object.assign(iconPaths,{
 'account-security':'M12 3l8 3v6c0 5-5 8-8 10-3-2-8-5-8-10V6l8-3zM9 12l2 2 4-4',
 'password-key':'M15.5 14a5.5 5.5 0 1 0-5.5-5.5L3 15.5V21h5v-3h3v-3l1-1',
 'photo-remove':'M14 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8M7 9a2 2 0 1 0 4 0 2 2 0 0 0-4 0M3 18l5-5 5 5 3-3M17 17l4 4m0-4-4 4',
 'logout':'M10 17l5-5-5-5m5 5H3M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5',
 'language-globe':'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z',
 'privacy-lock':'M5 10h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM7 10V7a5 5 0 0 1 10 0v3M12 14v3'
});
function icon(key){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');p.setAttribute('d',iconPaths[key]||iconPaths.more);s.append(p);return s}
let session=null,teams=[],team=null,records=[],permissions=null,page='overview',busy=false,seq=0,notice='',authView='login',search='',dialog=null,chatRows=[],profile=null;
const query=new URLSearchParams(location.search), inviteToken=query.get('join');
const robotInvitePattern=/^[a-f0-9]{36}$/i;
let invitationPreview=null,invitationLookup=null,invitationError='',invitationConsumed=false;
function pendingRobotInvite(){if(invitationConsumed)return '';let token=inviteToken||'';try{token=token||sessionStorage.getItem('doweo-robotics-invite')||''}catch{}return token}
function clearRobotInvite(){invitationConsumed=true;try{sessionStorage.removeItem('doweo-robotics-invite')}catch{}const url=new URL(location.href);url.searchParams.delete('join');history.replaceState(history.state,'',url)}
function roboticsAuthRedirect(){const url=new URL('/robotics/',location.origin),token=pendingRobotInvite();if(robotInvitePattern.test(token))url.searchParams.set('join',token);return url.href}
async function resolveRobotInvite(){
 const token=pendingRobotInvite();if(!token)return null;if(invitationLookup)return invitationLookup;
 invitationLookup=(async()=>{if(!robotInvitePattern.test(token)){invitationError='This invitation link is invalid. Ask your team for a new one.';return null}
 try{const res=await fetch('/api/invite-preview/'+encodeURIComponent(token),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});const data=await res.json();if(!res.ok){invitationError=res.status===404?'This invitation is no longer valid. Ask your team for a new link.':'Unable to verify the invitation. Please reload and try again.';return null}
 if(data.mode!=='robotics'&&!parse(data.name)){invitationError='This link is for a Personal tracker, not a robotics team.';return null}
 const info=parse(data.name);invitationPreview={name:data.teamName||info?.name||data.name,program:data.program||info?.program,number:data.teamNumber||info?.number};return invitationPreview
 }catch{invitationError='Unable to verify the invitation. Please reload and try again.';return null}})();return invitationLookup
}
if(pendingRobotInvite())authView='signup';else if(query.get('auth')==='signup')authView='signup';else if(roboticsPublicEligible())authView='landing';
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
const brand=()=>{const n=e('a',undefined,'r-brand');n.href='/robotics/';n.setAttribute('aria-label','DoWeo Robotics');n.title='DoWeo Robotics';const img=e('img');img.src='/robotics/brand.svg?v=2';img.alt='';n.append(img,e('span','DoWeo Robotics'));return n};
function lang(){const i=window.DoWeoI18n,s=e('select',undefined,'r-language');s.setAttribute('aria-label',i?.t(loc(),'language')||'Language');if(i){for(const code of ['auto',...i.SUPPORTED])s.add(new Option(code==='auto'?i.t(loc(),'auto'):i.NAMES[code],code));s.value=i.read(window)||'auto';s.onchange=()=>i.set(window,s.value)}return s}
function msg(text,error=false){notice=text;const s=document.getElementById('r-status');if(s){s.textContent=text;s.classList.toggle('r-error',error)}}
// Recover expired access tokens once, sharing the refresh across parallel requests.
let roboticsRefresh=null,workspaceLoadFailure='';
const sessionRejected=(response,value)=>response.status===401&&(value?.code==='AUTH_SESSION_INVALID'||['Session expired. Please log in.','Session expired','Please log in first.','Sign in required'].includes(value?.error));
const invalidRefresh=error=>[400,401,403].includes(error?.status)||['session_not_found','refresh_token_not_found','refresh_token_already_used','invalid_grant','bad_jwt'].includes(error?.code);
async function endRejectedSession(owner,token){
 if(session?.user?.id!==owner||session.access_token!==token)return;
 authView='login';
 // Only clear this device's invalid session; do not revoke other devices.
 try{await sb.auth.signOut({scope:'local'})}catch{}
 if(session?.user?.id===owner&&session.access_token===token)await onSession(null);
 if(!session){authView='login';msg('Your session expired. Sign in again to reconnect to your teams.',true)}
}
async function renewRoboticsSession(owner,rejected){
 if(session?.user?.id!==owner)throw Error('Account changed. Sign in again.');
 if(roboticsRefresh?.owner===owner)return roboticsRefresh.promise;
 const promise=(async()=>{
  const current=await sb.auth.getSession();
  if(session?.user?.id!==owner)throw Error('Account changed. Sign in again.');
  if(current.data?.session?.user?.id===owner&&current.data.session.access_token!==rejected){session=current.data.session;return session}
  if(current.error&&!invalidRefresh(current.error))throw Error('Unable to reconnect right now. Please try again.');
  const {data,error}=await sb.auth.refreshSession();
  if(session?.user?.id!==owner)throw Error('Account changed. Sign in again.');
  if(error&&!invalidRefresh(error))throw Error('Unable to reconnect right now. Please try again.');
  if(!data?.session||error){await endRejectedSession(owner,session.access_token);throw Error('Your session expired. Sign in again.')}
  if(data.session.user?.id!==owner)throw Error('Account changed. Sign in again.');
  session=data.session;return session;
 })();
 roboticsRefresh={owner,promise};
 try{return await promise}finally{if(roboticsRefresh?.promise===promise)roboticsRefresh=null}
}
const roboticsReadFlights=new Map();
async function api(path,method='GET',body){
 const owner=session?.user?.id;
 const verb=String(method).toUpperCase();
 if(verb!=='GET')roboticsReadFlights.clear();
 const key=owner&&verb==='GET'&&!body?owner+':'+path:null;
 if(key&&roboticsReadFlights.has(key)){const value=await roboticsReadFlights.get(key);if(session?.user?.id!==owner)throw Error('Account changed.');return JSON.parse(JSON.stringify(value));}
 const request=roboticsApiRequest(path,verb,body,owner);
 if(key)roboticsReadFlights.set(key,request);
 try{
  const value=await request;
  return key?JSON.parse(JSON.stringify(value)):value;
 }finally{
  if(key&&roboticsReadFlights.get(key)===request)roboticsReadFlights.delete(key);
  if(verb!=='GET')roboticsReadFlights.clear();
 }
}
async function roboticsApiRequest(path,method,body,owner){
 // A rendered workspace should remain interactive during background reads.
 // Startup and explicit mutations retain their existing progress indicator.
 const done=method==='GET'&&!bootPending&&team?()=>{}:beginLoading();
 try{
  const {data,error}=await sb.auth.getSession();
  if(error&&!invalidRefresh(error))throw Error('Unable to reconnect right now. Please try again.');
  let active=data?.session;
  if(!owner||session?.user?.id!==owner)throw Error('Sign in to continue.');
  if(!active||error){if(error&&invalidRefresh(error))await endRejectedSession(owner,session.access_token);else if(!active)await endRejectedSession(owner,session.access_token);throw Error('Your session expired. Sign in again.')}
  if(active.user?.id!==owner)throw Error('Account changed. Sign in again.');
  const send=async token=>{const response=await fetch('/api/'+path,{method,headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});return {response,value:await response.json().catch(()=>({}))}};
  let result=await send(active.access_token);
  // Only retry explicit authentication failures issued before the handler ran.
  if(sessionRejected(result.response,result.value)){
   active=await renewRoboticsSession(owner,active.access_token);
   result=await send(active.access_token);
   if(sessionRejected(result.response,result.value))await endRejectedSession(owner,active.access_token);
  }
  if(session?.user?.id!==owner)throw Error('Account changed. Sign in again.');
  if(!result.response.ok)throw Error(result.value.error||'Request failed');
  return result.value;
 }finally{done()}
}
function renderWorkspaceLoadFailure(){
 app.replaceChildren();
 const root=e('div',undefined,'ra26'),head=e('header',undefined,'ra26-head'),main=e('main',undefined,'ra26-main'),panel=e('section',undefined,'ra26-card'),status=e('p',workspaceLoadFailure,'ra26-status r-message');
 head.append(brand());status.id='r-status';status.setAttribute('role','alert');
 panel.append(e('h2','Unable to load your workspace'),e('p','Your team list could not be verified. Reconnect to load your existing teams.','ra26-subtitle'),status);
 const retry=b('Try again',()=>location.reload(),true);retry.className='ra26-button ra26-primary';
 const logout=b('Sign in again',()=>task(()=>sb.auth.signOut({scope:'local'})));logout.className='ra26-button';
 panel.append(retry,logout);main.append(panel);root.append(head,main);app.append(root);
}
const endpoint=(tail='')=>'trackers/'+encodeURIComponent(team.id)+(tail?'/'+tail:'');
async function task(fn){if(busy)return;busy=true;const done=beginLoading(),who=session?.user?.id;try{await fn()}catch(err){if(who===session?.user?.id)msg(err.message,true)}finally{busy=false;done()}}
function total(kind,filter=()=>true){return records.filter(r=>r.kind===kind&&filter(r)).reduce((n,r)=>n+Math.round(Number(r.amount)*100),0)/100}
function stats(){const spent=total('purchase')+total('request',r=>r.status==='completed'),committed=total('request',r=>r.status==='approved'),budget=team?.budget==null?null:Number(team.budget);return{spent,committed,budget,remaining:budget==null?null:budget-spent,available:budget==null?null:budget-spent-committed,funding:total('funding',r=>r.status==='received')+duesCollected(),pending:records.filter(r=>r.kind==='request'&&r.status==='pending').length}}
function roboticsBackDepth(){const n=Number(history.state?.dwRoboticsDepth||0);return session&&Number.isSafeInteger(n)&&n>0?n:0}
function signalBackHistory(){window.dispatchEvent(new Event('dw-back-history-change'))}
window.dwRoboticsBackHistory={depth:roboticsBackDepth,back(){if(!roboticsBackDepth()||busy)return false;history.back();return true}};
function go(next,replace=false){taskMine=next==='my-work';next=canonicalRoute(next);if(next==='outreach')next='events';if(!routes.includes(next)&&next!=='more')next='overview';if(!team&&!['overview','teams','settings','more','notifications','public-profile'].includes(next))next='teams';page=next;search='';notice='';const url=new URL(location.href);url.searchParams.delete('join');if(next!=='chat')url.searchParams.delete('member');if(team)url.searchParams.set('team',team.id);else url.searchParams.delete('team');url.hash=next==='tasks'&&taskMine?'my-work':next;const depth=roboticsBackDepth();if(replace||url.href===location.href)history.replaceState({...history.state,dwRoboticsDepth:depth},'',url);else history.pushState({dwRoboticsDepth:depth+1},'',url);render();signalBackHistory();scrollTo(0,0);if(next==='teams')refreshManageTeamsOnEntry();if(next==='settings')loadProfile();if(['overview','events'].includes(next)&&team)loadSchedule()}
async function loadTeam(id,nav=true){const ticket=++seq,who=session?.user?.id;const [d,r,p]=await Promise.all([api('trackers/'+id),api('trackers/'+id+'/robotics'),api('trackers/'+id+'/permissions')]);if(ticket!==seq||who!==session?.user?.id)return;if(!parse(d.name))throw Error('Not a robotics team');team=d;records=r;duesSnapshot=null;resetSponsors();if(nav)sponsorScope=[id];permissions=p.members?.find(m=>m.id===who)||null;chatRows=[];void loadDuesSummary(id,who);try{localStorage.setItem(teamKey(),id)}catch(_){}if(nav)go('overview');else render();void refreshSidebarChatBadge();void fetchWorkspace().catch(()=>{})}
async function refreshTeams(){const who=session?.user?.id;const list=await api('trackers');if(who!==session?.user?.id)return;if(!Array.isArray(list))throw Error('Unable to verify your teams. Please try again.');teams=list.filter(x=>parse(x.name));}
async function load(){const owner=session?.user?.id;await refreshTeams();if(!owner||session?.user?.id!==owner)return;const id=[query.get('team'),localStorage.getItem(defaultTeamKey()),localStorage.getItem(teamKey())].find(key=>teams.some(x=>x.id===key));if(id&&teams.some(x=>x.id===id)){await loadTeam(id,false);go(location.hash.slice(1)||'overview',true)}else if(teams.length===1){await loadTeam(teams[0].id,false);go(['public-profile','my-work','resources'].includes(location.hash.slice(1))?location.hash.slice(1):'overview',true)}else go(['settings','notifications','teams','public-profile'].includes(location.hash.slice(1))?location.hash.slice(1):'overview',true);const deep=new URL(location.href),ftc=deep.searchParams.get('ftcTeam'),term=deep.searchParams.get('search'),onboardAction=deep.searchParams.get('teamOnboarding');if(ftc||term){deep.searchParams.delete('ftcTeam');deep.searchParams.delete('search');deep.searchParams.delete('teamOnboarding');history.replaceState(history.state,'',deep);if(ftc&&/^[1-9]\d{0,4}$/.test(ftc)){try{const found=await ftcRequest({mode:'search',q:ftc,live:'1'});const item=found.teams?.find(x=>String(x.team_number)===ftc);if(item&&onboardAction==='1')await openOnboardingTeamAction(item);else if(item)ftcTeamDetails(item);else openRoboticsWorkspaceSearch(ftc)}catch{openRoboticsWorkspaceSearch(ftc)}}else if(term)openRoboticsWorkspaceSearch(term)}}
async function refresh(){if(team)await loadTeam(team.id,false);else{await refreshTeams();render()}}
const financeRoutes=['budgets','allocations','purchases','approvals','reimbursements','reimbursement-approvals','dues','reports'],managementRoutes=['members','chat'];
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
function sidebarSubLink(route,label,glyph,active){const n=e('button',undefined,'r-nav-item r-nav-subitem');n.type='button';n.append(icon(glyph),e('span',t(label)));n.title=t(label);n.setAttribute('aria-label',t(label));if(active)n.setAttribute('aria-current','page');n.onclick=()=>go(route);return n}
function simplifiedNav(nav){const directory=e('button',undefined,'r-nav-item');directory.type='button';directory.append(icon('sidebar-directory'),e('span','Directory'));directory.onclick=openFtcDirectory;const teamNav=navButton('members');teamNav.querySelector('span').textContent=t('Team');if(teamRoutes.includes(page)&&page!=='resources')teamNav.setAttribute('aria-current','page');const events=navButton('events'),tasksNav=navButton('tasks');const documents=navButton('resources'),scouting=e('button',undefined,'r-nav-item');scouting.type='button';const scoutIcon=icon('more');scoutIcon.firstChild.setAttribute('d','M4 20v-8m8 8V4m8 16V8');scouting.append(scoutIcon,e('span','Scouting'));scouting.onclick=()=>window.dwOpenRoboticsScouting?.();nav.append(sidebarSection('Workspace',[navButton('overview'),financeNav(),navButton('sponsors'),tasksNav,teamNav,...(team?[documents,scouting]:[]),directory,events,sidebarChatNav()]),sidebarSection('Updates',[notificationNav()]))}
function sidebarKey(){return 'doweo-robotics-sidebar:'+String(session?.user?.id||'')}
function sidebarCollapsed(){try{return localStorage.getItem(sidebarKey())==='collapsed'}catch{return false}}
function sidebarCollapseButton(wrap){const n=e('button',undefined,'r-sidebar-collapse');n.type='button';function paint(value){wrap.classList.toggle('r-sidebar-collapsed',value);n.setAttribute('aria-expanded',String(!value));const label=t(value?'Expand sidebar':'Collapse sidebar');n.title=label;n.setAttribute('aria-label',label);const pic=icon('more');pic.firstChild.setAttribute('d',value?'M4 4h16v16H4zM9 4v16m4-12 4 4-4 4':'M4 4h16v16H4zM9 4v16m8-12-4 4 4 4');n.replaceChildren(pic)}paint(sidebarCollapsed());n.onclick=()=>{const next=!wrap.classList.contains('r-sidebar-collapsed');try{localStorage.setItem(sidebarKey(),next?'collapsed':'expanded')}catch{}paint(next)};return n}
function sidebarAccount(){const details=e('details',undefined,'r-sidebar-account'),summary=e('summary'),member=team?.members?.find(m=>m.id===session?.user?.id),meta=session?.user?.user_metadata||{},name=String(profile?.displayName||member?.name||meta.full_name||meta.display_name||meta.name||'').trim(),display=name&&!name.includes('@')?name:t('My account');summary.setAttribute('aria-label',t('Account menu'));summary.title=t('Account menu');const copy=e('span',undefined,'r-sidebar-account-copy');copy.append(e('strong',display),e('small',t('My account')));const avatar=memberAvatar({id:session?.user?.id,name:display,photo:profile?.photo||member?.photo});const more=icon('more');more.firstChild.setAttribute('d','M5 12h.01M12 12h.01M19 12h.01');more.setAttribute('stroke-width','3');summary.append(avatar,copy,more);const menu=e('div',undefined,'r-sidebar-account-menu');const settings=b('Settings',()=>{details.open=false;go('settings')});settings.prepend(icon('settings'));const logout=b('Log out',()=>{details.open=false;task(signOutRobotics)});menu.append(settings,logout);details.append(summary,menu);return details}
function decorateTeamSwitcher(switcher){const info=team?parse(team.name):null,copy=e('span',undefined,'r-switch-copy'),symbol=e('span',undefined,'r-switch-logo');const fallback=switcher.querySelector('svg');symbol.append(fallback);if(team?.robotics_profile?.logo&&/^data:image\/(?:png|jpeg|webp);base64,/.test(team.robotics_profile.logo)){const img=e('img');img.src=team.robotics_profile.logo;img.alt='';fallback.hidden=true;img.onerror=()=>{img.remove();fallback.hidden=false};symbol.append(img)}copy.append(e('strong',info?.name||t('teams')),e('small',info?info.program+' #'+info.number:t('Choose a team')));switcher.prepend(symbol,copy,e('span','⌄','r-switch-chevron'));switcher.title=info?info.name+' · '+info.program+' #'+info.number:t('teams')}


window.dwRobotPreferences={
 phoneDocuments:()=>{
  if(!team||!session)return null;
  const id=team.id,owner=session.user.id,path=operationPath('resource',id);
  const check=()=>{if(team?.id!==id||session?.user?.id!==owner)throw Error('Team changed. Reopen this page.')};
  return {teamId:id,ownerId:owner,editable:operationWrite('resource'),
   list:async()=>{check();const rows=await api(path);check();return rows},
   save:async payload=>{check();if(!operationWrite('resource'))throw Error('Team manager permission required.');
    const result=await api(path,payload.id?'PATCH':'POST',payload);check();return result}
  };
 },
 owner:()=>session?.user?.id||null,
 paintOverview:appearance=>paintRoboticsOverview(undefined,appearance),
 openPhoneAccount:anchor=>toggleCornerAccount(anchor),
 pages:()=>[['overview','Overview'],['teams','My teams'],['budgets','Finance & Budgeting'],['purchases','Expenses'],['sponsors','Sponsorships'],['tasks','Tasks'],['members','Team'],['resources','Documents'],['events','Events'],['chat','Chat'],['reports','Reports'],['notifications','Notifications'],['settings','Settings']].map(([id,label])=>[id,label,()=>go(id)])
};


function cornerAccountIcon(key){
 const s=icon('more'),paths={person:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21v-2a7 7 0 0 1 7-7h2a7 7 0 0 1 7 7v2z',moon:'M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15z',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',logout:'M10 4H4v16h6M10 12h11m-4-4 4 4-4 4',chevron:'m9 5 7 7-7 7'};
 if(key==='settings')return icon('sidebar-settings');if(key==='language')return icon('sidebar-directory');s.firstChild.setAttribute('d',paths[key]||paths.person);return s;
}
function cornerAccountAnchor(){return document.querySelector('#dw-phone-header:not([hidden]) [data-phone-action="account"]')||app.querySelector('.r-top .r-account-tool')}
function closeCornerAccount(restore=false){
 const popup=app.querySelector('.r-corner-account-popup'),anchor=cornerAccountAnchor();if(!popup)return;popup.remove();anchor?.setAttribute('aria-expanded','false');if(restore)anchor?.focus();
}
function positionCornerAccount(){
 const menu=app.querySelector('.r-corner-account-popup'),anchor=cornerAccountAnchor();if(!menu||!anchor)return;
 const rect=anchor.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;if(!rect.width||!rect.height||rect.bottom<0||rect.top>h){closeCornerAccount();return}
 const width=Math.min(300,w-24),below=h-rect.bottom-12,above=rect.top-12,up=below<Math.min(menu.scrollHeight,340)&&above>below,available=Math.max(60,up?above:below);
 const left=Math.max(12,Math.min(w-width-12,document.documentElement.dir==='rtl'?rect.left:rect.right-width));
 menu.style.width=width+'px';menu.style.left=left+'px';menu.style.maxHeight=available+'px';menu.style.setProperty('--r-corner-arrow',Math.max(14,Math.min(width-14,rect.left+rect.width/2-left))+'px');
 menu.toggleAttribute('data-up',up);menu.style.top=up?'auto':rect.bottom+8+'px';menu.style.bottom=up?h-rect.top+8+'px':'auto';
}
function toggleCornerAccount(anchor,keyboard=false){
 if(app.querySelector('.r-corner-account-popup')){closeCornerAccount();return}
 const p=profile||{},member=team?.members?.find(m=>m.id===session?.user?.id),meta=session?.user?.user_metadata||{},raw=String(p.displayName||member?.name||meta.full_name||meta.display_name||meta.name||'').trim(),name=raw&&!raw.includes('@')?raw:t('My account'),username=p.username?'@'+String(p.username).replace(/^@/,''):session?.user?.email||'';
 const menu=e('section',undefined,'r-corner-account-popup');menu.id='r-corner-account-popup';menu.setAttribute('aria-label',t('Account menu'));menu.setAttribute('role','region');
 const navigate=tab=>{closeCornerAccount();settingsTab=tab;go('settings')};
 const identity=b('My account',()=>navigate('profile'));identity.className='r-corner-identity';const copy=e('span',undefined,'r-corner-identity-copy');copy.append(e('strong',name));if(username)copy.append(e('small',username));identity.replaceChildren(memberAvatar({id:session?.user?.id,name,photo:p.photo||member?.photo}),copy,cornerAccountIcon('chevron'));menu.append(identity);
 const separator=()=>menu.append(e('hr',undefined,'r-corner-divider'));
 const action=(label,glyph,fn,arrow=false)=>{const node=b(label,fn);node.className='r-corner-action';node.replaceChildren(cornerAccountIcon(glyph),e('span',t(label)));if(arrow)node.append(cornerAccountIcon('chevron'));menu.append(node);return node};
 separator();action('My account','person',()=>navigate('account'));action('Settings','settings',()=>navigate('profile'));
 const appearance=e('div',undefined,'r-corner-action r-corner-appearance'),switches=e('div',undefined,'r-corner-theme');switches.setAttribute('role','group');switches.setAttribute('aria-label',t('Appearance'));appearance.append(cornerAccountIcon('moon'),e('span',t('Appearance')),switches);
 for(const [mode,label,glyph] of [['light','Light theme','sun'],['dark','Dark theme','moon']]){
  const choice=b(label,()=>{if(roboticsTheme()===mode)return;try{const id=session?.user?.id;if(id){localStorage.setItem('doweo-theme:'+id,mode);localStorage.setItem('doweo-personal-theme:'+id,mode)}localStorage.setItem(roboticsThemeKey(),mode);paintBackground();for(const n of switches.children)n.setAttribute('aria-pressed',String(n.dataset.roboticsTheme===mode));positionCornerAccount()}catch(err){msg(err.message,true)}});
  choice.className='r-corner-theme-choice';choice.replaceChildren(cornerAccountIcon(glyph));choice.dataset.roboticsTheme=mode;choice.setAttribute('aria-pressed',String(roboticsTheme()===mode));choice.setAttribute('aria-label',t(label));choice.title=t(label);switches.append(choice);
 }
 menu.append(appearance);
 const languagePanel=e('div',undefined,'r-corner-language-panel');languagePanel.hidden=true;const language=action('Language','language',()=>{languagePanel.hidden=!languagePanel.hidden;language.setAttribute('aria-expanded',String(!languagePanel.hidden));positionCornerAccount();if(!languagePanel.hidden)languagePanel.querySelector('select')?.focus()},true);
 language.setAttribute('aria-expanded','false');languagePanel.append(lang());menu.append(languagePanel);
 separator();action('Log out','logout',()=>{closeCornerAccount();task(signOutRobotics)}).classList.add('r-corner-logout');
 app.append(menu);anchor.setAttribute('aria-expanded','true');positionCornerAccount();if(keyboard)identity.focus();
}

function openRoboticsWorkspaceSearch(initial=''){
 const {d,f}=modal('Search DoWeo');d.classList.add('r-polished-dialog','r-workspace-search-dialog');
 const q=input('workspace-search','search',{placeholder:t('Search teams, tasks, documents, people…'),autocomplete:'off',maxLength:120});q.setAttribute('aria-label',t('Search DoWeo'));q.classList.add('r-wide');if(typeof initial==='string')q.value=initial;
 const results=e('div',undefined,'r-global-hits r-wide'),status=e('p','','r-note r-wide');status.setAttribute('role','status');
 const filters=e('div',undefined,'r-global-filters r-wide');filters.setAttribute('aria-label','Search categories');
 const owner=session?.user?.id;let items=[],directory=[],officialEvents=[],filter='All',loading=true,failed=0,remoteLoading=false,remoteError=false,timer,serial=0,closed=false,visible=[];
 const alive=()=>!closed&&d.open&&session?.user?.id===owner;
 const list=v=>Array.isArray(v)?v:[];
 const norm=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[#]/g,'').trim();
 const text=v=>String(v??'');const match=(item,term)=>norm(term).split(/\s+/).every(w=>norm([item.title,item.sub,item.keywords].join(' ')).includes(w));
 const hit=(group,title,sub,glyph,keywords,action)=>({group,title:text(title),sub:text(sub),glyph,keywords:text(keywords),action});
 const openTeam=async(id,route,after)=>{if(session?.user?.id!==owner)return;if(id&&team?.id!==id)await loadTeam(id,false);if(session?.user?.id!==owner||(id&&team?.id!==id))return;if(route)go(route);if(after)after()};
 const pageLinks=[['overview','Overview','home dashboard'],['teams','Manage teams','switch team'],['budgets','Finance & Budgeting','budget expenses finance'],['allocations','Allocations','department budgets spending limits'],['purchases','Expenses','purchases receipts'],['approvals','Approvals','requests'],['reimbursement-approvals','Reimbursement approvals','pending reimbursement requests'],['reimbursements','Reimbursements','payments'],['dues','Team Dues','fees'],['reports','Analytics & Reports','statistics'],['sponsors','Sponsorships','funding sponsors'],['tasks','Tasks','board kanban timeline'],['members','Team','members departments roles'],['resources','Documents','files folders resources'],['announcements','Announcements','updates'],...(team&&manage()?[['setup','Team setup','team configuration settings']]:[]),['events','Events','calendar competitions'],['chat','Chat','messages'],['directory','Directory','FTC teams'],['notifications','Notifications','updates alerts'],['settings','Settings','account preferences']];
 const pages=pageLinks.map(([key,label,aliases])=>hit('Pages',t(label),t('Workspace page'),key==='directory'?'sidebar-directory':key,aliases,()=>key==='directory'?openFtcDirectory():go(key)));
 pages.push(hit('Pages','Personal search','Search your personal DoWeo workspace','overview','personal trackers bills friends polls expenses',()=>{const u=new URL('/',location.origin);u.searchParams.set('search',q.value.trim());location.assign(u.href)}));
 const groups=['All','FTC teams','People','Tasks','Documents','Finance','Events','Messages','Teams','Announcements','Notifications','Pages'];
 for(const name of groups){const n=b(name,()=>{filter=name;if(name==='Events'&&q.value.trim().length>=2)remote();else draw();results.scrollTop=0});n.dataset.group=name;filters.append(n)}
 function draw(){if(!alive())return;const term=q.value.trim();results.replaceChildren();visible=[];for(const n of filters.children)n.setAttribute('aria-pressed',String(n.dataset.group===filter));
 const local=term?[...pages,...items].filter(x=>match(x,term)||x.title==='Personal search'):pages.filter(x=>['Overview','Tasks','Documents','Directory','Personal search'].includes(x.title));
 const all=[...directory,...officialEvents,...local],order=['FTC teams','Teams','People','Tasks','Documents','Finance','Events','Messages','Announcements','Notifications','Pages'];
 for(const group of order){if(filter!=='All'&&filter!==group)continue;const rows=all.filter(x=>x.group===group);if(!rows.length)continue;results.append(e('h3',group+' · '+rows.length,'r-global-group'));for(const item of rows.slice(0,25)){const n=b(item.title,()=>activate(item));n.className='r-global-hit';const copy=e('span',undefined,'r-global-copy');copy.append(e('strong',item.title),e('small',item.sub));n.replaceChildren(icon(item.glyph),copy,e('span','›'));results.append(n);visible.push(n)}}
 status.textContent=!term?'Search by keyword, team number or name.':loading||remoteLoading?'Searching accessible content…':visible.length?'':t('No matching results');
 if(term&&(failed||remoteError))status.textContent+=(status.textContent?' · ':'')+'Some sources are unavailable. Reopen search to retry.';
 }
 async function activate(item){if(!alive())return;d.close();try{await item.action()}catch(err){if(session?.user?.id===owner)msg(err.message||'Unable to open result.',true)}}
 async function read(path){const {data}=await sb.auth.getSession();if(!alive()||data.session?.user?.id!==owner)throw Error('Session changed');const res=await fetch('/api/'+path,{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});if(!res.ok)throw Error('Search source unavailable');return res.json()}
 async function capture(path){try{return await read(path)}catch{if(alive())failed++;return null}}
 function detail(title,fields,route,id){return openTeam(id,route,()=>{const {d:box,f:body}=modal(title);for(const [label,value] of fields)if(value!==undefined&&value!==null&&value!=='')body.append(row(label,text(value)));body.append(b('Close',()=>box.close()))})}
 function add(group,title,sub,glyph,keywords,action){if(title)items.push(hit(group,title,sub,glyph,keywords,action))}
 async function indexTeam(summary){const id=summary.id,info=parse(summary.name),label=info?.name||summary.name,sub=info?info.program+' #'+info.number+' · '+label:label,base='trackers/'+encodeURIComponent(id);
 add('Teams',label,sub,'teams',summary.name,()=>openTeam(id,'overview'));
 const [data,finance,tasks,docs,events,messages,announcements]=await Promise.all([capture(base),capture(base+'/robotics'),capture(operationPath('task',id)),capture(operationPath('resource',id)),capture('events?tracker_id='+encodeURIComponent(id)),capture(base+'/chat'),capture(operationPath('announcement',id))]);if(!alive())return;
 for(const m of list(data?.members))add('People',m.name||m.displayName||m.username,sub,'members',[m.username,m.email,m.role].join(' '),()=>openTeam(id,'members',()=>memberDetails(m)));
 const routes={purchase:'purchases',request:'approvals',reimbursement:'reimbursements',funding:'sponsors',department:'members',saving:'reports',dues:'dues'};
 for(const r of list(finance)){const route=routes[r.kind]||'budgets';add('Finance',r.title||r.kind,sub+' · '+r.kind+(r.amount!=null?' · '+r.amount:''),route,[r.vendor,r.notes,r.status,r.amount,r.date,r.department,r.kind].join(' '),()=>detail(r.title||r.kind,[['Type',r.kind],['Amount',r.amount],['Status',r.status],['Vendor',r.vendor],['Date',r.date],['Notes',r.notes]],route,id))}
 for(const r of list(tasks)){const v=r.data||{};add('Tasks',r.title,sub+' · '+(v.status||'Task'),'tasks',[v.notes,v.department,v.priority,v.status,v.start,v.due,...list(v.checklist).map(x=>x.text),...list(v.comments).map(x=>x.text)].join(' '),()=>openTeam(id,'tasks',()=>{const field=app.querySelector('input[name="operations-search"]');if(field){field.value=r.title;field.dispatchEvent(new Event('input',{bubbles:true}))}}))}
 for(const r of list(docs)){const v=r.data||{};add('Documents',r.title,sub+' · '+(v.is_folder?'Folder':v.folder||'Document'),'resources',[v.folder,v.file?.name,v.notes,v.category,v.department,v.url].join(' '),()=>openTeam(id,'resources',()=>{const field=app.querySelector('input[name="document-search"]');if(field){field.value=r.title;field.dispatchEvent(new Event('input',{bubbles:true}))}}))}
 for(const r of list(events))add('Events',r.title,sub+' · '+text(r.starts_at).slice(0,10),'events',[r.location,eventNotes(r),r.starts_at,r.ends_at].join(' '),()=>openTeam(id,'events',()=>scheduleDetails(r,!!eventType(r))));
 for(const r of list(messages)){const content=r.message||r.body||r.text;add('Messages',text(content).slice(0,120),sub+' · '+text(r.senderName||r.sender_name||'Team chat'),'chat',[content,r.senderName,r.sender_name].join(' '),()=>openTeam(id,'chat'))}
 for(const r of list(announcements)){const v=r.data||{};add('Announcements',r.title,sub,'announcements',[v.notes,v.body,v.department].join(' '),()=>detail(r.title,[['Message',v.notes||v.body],['Department',v.department]],'announcements',id))}
 draw();
 }
 async function index(){try{const authorized=await capture('trackers');if(!alive())return;const work=list(authorized).filter(x=>x.id&&parse(x.name));let cursor=0;await Promise.all(Array.from({length:Math.min(3,work.length)},async()=>{while(alive()&&cursor<work.length)await indexTeam(work[cursor++])}));const notice=await capture('notifications');if(alive())for(const n of list(notice))add('Notifications',n.title||n.message,'Notification','notifications',[n.message,n.body,n.type].join(' '),()=>go('notifications'))}finally{if(alive()){loading=false;draw()}}}
 function remote(){clearTimeout(timer);const ticket=++serial,raw=q.value.trim();directory=[];officialEvents=[];remoteError=false;remoteLoading=raw.length>=2;draw();if(!remoteLoading)return;
 timer=setTimeout(async()=>{const term=raw.replace(/^ftc\s*#?\s*/i,'').trim()||raw;try{const response=await ftcRequest({mode:'search',q:term,live:/^#?\d{1,5}$/.test(term)?'1':'0'});if(!alive()||ticket!==serial)return;directory=list(response.teams).sort((a,b)=>Number(String(b.team_number)===term.replace(/^#/,''))-Number(String(a.team_number)===term.replace(/^#/,''))).map(x=>hit('FTC teams',x.name,'FTC #'+x.team_number+' · Official directory','sidebar-directory',x.team_number,()=>ftcTeamDetails(x)));draw();if(filter==='Events'||/\b(event|qualifier|championship|competition|tournament|meet|scrimmage)\b/i.test(raw)){try{const eventQuery=raw.replace(/\b(?:ftc|events?|competitions?)\b/gi,'').trim();const found=await ftcRequest({mode:'events',q:eventQuery,scope:'all'});if(alive()&&ticket===serial){officialEvents=list(found.events).map(x=>hit('Events',x.name,'FTC competition · '+[x.city,x.state,x.start?.slice(0,10)].filter(Boolean).join(' · '),'events',x.code,()=>ftcRoster({...x,season:found.season})));draw()}}catch{if(alive()&&ticket===serial)remoteError=true}}}catch{if(alive()&&ticket===serial)remoteError=true}finally{if(alive()&&ticket===serial){remoteLoading=false;draw()}}},450);
 }
 q.addEventListener('input',remote);f.onsubmit=ev=>{ev.preventDefault();visible[0]?.click()};d.addEventListener('keydown',ev=>{if(!['ArrowDown','ArrowUp'].includes(ev.key)||!visible.length)return;ev.preventDefault();const pos=visible.indexOf(document.activeElement),delta=ev.key==='ArrowDown'?1:-1;visible[pos<0?(delta===1?0:visible.length-1):(pos+delta+visible.length)%visible.length].focus()});
 d.addEventListener('close',()=>{closed=true;serial++;clearTimeout(timer);items=[];directory=[];officialEvents=[]},{once:true});const close=b('Close',()=>d.close());close.classList.add('r-wide');f.append(q,filters,results,status,close);draw();void index();if(q.value)remote();q.focus();
}
document.addEventListener('keydown',ev=>{if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='k'&&session&&!dialog?.open){ev.preventDefault();openRoboticsWorkspaceSearch()}});
function roboticsHeaderSearch(){const n=e('button',undefined,'r-header-search');n.type='button';n.title=t('Search');n.setAttribute('aria-label',t('Search'));const glyph=icon('more');glyph.firstChild.setAttribute('d','M21 21l-5.2-5.2M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z');n.append(glyph);n.onclick=()=>openRoboticsWorkspaceSearch();return n}
function shell(){paintBackground();app.replaceChildren();document.documentElement.dir=['he','ar'].includes(loc())?'rtl':'ltr';const wrap=e('div',undefined,'r-app-shell'),side=e('aside',undefined,'r-side'),nav=e('nav',undefined,'r-sidebar-nav');const sideHead=e('div',undefined,'r-side-head');sideHead.append(brand(),sidebarCollapseButton(wrap));const sidePicker=e('div',undefined,'r-side-picker');side.append(sideHead,sidePicker);const sidebarAdd=b('+ Add',newMenu,true);sidebarAdd.classList.add('r-parity-add');sidebarAdd.setAttribute('aria-label',t('Add'));sidebarAdd.title=t('Add');side.append(sidebarAdd);simplifiedNav(nav);side.append(nav);const bottom=e('div',undefined,'r-side-bottom');if(preferred()==='both'){const modeSwitch=dualSwitch();modeSwitch.replaceChildren(icon('sidebar-switch'),e('span',t('switchPersonal')));modeSwitch.title=t('switchPersonal');modeSwitch.setAttribute('aria-label',t('switchPersonal'));bottom.append(modeSwitch)}const settings=navButton('settings');settings.firstChild.replaceWith(icon('sidebar-settings'));if(page==='public-profile')settings.setAttribute('aria-current','page');settings.title=t('Settings');settings.setAttribute('aria-label',t('Settings'));bottom.prepend(settings,roboticsFeedbackButton(true));const sidebarLogout=e('button',undefined,'r-nav-item r-sidebar-logout');sidebarLogout.type='button';sidebarLogout.title=t('Log out');sidebarLogout.setAttribute('aria-label',t('Log out'));const logoutIcon=cornerAccountIcon('logout'),logoutLabel=e('span',t('Log out'));sidebarLogout.append(logoutIcon,logoutLabel);sidebarLogout.style.setProperty('background','#b42332','important');sidebarLogout.style.setProperty('background-image','none','important');sidebarLogout.style.setProperty('border-color','#b42332','important');for(const part of [sidebarLogout,logoutIcon,logoutLabel]){part.style.setProperty('color','#fff','important');part.style.setProperty('-webkit-text-fill-color','#fff','important')}sidebarLogout.onclick=()=>task(signOutRobotics);bottom.append(sidebarLogout,sidebarAccount());side.append(bottom);const content=e('div',undefined,'r-content'),top=e('header',undefined,'r-top'),mobileBrand=e('a',undefined,'r-approved-brand');mobileBrand.href='/robotics/';mobileBrand.setAttribute('aria-label','DoWeo Robotics');const mobileLogo=e('img');mobileLogo.src='/images/logo.png';mobileLogo.alt='';const mobileWord=e('div');mobileWord.append(e('strong','DoWeo'),e('small','Robotics'));mobileBrand.append(mobileLogo,mobileWord);top.append(mobileBrand);const reelTabs=e('nav',undefined,'r-reel-top-tabs');reelTabs.setAttribute('aria-label',t('Workspace'));for(const [route,label,action] of [['overview','Overview',()=>go('overview')],['tasks','Board',()=>go('tasks')],['directory','Directory',openFtcDirectory]]){const tab=e('button',t(label));tab.type='button';tab.onclick=action;if(page===route)tab.setAttribute('aria-current','page');reelTabs.append(tab)}top.append(reelTabs);const picker=select('team',[['','Manage teams'],...teams.map(x=>[x.id,parse(x.name)?.name||x.name]),['__directory','Find a team']]);picker.setAttribute('aria-label',t('teams'));picker.value=team?.id||'';picker.onchange=()=>task(async()=>{if(picker.value==='__directory'){picker.value=team?.id||'';openFtcDirectory()}else if(picker.value)await loadTeam(picker.value);else go('teams')});const tools=e('div',undefined,'r-top-tools');const switcher=e('label',undefined,'r-team-switch');switcher.append(icon('teams'),picker);decorateTeamSwitcher(switcher);tools.append(switcher);const account=e('button',undefined,'r-account-tool');account.type='button';account.title=t('Account menu');account.setAttribute('aria-label',t('Account menu'));account.setAttribute('aria-expanded','false');account.setAttribute('aria-controls','r-corner-account-popup');const display=String(profile?.displayName||session?.user?.user_metadata?.full_name||session?.user?.email||'').trim();const accountMember=team?.members?.find(m=>m.id===session?.user?.id);account.append(memberAvatar({id:session?.user?.id,name:display||accountMember?.name||'?',photo:profile?.photo||accountMember?.photo}));account.onclick=event=>toggleCornerAccount(account,event.detail===0);const reelBell=notificationNav();reelBell.classList.add('r-reel-notifications');reelBell.querySelector('span')?.remove();reelBell.title=t('Notifications');reelBell.setAttribute('aria-label',t('Notifications'));tools.append(roboticsHeaderSearch(),reelBell,account);top.append(tools);const main=e('main',undefined,'r-main r-page'+(page==='overview'?' r-home-page':''));main.dataset.page=page;const status=e('p',notice,'r-message r-status-bar');status.id='r-status';status.setAttribute('role','status');content.append(top,status,main);const dock=e('nav',undefined,'r-mobile-nav');dock.setAttribute('aria-label',t('Mobile navigation'));const mobileFinance=navButton('tasks');mobileFinance.querySelector('span').textContent=t('Tasks');const more=navButton('more');more.onclick=()=>{if(page==='more'){closeRoboticsMore();return}roboticsMoreReturn=page;roboticsMoreCategory='workspace';go('more')};if(!['overview','chat','tasks'].includes(page))more.setAttribute('aria-current','page');const plus=b('+',newMenu);plus.className='r-add r-simple-dock-add';plus.setAttribute('aria-label',t('Add'));const mobileHome=navButton('overview');mobileHome.querySelector('span').textContent=t('Home');dock.append(mobileHome,mobileFinance,plus,sidebarChatNav(),more);wrap.append(side,content,dock);app.append(wrap);positionWorkspaceControls();return main}
function positionWorkspaceControls(){
 const sideHead=app.querySelector('.r-side-head'),sidePicker=app.querySelector('.r-side-picker'),tools=app.querySelector('.r-top-tools');
 if(!sideHead||!sidePicker||!tools)return;
 const switcher=app.querySelector('.r-team-switch');
 if(!switcher)return;
 const moreSlot=app.querySelector('.r-more-team-slot');
 if(matchMedia('(max-width:760px)').matches&&moreSlot)moreSlot.append(switcher);else sidePicker.append(switcher);
}
window.addEventListener('resize',()=>{positionWorkspaceControls();positionCornerAccount()},{passive:true});
window.addEventListener('scroll',event=>{const popup=app.querySelector('.r-corner-account-popup');if(popup&&!popup.contains(event.target))positionCornerAccount()},{passive:true,capture:true});
document.addEventListener('click',event=>{const corner=app.querySelector('.r-corner-account-popup'),anchor=cornerAccountAnchor();if(corner&&!corner.contains(event.target)&&!anchor?.contains(event.target))closeCornerAccount();for(const menu of app.querySelectorAll('.r-team-menu[open],.r-sidebar-account[open],.r-doc-menu[open],.r-gantt-options[open]'))if(!menu.contains(event.target))menu.open=false});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&app.querySelector('.r-corner-account-popup')){closeCornerAccount(true);event.preventDefault();return}if(event.key==='Escape')for(const menu of app.querySelectorAll('.r-team-menu[open],.r-sidebar-account[open],.r-doc-menu[open],.r-gantt-options[open]')){menu.open=false;menu.querySelector('summary')?.focus()}});
function navButton(key){const n=e('button',undefined,'r-nav-item');n.type='button';n.append(icon(key),e('span',t(labels[key])));if(page===key)n.setAttribute('aria-current','page');n.onclick=()=>go(key);return n}
function teamWorkspaceTabs(main){const bar=e('nav',undefined,'r-finance-tabs r-simple-workspace-tabs r-team-segmented');bar.setAttribute('aria-label',t('Team sections'));for(const [key,label] of [['members','Members & Departments'],['resources','Documents']]){const btn=b(label,()=>go(key));if(page===key)btn.setAttribute('aria-current','page');bar.append(btn)}main.append(bar)}
function heading(main,title,...actions){const bar=e('div',undefined,'r-titlebar'),copy=e('div');if(team&&page!=='teams'){const i=parse(team.name);copy.append(e('div',i.program+' #'+i.number+' · '+i.season,'r-eyebrow'))}copy.append(e('h1',title));const group=e('div',undefined,'r-actions');group.append(...actions);if(matchMedia('(max-width:760px)').matches){bar.className='r-approved-page-heading';const line=e('div',undefined,'r-approved-heading-line dw-ref-banner'),symbol=e('span',undefined,'r-approved-heading-symbol'),words=e('div',undefined,'r-approved-heading-words');symbol.append(icon(page==='resources'?'sidebar-directory':page==='sponsors'?'sponsors':financeRoutes.includes(page)?'budgets':page));words.append(e('h1',title),e('small',team?parse(team.name)?.name||team.name:'DoWeo Robotics'));line.append(symbol,words);bar.append(line);if(actions.length){const tools=e('div',undefined,'r-approved-heading-tools');tools.setAttribute('role','group');tools.setAttribute('aria-label',t('Page actions'));tools.append(group);bar.append(tools)}}else bar.append(copy,group);main.append(bar)}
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
 resource:{title:'Team Documents',single:'document',description:'Keep proposals, receipts, engineering portfolios and team files together.'},
 archive:{title:'Season archives',single:'snapshot',description:'Save immutable season snapshots of finance, outreach and resource records for leadership handover.'}
};
const operationPath=(kind,id=team?.id)=>'robotics-operations?tracker_id='+encodeURIComponent(id||'')+'&kind='+encodeURIComponent(kind);
const operationWrite=kind=>['task','correspondence'].includes(kind)?(add()||manage()):manage();
const operationPerson=id=>(team?.members||[]).find(m=>m.id===id)?.name||'Unassigned';
const operationTabs={task:'board'};
function operationDownload(filename,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=e('a');a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function operationForm(kind,record,rows,onSaved,options={}){
 const cfg=operationConfigs[kind],old=record?.data||{},teamId=team.id,{d,f}=modal((record?'Edit ':'New ')+cfg.single);d.classList.add('r-polished-dialog');if(kind==='resource')d.classList.add('r-document-editor');const controls={};
 const title=field(f,'Title',input('title','text',{required:true,maxLength:160,value:record?.title||options.title||''}),true);
 let resourceFile=null,removeResourceFile=null;if(kind==='task'&&old.sponsor_source)f.append(e('p',t('Linked sponsorship task')+(old.sponsor_cancelled?' · '+t('Cancelled by sponsor status'):'') ,'r-wide r-note'));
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
 addSelect('category','Category',[['other','Other'],['sponsorship','Sponsorship'],['finance','Finance'],['engineering','Engineering portfolio'],['receipts','Receipts'],['outreach','Outreach'],['policies','Policies']]);const folderInput=addField('folder','Folder (optional)','text',{maxLength:80,placeholder:'e.g. Engineering portfolio',value:old.folder??options.folder??''},true);const folderNames=[...new Set(rows.map(r=>r.data?.folder).filter(Boolean))].sort();if(folderNames.length){const suggestions=e('datalist');suggestions.id='r-document-folder-options';for(const name of folderNames)suggestions.append(new Option(name,name));folderInput.setAttribute('list',suggestions.id);f.append(suggestions)}addSelect('department','Department',[['','Entire team'],...departmentNames().map(n=>[n,n])],true)}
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
 const blob=await res.blob();if(team?.id!==teamId||session?.user?.id!==who)return;if(preview){const ext=String(name).split('.').at(-1).toLowerCase(),{d,f}=modal(name||'File preview');if(['png','jpg','jpeg','webp'].includes(ext)){const img=e('img');const url=URL.createObjectURL(new Blob([blob],{type:ext==='jpg'||ext==='jpeg'?'image/jpeg':'image/'+ext}));img.src=url;img.alt=name;img.className='r-resource-preview r-wide';d.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});f.append(img)}else if(ext==='pdf'){const frame=e('iframe');const url=URL.createObjectURL(new Blob([blob],{type:'application/pdf'}));frame.src=url;frame.title='PDF preview';frame.setAttribute('sandbox','');frame.style.width='100%';frame.style.height='min(65dvh,600px)';frame.className='r-wide';d.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});f.append(frame,e('small','If your browser cannot display the PDF here, use Download file.','r-wide r-note'))}else if(['txt','csv','md','json','java','py'].includes(ext)&&blob.size<=262144){const pre=e('pre',(await blob.text()).slice(0,262144),'r-resource-text r-wide');f.append(pre)}else{f.append(e('p','Preview is unavailable for this file type. Download the file to view it.','r-wide r-note'))}f.append(b('Download file',()=>task(()=>downloadResource(id,teamId,name,version))),b('Close',()=>d.close()));return}const url=URL.createObjectURL(blob),a=e('a');a.href=url;a.download=name||'resource';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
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
 if(kind==='task'){const view=select('operations-view',[['board','Board'],['list','List'],['timeline','Timeline']]);view.value=operationTabs.task;view.setAttribute('aria-label','Task view');view.onchange=()=>{operationTabs.task=view.value;draw()};tools.append(view)}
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
 prev.setAttribute('aria-label',t('Previous week'));next.setAttribute('aria-label',t('Next week'));const now=b('Today',()=>{state.mobileWeek=ganttMonday(today);redraw()});now.classList.add('r-gantt-today-button');nav.append(prev,now,next);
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
 const seasonButton=b('This season',()=>{state.first=seasonStart;state.days=112;redraw()});seasonButton.title='Go to the beginning of this season';
 const navigation=e('div',undefined,'r-gantt-navigation'),visibleRange=e('strong',undefined,'r-gantt-visible-range');visibleRange.setAttribute('aria-live','off');navigation.append(prev,visibleRange,next);const todayButton=b('Today',()=>{state.first=ganttMonday(today);redraw()});todayButton.classList.add('r-gantt-today-button');left.append(navigation,todayButton);const expand=b(state.expanded?'×':'⛶',()=>{state.expanded=!state.expanded;redraw()});expand.title=state.expanded?'Exit full screen':'Full screen';expand.setAttribute('aria-label',expand.title);const options=e('details',undefined,'r-gantt-options'),optionToggle=e('summary',undefined,'r-gantt-option-toggle'),optionPanel=e('div',undefined,'r-gantt-option-panel');optionToggle.textContent=t('Display')+' ▾';optionToggle.setAttribute('aria-label',t('Timeline view options'));
 const groupLabel=e('label',undefined,'r-gantt-option-field');groupLabel.append(e('span',t('Group by')),groupSelect);const zoomButtons=e('div',undefined,'r-gantt-option-actions');zoomButtons.append(zoomOut,zoomIn,expand);const shortcuts=e('div',undefined,'r-gantt-option-actions');shortcuts.append(seasonButton,fit);const showEmpty=input('timeline-empty','checkbox',{checked:!!state.showEmpty}),emptyLabel=e('label',undefined,'r-gantt-option-check');emptyLabel.append(showEmpty,e('span',t('Show empty groups')));showEmpty.onchange=()=>{state.showEmpty=showEmpty.checked;redraw()};
 const rangeLabel=e('label',undefined,'r-gantt-option-field');rangeLabel.append(e('span',t('Date range')),range);fit.textContent=t('Show all scheduled tasks');const navCheck=input('timeline-navigator','checkbox',{checked:!!state.showNavigator}),navLabel=e('label',undefined,'r-gantt-option-check');navLabel.append(navCheck,e('span',t('Season navigator')));optionPanel.append(rangeLabel,groupLabel,emptyLabel,navLabel,e('span',t('Zoom and layout'),'r-gantt-option-caption'),zoomButtons,e('span',t('Jump to'),'r-gantt-option-caption'),shortcuts);options.append(optionToggle,optionPanel);options.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!options.contains(ev.relatedTarget))options.open=false});
 range.classList.add('r-gantt-range-select');right.append(options);toolbar.append(left,right);card.append(toolbar);
 const context=e('div',undefined,'r-gantt-context'),rangeSummary=e('span',undefined,'r-gantt-range-summary');context.append(rangeSummary);card.append(context);workspace.classList.toggle('r-gantt-expanded',!!state.expanded);if(state.expanded){workspace.tabIndex=-1;workspace.addEventListener('keydown',ev=>{if(ev.key==='Escape'){ev.preventDefault();state.expanded=false;redraw()}})}
 const scroll=e('div',undefined,'r-gantt-scroll'),grid=e('div',undefined,'r-gantt-grid');scroll.tabIndex=0;scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Interactive task timeline. Drag or swipe to pan; use plus and minus to zoom.');grid.dataset.range=String(viewDays);grid.style.setProperty('--gantt-days',String(days));grid.style.setProperty('--gantt-week',pct(7)+'%');grid.style.setProperty('--gantt-day',pct(1)+'%');
 const header=e('div',undefined,'r-gantt-header'),headLabel=e('div',groupMode==='member'?'Member':groupMode==='status'?'Status':'Department','r-gantt-label r-gantt-header-label'),headTime=e('div',undefined,'r-gantt-head-time'),months=e('div',undefined,'r-gantt-months'),weeks=e('div',undefined,'r-gantt-weeks'),ticks=e('div',undefined,'r-gantt-days');
 for(let i=0;i<days;){const d=new Date((first+i)*ganttDay),month=d.getUTCMonth();let j=i+1;while(j<days&&new Date((first+j)*ganttDay).getUTCMonth()===month)j++;const cell=e('span',ganttFormat(first+i,{month:j-i<5?'short':'long',year:'numeric'}));cell.title=ganttFormat(first+i,{month:'long',year:'numeric'});if(j-i<3)cell.textContent=ganttFormat(first+i,{month:'short'});const monthLabel=e('strong',cell.textContent);cell.replaceChildren(monthLabel);cell.style.flexBasis=pct(j-i)+'%';months.append(cell);i=j}
 for(let i=0;i<days;i+=7){const cell=e('span',ganttFormat(first+i,{month:'short',day:'numeric'})+' – '+ganttFormat(first+Math.min(i+6,days-1),{month:'short',day:'numeric'}));cell.style.flexBasis=pct(Math.min(7,days-i))+'%';const weekLabel=e('span',cell.textContent);cell.replaceChildren(weekLabel);weeks.append(cell)}
 if(viewDays<=28)for(let i=0;i<days;i++){const cell=e('span',ganttFormat(first+i,viewDays<=28?{day:'numeric'}:{weekday:'narrow'}));cell.title=ganttFormat(first+i,{weekday:'long',month:'short',day:'numeric',year:'numeric'});cell.style.flexBasis=pct(1)+'%';if(first+i===today)cell.dataset.today='true';if([0,6].includes(new Date((first+i)*ganttDay).getUTCDay()))cell.dataset.weekend='true';ticks.append(cell)}
 if(viewDays>28)headTime.append(months);headTime.append(weeks);if(viewDays<=28)headTime.append(ticks);header.append(headLabel,headTime);grid.append(header);
 const body=e('div',undefined,'r-gantt-body'),positions=new Map();let y=0;
 const milestones=allEvents.map(r=>({r,day:ganttEventDay(r)})).filter(x=>x.day!==null&&x.day>=first&&x.day<=last);
 const milestoneRow=e('div',undefined,'r-gantt-row r-gantt-milestones'),milestoneLabel=e('div','Events','r-gantt-label'),milestoneTrack=e('div',undefined,'r-gantt-track');let lanes=[];
 for(const {r,day} of milestones.sort((a,b)=>a.day-b.day)){let lane=lanes.findIndex(end=>day>end+Math.ceil(viewDays*.16));if(lane<0)lane=lanes.length;lanes[lane]=day;const marker=b(r.title,()=>viewEvent(r));marker.classList.add('r-gantt-event');marker.style.left=pct(day-first+.5)+'%';marker.style.top=(10+lane*36)+'px';if(day-first>days-viewDays*.22)marker.classList.add('r-gantt-event-end');marker.title=r.title+' · '+ganttFormat(day,{month:'short',day:'numeric',year:'numeric'});const eventCopy=e('span',undefined,'r-gantt-event-copy');eventCopy.append(e('strong',r.title),e('small',ganttFormat(day,{month:'short',day:'numeric'})));marker.replaceChildren(e('i'),eventCopy);milestoneTrack.append(marker)}
 const milestoneHeight=Math.max(46,lanes.length*36+18);milestoneRow.style.height=milestoneHeight+'px';if(!milestones.length)milestoneTrack.append(e('span','No events scheduled','r-gantt-no-events'));milestoneRow.append(milestoneLabel,milestoneTrack);if(milestones.length||state.showEmpty){body.append(milestoneRow);y+=milestoneHeight;}
 const groups=new Map(),labels=new Map();function groupKey(r){return groupMode==='member'?(r.data?.assignee||''):groupMode==='status'?actions.stage(r):(r.data?.department||'')}
 for(const [key,label] of actions.groups(groupMode)){groups.set(key,[]);labels.set(key,label)}
 for(const r of items){const span=ganttSpan(r);if(!span||span.end<first||span.start>last)continue;const key=groupKey(r);if(!groups.has(key)){groups.set(key,[]);labels.set(key,groupMode==='member'?operationPerson(key):groupMode==='status'?actions.stageLabel(key):key||'Unassigned')}groups.get(key).push({r,span})}
 if(!state.showEmpty)for(const [key,group] of groups)if(!group.length)groups.delete(key);
 function createAt(ev,key,track){if(!actions.editable||ev.target.closest('button'))return;const day=Math.max(first,Math.min(last,first+Math.floor((ev.clientX-track.getBoundingClientRect().left)/dayWidth())));actions.create(isoDay(day),groupMode,key)}
 for(const [key,group] of groups){const dep=labels.get(key)||'Unassigned';const section=e('section',undefined,'r-gantt-row r-gantt-group'),label=e('div',undefined,'r-gantt-label'),tracks=e('div',undefined,'r-gantt-group-tracks'),toggle=b(dep,()=>{if(state.collapsed.has(key))state.collapsed.delete(key);else state.collapsed.add(key);redraw()});toggle.classList.add('r-gantt-department');toggle.dataset.tint=ganttColor(dep);toggle.setAttribute('aria-expanded',String(!state.collapsed.has(key)));toggle.replaceChildren(e('i'),e('span',dep),e('small',String(group.length)),e('span',state.collapsed.has(key)?'›':'⌄'));label.append(toggle);section.append(label,tracks);
 if(state.collapsed.has(key)){tracks.append(e('div',undefined,'r-gantt-track r-gantt-collapsed'));y+=32}else{if(!group.length){const blank=e('div',undefined,'r-gantt-track r-gantt-task-track r-gantt-blank');blank.append(e('span','No scheduled tasks'));blank.ondblclick=ev=>createAt(ev,key,blank);tracks.append(blank);y+=46}group.sort((a,b)=>a.span.start-b.span.start||a.span.end-b.span.end);for(const {r,span} of group){const track=e('div',undefined,'r-gantt-track r-gantt-task-track'),d=r.data||{},start=Math.max(first,span.start),end=Math.min(last,span.end),offset=pct(start-first),width=pct(end-start+1),progress=d.status==='done'?100:d.checklist?.length?Math.round(100*d.checklist.filter(x=>x.done).length/d.checklist.length):null;
 const bar=b(r.title,()=>openDetails(r));bar.classList.add('r-gantt-bar');bar.dataset.tint=ganttColor(d.department||dep);bar.dataset.record=r.id;bar.dataset.selected=String(state.selected===r.id);bar.dataset.overdue=String(d.status!=='done'&&ganttDate(d.due)!==null&&ganttDate(d.due)<today);bar.dataset.done=String(d.status==='done');bar.style.left=offset+'%';bar.style.width=width+'%';bar.title=r.title+' · '+(d.start?'Start '+d.start+' · ':'')+(d.due?'Due '+d.due:'')+' · '+operationPerson(d.assignee)+(progress!==null?' · '+progress+'% checklist complete':'');bar.setAttribute('aria-label',bar.title);bar.replaceChildren(e('span',d.status==='done'?'✓':'○','r-gantt-task-state'),e('span',r.title,'r-gantt-bar-title'));if(progress!==null){const fill=e('i',undefined,'r-gantt-progress');fill.style.width=progress+'%';bar.prepend(fill);bar.append(e('small',progress+'%','r-gantt-percent'))}const member=(team.members||[]).find(m=>m.id===d.assignee);if(member&&!span.point&&(end-start+1)/viewDays>=.13){const avatar=memberAvatar(member);avatar.title=member.name;bar.append(avatar)}
 if(span.point||(end-start+1)/viewDays<.10){bar.classList.add('r-gantt-point');if(span.point){bar.style.left=pct(start-first+.5)+'%';bar.style.width='16px';bar.replaceChildren(e('span',d.status==='done'?'✓':'','r-gantt-point-diamond'));}const textLabel=b(r.title,()=>openDetails(r));textLabel.classList.add('r-gantt-point-label');textLabel.dataset.record=r.id;textLabel.dataset.selected=String(state.selected===r.id);textLabel.dataset.tint=ganttColor(d.department||dep);textLabel.style.left=(span.point?pct(start-first+.5):offset+width)+'%';if(end-first>days-viewDays*.22)textLabel.classList.add('r-gantt-point-label-end');track.append(textLabel)}
 if(actions.editable)attachScheduleDrag(bar,r,span,track);track.ondblclick=ev=>createAt(ev,key,track);track.append(bar);tracks.append(track);positions.set(r.id,{start:span.point?pct(start-first+.5)*10:offset*10,end:span.point?pct(start-first+.5)*10:(offset+width)*10,y:y+23,dependency:d.dependency});y+=46}}
 body.append(section)}
 if(!groups.size){const row=e('div',undefined,'r-gantt-row'),lab=e('div','Tasks','r-gantt-label'),track=e('div',undefined,'r-gantt-track r-gantt-empty');track.append(e('p',loaded?'No scheduled tasks in this part of the timeline.':'Loading tasks…'));row.append(lab,track);body.append(row);y+=72}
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
 map.append(e('small',ganttFormat(mapStart,{month:'short',year:'numeric'})),mapTrack,e('small',ganttFormat(mapEnd,{month:'short',year:'numeric'})));const navigator=e('section',undefined,'r-gantt-season-fold');navigator.hidden=!state.showNavigator;navigator.append(e('strong',t('Season navigator')),map);navCheck.onchange=()=>{state.showNavigator=navCheck.checked;navigator.hidden=!state.showNavigator};card.append(navigator);
  const competition=allEvents.map(r=>({r,day:ganttEventDay(r)})).filter(x=>x.day!==null&&x.day>=today&&(x.r.robotics_options?.ftc_key||x.r.robotics_options?.category==='competition')).sort((a,b)=>a.day-b.day)[0];
 if(competition){const countdown=b((competition.day===today?'Today':competition.day-today+((competition.day-today)===1?' day until':' days until'))+' · '+competition.r.title,()=>viewEvent(competition.r));countdown.classList.add('r-gantt-countdown');context.append(countdown)}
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
 const help=e('details',undefined,'r-gantt-help');help.append(e('summary',t('Timeline help')),e('p',t('Drag the calendar to browse dates. Drag a task to reschedule it, or its edges to change duration. Double-click a date in a group to add a task. Ctrl/⌘ + scroll to zoom.'),'r-gantt-note'));optionPanel.append(help);workspace.append(card,details);host.append(workspace);

 // Each rendered range has a buffer on either side, so swiping works even at the default zoom.
 let ready=false,rebaseTimer=0,drag=null,pinch=null,wheelAmount=0,lastWheel=0;
 const rail=()=>headLabel.getBoundingClientRect().width;
 const dayWidth=()=>Math.max(1,(grid.getBoundingClientRect().width-rail())/days);
 const viewportDays=()=>Math.max(1,(scroll.clientWidth-rail())/dayWidth());
 const visibleStart=()=>first+scroll.scrollLeft/dayWidth();
 function updateRange(){const from=Math.floor(visibleStart()+.001),to=Math.min(last,Math.max(from,Math.ceil(visibleStart()+viewportDays()-.001)-1));visibleRange.textContent=ganttFormat(from,{month:'short',day:'numeric'})+' – '+ganttFormat(to,{month:'short',day:'numeric',year:'numeric'});visibleRange.title=ganttFormat(from,{month:'long',day:'numeric',year:'numeric'})+' – '+ganttFormat(to,{month:'long',day:'numeric',year:'numeric'});state.first=from;const count=items.filter(r=>{const span=ganttSpan(r);return span&&span.start<=to&&span.end>=from}).length,eventCount=allEvents.filter(r=>{const day=ganttEventDay(r);return day!==null&&day>=from&&day<=to}).length;rangeSummary.textContent=loaded?count+' '+t(count===1?'scheduled task':'scheduled tasks')+' · '+eventCount+' '+t(eventCount===1?'event':'events')+' '+t('in view'):t('Loading schedule…');mapWindow.style.left=100*(from-mapStart)/mapDays+'%';mapWindow.style.width=100*viewportDays()/mapDays+'%';mapTrack.setAttribute('aria-valuenow',String(from));mapTrack.setAttribute('aria-valuetext',visibleRange.textContent);actions.persist(state)}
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
 const info=parse(team.name),hero=e('section',undefined,'r-task-hero'),copy=e('div'),actions=e('div',undefined,'r-actions'),phone=matchMedia('(max-width:760px)').matches;if(phone){hero.classList.add('dw-ref-banner');copy.append(e('h1',t('Tasks')),e('small',info.name));hero.append(icon('tasks'),copy,actions)}else{copy.append(e('span',info.program+' #'+info.number+' · '+info.name,'r-task-eyebrow'),e('h1',t('Tasks')),e('p',t('Plan work, assign responsibilities and track deadlines.')));hero.append(copy,actions)}
 const form=(record=null,stage='todo',extra={})=>operationForm('task',record,rows,load,{columns,stage,...extra});
 if(editable)actions.append(b('+ New task',()=>form(),true));if(manager)actions.append(b('+ Add column',()=>{const {d,f}=modal('Add column'),name=field(f,'Column name',input('column-name','text',{required:true,maxLength:50,placeholder:'Review'}),true);formActions(f,d,async()=>{await api(operationPath('task_column',id),'POST',{title:name.value});await load()})}));main.append(hero);
 const tabs=e('nav',undefined,'r-task-tabs dw-ref-tabs'),tools=e('div',undefined,'r-task-tools'),search=input('operations-search','search',{placeholder:t('Search tasks…')}),assignee=select('task-member',[['','All members'],['__none','Unassigned'],...(team.members||[]).map(m=>[m.id,m.name])]),department=select('task-department',[['','All departments'],['__none','Unassigned'],...departmentNames().map(x=>[x,x])]),priority=select('task-priority',[['','All priorities'],['high','High'],['normal','Normal'],['low','Low']]),status=e('p',t('Loading tasks…'),'r-task-status'),board=e('div',undefined,'r-task-board dw-ref-board');
 status.setAttribute('role','status');search.setAttribute('aria-label',t('Search tasks'));assignee.setAttribute('aria-label',t('Filter member'));department.setAttribute('aria-label',t('Filter department'));priority.setAttribute('aria-label',t('Filter priority'));
 if(taskMine)assignee.value=who;
 const filterMenu=e('details',undefined,'r-task-filters'),summary=e('summary',undefined,'r-button'),filterPanel=e('div',undefined,'r-task-filter-panel');const filterIcon=icon('more');filterIcon.firstChild.setAttribute('d','M4 7h16M7 12h10M10 17h4');filterIcon.setAttribute('aria-hidden','true');summary.append(filterIcon,e('span',t('Filters')));const filterCount=e('span',undefined,'r-task-filter-count');filterCount.hidden=true;summary.append(filterCount);const filterField=(name,control)=>{const label=e('label',undefined,'r-task-filter-field');label.append(e('span',t(name)),control);return label};
 const mine=b('My Tasks',()=>{assignee.value=assignee.value===who?'':who;draw()});mine.classList.add('r-task-mine');const clear=b('Clear filters',()=>{department.value='';priority.value='';assignee.value='';draw()});const done=b('Done',()=>{filterMenu.open=false;summary.focus()});const filterFooter=e('div',undefined,'r-task-filter-footer');filterFooter.append(clear,done);filterPanel.append(mine,filterField('Member',assignee),filterField('Department',department),filterField('Priority',priority),filterFooter);if(manager&&actions.lastElementChild&&!actions.lastElementChild.classList.contains('r-primary')){const columnAction=actions.lastElementChild;columnAction.classList.add('r-task-column-action');filterPanel.append(columnAction)}filterMenu.append(summary,filterPanel);filterMenu.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&filterMenu.open){ev.preventDefault();filterMenu.open=false;summary.focus()}});main.addEventListener('click',ev=>{if(filterMenu.open&&!filterMenu.contains(ev.target))filterMenu.open=false});
 for(const [key,label] of [['board','Board'],['list','List'],['timeline','Timeline']]){const button=b(label,()=>{operationTabs.task=key;draw()});button.dataset.view=key;tabs.append(button)}
 const mobileProgress=e('section',undefined,'r-task-mobile-progress'),mobileStages=e('nav',undefined,'r-task-mobile-stages');mobileStages.setAttribute('aria-label',t('Task columns'));const mobileActions=e('div',undefined,'r-simple-task-actions'),taskToolbar=e('div',undefined,'r-task-toolbar');tools.append(search,filterMenu);taskToolbar.append(tabs,tools);if(editable)mobileActions.append(phone?refAction('New Task',()=>form(),true,'tasks'):b('+ New task',()=>form(),true));if(phone){hero.querySelector('.r-actions')?.classList.add('dw-ref-support');const details=e('details',undefined,'dw-ref-details'),label=e('summary',t('Search, filters & progress'));details.append(label,mobileProgress,tools,mobileStages);main.append(tabs,mobileActions,details,status,board)}else main.append(mobileProgress,taskToolbar,status,mobileStages,board,mobileActions);
 const mobileMedia=matchMedia('(max-width:760px)');const onLayout=()=>{if(valid())draw();else mobileMedia.removeEventListener('change',onLayout)};mobileMedia.addEventListener('change',onLayout);
 const valid=()=>board.isConnected&&id===team?.id&&who===session?.user?.id;
 function currentStage(r){return columns.some(c=>c[0]===taskStage(r))?taskStage(r):(r.data?.status||'todo')}
 async function move(r,stage){if(!editable||moving||!valid()||currentStage(r)===stage||!columns.some(c=>c[0]===stage))return;moving=true;status.textContent=t('Saving task…');try{await api(operationPath('task',id),'PATCH',{id:r.id,expected_updated_at:r.updated_at,data:{status:defaults.some(c=>c[0]===stage)?stage:'doing',stage:defaults.some(c=>c[0]===stage)?'':stage}});await load()}catch(err){if(valid())status.textContent=err.message}finally{moving=false}}
 function viewTask(r){if(editable){form(r);return}const {d,f}=modal(r.title),data=r.data||{};f.append(e('p',data.notes||t('No description'),'r-wide'),row('Status',columns.find(c=>c[0]===currentStage(r))?.[1]||''),row('Assigned member',operationPerson(data.assignee)),row('Start date',data.start||'—'),row('Due date',data.due||'—'));for(const x of data.checklist||[])f.append(e('p',(x.done?'✓ ':'○ ')+x.text,'r-wide'));for(const x of data.attachments||[]){const link=operationLink(x.name||'Open file',x.url);if(link)f.append(link)}for(const x of data.comments||[])f.append(e('p',operationPerson(x.author_id)+': '+x.text,'r-wide'));f.append(b('Close',()=>d.close()))}
 function tile(r){const data=r.data||{},card=e('article',undefined,'r-task-card dw-ref-task'),tags=e('div',undefined,'r-task-tags'),title=b(r.title,()=>viewTask(r));title.classList.add('r-task-title');if(data.department){const dep=e('span',data.department,'r-task-department dw-ref-tag');let hash=0;for(const ch of data.department)hash=(hash*31+ch.charCodeAt(0))>>>0;dep.dataset.tint=String(hash%4);tags.append(dep)}if(data.priority==='high'||data.priority==='low'){const p=e('span',data.priority==='high'?t('High priority'):t('Low priority'),'r-task-priority');p.dataset.priority=data.priority;tags.append(p)}if(tags.children.length)card.append(tags);card.append(title);if(data.notes)card.append(e('p',data.notes,'r-task-note'));if(data.dependency)card.append(e('small',t('Depends on')+': '+(rows.find(x=>x.id===data.dependency)?.title||t('Removed task')),'r-task-dependency'));
 const footer=e('div',undefined,'r-task-card-footer'),details=e('div',undefined,'r-task-card-meta');if(data.due){const due=e('span','◷ '+data.due);due.dataset.overdue=String(data.status!=='done'&&data.due<new Date().toLocaleDateString('en-CA'));details.append(due)}if(data.checklist?.length)details.append(e('span','✓ '+data.checklist.filter(x=>x.done).length+'/'+data.checklist.length));if(data.comments?.length)details.append(e('span','☏ '+data.comments.length));if(data.attachments?.length)details.append(e('span','↗ '+data.attachments.length));footer.append(details);const member=(team.members||[]).find(m=>m.id===data.assignee);if(member){const face=memberAvatar(member);face.title=member.name;footer.append(face)}else footer.append(e('small',t('Unassigned')));card.append(footer);
 if(editable){const menu=e('details',undefined,'r-task-card-menu'),toggle=e('summary','⋯'),items=e('div',undefined,'r-task-card-menu-items'),stage=select('move-stage',columns);stage.value=currentStage(r);stage.setAttribute('aria-label',t('Move task')+' · '+r.title);stage.onchange=()=>{const target=stage.value;menu.open=false;void move(r,target)};items.append(e('small',t('Move to')),stage,b('Edit',()=>form(r)),b('Delete',()=>task(async()=>{if(!valid()||!confirm('Delete this task?'))return;await api(operationPath('task',id),'DELETE',{id:r.id});await load()})));toggle.setAttribute('aria-label',t('Task options')+' · '+r.title);menu.append(toggle,items);card.append(menu);card.draggable=true;card.ondragstart=ev=>{dragged=r.id;ev.dataTransfer.setData('text/plain',r.id);ev.dataTransfer.effectAllowed='move';card.classList.add('r-task-dragging')};card.ondragend=()=>{dragged='';card.classList.remove('r-task-dragging');for(const col of board.querySelectorAll('[data-drop=true]'))col.removeAttribute('data-drop')}}
 return card}
 function draw(){if(!valid())return;for(const n of tabs.children)n.setAttribute('aria-pressed',String(n.dataset.view===operationTabs.task));const q=search.value.trim().toLowerCase(),filtered=rows.filter(r=>{const d=r.data||{};return (!assignee.value||(assignee.value==='__none'?!d.assignee:d.assignee===assignee.value))&&(!department.value||(department.value==='__none'?!d.department:d.department===department.value))&&(!priority.value||d.priority===priority.value)&&[r.title,d.notes,d.department,operationPerson(d.assignee)].join(' ').toLowerCase().includes(q)});board.replaceChildren();board.dataset.view=operationTabs.task;main.dataset.taskView=operationTabs.task;
 const activeFilters=[assignee.value,department.value,priority.value].filter(Boolean).length;filterCount.hidden=!activeFilters;filterCount.textContent=String(activeFilters);mine.setAttribute('aria-pressed',String(assignee.value===who));clear.disabled=!activeFilters;
 const complete=rows.filter(r=>currentStage(r)==='done').length,pct=rows.length?Math.round(complete*100/rows.length):0;
 const progressCopy=e('div',undefined,'r-task-mobile-progress-copy'),progressTrack=e('div',undefined,'r-task-mobile-progress-track'),progressFill=e('span');
 progressCopy.append(e('strong',complete+' / '+rows.length+' '+t('Completed').toLowerCase()),e('span',pct+'%'));progressTrack.setAttribute('role','progressbar');progressTrack.setAttribute('aria-label',t('Task completion'));progressTrack.setAttribute('aria-valuemin','0');progressTrack.setAttribute('aria-valuemax','100');progressTrack.setAttribute('aria-valuenow',String(pct));progressFill.style.width=pct+'%';progressTrack.append(progressFill);const ring=e('div',undefined,'r-simple-progress-ring');ring.style.setProperty('--progress',pct+'%');ring.setAttribute('role','progressbar');ring.setAttribute('aria-label',t('Task completion'));ring.setAttribute('aria-valuemin','0');ring.setAttribute('aria-valuemax','100');ring.setAttribute('aria-valuenow',String(pct));const progressText=e('div',undefined,'r-simple-progress-text');progressText.append(e('strong',complete+' '+t('of')+' '+rows.length+' '+t('Completed').toLowerCase()),e('small',pct+'%'));const total=e('div',undefined,'r-simple-progress-total');total.append(e('strong',String(rows.length)),e('small',t('Total tasks')));mobileProgress.replaceChildren(ring,progressText,total);
 mobileStages.replaceChildren();mobileStages.hidden=operationTabs.task!=='board';
 if(operationTabs.task==='board'){for(const [key,label] of columns){const chip=b(label,()=>{const lane=[...board.children].find(x=>x.dataset.stage===key);lane?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});chip.classList.add('r-task-stage-chip');chip.dataset.stage=key;chip.append(e('span',String(filtered.filter(r=>currentStage(r)===key).length),'r-task-stage-number'));mobileStages.append(chip)}}
 if(operationTabs.task==='board'){for(const [key,label] of columns){const group=filtered.filter(r=>currentStage(r)===key),col=e('section',undefined,'r-task-column dw-ref-column'),head=e('div',undefined,'r-task-column-head'),body=e('div',undefined,'r-task-column-body');col.dataset.stage=key;head.append(e('i'),e('h2',label),e('span',String(group.length),'r-task-count'));if(editable){const quick=b('+',()=>form(null,key));quick.setAttribute('aria-label',t('Add task')+' · '+label);quick.classList.add('r-task-lane-quick');head.append(quick)}col.append(head,body);for(const r of group)body.append(tile(r));if(!group.length)body.append(e('p',t(loaded?'No tasks yet':'Loading…'),'r-task-empty'));if(editable){const add=b('+ Add task',()=>form(null,key));add.classList.add('r-task-add');col.append(add);col.ondragover=ev=>{if(dragged){ev.preventDefault();ev.dataTransfer.dropEffect='move';col.dataset.drop='true'}};col.ondragleave=ev=>{if(!col.contains(ev.relatedTarget))col.removeAttribute('data-drop')};col.ondrop=ev=>{ev.preventDefault();col.removeAttribute('data-drop');const r=rows.find(x=>x.id===dragged&&x.id===ev.dataTransfer.getData('text/plain'));if(r)void move(r,key);dragged=''}}board.append(col)}}
 else if(operationTabs.task==='timeline'){renderTaskTimeline(board,filtered,timelineEvents,timelineState,draw,viewTask,r=>scheduleDetails(r,!!eventType(r)),loaded,{editable,stage:currentStage,stageLabel:key=>columns.find(c=>c[0]===key)?.[1]||key,taskName:key=>rows.find(r=>r.id===key)?.title||'Removed task',getTask:key=>rows.find(r=>r.id===key),blocked:key=>rows.filter(r=>r.data?.dependency===key),patch:async(r,data)=>{if(!editable||moving||!valid())return false;moving=true;status.textContent='Saving task…';try{await api(operationPath('task',id),'PATCH',{id:r.id,expected_updated_at:r.updated_at,data});await load();return true}catch(err){if(valid())status.textContent=err.message;return false}finally{moving=false}},groups:mode=>mode==='status'?columns:mode==='member'?(team.members||[]).filter(m=>!assignee.value||assignee.value===m.id).map(m=>[m.id,m.name||'Member']):departmentNames().filter(n=>!department.value||department.value===n).map(n=>[n,n]),create:(date,mode,key)=>{if(editable&&valid())form(null,mode==='status'?key:'todo',{date,department:mode==='department'?key:'',assignee:mode==='member'?key:''})},complete:r=>void move(r,'done'),saveDates:async(r,data)=>{if(!editable||moving||!valid())return;moving=true;status.textContent='Saving task dates…';try{await api(operationPath('task',id),'PATCH',{id:r.id,expected_updated_at:r.updated_at,data});await load()}catch(err){if(valid())status.textContent=err.message}finally{moving=false}},persist:state=>{try{localStorage.setItem(prefKey,JSON.stringify({days:state.days,group:state.group}))}catch{}}})}
 else{for(const r of filtered){const line=e('div',undefined,'r-task-list-row');line.append(e('span',columns.find(c=>c[0]===currentStage(r))?.[1]||'', 'r-task-list-stage'),tile(r));board.append(line)}if(!filtered.length)board.append(e('p',t('No tasks to show.'),'r-task-empty'))}}
 async function load(){const ticket=++version;status.dataset.ready='false';status.textContent=t('Loading tasks…');try{const [result,extra]=await Promise.all([api(operationPath('task',id)),api(operationPath('task_column',id))]);if(!valid()||ticket!==version)return;rows=Array.isArray(result)?result:[];columns=[...defaults,...(Array.isArray(extra)?extra:[]).map(x=>[x.id,x.title])];loaded=true;status.dataset.ready='true';status.textContent=rows.length+' '+t(rows.length===1?'Task':'Tasks').toLowerCase()+' · '+rows.filter(r=>r.data?.status==='done').length+' '+t('Completed').toLowerCase();draw()}catch(err){if(valid()&&ticket===version){status.replaceChildren(e('span',err.message),b('Retry',load))}}}
 search.oninput=draw;assignee.onchange=draw;department.onchange=draw;priority.onchange=draw;draw();void load();void api('events?tracker_id='+encodeURIComponent(id)).then(result=>{if(!valid())return;timelineEvents=Array.isArray(result)?result:[];if(operationTabs.task==='timeline')draw()}).catch(()=>{});
}


function documentPaths(rows){
 const paths=new Set();for(const r of rows){let path=String(r.data?.folder||'');if(!path)continue;paths.add(path);while(path.lastIndexOf('/')>0){path=path.slice(0,path.lastIndexOf('/'));paths.add(path)}}return [...paths].sort((x,y)=>x.localeCompare(y));
}
function documentFileLabel(r){const d=r.data||{};return d.file?String(d.file.name||'').split('.').pop().toUpperCase():'LINK'}
function documentGlyph(key){const s=icon('more'),paths={file:'M6 3h8l4 4v14H6zM14 3v5h5M9 12h6M9 16h6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M4 5h16M4 12h16M4 19h16',dots:'M5 12h.01M12 12h.01M19 12h.01',folder:'M3 5h7l2 3h9v12H3z',department:'M12 3 3 8l9 5 9-5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',sort:'M7 20V4M3 8l4-4 4 4M17 4v16m-4-4 4 4 4-4',link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m0 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2'};s.firstChild.setAttribute('d',paths[key]||paths.file);if(key==='dots')s.setAttribute('stroke-width','3');return s}
function renderDocuments(main){
 const id=team.id,who=session.user.id,editable=operationWrite('resource'),panel=e('section',undefined,'r-doc-browser'),search=input('document-search','search',{placeholder:t('Search all documents…')}),department=select('document-department',[['','All departments'],['__all','Entire team'],...departmentNames().map(n=>[n,n])]),sort=select('document-sort',[['recent','Last modified'],['name','Name A–Z'],['size','File size']]),views=e('div',undefined,'r-doc-views'),crumb=e('nav',undefined,'r-doc-crumb'),status=e('p',t('Loading documents…'),'r-doc-status'),folders=e('div',undefined,'r-doc-folders'),files=e('div',undefined,'r-doc-files');
 const phone=window.innerWidth<=760,viewKey='doweo-doc-view:'+who+(phone?':phone':'');
 let rows=[],folder='',version=0,loaded=false,view=phone?'grid':'list',dragged=null,changing=false,quickView='all';const docKey='doweo-doc-quick:'+who+':'+id;let docPrefs={stars:[],recent:{}};try{const saved=JSON.parse(localStorage.getItem(docKey)||'null');if(saved&&Array.isArray(saved.stars)&&saved.recent&&typeof saved.recent==='object')docPrefs=saved}catch{}const savePrefs=()=>{try{localStorage.setItem(docKey,JSON.stringify(docPrefs))}catch{}};const markRecent=r=>{docPrefs.recent[r.id]=Date.now();savePrefs()};try{const savedView=localStorage.getItem(viewKey);if(savedView==='grid'||savedView==='list')view=savedView}catch{}
 const alive=()=>panel.isConnected&&team?.id===id&&session?.user?.id===who;
 const addFile=()=>operationForm('resource',null,rows,load,{folder});
 function newFolder(){const {d,f}=modal('New folder'),name=field(f,'Folder name',input('folder-name','text',{required:true,maxLength:80}),true);formActions(f,d,async()=>{const label=name.value.trim();if(!label||label==='.'||label==='..'||label.includes('/')||/[\x00-\x1f]/.test(label))throw Error('Enter a folder name without slashes.');const path=folder?folder+'/'+label:label;if(path.length>80)throw Error('Folder path must be 80 characters or fewer.');if(documentPaths(rows).some(p=>p.toLowerCase()===path.toLowerCase()))throw Error('A folder with this name already exists.');await api(operationPath('resource',id),'POST',{title:label,data:{folder:path,is_folder:true}});await load()})}
 const actions=[];if(editable){const folderButton=b('+ New folder',newFolder),documentButton=b('+ New document',addFile,true);folderButton.dataset.documentAction='new-folder';documentButton.dataset.documentAction='new-document';actions.push(folderButton,documentButton)}heading(main,t('Documents'),...actions);
 main.lastElementChild.classList.add('r-doc-heading');const toolbar=e('div',undefined,'r-doc-toolbar'),searchWrap=e('div',undefined,'r-doc-search');searchWrap.append(rosterIcon('search'),search);search.setAttribute('aria-label',t('Search documents'));department.setAttribute('aria-label',t('Filter department'));sort.setAttribute('aria-label',t('Sort documents'));views.setAttribute('role','group');views.setAttribute('aria-label',t('Document view'));for(const key of ['list','grid']){const btn=b(key==='list'?'List view':'Grid view',()=>{view=key;try{localStorage.setItem(viewKey,key)}catch{}draw()});btn.replaceChildren(documentGlyph(key));btn.dataset.view=key;btn.setAttribute('aria-label',t(key==='list'?'List view':'Grid view'));btn.title=t(key==='list'?'List view':'Grid view');views.append(btn)}function filterControl(control,label,glyph){const wrap=e('div',undefined,'r-doc-filter'),caption=e('span',t(label),'r-doc-filter-label');caption.setAttribute('aria-hidden','true');wrap.append(documentGlyph(glyph),caption,control);return wrap}
 const filters=e('div',undefined,'r-doc-filter-row');filters.append(filterControl(department,'Department','department'),filterControl(sort,'Sort','sort'),views);toolbar.append(searchWrap,filters);crumb.setAttribute('aria-label',t('Folder location'));status.setAttribute('role','status');const quick=e('div',undefined,'r-actions r-doc-quick');for(const [key,label] of [['all','All files'],['starred','Starred'],['recent','Recently opened']]){const n=b(label,()=>{quickView=key;draw()});n.dataset.quickView=key;quick.append(n)}if(phone){panel.classList.add('r-doc-phone');const filterDetails=e('details',undefined,'r-doc-mobile-filters'),filterToggle=e('summary',undefined,'r-button');filterToggle.append(documentGlyph('sort'),e('span',t('Filters & sort')));filterDetails.append(filterToggle,filters);const tools=e('div',undefined,'r-doc-mobile-tools');tools.append(filterDetails,views);const create=e('div',undefined,'r-doc-create-row');create.append(...actions);panel.append(searchWrap,quick);if(actions.length)panel.append(create);panel.append(tools,crumb,folders,status,files);}else panel.append(toolbar,quick,crumb,status,folders,files);main.append(panel);
 function goFolder(path){quickView='all';folder=path;search.value='';draw()}

 const parentPath=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')):'',leafPath=p=>p.slice(p.lastIndexOf('/')+1);
 const under=(path,root)=>path===root||path.startsWith(root+'/');
 function resetDrag(){dragged=null;panel.querySelectorAll('.r-doc-drop-active,.r-doc-dragging').forEach(n=>n.classList.remove('r-doc-drop-active','r-doc-dragging'))}
 function dragSource(node,item){if(!editable)return;node.draggable=true;node.addEventListener('dragstart',ev=>{if(changing||!ev.dataTransfer){ev.preventDefault();return}dragged=item;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('application/x-doweo-document',item.kind);node.classList.add('r-doc-dragging');ev.stopPropagation()});node.addEventListener('dragend',resetDrag)}
 function canDrop(dest){if(!editable||!dragged||changing)return false;if(dragged.kind==='file')return (dragged.record.data?.folder||'')!==dest;return parentPath(dragged.path)!==dest&&!under(dest,dragged.path)}
 function dropTarget(node,dest){if(!editable)return;node.addEventListener('dragover',ev=>{if(!canDrop(dest))return;ev.preventDefault();ev.stopPropagation();ev.dataTransfer.dropEffect='move';node.classList.add('r-doc-drop-active')});node.addEventListener('dragleave',ev=>{if(!node.contains(ev.relatedTarget))node.classList.remove('r-doc-drop-active')});node.addEventListener('drop',ev=>{if(!canDrop(dest))return;ev.preventDefault();ev.stopPropagation();const item=dragged;resetDrag();void task(async()=>{changing=true;try{if(item.kind==='file')await saveFileMove(item.record,dest);else await saveFolderChange(item.path,dest?dest+'/'+leafPath(item.path):leafPath(item.path));}finally{changing=false;await load()}})})}
 async function saveFileMove(r,dest){if(!alive())throw Error('Team changed');if(dest&&!documentPaths(rows).includes(dest))throw Error('Folder no longer exists');await api(operationPath('resource',id),'PATCH',{id:r.id,title:r.title,data:{...r.data,folder:dest},expected_updated_at:r.updated_at});}
 async function saveFolderChange(source,dest){if(!alive())throw Error('Team changed');await api(operationPath('resource',id),'PATCH',{folder_action:'rename',source,destination:dest});if(under(folder,source))folder=dest+folder.slice(source.length)}
 function renameFile(r){const {d,f}=modal('Rename document'),name=field(f,'Document name',input('document-name','text',{required:true,maxLength:160,value:r.title}),true);formActions(f,d,async()=>{const title=name.value.trim();if(!title)throw Error('Enter a document name.');await api(operationPath('resource',id),'PATCH',{id:r.id,title,data:r.data,expected_updated_at:r.updated_at});await load()})}
 function renameFolder(path){const {d,f}=modal('Rename folder'),name=field(f,'Folder name',input('folder-name','text',{required:true,maxLength:80,value:leafPath(path)}),true);formActions(f,d,async()=>{const label=name.value.trim();if(!label||label==='.'||label==='..'||/[\/\\\x00-\x1f]/.test(label))throw Error('Enter a folder name without slashes.');const base=parentPath(path);await saveFolderChange(path,base?base+'/'+label:label);await load()})}
 function moveFolder(path){const {d,f}=modal('Move folder'),dest=field(f,'Destination',select('destination',[['','Team documents'],...documentPaths(rows).filter(p=>!under(p,path)).map(p=>[p,p])]),true);dest.value=parentPath(path);formActions(f,d,async()=>{await saveFolderChange(path,dest.value?dest.value+'/'+leafPath(path):leafPath(path));await load()})}
 function deleteFolder(path){const children=rows.filter(r=>under(String(r.data?.folder||''),path)&&(!r.data?.is_folder||r.data.folder!==path));if(children.length){const {d,f}=modal('Folder is not empty');f.append(e('p',t('Move all files and subfolders out before deleting this folder.'),'r-wide'),b('Close',()=>d.close()));return}if(!confirm(t('Delete empty folder')+' “'+leafPath(path)+'”?'))return;void task(async()=>{try{await api(operationPath('resource',id),'PATCH',{folder_action:'delete',source:path});if(under(folder,path))folder=parentPath(path)}finally{await load()}})}
 
function documentActionIcon(key){
 const s=documentGlyph('file'),paths={preview:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',rename:'M4 20l4-1 12-12-4-4L4 15zM13 6l4 4',edit:'M13 3H5v18h14v-9M9 16l1-4 8-8 3 3-8 8z',move:'M3 5h7l2 3h9v12H3zM8 14h8m-3-3 3 3-3 3',history:'M3 12a9 9 0 1 1 3 6.7M3 5v7h7m2-5v5l3 2',delete:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m0 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2'};
 s.firstChild.setAttribute('d',paths[key]||paths.edit);return s;
}
function documentMenu(label){
 const menu=e('details',undefined,'r-doc-menu'),toggle=e('summary',undefined,'r-doc-menu-toggle'),items=e('div',undefined,'r-doc-menu-items');
 toggle.append(documentGlyph('dots'));toggle.setAttribute('aria-label',label);toggle.title=label;menu.append(toggle,items);
 function position(){
  if(!menu.open||!menu.isConnected)return;
  items.style.removeProperty('--doc-menu-shift');items.style.removeProperty('--doc-menu-max');menu.removeAttribute('data-up');
  const anchor=toggle.getBoundingClientRect(),viewportWidth=document.documentElement.clientWidth,viewportHeight=window.innerHeight;
  const below=viewportHeight-anchor.bottom-12,above=anchor.top-12,up=items.scrollHeight>below&&above>below;
  menu.toggleAttribute('data-up',up);items.style.setProperty('--doc-menu-max',Math.max(48,up?above:below)+'px');
  const bounds=items.getBoundingClientRect();const shift=bounds.right>viewportWidth-8?viewportWidth-8-bounds.right:bounds.left<8?8-bounds.left:0;
  items.style.setProperty('--doc-menu-shift',shift+'px');
 }
 menu.addEventListener('toggle',()=>{if(menu.open){for(const other of panel.querySelectorAll('.r-doc-menu[open]'))if(other!==menu)other.open=false;position();}});
 menu.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!menu.contains(ev.relatedTarget))menu.open=false});
 const action=(name,glyph,fn,danger=false)=>{const button=b(name,()=>{menu.open=false;fn()});button.classList.add('r-doc-action');if(danger)button.classList.add('r-doc-action-danger');button.replaceChildren(documentActionIcon(glyph),e('span',t(name)));items.append(button)};
 const divider=()=>{if(items.children.length&&items.lastElementChild?.tagName!=='HR')items.append(e('hr',undefined,'r-doc-action-divider'))};
 return {menu,items,action,divider};
}
function folderPermissions(path){const folderRow=rows.find(r=>r.data?.is_folder===true&&r.data.folder===path);if(!folderRow){msg('Create this folder explicitly before changing permissions.',true);return;}const {d,f}=modal('Folder permissions'),dept=field(f,'Who can view this folder?',select('access-department',[['','Everyone on the team'],...departments().map(x=>[x.id,x.title])]),true);dept.value=folderRow.data?.access_department||'';f.append(e('p','This applies to the folder, its documents and nested folders. Managers retain access. A restricted parent folder still applies.','r-wide r-note'));formActions(f,d,async()=>{await api(operationPath('resource',id),'PATCH',{folder_action:'permissions',source:path,department_id:dept.value});await load()})}
function folderMenu(path){
 const {menu,action,divider}=documentMenu(t('Folder actions')+' · '+leafPath(path));
 action('Rename folder','rename',()=>renameFolder(path));action('Move folder','move',()=>moveFolder(path));if(rows.some(r=>r.data?.is_folder===true&&r.data.folder===path))action('Folder permissions','edit',()=>folderPermissions(path));divider();action('Delete folder','delete',()=>deleteFolder(path),true);return menu;
}
function menuFor(r){
 const d=r.data||{}, {menu,items,action,divider}=documentMenu(t('File actions')+' · '+r.title);
 action(docPrefs.stars.includes(r.id)?'Unstar':'Star document','history',()=>{docPrefs.stars=docPrefs.stars.includes(r.id)?docPrefs.stars.filter(x=>x!==r.id):[...docPrefs.stars,r.id];savePrefs();draw()});
 if(d.file){action('Preview','preview',()=>{markRecent(r);task(()=>downloadResource(r.id,id,d.file.name,'',true))});action('Download','download',()=>task(()=>downloadResource(r.id,id,d.file.name)))}
 if(d.url){const link=operationLink('Open link',d.url);if(link){link.classList.add('r-doc-action');link.replaceChildren(documentActionIcon('link'),e('span',t('Open link')));link.onclick=()=>{menu.open=false};items.append(link)}}
 if(editable||d.versions?.length)divider();
 if(editable){action('Rename document','rename',()=>renameFile(r));action('Edit document','edit',()=>operationForm('resource',r,rows,load));action('Move to folder','move',()=>moveFile(r))}
 if(d.versions?.length)action('Version history','history',()=>versionHistory(r));
 if(editable){divider();action('Delete document','delete',()=>task(async()=>{if(!confirm(t('Delete this document and its saved versions?')))return;await api(operationPath('resource',id),'DELETE',{id:r.id,expected_updated_at:r.updated_at});await load()}),true)}
 return menu;
}
 function moveFile(r){const {d,f}=modal('Move document'),dest=field(f,'Destination',select('destination',[['','Team documents'],...documentPaths(rows).map(p=>[p,p])]),true);dest.value=r.data?.folder||'';formActions(f,d,async()=>{await saveFileMove(r,dest.value);await load()})}
 function versionHistory(r){const {d,f}=modal('Version history');for(const v of r.data.versions||[]){const row=e('div',undefined,'r-resource-version r-wide');row.append(e('span',v.name+(v.uploaded_at?' · '+v.uploaded_at.slice(0,10):'')),b('Download',()=>task(()=>downloadResource(r.id,id,v.name,v.path.split('/').at(-1)))));f.append(row)}f.append(b('Close',()=>d.close()))}
 function openFile(r){markRecent(r);const d=r.data||{};if(d.file)task(()=>downloadResource(r.id,id,d.file.name,'',true));else if(d.url){const link=operationLink('Open',d.url);if(link)link.click()}}
 function sizeLabel(r){const n=r.data?.file?.size;return !n?'—':n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.ceil(n/1024))+' KB'}
 function fileTile(r){const d=r.data||{},tile=e('article',undefined,'r-doc-file dw-ref-card dw-ref-doc-file'),identity=e('button',undefined,'r-doc-file-identity'),glyph=e('span',undefined,'r-doc-file-icon dw-ref-mark'),copy=e('span',undefined,'r-doc-file-copy');identity.type='button';glyph.dataset.type=documentFileLabel(r);glyph.append(documentGlyph(d.file?'file':'link'));copy.append(e('strong',(docPrefs.stars.includes(r.id)?'★ ':'')+r.title),e('small',window.innerWidth<=760?[d.department||t('Entire team'),r.updated_at&&Number.isFinite(Date.parse(r.updated_at))?new Date(r.updated_at).toLocaleDateString(loc()):'',sizeLabel(r)].filter(x=>x&&x!=='—').join(' · '):d.file?.name||d.url||''));identity.append(glyph,copy);identity.onclick=()=>openFile(r);identity.title=t('Open')+' '+r.title;dragSource(identity,{kind:'file',record:r});tile.append(identity,e('span',d.department||t('Entire team'),'r-doc-meta r-doc-dept'),e('span',r.updated_at&&Number.isFinite(Date.parse(r.updated_at))?new Date(r.updated_at).toLocaleDateString(loc()):'—','r-doc-meta r-doc-date'),e('span',sizeLabel(r),'r-doc-meta r-doc-size'),menuFor(r));return tile}
 function draw(){if(!alive()||!loaded)return;const q=search.value.trim().toLowerCase(),paths=documentPaths(rows),parent=p=>p.includes('/')?p.slice(0,p.lastIndexOf('/')):'',leaf=p=>p.slice(p.lastIndexOf('/')+1),docs=rows.filter(r=>r.data?.is_folder!==true),filtered=docs.filter(r=>(quickView==='all'||quickView==='starred'&&docPrefs.stars.includes(r.id)||quickView==='recent'&&!!docPrefs.recent[r.id])&&(quickView!=='all'||q||String(r.data?.folder||'')===folder)&&(!department.value||(r.data?.department||'__all')===department.value)&&[r.title,r.data?.file?.name,r.data?.folder,r.data?.notes,r.data?.category].join(' ').toLowerCase().includes(q));
 for(const n of quick.children)n.setAttribute('aria-pressed',String(n.dataset.quickView===quickView));if(quickView==='recent')filtered.sort((x,y)=>(docPrefs.recent[y.id]||0)-(docPrefs.recent[x.id]||0));else if(sort.value==='name')filtered.sort((x,y)=>x.title.localeCompare(y.title));else if(sort.value==='size')filtered.sort((x,y)=>(y.data?.file?.size||0)-(x.data?.file?.size||0));else filtered.sort((x,y)=>String(y.updated_at||'').localeCompare(String(x.updated_at||'')));
 for(const n of views.children)n.setAttribute('aria-pressed',String(n.dataset.view===view));for(const n of quick.children)n.classList.toggle('dw-ref-active',n.dataset.quickView===quickView);crumb.replaceChildren();const root=b('Team documents',()=>goFolder(''));root.className='r-doc-crumb-link';dropTarget(root,'');crumb.append(root);if(folder){const parts=folder.split('/');for(let i=0;i<parts.length;i++){crumb.append(e('span','›','r-doc-crumb-sep'));const path=parts.slice(0,i+1).join('/'),link=b(parts[i],()=>goFolder(path));link.className='r-doc-crumb-link';dropTarget(link,path);if(i===parts.length-1)link.setAttribute('aria-current','page');crumb.append(link)}}
 folders.replaceChildren();folders.dataset.view=view;if(folder&&editable){const up=e('button',t('Move up to parent folder'),'r-doc-parent-target');up.type='button';up.prepend(documentGlyph('folder'));up.onclick=()=>goFolder(parentPath(folder));dropTarget(up,parentPath(folder));folders.append(up)}const visiblePaths=quickView==='all'?paths.filter(p=>q?p.toLowerCase().includes(q):parent(p)===folder):[];if(visiblePaths.length){folders.append(e('h2',t('Folders'),'r-doc-section-title'));const grid=e('div',undefined,'r-doc-folder-grid');for(const path of visiblePaths){const n=e('button',undefined,'r-doc-folder'),copy=e('span');n.type='button';copy.append(e('strong',q?path:leaf(path)),e('small',(()=>{const count=docs.filter(r=>r.data?.folder===path||String(r.data?.folder||'').startsWith(path+'/')).length;return count+' '+t(count===1?'file':'files')})()));n.append(documentGlyph('folder'),copy);n.onclick=()=>goFolder(path);const tile=e('div',undefined,'r-doc-folder-tile');tile.append(n);if(editable){tile.append(folderMenu(path));dragSource(n,{kind:'folder',path});dropTarget(tile,path)}grid.append(tile)}folders.append(grid)}
 files.replaceChildren();files.dataset.view=view;if(phone){const fileHead=e('div',undefined,'r-doc-section-heading');fileHead.append(e('h2',t('Files'),'r-doc-section-title'),status);files.append(fileHead)}else files.append(e('h2',t('Files'),'r-doc-section-title'));if(view==='list'&&filtered.length){const header=e('div',undefined,'r-doc-file-head dw-ref-doc-file-head');for(const label of ['Name','Department','Modified','Size',''])header.append(e('span',t(label)));files.append(header)}const grid=e('div',undefined,'r-doc-file-grid');for(const r of filtered)grid.append(fileTile(r));files.append(grid);if(!filtered.length){const empty=e('div',undefined,'r-doc-empty');empty.append(documentGlyph('file'),e('strong',t(q?'No matching documents':'No files here yet')),e('small',t(q?'Try another search.':phone?'Add documents or open a folder.':'Add files or links to organize your team documents.')));if(editable&&!q&&!phone)empty.append(b('Add document',addFile));files.append(empty)}status.textContent=filtered.length+' '+t(filtered.length===1?'file':'files')+(q?' · '+t('Search results'):'');
 }
 async function load(){const ticket=++version;status.textContent=t('Loading documents…');try{const result=await api(operationPath('resource',id));if(!alive()||ticket!==version)return;if(!Array.isArray(result))throw Error('Documents unavailable');rows=result;loaded=true;draw()}catch(err){if(alive()&&ticket===version){status.textContent=err.message;files.replaceChildren(b('Retry',load))}}}
 search.oninput=draw;department.onchange=draw;sort.onchange=draw;void load();
}

function renderOperations(main,kind){if(kind==='task'){renderTaskBoard(main);return}if(kind==='resource'){renderDocuments(main);return}operationPanel(kind,main)}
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

function render(){if(!session){renderAuth();return}if(workspaceLoadFailure){renderWorkspaceLoadFailure();return}const main=shell();if(matchMedia('(max-width:760px)').matches)main.classList.add('dw-ref-root');if(team&&teamRoutes.includes(page)&&!['members','resources'].includes(page))teamWorkspaceTabs(main);if(page==='notifications'){renderRoboticsNotifications(main);return}if(page==='teams'){renderTeams(main);return}if(page==='public-profile'){renderPublicProfiles(main);return}if(page==='settings'){renderSettings(main);return}if(page==='more'){renderMore(main);return}if(!team&&page!=='overview'){renderTeams(main);return}switch(page){case 'setup':renderTeamSetup(main);break;case 'overview':renderOverview(main);break;case 'my-work':renderMyWork(main);break;case 'budgets':renderBudgets(main);break;case 'allocations':renderAllocations(main);break;case 'purchases':renderRecords(main,'purchase','Expenses');break;case 'approvals':renderRecords(main,'request','Approvals');break;case 'reimbursements':renderRecords(main,'reimbursement','Expenses');break;case 'reimbursement-approvals':renderRecords(main,'reimbursement','Approvals');break;case 'dues':renderDues(main);break;case 'sponsors':renderSponsors(main);break;case 'reports':renderReports(main);break;case 'members':renderMembers(main);break;case 'chat':renderChat(main);break;case 'events':renderSchedule(main,false);break;case 'tasks':renderOperations(main,'task');break;case 'impact':renderImpact(main);break;case 'portfolio':renderPortfolio(main);break;case 'resources':renderOperations(main,'resource');break;case 'announcements':renderOperations(main,'announcement');break;case 'inbox':renderOperations(main,'correspondence');break}}
function manageTeamsStyles(){
 if(document.getElementById('r-manage-teams-v2'))return;
 const style=e('style');style.id='r-manage-teams-v2';style.textContent=
 'html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin:0 0 18px;padding:0 0 14px;border-bottom:1px solid rgba(130,160,180,.25)}'+
 'html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header h1{font-size:28px!important;line-height:1.2;margin:0!important;letter-spacing:-.4px}'+
 'html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header .r-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin:0!important}'+
 'html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header button.r-button{min-height:38px!important;height:auto!important;padding:9px 14px!important;border-radius:8px!important;font-size:13px!important;font-weight:650!important;box-shadow:none!important;display:inline-flex!important;align-items:center;gap:6px;white-space:nowrap;background:#f8fbfd!important;color:#102b40!important;-webkit-text-fill-color:#102b40!important;border:1px solid #c8d8e1!important}'+
 'html body.dw-robotics.r-theme-dark #r-app main[data-page="teams"] .r-manage-teams-header button.r-button{background:#173750!important;color:#f3f8fc!important;-webkit-text-fill-color:#f3f8fc!important;border-color:#355e72!important}'+
 'html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header button.r-primary{background:#167a5a!important;color:#fff!important;-webkit-text-fill-color:#fff!important;border-color:#167a5a!important}'+
 'html body.dw-robotics.r-theme-dark #r-app main[data-page="teams"] .r-manage-teams-header button.r-primary{background:#60f1ad!important;color:#0a1b2e!important;-webkit-text-fill-color:#0a1b2e!important;border-color:#60f1ad!important}'+
 'html body.dw-robotics #r-app main[data-page="teams"] .r-team-menu-panel button{display:flex!important;align-items:center;gap:8px;text-align:start;white-space:normal}'+
 '@media(max-width:760px){html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header h1{font-size:23px!important}html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header{gap:10px;margin-bottom:12px}html body.dw-robotics #r-app main[data-page="teams"] .r-manage-teams-header .r-actions{justify-content:flex-start}}';
 document.head.append(style);
}
var manageTeamsRefreshInFlight=false;
function refreshManageTeamsOnEntry(){
 if(manageTeamsRefreshInFlight||!session||page!=='teams')return;
 manageTeamsRefreshInFlight=true;
 const who=session.user.id;
 refreshTeams().then(()=>{if(session?.user?.id===who&&page==='teams'&&!dialog?.open&&!app.querySelector('.r-team-menu[open]'))render()}).catch(()=>{if(session?.user?.id===who&&page==='teams')msg('Could not refresh teams. Your last loaded team list is shown.',true)}).finally(()=>{manageTeamsRefreshInFlight=false});
}
function renderTeams(main){
 manageTeamsStyles();
 const join=b('Join team',joinTeamForm),create=b('Create team',createTeam,true);
 create.prepend(e('span','+'));
 heading(main,t('Manage teams'),join,create);main.lastElementChild.classList.add('r-manage-teams-header');
 if(!teams.length){const c=homeSection('empty');c.append(e('p',t('emptyHint')));main.append(c);return}
 const list=e('div',undefined,'r-list r-manage-team-list');
 for(const x of teams){
  const info=parse(x.name),n=e('button',undefined,'r-card');n.type='button';n.append(e('div',info.program+' #'+info.number+' · '+info.season,'r-eyebrow'),e('h2',info.name),e('small',String(x.memberCount||0)+' '+t(Number(x.memberCount||0)===1?'Member':'Members')));n.onclick=()=>task(()=>loadTeam(x.id));const tile=e('article',undefined,'r-team-record');
  const badge=e('span',undefined,'r-team-number r-team-art');if(x.robotics_profile?.logo){badge.append(sponsorLogo({sponsor_logo:x.robotics_profile.logo},true));}else badge.append(icon('teams'));tile.dataset.current=String(x.id===team?.id);
  tile.append(badge,n);const meta=e('div',undefined,'r-team-trailing');const count=Number(x.memberCount||0);meta.append(e('span',String(count)+' '+t('Members'),'r-team-member-count'),e('span','›','r-team-arrow'));tile.append(meta);
  const menu=e('details',undefined,'r-team-menu'),toggle=e('summary','⋯','r-team-menu-toggle');toggle.setAttribute('aria-label',t('Team options')+' · '+info.name);toggle.title=t('Team options');
  const actions=e('div',undefined,'r-team-menu-panel');
  const addAction=(label,key,fn,danger=false)=>{const action=b(label,()=>{menu.open=false;fn()});action.prepend(icon(key));if(danger)action.classList.add('r-team-menu-danger');actions.append(action)};
  if(x.role==='owner')addAction('Edit team','settings',()=>editTeam(x));
  if(info.program==='FTC')addAction('Public profile','teams',()=>{if(x.role==='owner'){publicProfileTeamId=x.id;publicProfileEditing=false;go('public-profile')}else ftcTeamDetails({team_number:info.number,name:info.name},true)});
  addAction(x.role==='owner'?'Team settings':'Team members','members',()=>task(async()=>{if(team?.id!==x.id)await loadTeam(x.id,false);go(x.role==='owner'?'setup':'members')}));
  if(x.role==='owner')addAction('Delete team','settings',()=>removeTeam(x),true);
  menu.append(toggle,actions);tile.append(menu);
  menu.addEventListener('toggle',()=>{if(menu.open)for(const other of list.querySelectorAll('.r-team-menu[open]'))if(other!==menu)other.open=false});
  list.append(tile);
 }
 main.append(list);
}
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
 const safeName=matchMedia('(max-width:760px)').matches&&team?parse(team.name)?.name||name:name.includes('@')?'':name;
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


function overviewActionCenter(){
 const id=team.id,who=session.user.id,panel=homeSection('Needs your attention','View notifications',()=>go('notifications')),list=e('div',undefined,'r-overview-action-list'),status=e('p',t('Loading team activity…'),'r-note');panel.classList.add('r-overview-action-center');panel.append(status,list);
 
 const valid=()=>panel.isConnected&&team?.id===id&&session?.user?.id===who;
 void fetchWorkspace().then(data=>{if(!valid())return;if(!data)throw Error('Team activity is unavailable.');status.textContent='';const alerts=data.alerts.filter(x=>['tasks','sponsors','approvals','reimbursements','events'].includes(x.route));const rank=x=>/Overdue/i.test(x.detail)?0:/Awaiting approval/i.test(x.detail)?1:/Due soon|follow-up|deadline/i.test(x.detail)?2:3;alerts.sort((x,y)=>rank(x)-rank(y));if(!alerts.length)status.textContent=t('Nothing needs your attention right now.');for(const r of alerts.slice(0,4))list.append(workLink(r.title,r.detail,r.route));if(alerts.length>4)list.append(b('View all '+alerts.length+' items',()=>go('notifications')));
 const progressRows=Array.isArray(data.departmentProgress)?data.departmentProgress:[];if(progressRows.length){const details=e('details',undefined,'r-overview-department-progress'),summary=e('summary',t('Department progress'));details.append(summary);for(const r of progressRows){const line=e('div',undefined,'r-overview-progress-row'),label=e('div');label.append(e('strong',r.name),e('small',r.done+' / '+r.total+' '+t('tasks completed')));line.append(label);const track=e('div',undefined,'r-track'),fill=e('div',undefined,'r-fill');fill.style.width=(r.total?Math.round(r.done/r.total*100):0)+'%';track.append(fill);line.append(track);details.append(line)}panel.append(details)}
 }).catch(()=>{if(valid())status.textContent=t('Activity unavailable. Open Notifications to retry.')});return panel;
}
// Reference component structure. These factories bind only live records and existing actions.
function refMark(route){const mark=e('span',undefined,'dw-ref-mark');mark.append(icon(route));return mark}
function refBalance(label,value,route){const n=e('button',undefined,'dw-ref-card dw-ref-balance');n.type='button';const copy=e('div');copy.append(e('small',t(label)),e('strong',value));const arrow=icon('more');arrow.firstChild.setAttribute('d','M9 6l6 6-6 6');n.append(copy,arrow);n.onclick=()=>go(route);return n}
function refTile(route,label,meta){const n=e('button',undefined,'r-approved-phone-tile dw-ref-tile');n.type='button';n.append(icon(route),e('strong',t(label)),e('small',meta));n.onclick=()=>go(route);return n}
function refAction(label,fn,primary=false,route=null){const n=b(label,fn,primary);n.className='r-button '+(primary?'r-primary dw-ref-primary':'dw-ref-secondary');if(route)n.prepend(icon(route));return n}
function refHead(label,fn){const head=e('div',undefined,'dw-ref-head');head.append(e('h2',t(label)));if(fn){const n=b('View all ›',fn);n.className='r-text-link';head.append(n)}return head}
function refRow(route,label,detail,amount,fn){const n=e('button',undefined,'dw-ref-row');n.type='button';const copy=e('span',undefined,'dw-ref-copy');copy.append(e('strong',label),e('small',detail));n.append(refMark(route),copy,e('span',amount||'›','dw-ref-amount'));n.onclick=fn||(()=>go(route));return n}
function refSection(label,fn){const section=e('section');section.append(refHead(label,fn));const list=e('div',undefined,'dw-ref-card dw-ref-list');section.append(list);return{section,list}}
function renderApprovedPhoneOverview(main){
 main.classList.add('r-approved-phone-home','r-overview-has-team','dw-ref-root');
 overviewGreeting(main);
 const banner=main.querySelector('.r-overview-greeting');banner.classList.add('dw-ref-banner');banner.querySelector('.r-greeting-icon').classList.add('dw-ref-time');banner.querySelector('.r-greeting-context').classList.add('dw-ref-support');
 const content=e('div',undefined,'dw-ref-content dw-ref-overlap'),s=stats();main.append(content);
 const budget=refBalance('Remaining budget',money(s.remaining),'budgets');budget.classList.add('r-approved-phone-balance');content.append(budget);
 const activity=workspaceActivityPanel(false,true,true);activity.classList.add('r-approved-phone-activity','dw-ref-overview-activity');content.append(activity);
 const countdown=upcomingCard();countdown.classList.add('r-approved-phone-countdown','dw-ref-overview-activity');countdown.querySelector('.r-home-section-head')?.classList.add('dw-ref-head');content.append(countdown);
 const details=homeRecent();details.classList.add('r-approved-phone-finance-activity');content.append(details,seasonChart(s));
}
/* Overview art belongs to the content column, not the greeting or sidebar.
   Apply at render time so legacy theme rules cannot flatten the surfaces. */
function paintRoboticsOverview(main=app.querySelector('main[data-page=overview]'),custom=null){
 if(!main||!main.matches('[data-page=overview]')||(!team&&!main.classList.contains('r-overview-no-team')))return;
 const content=main.parentElement,desktop=main.classList.contains('r-editorial-desktop');
 if(!content?.classList.contains('r-content'))return;
 const set=(el,key,value)=>{if(!el)return;if(value===null){if(el.style.getPropertyValue(key))el.style.removeProperty(key)}else if(el.style.getPropertyValue(key)!==value||el.style.getPropertyPriority(key)!=='important')el.style.setProperty(key,value,'important')};
 const chosen=roboticsBg(),selected=chosen?.id!==DEFAULT_ROBOTICS_BACKGROUND&&!!chosen?.css;
 const art=selected?chosen.css:(custom?(custom.image==='none'?'linear-gradient('+custom.bg+','+custom.bg+')':custom.image):null);
 const hasArt=!!art;
 if(!content.classList.contains('dw-robotics-overview-canvas'))content.classList.add('dw-robotics-overview-canvas');
 if(content.classList.contains('dw-robotics-overview-artwork')!==hasArt)content.classList.toggle('dw-robotics-overview-artwork',hasArt);
 const wash='linear-gradient(180deg,var(--dw-overview-wash-top),var(--dw-overview-wash-bottom))';
 set(content,'background-color','var(--rp-bg)');
 set(content,'background-image',hasArt?wash+', '+art:'none');
 set(content,'background-size','cover');set(content,'background-position','center top');set(content,'background-repeat','no-repeat');set(content,'background-attachment','scroll');
 set(main,'background-color',desktop||hasArt?'transparent':null);
 set(main,'background-image',desktop||hasArt?'none':null);
 const inner=main.querySelector(':scope>.dw-ref-content');
 set(inner,'background-color',hasArt?'transparent':null);set(inner,'background-image',hasArt?'none':null);
 const banner=main.querySelector('.r-editorial-banner');
 if(banner){
  set(banner,'background-color','transparent');
  set(banner,'background-image','none');
  set(banner,'border-radius','0');set(banner,'border-color','var(--rp-line)');
  const greeting=banner.querySelector('.r-overview-greeting');
  set(greeting,'background-color','transparent');set(greeting,'background-image','none');
 }
 if(desktop){
  const grid=main.querySelector('.r-wide-home-grid'),chart=main.querySelector('.r-wide-chart-svg');
  set(grid,'grid-auto-rows','auto');set(grid,'grid-template-rows','none');set(grid,'align-content','start');set(grid,'height','auto');set(grid,'min-height','0');
  for(const panel of main.querySelectorAll('.r-wide-home-grid>:is(.r-wide-upcoming,.r-wide-season-chart)')){
   set(panel,'box-sizing','border-box');set(panel,'min-height','212px');set(panel,'height','auto');set(panel,'align-self','stretch');set(panel,'padding','16px 18px');set(panel,'gap','6px');set(panel,'display','flex');set(panel,'flex-direction','column');set(panel,'justify-content','flex-start');
   const head=panel.querySelector('.r-home-section-head');set(head,'margin','0');set(head,'padding','0');set(head,'min-height','0');
   for(const child of panel.querySelectorAll(':scope > strong,:scope > small')){set(child,'margin','0');set(child,'line-height','1.2')}
   if(panel.classList.contains('r-wide-season-chart')){set(panel,'row-gap','5px');set(panel,'align-items','stretch')}
  }
  set(chart,'height','104px');set(chart,'min-height','104px');set(chart,'max-height','116px');set(chart,'flex','0 0 104px');set(chart,'margin-top','auto');
  const countdown=main.querySelector('.r-overview-countdown-only>.r-overview-comp-countdown');
  set(countdown,'min-height','0');set(countdown,'height','auto');set(countdown,'padding','4px 0');set(countdown,'background','transparent');set(countdown,'border','0');
 }
 const gradient=desktop?'var(--r-reel-card,linear-gradient(150deg,var(--rp-panel),var(--rp-panel)))':'linear-gradient(150deg,color-mix(in srgb,var(--rp-panel,#1b3248) 84%,var(--rp-link,#79d9c8)),var(--rp-panel,#1b3248) 78%)';
 const cards=desktop?(team?'.r-wide-metric,.r-wide-home-grid>.r-card,.r-approved-activity-history':':scope>.r-home-section'):'.r-approved-phone-balance,.r-approved-phone-tile,.r-approved-phone-activity>.r-note,.r-approved-phone-activity>.dw-ref-list,.r-approved-phone-countdown>.r-overview-comp-countdown,.r-approved-phone-finance-activity>.r-home-activity,.r-wide-season-chart';
 for(const card of main.querySelectorAll(cards)){
  set(card,'background-color','var(--rp-panel,#1b3248)');set(card,'background-image',gradient);
  set(card,'border-radius',desktop?'16px':'17px');set(card,'border-color',desktop?'var(--rp-line,#30465b)':'color-mix(in srgb,var(--rp-line,#30465b) 78%,var(--rp-link,#79d9c8))');
 }
 for(const unit of main.querySelectorAll('.r-overview-comp-unit')){set(unit,'border-radius',desktop?'8px':'12px');set(unit,'background-image',desktop?'none':'linear-gradient(145deg,color-mix(in srgb,var(--rp-soft,#233b50) 87%,var(--rp-link,#79d9c8)),var(--rp-soft,#233b50))')}
}
function renderOverview(main){
 if(team&&matchMedia('(max-width:760px)').matches){renderApprovedPhoneOverview(main);paintRoboticsOverview(main);return}
 overviewGreeting(main);homeHero(main);main.classList.toggle('r-overview-has-team',!!team);const s=stats();
 // The packaged responsive desktop layout must share its banner/canvas even before a team is selected.
 if(!team)main.classList.add('r-overview-no-team');
 if((team||window.innerWidth<=760)&&matchMedia('(min-width:761px)').matches){
  main.classList.add('r-editorial-desktop');
  const greeting=main.querySelector('.r-overview-greeting'),hero=main.querySelector('.r-wide-hero'),banner=e('section',undefined,'r-editorial-banner');
  const chosen=roboticsBg()||window.DoWeoBackdropCatalog?.[team?.backdrop?.preset];
  if(chosen?.css)banner.style.setProperty('--r-editorial-banner-image','linear-gradient(90deg,rgba(8,22,33,.86),rgba(8,22,33,.55)), '+chosen.css);
  greeting.before(banner);banner.append(greeting,hero);
 }
 if(!team){const budget=homeSection('budget','View all',createTeam);budget.classList.add('r-budget-focus');budget.append(e('div','—','r-hero-metric'),e('small',t('remaining')));main.append(budget,homeTeamRail());if(main.classList.contains('r-editorial-desktop'))paintRoboticsOverview(main);return}
 const compactMobile=matchMedia('(max-width:760px)').matches;
 const top=e('div',undefined,'r-reference-metrics r-wide-metrics'),use=e('button',undefined,'r-card r-wide-metric r-wide-use'),copy=e('div',undefined,'r-wide-metric-copy');use.type='button';copy.append(e('small',t('Budget Used')),e('strong',s.budget>0?Math.round(s.spent/s.budget*100)+'%':'—','r-value'));use.append(budgetRing(s),copy);use.onclick=()=>go('budgets');
 // Keep private team details within the active view and reuse its permissions.
 top.phoneFinance=()=>top.isConnected&&team?{
  currency:currency(),name:parse(team.name)?.name,stats:stats(),dues:duesSummary(),loading:duesLoading,
  rows:records.filter(r=>['funding','purchase','request','reimbursement'].includes(r.kind)).map(r=>({
   kind:r.kind,status:r.status,amount:Number(r.amount),date:r.date||r.created_at,title:r.title
  })),go
 }:null;
 top.append(wideMetric('remaining',money(s.remaining),'budgets','remaining'));if(!compactMobile)top.append(wideMetric('Funding received',money(s.funding),'budgets','budget'),wideMetric('spent',money(s.spent),'purchases','spent'));main.append(top);
 const grid=e('div',undefined,'r-wide-home-grid r-compact-overview-grid'),events=wideSection(upcomingCard(),'events'),season=seasonChart(s),recent=wideSection(homeRecent(),'overview');events.classList.add('r-wide-upcoming');recent.classList.add('r-wide-recent');grid.append(events,season,recent);main.append(grid);const history=workspaceActivityPanel(false,true);history.classList.add('r-approved-activity-history');main.append(history);paintRoboticsOverview(main);
}
let sponsorTab='summary',sponsorScope=[],sponsorSnapshot=null,sponsorTicket=0,sponsorPending=false,sponsorError='';
const stages=[['potential','Potential'],['contacted','Contacted'],['pledged','Pledged'],['received','Confirmed']];
const sponsorStatuses=[...stages,['rejected','Closed']];
const sponsorCloseReasons=[['declined','Declined'],['no_response','No response'],['not_eligible','Not eligible'],['withdrawn','Withdrawn'],['other','Other']];
let sponsorArchiveOpen=false;
const sponsorClosure=r=>fundMeta(r).closure||{};
const sponsorReason=r=>t(sponsorCloseReasons.find(([key])=>key===sponsorClosure(r).reason)?.[1]||'Closed');
const sponsorStageLabel=r=>t(sponsorStatuses.find(([v])=>v===r.status)?.[1]||r.status);
const teamLabel=x=>parse(x.name)?.name||x.name;
const fundScope=r=>Array.isArray(r.funding_team_ids)&&r.funding_team_ids.length?r.funding_team_ids:[r.tracker_id||team?.id];
const fundMeta=r=>r.funding_meta||{};
function sponsorContacts(r){
 const m=fundMeta(r);
 if(Array.isArray(m.contacts))return m.contacts.filter(x=>x&&typeof x==='object').map(x=>({name:String(x.name||''),email:String(x.email||''),role:String(x.role||''),phone:String(x.phone||'')})).filter(x=>x.name||x.email||x.role||x.phone);
 return m.contact||m.email?[{name:m.contact||'',email:m.email||'',role:'',phone:''}]:[];
}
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
function sponsorTier(r){if(sponsorAmountUnknown(r))return null;const meta=fundMeta(r),cfg=sponsorTierConfig(tierProfile(r.tracker_id||team?.id));if(meta.tier_mode==='auto')return automaticSponsorTier(cfg,r.amount);return cfg.tiers.find(x=>x.id===meta.tier_id)||cfg.tiers.find(x=>x.name.toLowerCase()===String(meta.tier||'').toLowerCase())||(meta.tier?{name:meta.tier,color:'#7892a3'}:null)}
function sponsorTierBadge(r){const tier=sponsorTier(r);if(!tier)return null;const badge=e('span',undefined,'r-sponsor-tier-badge'),dot=e('i');dot.style.background=/^#[0-9a-f]{6}$/i.test(tier.color)?tier.color:'#7892a3';badge.append(dot,e('span',tier.name));return badge}
function manageSponsorshipTiers(){
 if(!team||!manage())return;const id=team.id,{d,f}=modal('Manage sponsorship tiers');d.classList.add('r-polished-dialog','r-tier-dialog');
 const cfg=sponsorTierConfig(team.robotics_profile),auto=input('auto-tier','checkbox',{checked:cfg.automatic}),toggle=e('label',undefined,'r-tier-toggle r-wide');toggle.append(auto,e('span','Automatically assign tiers from contribution amounts'));f.append(e('p','Customize the tiers for '+teamLabel(team)+'. Amounts are in '+currency()+'. Leave a minimum blank for a manual-only tier. Existing custom names are preserved.','r-wide r-note'),toggle);
 const list=e('div',undefined,'r-tier-editor r-wide'),head=e('div',undefined,'r-tier-edit-head');head.append(e('span','Color'),e('span','Tier name'),e('span','Minimum ('+currency()+')'),e('span',''));f.append(head,list);
 function addTier(tier={id:'custom-'+crypto.randomUUID(),name:'',minimum:null,color:'#328E70'}){if(list.children.length>=30)return;const line=e('div',undefined,'r-tier-edit-row');line.dataset.id=tier.id;const color=input('tier-color','color',{value:tier.color}),name=input('tier-name','text',{required:true,maxLength:80,value:tier.name,placeholder:'Tier name'}),min=input('tier-min','number',{min:0,max:1e10,step:.01,value:tier.minimum??'',placeholder:'Manual only'}),remove=b('×',()=>line.remove());color.setAttribute('aria-label','Tier color');name.setAttribute('aria-label','Tier name');min.setAttribute('aria-label','Minimum contribution');remove.setAttribute('aria-label','Remove tier');line.append(color,name,min,remove);list.append(line)}
 cfg.tiers.forEach(addTier);const buttons=e('div',undefined,'r-actions r-wide');buttons.append(b('+ Add tier',()=>addTier()),b('Restore defaults',()=>{if(confirm('Restore the default tier names, colors and thresholds?')){list.replaceChildren();SPONSOR_TIER_DEFAULTS.forEach(addTier);auto.checked=true}}));f.append(buttons);
 formActions(f,d,async()=>{if(team?.id!==id||!manage())throw Error('Team changed');const tiers=[...list.children].map(n=>({id:n.dataset.id,name:n.querySelector('[name=tier-name]').value.trim(),minimum:n.querySelector('[name=tier-min]').value===''?null:Number(n.querySelector('[name=tier-min]').value),color:n.querySelector('[name=tier-color]').value}));if(tiers.some(x=>!x.name)||new Set(tiers.map(x=>x.name.toLowerCase())).size!==tiers.length)throw Error('Use unique tier names.');const thresholds=tiers.filter(x=>x.minimum!==null).map(x=>x.minimum);if(new Set(thresholds).size!==thresholds.length)throw Error('Use unique contribution thresholds.');await api('trackers/'+id,'PATCH',{sponsorship_tiers:{automatic:auto.checked,tiers}});await refreshSponsorships()});
}
const sponsorSum=(rows,status)=>Math.round(rows.filter(r=>status?r.status===status:r.status!=='rejected').reduce((n,r)=>n+Number(r.amount||0),0)*100)/100;
const sponsorMoney=n=>new Intl.NumberFormat(loc(),{style:'currency',currency:team?.currency||'USD'}).format(n);
const sponsorAmountUnknown=r=>fundMeta(r).amount_unknown===true;
const sponsorAmountLabel=r=>sponsorAmountUnknown(r)?t('Amount TBD'):sponsorMoney(Number(r.amount));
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
  const img=e('img');img.loading='lazy';img.decoding='async';img.src=r.sponsor_logo;img.alt='';img.addEventListener('error',()=>node.replaceChildren(icon('sponsors')),{once:true});node.append(img);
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
function sponsorStatus(r){const tag=e('span',sponsorStageLabel(r),'r-tag');tag.dataset.state=r.status;return tag}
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
 const data=[['Sponsor','Title','Amount','Currency','Status','Date','Teams','Contact','Contact emails','Contact roles','Contact phones','Tier','Follow-up','Grant deadline','Notes','Closure reason','Closure notes','Closed on','Revisit date'],...rows.map(r=>[sponsorName(r),r.title,r.amount,team?.currency||'USD',r.status==='rejected'?'Closed':r.status,r.date,fundScope(r).map(id=>teamLabel(teams.find(x=>x.id===id)||{name:'Shared team'})).join('; '),sponsorContacts(r).map(c=>c.name).join('; '),sponsorContacts(r).map(c=>c.email).join('; '),sponsorContacts(r).map(c=>c.role).join('; '),sponsorContacts(r).map(c=>c.phone).join('; '),sponsorTier(r)?.name||'',fundMeta(r).followUp,fundMeta(r).deadline,r.notes,r.status==='rejected'?sponsorReason(r):'',r.status==='rejected'?sponsorClosure(r).note:'',r.status==='rejected'?sponsorClosure(r).closedOn:'',r.status==='rejected'?sponsorClosure(r).revisit:''])];
 const url=URL.createObjectURL(new Blob([data.map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),link=e('a');link.href=url;link.download='doweo-sponsorships.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function refreshSponsorships(){resetSponsors();await refresh()}
function sponsorPath(r){return 'trackers/'+(fundScope(r).find(id=>teams.some(x=>x.id===id))||team.id)+'/robotics/'+r.id}
const sponsorMovesPending=new Set();
function sponsorBoardRank(r){
 const rank=fundMeta(r).board_rank;if(typeof rank==='number'&&Number.isFinite(rank))return rank;
 const stamp=Date.parse(r.created_at||r.date||'');let hash=0;for(const c of String(r.id))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 return -(Number.isFinite(stamp)?stamp:0)/1000+(hash/4294967296)*0.0005;
}
function sponsorBoardItems(rows,stage){return rows.filter(r=>r.status===stage).sort((a,b)=>sponsorBoardRank(a)-sponsorBoardRank(b)||String(a.id).localeCompare(String(b.id)))}
function sponsorBoardPosition(items,r,index){
 const remaining=items.filter(x=>x.id!==r.id),at=Math.max(0,Math.min(remaining.length,index));
 if(items.findIndex(x=>x.id===r.id)===at)return null;
 const prev=remaining[at-1],next=remaining[at],lo=prev?sponsorBoardRank(prev):null,hi=next?sponsorBoardRank(next):null;
 const rank=lo===null?(hi===null?0:hi-1):hi===null?lo+1:lo+(hi-lo)/2;
 if(!Number.isFinite(rank)||(lo!==null&&rank<=lo)||(hi!==null&&rank>=hi)||Math.abs(rank)>1e12)throw Error('These cards are too close in order. Move a card to the top or bottom first.');
 return rank;
}
let sponsorOrderSaving=false;
async function reorderSponsor(r,items,index){
 if(sponsorOrderSaving||sponsorMovesPending.size||!editableSponsor(r)||!items.some(x=>x.id===r.id))return;
 const owner=session?.user?.id,teamId=team?.id,path=sponsorPath(r);let rank;
 try{rank=sponsorBoardPosition(items,r,index)}catch(err){msg(err.message,true);return}
 if(rank===null)return;
 sponsorOrderSaving=true;sponsorMovesPending.add(r.id);
 try{await api(path,'PATCH',{board_rank:rank,expected_status:r.status});if(owner===session?.user?.id&&teamId===team?.id)await refreshSponsorships()}
 catch(err){if(owner===session?.user?.id&&teamId===team?.id){try{await refreshSponsorships()}catch{}msg(err.message,true)}}
 finally{sponsorMovesPending.delete(r.id);sponsorOrderSaving=false}
}
function moveSponsor(r,status){
 if(sponsorOrderSaving||!editableSponsor(r)||r.status===status||!stages.some(([key])=>key===status)||sponsorMovesPending.has(r.id))return;
 if(status==='received'&&sponsorAmountUnknown(r)){msg(t('Enter the sponsorship amount before marking it received.'),true);sponsorForm(r);return}
 const reversal=r.status==='received'&&status!=='received';
 if(reversal&&!confirm(t('Move this confirmed sponsorship back? Its amount will no longer count as confirmed funding.')))return;
 const owner=session?.user?.id,teamId=team?.id,path=sponsorPath(r);sponsorMovesPending.add(r.id);
 void (async()=>{const done=beginLoading();try{
  const saved=await api(path,'PATCH',{status,expected_status:r.status,...(reversal?{confirm_received_reversal:true}:{})});if(saved?.automation_warning)window.alert(saved.automation_warning);
  if(owner===session?.user?.id&&teamId===team?.id)await refreshSponsorships();
 }catch(err){if(owner===session?.user?.id&&teamId===team?.id)msg(err.message,true)}
 finally{sponsorMovesPending.delete(r.id);done()}})();
}
function sponsorForm(existing=null,stage='pledged',initialIds=null,initialType='sponsor',reopen=false){
 if(!team)return;
 const {d,f}=modal(existing?'Edit sponsorship':stage==='potential'?'Add prospect':'Add sponsorship'),meta=fundMeta(existing||{});
 const phoneEditor=window.innerWidth<=760; // Real viewport; do not use the desktop layout media-query adapter.
 if(phoneEditor)d.classList.add('r-sponsor-phone-editor');
 let appearance=meta.appearance?{...meta.appearance}:null;d.classList.add('r-sponsor-edit-dialog','r-sponsor-organized','r-polished-dialog','r-sponsor-sidebar-editor');d.insertBefore(e('p',t('Track funding, sponsor details and team assignments.'),'r-dialog-subtitle'),f);
 if(existing&&sponsorTab==='kanban'&&editableSponsor(existing)&&stages.some(([key])=>key===existing.status)){
  const items=sponsorBoardItems(currentSponsorRows(),existing.status),index=items.findIndex(x=>x.id===existing.id);
  if(index>=0&&items.length>1){const order=e('div',undefined,'r-sponsor-order-actions r-wide');order.append(e('small',t('Board position')+' · '+(index+1)+' / '+items.length));for(const [label,delta] of [['Move up',-1],['Move down',1]]){const n=b(label,()=>{d.close();void reorderSponsor(existing,items,index+delta)});n.disabled=index+delta<0||index+delta>=items.length;order.append(n)}f.append(order)}
 }
 const title=field(f,'Sponsorship or grant name',input('title','text',{required:true,maxLength:120,value:existing?.title||''}),true);
 const vendor=field(f,'Sponsor',input('vendor','text',{maxLength:120,value:existing?.vendor||''}),true);
 const logo=sponsorLogoField(f,existing);
 const amount=field(f,'Amount',input('amount','number',{required:true,min:'0.01',step:'0.01',max:'10000000000',value:meta.amount_unknown?'':existing?.amount??''}));
 const unknown=input('amount-unknown','checkbox',{checked:meta.amount_unknown===true}),unknownRow=e('label',undefined,'r-sponsor-unknown-amount'),amountBox=e('div',undefined,'r-sponsor-amount-box');unknownRow.append(unknown,e('span',t('No amount specified')));const amountLabel=amount.closest('label');amountLabel.before(amountBox);amountBox.append(amountLabel,unknownRow);
 const status=field(f,'Status',select('status',existing?sponsorStatuses:stages));status.value=reopen?(stages.some(([key])=>key===sponsorClosure(existing).previousStage)&&sponsorClosure(existing).previousStage!=='received'?sponsorClosure(existing).previousStage:'contacted'):(existing?.status||stage);
 const when=field(f,'Date',input('date','date',{required:true,value:existing?.date||date()}));
 const type=field(f,'Type',select('type',[['sponsor','Sponsor'],['grant','Grant']]));type.value=meta.type||initialType;
 function section(title,description){const box=e('section',undefined,'r-sponsor-section r-wide'),head=e('div',undefined,'r-sponsor-section-head'),copy=e('div'),fields=e('div',undefined,'r-sponsor-fields');copy.append(e('h3',t(title)),e('p',t(description)));head.append(copy);box.append(head,fields);return {box,head,fields}}
 const identitySection=section('Sponsor details','Organization, sponsorship name and logo.'),fundingSection=section('Funding & status','Contribution, pipeline stage and supported teams.'),contactSection=section('Contacts','Add the people you work with at this organization.'),followSection=section('Follow-up & notes','Keep track of deadlines and next steps.');
 const closureSection=section('Closure details','Choose a reason, then save changes to move this sponsor to Closed.');
 const oldClosure=sponsorClosure(existing||{}),closeReason=field(closureSection.fields,'Reason',select('closure-reason',[['','Choose a reason'],...sponsorCloseReasons])),revisit=field(closureSection.fields,'Revisit date (optional)',input('closure-revisit','date',{value:oldClosure.revisit||''})),closureNote=field(closureSection.fields,'Additional notes (optional)',Object.assign(e('textarea'),{name:'closure-note',maxLength:500,value:oldClosure.note||''}),true);
 closeReason.value=oldClosure.reason||'';
 function paintClosure(){const closed=status.value==='rejected';closureSection.box.hidden=!closed;closeReason.required=closed;for(const control of [closeReason,revisit,closureNote])control.disabled=!closed;}
 status.addEventListener('change',paintClosure);paintClosure();
 const optionalFields=fundingSection.fields;
 const tier=field(optionalFields,'Tier',select('tier',[])),customTier=field(optionalFields,'Custom tier name',input('custom-tier','text',{maxLength:120,value:meta.tier||''})),tierHint=e('small','','r-wide r-note');optionalFields.append(tierHint);
 let tierCfg=sponsorTierConfig(tierProfile(existing?.tracker_id||team.id)),tierInitialized=false,manualTierChosen=false;const amountTier=e('small',undefined,'r-sponsor-amount-tier');amountTier.setAttribute('aria-live','polite');amount.closest('label').append(amountTier);
 function tierPrimary(selected){return existing?.tracker_id&&selected.includes(existing.tracker_id)?existing.tracker_id:selected.includes(team.id)?team.id:selected[0]||team.id}
 function fillTier(selected){const prev=tier.value;const cfg=sponsorTierConfig(tierProfile(tierPrimary(selected)));tierCfg=cfg;tier.replaceChildren(new Option('No tier assigned',''),new Option('Automatic (by contribution)','__auto'),...cfg.tiers.map(x=>new Option(x.name+(x.minimum===null?'':' · '+sponsorMoney(x.minimum)+'+'),x.id)),new Option('+ Custom tier','__custom'));if(!tierInitialized){const match=cfg.tiers.find(x=>x.id===meta.tier_id)||cfg.tiers.find(x=>x.name.toLowerCase()===String(meta.tier||'').toLowerCase());tier.value=meta.tier_mode==='auto'?'__auto':match?.id||(meta.tier?'__custom':!existing&&cfg.automatic&&type.value==='sponsor'?'__auto':'');tierInitialized=true}else{tier.value=[...tier.options].some(x=>x.value===prev)?prev:'__custom'}paintTier()}
 function paintTier(){if(unknown.checked){customTier.closest('label').hidden=true;customTier.required=false;tierHint.textContent=t('Tier will be assigned when the amount is known.');amountTier.replaceChildren();return}customTier.closest('label').hidden=tier.value!=='__custom';customTier.required=tier.value==='__custom';const match=tier.value==='__auto'?automaticSponsorTier(tierCfg,Number(amount.value)):tierCfg.tiers.find(x=>x.id===tier.value);const autoOption=[...tier.options].find(x=>x.value==='__auto');if(autoOption)autoOption.textContent='Automatic · '+(automaticSponsorTier(tierCfg,Number(amount.value))?.name||'No tier assigned');tierHint.textContent=tier.value==='__auto'?(match?'Automatic tier: '+match.name:'No matching contribution tier'):(match&&match.minimum!==null?'Suggested minimum: '+sponsorMoney(match.minimum):'');amountTier.replaceChildren();if(amount.value!==''&&Number(amount.value)>0){const selected=match?.name||(tier.value==='__custom'?customTier.value.trim():'')||'No tier assigned';const dot=e('i');dot.style.background=match?.color||'#7892a3';amountTier.append(dot,e('span',(tier.value==='__auto'?'Automatic tier: ':'Tier: ')+selected))}}
 tier.onchange=()=>{manualTierChosen=tier.value!=='__auto';paintTier()};customTier.addEventListener('input',paintTier);amount.addEventListener('input',()=>{const current=tierCfg.tiers.find(x=>x.id===tier.value);if(tierCfg.automatic&&type.value==='sponsor'&&!manualTierChosen&&tier.value!=='__custom'&&!(current&&current.minimum===null))tier.value='__auto';paintTier()});type.addEventListener('change',()=>{if(!manualTierChosen&&tierCfg.automatic&&type.value==='sponsor'&&!existing)tier.value='__auto';paintTier()});
 const contactList=e('div',undefined,'r-sponsor-contact-list r-wide'),contactRows=new Map(),emptyContacts=e('p',t('No contacts added yet.'),'r-sponsor-contact-empty r-wide');
 const addContact=b('+ Add contact',()=>addContactRow({},true));contactSection.head.append(addContact);contactSection.fields.append(contactList,emptyContacts);
 function updateContactRows(){const nodes=[...contactList.children];nodes.forEach((node,i)=>{const controls=contactRows.get(node);controls.label.textContent=t(i===0?'Primary contact':'Contact')+(i===0?'':' '+(i+1));controls.primary.hidden=i===0;});emptyContacts.hidden=nodes.length!==0;addContact.disabled=nodes.length>=20;}
 function addContactRow(value={},focus=false){if(contactRows.size>=20)return;const item=e('div',undefined,'r-sponsor-contact-card'),top=e('div',undefined,'r-sponsor-contact-head'),label=e('strong'),actions=e('div',undefined,'r-sponsor-contact-actions'),fields=e('div',undefined,'r-sponsor-fields');const primary=b('Make primary',()=>{contactList.prepend(item);updateContactRows()}),remove=b('Remove',()=>{item.remove();contactRows.delete(item);updateContactRows();addContact.focus()});remove.setAttribute('aria-label',t('Remove contact'));actions.append(primary,remove);actions.style.setProperty('gap','8px','important');top.append(label,actions);
 const name=field(fields,'Full name',input('contact-name','text',{maxLength:120,value:value.name||''})),email=field(fields,'Email',input('contact-email','email',{maxLength:120,value:value.email||''})),role=field(fields,'Role / title',input('contact-role','text',{maxLength:120,value:value.role||''})),phone=field(fields,'Phone (optional)',input('contact-phone','tel',{maxLength:60,value:value.phone||''}));item.append(top,fields);contactRows.set(item,{label,primary,name,email,role,phone});contactList.append(item);updateContactRows();if(focus)name.focus();}
 function readContacts(){return [...contactList.children].map(node=>{const c=contactRows.get(node);return {name:c.name.value.trim(),email:c.email.value.trim(),role:c.role.value.trim(),phone:c.phone.value.trim()}}).filter(c=>c.name||c.email||c.role||c.phone)}
 const previousContacts=sponsorContacts(existing||{});for(const c of previousContacts)addContactRow(c);updateContactRows();
 const defaultFollow=new Date();defaultFollow.setDate(defaultFollow.getDate()+7);
 const followUp=field(followSection.fields,'Follow-up date',input('followUp','date',{value:meta.followUp||(!existing&&['potential','contacted'].includes(stage)?defaultFollow.toISOString().slice(0,10):'')}));
 const automation=meta.automation||{},autoFollow=input('auto-follow-up','checkbox',{checked:automation.followup??(!existing&&['potential','contacted'].includes(stage)||!!meta.followUp)}),autoRow=e('label',undefined,'r-sponsor-auto-row r-wide');autoRow.append(autoFollow,e('span',t('Create a linked follow-up task')));followSection.fields.append(autoRow);
 let autoTouched=false;autoFollow.addEventListener('change',()=>{autoTouched=true});status.addEventListener('change',()=>{if(!existing&&!autoTouched){autoFollow.checked=['potential','contacted'].includes(status.value);if(autoFollow.checked&&!followUp.value)followUp.value=defaultFollow.toISOString().slice(0,10)}});
 const owner=field(followSection.fields,'Task assignee (primary team)',select('sponsor-assignee',[['','Unassigned'],...(team.members||[]).map(m=>[m.id,m.name||'Member'])]),true);owner.value=automation.assignee??session.user.id;
 if(!owner.value&&automation.assignee===undefined)owner.value='';
 const benefitBox=e('details',undefined,'r-sponsor-benefits r-wide');benefitBox.append(e('summary',t('Sponsor benefits (optional)')),e('p',t('Selected benefits become tasks for the primary funding team once funding is confirmed.'),'r-note'));const benefits=new Map();for(const [key,label] of [['logo','Logo placement'],['social','Social media recognition'],['event','Community event / activation'],['thanks','Thank-you message']]){const check=input('benefit-'+key,'checkbox',{checked:(automation.benefits||[]).includes(key)}),row=e('label',undefined,'r-sponsor-auto-row');row.append(check,e('span',t(label)));benefitBox.append(row);benefits.set(key,check)}followSection.fields.append(benefitBox);
 const deadline=field(followSection.fields,'Grant deadline',input('deadline','date',{value:meta.deadline||''}));
 const followUpNote=field(followSection.fields,'Follow-up task',input('followUpNote','text',{maxLength:250,value:meta.followUpNote||''}),true);
 const relationship=field(followSection.fields,'Relationship stage',select('relationship-stage',[['','Not set'],['research','Researching'],['contacted','Contacted'],['meeting','Meeting scheduled'],['proposal','Proposal sent'],['negotiation','Negotiating'],['active','Active sponsor'],['renewal','Renewal']]));relationship.value=meta.relationshipStage||'';const renewal=field(followSection.fields,'Renewal date',input('renewal','date',{value:meta.renewalDate||''}));const touchBox=e('details',undefined,'r-wide'),touchRows=e('div'),touches=Array.isArray(meta.touchpoints)?meta.touchpoints.map(x=>({...x})):[];touchBox.append(e('summary','Outreach history'),touchRows);function drawTouches(){touchRows.replaceChildren();for(const [i,x] of touches.entries()){const row=e('div',undefined,'r-home-activity');row.append(e('span',x.date+' · '+x.type+' · '+x.note),b('Remove',()=>{touches.splice(i,1);drawTouches()}));touchRows.append(row)}}const touchDate=field(touchBox,'Date',input('touch-date','date',{value:date()})),touchType=field(touchBox,'Type',select('touch-type',[['email','Email'],['call','Call'],['meeting','Meeting'],['proposal','Proposal'],['other','Other']])),touchNote=field(touchBox,'Outcome',input('touch-note','text',{maxLength:140}));touchBox.append(b('Log interaction',()=>{if(!touchDate.value||!touchNote.value.trim()||touches.length>=30)return;touches.unshift({date:touchDate.value,type:touchType.value,note:touchNote.value.trim()});touchNote.value='';drawTouches()}));drawTouches();followSection.fields.append(touchBox);const notes=field(followSection.fields,'Notes',Object.assign(e('textarea'),{name:'notes',maxLength:1000,value:existing?.notes||''}),true);
 const selection=e('fieldset',undefined,'dw-mode-choices r-wide');selection.append(e('legend',t('Funding for')));
 const ids=existing?fundScope(existing):initialIds||effectiveScope(),checks=new Map();
 const choices=scopeTeams().filter(x=>x.role==='owner'||ids.includes(x.id));
 for(const x of choices){const check=input('funding-team','checkbox',{value:x.id,checked:ids.includes(x.id)}),l=e('label',undefined,'dw-mode-check');if(x.role!=='owner')check.disabled=true;l.append(check,e('span',teamLabel(x)));selection.append(l);checks.set(x.id,check)}
 identitySection.fields.append(vendor.closest('label'),title.closest('label'),f.querySelector('.r-logo-upload'));
 const fundingNote=e('small',t('Shared funding is recorded once across selected teams.'),'r-wide r-note');
 fundingSection.fields.prepend(amountBox,status.closest('label'),type.closest('label'),when.closest('label'));fundingSection.fields.append(selection,fundingNote);
 f.append(identitySection.box,fundingSection.box,closureSection.box,contactSection.box,followSection.box);
 const selectedIds=()=>[...checks].filter(([,v])=>v.checked).map(([k])=>k);fillTier(selectedIds());for(const check of checks.values())check.addEventListener('change',()=>fillTier(selectedIds()));
 function syncUnknown(){const confirmed=status.value==='received';if(confirmed)unknown.checked=false;unknown.disabled=confirmed;amount.disabled=unknown.checked;amount.required=!unknown.checked;tier.disabled=unknown.checked;customTier.disabled=unknown.checked;unknownRow.title=confirmed?t('Enter an amount before confirming received funding.'):'';paintTier()}
 unknown.addEventListener('change',syncUnknown);status.addEventListener('change',syncUnknown);syncUnknown();
 formActions(f,d,async()=>{
  const selected=[...checks].filter(([,v])=>v.checked).map(([k])=>k);if(!selected.length)throw Error(t('Select at least one team'));
  if(existing&&fundScope(existing).some(id=>!checks.has(id)))throw Error('Some funding teams are unavailable. Ask the team owner to edit this record.');
  const contacts=readContacts();const body={kind:'funding',title:title.value.trim(),vendor:vendor.value.trim(),amount:unknown.checked?0:Number(amount.value),status:status.value,date:when.value,notes:notes.value,funding_team_ids:selected,funding_meta:{...(appearance?{appearance}:{}),amount_unknown:unknown.checked,type:type.value,tier:unknown.checked?'':tier.value==='__custom'?customTier.value.trim():tier.value==='__auto'?(automaticSponsorTier(tierCfg,Number(amount.value))?.name||''):(tierCfg.tiers.find(x=>x.id===tier.value)?.name||''),tier_id:!unknown.checked&&tierCfg.tiers.some(x=>x.id===tier.value)?tier.value:'',tier_mode:tier.value==='__auto'?'auto':'manual',contacts,contact:contacts[0]?.name||'',email:contacts[0]?.email||'',followUp:followUp.value,deadline:deadline.value,followUpNote:followUpNote.value,renewalDate:renewal.value,relationshipStage:relationship.value,touchpoints:touches,automation:{followup:autoFollow.checked,assignee:owner.value,benefits:[...benefits].filter(([,c])=>c.checked).map(([key])=>key)}}};
  if(status.value==='rejected'){body.funding_meta.closure={reason:closeReason.value,note:closureNote.value.trim(),revisit:revisit.value};}if(existing){body.expected_status=existing.status;}if(existing&&status.value!==existing.status){if(existing.status==='received'){if(!confirm(t('Move this confirmed sponsorship back? Its amount will no longer count as confirmed funding.')))throw Error(t('Status change cancelled'));body.confirm_received_reversal=true;}}
  Object.assign(body,await logo.payload());
  if(autoFollow.checked&&['potential','contacted','pledged'].includes(status.value)&&!followUp.value){followUp.value=defaultFollow.toISOString().slice(0,10);body.funding_meta.followUp=followUp.value}
  const saved=await api(existing?sponsorPath(existing):'trackers/'+(selected.includes(team.id)?team.id:selected[0])+'/robotics',existing?'PATCH':'POST',body);
  await refreshSponsorships();if(saved?.automation_warning)window.alert(saved.automation_warning);
 });
 const heading=d.querySelector(':scope > h2'),subtitle=d.querySelector(':scope > .r-dialog-subtitle'),header=e('div',undefined,'r-sponsor-organized-header'),copy=e('div');
 heading.textContent=t(reopen?'Reopen sponsorship':existing?'Edit sponsorship':stage==='potential'?'Add prospect':'Add sponsorship');
 subtitle.textContent=t(existing?'Update funding, contacts and next steps.':'Add funding details and manage your sponsor relationship.');
 copy.append(heading,subtitle);const close=b('Close',()=>d.close());close.className='r-button r-sponsor-header-close';close.textContent='×';close.setAttribute('aria-label',t('Close'));header.append(copy,close);d.insertBefore(header,f);
 const actions=f.querySelector(':scope > .r-actions'),save=actions.querySelector('button[type=submit]'),cancel=actions.querySelector('button[type=button]');save.textContent=t(reopen?'Reopen sponsorship':existing?'Save changes':'Add sponsorship');cancel.textContent=t('Cancel');cancel.className='r-button r-sponsor-cancel';actions.replaceChildren(cancel,save);
  if(existing){const remove=b('Delete sponsorship',()=>{if(!confirm(t('Delete')+'?'))return;remove.disabled=true;task(async()=>{try{await api(sponsorPath(existing),'DELETE');d.close();await refreshSponsorships()}catch(err){remove.disabled=false;const feedback=d.querySelector(':scope > .r-message');if(feedback)feedback.textContent=err.message||'Could not delete sponsorship.'}})});remove.classList.add('r-sponsor-delete');remove.prepend((()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('width','17');v.setAttribute('height','17');v.setAttribute('fill','none');v.setAttribute('stroke','currentColor');v.setAttribute('stroke-width','1.8');v.setAttribute('stroke-linecap','round');v.setAttribute('stroke-linejoin','round');v.setAttribute('aria-hidden','true');const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d','M3 6h18M8 6V3h8v3M5 6l1 15h12l1-15M10 10v7M14 10v7');v.append(q);return v})());remove.style.setProperty('background','#632c39','important');remove.style.setProperty('color','#ffd2d7','important');remove.style.setProperty('border','1px solid #ad5362','important');actions.prepend(remove);
 const archive=b(existing.status==='rejected'?'Already closed':'Add to Closed',()=>{if(existing.status==='rejected')return;status.value='rejected';status.dispatchEvent(new Event('change',{bubbles:true}));showEditorSection('details');closureSection.box.scrollIntoView({block:'nearest'});closeReason.focus();});archive.classList.add('r-sponsor-archive');archive.prepend((()=>{const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('width','17');v.setAttribute('height','17');v.setAttribute('fill','none');v.setAttribute('stroke','currentColor');v.setAttribute('stroke-width','1.8');v.setAttribute('stroke-linecap','round');v.setAttribute('stroke-linejoin','round');v.setAttribute('aria-hidden','true');const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d','M4 9h16v12H4zM3 3h18v6H3zM9 13h6');v.append(q);return v})());archive.style.setProperty('background','#29485b','important');archive.style.setProperty('color','#edf7fc','important');archive.disabled=existing.status==='rejected';actions.insertBefore(archive,cancel);
}
 // Keep one form and its original save path: changing sections never resets fields.
 const assetsSection=section('Logo & assets','Manage the sponsor logo used throughout your workspace.'),notesSection=section('Notes','Keep internal context and important details in one place.'),benefitsSection=section('Sponsor benefits','Create linked tasks for promised sponsor benefits.');
 const logoUpload=identitySection.fields.querySelector('.r-logo-upload');if(logoUpload)assetsSection.fields.append(logoUpload);
 identitySection.fields.append(type.closest('label'));fundingSection.fields.append(relationship.closest('label'));
 notesSection.fields.append(notes.closest('label'));
 benefitsSection.fields.append(benefitBox);benefitBox.open=true;
 touchBox.open=false;touchBox.classList.add('r-sponsor-touch-history');
 const orderActions=f.querySelector(':scope > .r-sponsor-order-actions');if(orderActions)fundingSection.fields.append(orderActions);

 // Main view matches the approved compact two-column mockup. Less common fields remain editable.
 const primarySection=section('Sponsorship details','Funding, status and supported teams.');
 primarySection.box.classList.add('r-sponsor-v2-primary');
 const grid=primarySection.fields;
 grid.append(amountBox,status.closest('label'),when.closest('label'),tier.closest('label'));
 // Decorative icons do not replace or change native form controls.
 function adornSponsorField(control,kind){
  const shell=e('span',undefined,'r-sponsor-v3-field r-sponsor-v3-field-'+kind);
  const mark=e('span',undefined,'r-sponsor-v3-field-mark');
  mark.setAttribute('aria-hidden','true');
  if(kind==='amount')mark.textContent='$';
  else if(kind==='status')mark.classList.add('r-sponsor-v3-status-dot');
  else mark.append(icon(kind==='date'?'events':'approvals'));
  control.replaceWith(shell);shell.append(mark,control);
 }
 for(const [control,kind] of [[amount,'amount'],[status,'status'],[when,'date'],[tier,'tier']])adornSponsorField(control,kind);
 const extra=e('details',undefined,'r-sponsor-v2-extra'),extraLabel=e('summary','More sponsorship details');
 amountBox.append(unknownRow);
 extra.append(extraLabel,identitySection.box,fundingSection.box,assetsSection.box);
 grid.append(selection);
 const preview=e('div',undefined,'r-sponsor-v2-quick-notes'),previewTitle=e('strong','Notes'),previewInput=Object.assign(e('textarea'),{ariaLabel:t('Notes'),placeholder:'Add notes, updates, or reminders…',rows:3,value:notes.value||'',maxLength:1000});
 const previewHeading=e('div',undefined,'r-sponsor-v3-notes-heading');previewHeading.append(icon('resources'),previewTitle);preview.append(previewHeading,previewInput);previewInput.addEventListener('input',()=>{notes.value=previewInput.value});
 notes.addEventListener('input',()=>{previewInput.value=notes.value});
 const historySection=section('Outreach history','Interactions and updates with this sponsor.');
 historySection.fields.append(touchBox);touchBox.open=true;
 const editor=e('div',undefined,'r-sponsor-editor-body r-sponsor-v2-layout'),rail=e('aside',undefined,'r-sponsor-v2-summary'),content=e('div',undefined,'r-sponsor-editor-content');
 const summaryLogo=sponsorLogo(existing||{},true),summaryName=e('h3'),summaryStatus=e('span',undefined,'r-sponsor-v2-status'),summaryAmount=e('strong'),summaryTier=e('small'),summaryDate=e('strong'),summaryTeams=e('strong'),summaryTeamNames=e('small');
 const summaryTop=e('div',undefined,'r-sponsor-v2-top'),summaryFunding=e('div',undefined,'r-sponsor-v2-stat'),summaryWhen=e('div',undefined,'r-sponsor-v2-stat'),summaryScope=e('div',undefined,'r-sponsor-v2-stat'),summaryFundingCopy=e('div',undefined,'r-sponsor-v2-stat-copy'),summaryScopeCopy=e('div',undefined,'r-sponsor-v2-stat-copy');
 // The summary heading is an inline editor for the existing Sponsor field.
 const nameButton=e('button',undefined,'r-sponsor-summary-name-button');nameButton.type='button';
 nameButton.title=t('Edit sponsor name');summaryName.style.minWidth='0';
 const nameStyle=(node,properties)=>{for(const [key,value] of Object.entries(properties))node.style.setProperty(key,value,'important')};
 nameStyle(nameButton,{background:'transparent','background-image':'none',border:'0','box-shadow':'none',color:'inherit',font:'inherit','line-height':'inherit','text-align':'inherit',padding:'0','min-height':'0','min-width':'0','max-width':'100%','white-space':'normal','overflow-wrap':'anywhere',cursor:'text',display:'inline-block'});
 summaryName.append(nameButton);
 nameButton.onclick=()=>{
  const before=vendor.value,display=before.trim()||title.value.trim();
  const edit=input('','text',{maxLength:120,value:display});
  edit.removeAttribute('name');edit.setAttribute('aria-label',t('Sponsor'));
  nameStyle(edit,{width:'100%','min-width':'0','max-width':'100%','box-sizing':'border-box',font:'inherit','text-align':'inherit',color:'inherit',padding:'4px 6px','min-height':'0',border:'1px solid var(--sv-accent,var(--rp-link))','border-radius':'8px',background:'transparent','box-shadow':'none'});
  let finished=false,changed=false;
  const update=value=>{vendor.value=value;vendor.dispatchEvent(new Event('input',{bubbles:true}))};
  const finish=(cancel=false,refocus=false)=>{
   if(finished)return;finished=true;
   update(cancel||!changed||!edit.value.trim()?before:edit.value.trim());
   summaryName.replaceChildren(nameButton);
   if(refocus)nameButton.focus();
  };
  edit.addEventListener('input',()=>{changed=true;update(edit.value)});
  edit.addEventListener('blur',()=>finish());
  edit.addEventListener('keydown',event=>{
   if(event.isComposing)return;
   if(event.key==='Enter'||event.key==='Escape'){event.preventDefault();event.stopPropagation();finish(event.key==='Escape',true)}
  });
  summaryName.replaceChildren(edit);edit.focus();edit.select();
 };
 summaryTop.append(summaryLogo,summaryName,summaryStatus);
 summaryFundingCopy.append(summaryAmount,summaryTier);summaryFunding.append(icon('budgets'),summaryFundingCopy);
 summaryWhen.append(icon('events'),summaryDate);
 summaryScopeCopy.append(summaryTeams,summaryTeamNames);summaryScope.append(icon('teams'),summaryScopeCopy);rail.append(summaryTop,summaryFunding,summaryWhen,summaryScope);
 const syncSummary=()=>{const activeTeams=scopeTeams().filter(x=>selectedIds().includes(x.id));nameButton.textContent=vendor.value.trim()||title.value.trim()||'New sponsor';nameButton.setAttribute('aria-label',t('Edit sponsor name')+': '+nameButton.textContent);summaryStatus.textContent=sponsorStatuses.find(x=>x[0]===status.value)?.[1]||status.value;summaryStatus.dataset.state=status.value;summaryAmount.textContent=unknown.checked?'Amount not yet known':sponsorMoney(Number(amount.value)||0);summaryTier.textContent=tier.value==='__auto'?(automaticSponsorTier(tierCfg,Number(amount.value))?.name||'Automatic tier'):(tierCfg.tiers.find(x=>x.id===tier.value)?.name||customTier.value||'No tier');summaryDate.textContent=when.value?new Date(when.value+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'No date';summaryTeams.textContent=activeTeams.length+' '+(activeTeams.length===1?'Team':'Teams');summaryTeamNames.textContent=activeTeams.map(x=>x.name||teamLabel(x)).join(', ');};
 for(const control of [vendor,title,amount,unknown,status,when,tier,customTier,...checks.values()]){control.addEventListener('input',syncSummary);control.addEventListener('change',syncSummary)}
 const entries=[
 ['details','Details','more',[primarySection.box,closureSection.box,preview,extra]],
 ['contacts','Contacts','teams',[contactSection.box]],
 ['followups','Follow-ups','events',[followSection.box,benefitsSection.box]],
 ['notes','Notes','tasks',[notesSection.box]]
 ];
 const nav=e('nav',undefined,'r-sponsor-v2-tabs');nav.setAttribute('aria-label','Sponsor editor sections');nav.style.setProperty('background','#062b3c','important');nav.style.setProperty('border-radius','999px','important');nav.style.setProperty('border','1px solid #135562','important');
 const panels=new Map(),buttons=new Map();let currentSection='details';
 for(const [key,label,glyph,sections] of entries){const p=e('div',undefined,'r-sponsor-editor-pane'),n=b(label,()=>showEditorSection(key));p.id='r-sponsor-pane-'+key;p.dataset.section=key;p.append(...sections);n.classList.add('r-sponsor-editor-nav');n.prepend(icon(glyph));n.setAttribute('aria-controls',p.id);buttons.set(key,n);panels.set(key,p);nav.append(n);content.append(p)}
 content.prepend(nav);
 function showEditorSection(key){
  if(!panels.has(key))return;
  currentSection=key;
  for(const [k,p] of panels){p.hidden=phoneEditor?k==='notes':k!==key;if(phoneEditor&&k===key&&k!=='details')p.querySelector('details')?.setAttribute('open','');}
  for(const [k,n] of buttons){
   const active=k===key;
   n.setAttribute('aria-current',active?'page':'false');
   n.setAttribute('aria-pressed',String(active));
   // Apply the selected state directly so older generic button rules cannot
   // render every tab as a separate gray box in production.
   for(const [prop,val] of Object.entries({
    background:active?'#079f96':'transparent',
    'background-image':'none',
    'border-color':'transparent',
    'border-style':'solid',
    'border-width':'0px',
    'border-radius':'999px',
    'box-shadow':'none',
    color:active?'#ffffff':'#c2d6df',
    'font-weight':active?'700':'500',
    outline:'none'
   }))n.style.setProperty(prop,val,'important');
  }
  if(!phoneEditor)content.scrollTop=0;
 }
 if(phoneEditor){
  // Reuse the original named controls and save handler; only rearrange the form.
  // The release contains legacy important dialog rules in multiple cascade layers.
  // The physical mobile dialog owns its height and scroll area explicitly.
  const phoneStyle=(node,values)=>{for(const [key,value] of Object.entries(values))node.style.setProperty(key,value,'important')};
  phoneStyle(d,{position:'fixed',inset:'0',width:'100vw','max-width':'100vw',height:'100dvh','max-height':'100dvh','min-height':'0','min-width':'0',margin:'0',padding:'0',border:'0','border-radius':'0','box-sizing':'border-box',display:'flex','flex-direction':'column',overflow:'hidden',scale:'1',transform:'none'});
  phoneStyle(f,{position:'relative',display:'flex','flex-direction':'column',flex:'1 1 0','min-height':'0','min-width':'0',width:'100%','max-width':'100%',height:'auto','max-height':'none',margin:'0',padding:'0',overflow:'hidden','box-sizing':'border-box'});
  phoneStyle(editor,{display:'block',flex:'1 1 0','min-height':'0','min-width':'0',width:'100%','max-width':'100%',height:'auto','max-height':'none','overflow-y':'auto','overflow-x':'hidden','box-sizing':'border-box'});
  phoneStyle(content,{display:'block',height:'auto','max-height':'none','min-height':'0','min-width':'0',overflow:'visible'});
  phoneStyle(header,{flex:'0 0 auto',position:'relative'});
  phoneStyle(actions,{position:'relative',inset:'auto',flex:'0 0 auto',width:'100%','max-width':'100%',margin:'0','box-sizing':'border-box'});

  const vendorLabel=vendor.closest('label'),titleLabel=title.closest('label');
  grid.prepend(vendorLabel);if(!existing)grid.prepend(titleLabel);
  grid.append(amountBox,tier.closest('label'),when.closest('label'),selection);
  grid.insertBefore(status.closest('label'),amountBox);
  const fieldIcons=[[vendorLabel,'sponsors'],[status.closest('label'),'more'],[amountLabel,'budgets'],[tier.closest('label'),'approvals'],[when.closest('label'),'events']];
  if(!existing)fieldIcons.unshift([titleLabel,'sponsors']);
  for(const [label,glyph] of fieldIcons){label.classList.add('r-sponsor-phone-row');const caption=label.firstElementChild;caption.prepend(icon(glyph));}
  selection.classList.add('r-sponsor-phone-teams');selection.firstElementChild.prepend(icon('teams'));
  const summaryCopy=e('div',undefined,'r-sponsor-phone-summary-copy'),quickStatus=status.cloneNode(true);quickStatus.removeAttribute('name');quickStatus.removeAttribute('id');quickStatus.required=false;quickStatus.setAttribute('aria-label',t('Quick status'));quickStatus.value=status.value;
  quickStatus.addEventListener('change',()=>{status.value=quickStatus.value;status.dispatchEvent(new Event('change',{bubbles:true}));});
  status.addEventListener('change',()=>{quickStatus.value=status.value});
  const statusShell=e('div',undefined,'r-sponsor-phone-status');statusShell.append(quickStatus);
  const logoActions=e('div',undefined,'r-sponsor-phone-logo-actions'),file=logoUpload.querySelector('input[type=file]'),removeLogo=logoUpload.querySelector('button'),logoPreview=logoUpload.querySelector('.r-logo-preview'),logoStatus=logoUpload.querySelector('.r-logo-status');
  const changeLogo=b('Change logo',()=>file.click()),removeQuick=b('Remove',()=>removeLogo.click()),logoFeedback=e('small',undefined,'r-sponsor-phone-logo-feedback');removeQuick.setAttribute('aria-label',t('Remove logo'));changeLogo.prepend(icon('resources'));removeQuick.prepend(icon('more'));logoFeedback.setAttribute('role','status');logoActions.append(changeLogo,removeQuick);
  function updateLogo(){summaryLogo.replaceChildren(...[...logoPreview.firstElementChild.children].map(node=>node.cloneNode(true)));removeQuick.hidden=removeLogo.hidden;logoFeedback.textContent=logoStatus.textContent;}
  const logoWatch=new MutationObserver(updateLogo);logoWatch.observe(logoPreview,{childList:true,subtree:true});logoWatch.observe(logoStatus,{childList:true,subtree:true,characterData:true});d.addEventListener('close',()=>logoWatch.disconnect(),{once:true});updateLogo();
  summaryCopy.append(summaryName,statusShell,logoActions,logoFeedback);summaryTop.replaceChildren(summaryLogo,summaryCopy);
  const appearancePanel=e('section',undefined,'r-sponsor-phone-appearance'),appearanceHead=e('h3',t('Appearance')),options=e('div',undefined,'r-sponsor-phone-appearance-options'),colors=e('div',undefined,'r-sponsor-phone-palette'),styles=e('div',undefined,'r-sponsor-phone-styles');
  appearanceHead.prepend(icon('settings'));colors.append(e('span',t('Card color')));styles.append(e('span',t('Card style')));
  const colorRow=e('div',undefined,'r-sponsor-phone-swatches'),styleRow=e('div',undefined,'r-sponsor-phone-style-choices'),colorButtons=new Map(),styleButtons=new Map();
  const chosen=()=>appearance||{color:'teal',style:'glass'};
  function paintAppearance(){const look=chosen();paintSponsorAppearance(rail,{funding_meta:{appearance:look}});for(const [key,n] of colorButtons)n.setAttribute('aria-pressed',String(look.color===key));for(const [key,n] of styleButtons)n.setAttribute('aria-pressed',String(look.style===key));}
  for(const color of ['teal','blue','purple','rose','slate']){const n=b(color,()=>{appearance={...chosen(),color};paintAppearance()});n.textContent='';n.dataset.swatch=color;n.setAttribute('aria-label',t('Card color')+': '+color);colorButtons.set(color,n);colorRow.append(n);}
  for(const style of ['glass','solid']){const n=b(style,()=>{appearance={...chosen(),style};paintAppearance()});n.textContent='';n.dataset.styleChoice=style;n.setAttribute('aria-label',t('Card style')+': '+style);styleButtons.set(style,n);styleRow.append(n);}
  colors.append(colorRow);styles.append(styleRow);options.append(colors,styles);appearancePanel.append(appearanceHead,options);preview.before(appearancePanel);paintAppearance();
  // Phone users scroll one form; secondary fields remain in expandable sections.
  nav.hidden=true;const detailsPane=panels.get('details');
  for(const [key,label] of [['contacts','Contacts'],['followups','Follow-ups']]){const p=panels.get(key),disclosure=e('details',undefined,'r-sponsor-phone-disclosure');disclosure.append(e('summary',t(label)),...p.children);p.append(disclosure);}
  panels.get('notes').classList.add('r-sponsor-phone-note-source');
  const finishIcon=icon('approvals');finishIcon.firstChild.setAttribute('d','M4 12l5 5L20 6');save.prepend(finishIcon);
 }
 editor.append(rail,content);f.insertBefore(editor,actions);syncSummary();
 // Make native validation reveal the first invalid control even on a different section.
 let invalidQueued=false;f.addEventListener('invalid',ev=>{const p=ev.target.closest('.r-sponsor-editor-pane');if(!p||invalidQueued)return;invalidQueued=true;showEditorSection(p.dataset.section);for(let n=ev.target.parentElement;n&&n!==f;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;queueMicrotask(()=>{invalidQueued=false;ev.target.focus()});},true);
 copy.classList.add('r-sponsor-header-copy','r-sponsor-v2-header-copy');
 header.classList.add('r-sponsor-v2-header');
 showEditorSection('details');
}

function showSponsor(r){
 if(editableSponsor(r)){sponsorForm(r);return;}
 const {d,f}=modal(r.title),meta=fundMeta(r);f.append(sponsorLogo(r,true),row('Sponsor',sponsorName(r)),row('Amount',sponsorAmountLabel(r)),row('Status',sponsorStageLabel(r)),row('Date',r.date||'—'),sponsorTeamTags(r));
 for(const c of sponsorContacts(r)){f.append(row('Contact',[c.name,c.role,c.email,c.phone].filter(Boolean).join(' · ')));}
 for(const [label,key] of [['Tier','tier'],['Follow-up date','followUp'],['Grant deadline','deadline'],['Follow-up task','followUpNote']])if(key==='tier'){const tier=sponsorTier(r);if(tier)f.append(row(label,tier.name))}else if(meta[key])f.append(row(label,meta[key]));
 if(r.status==='rejected'){const c=sponsorClosure(r);f.append(row('Closure reason',sponsorReason(r)));if(c.closedOn)f.append(row('Closed on',c.closedOn));if(c.revisit)f.append(row('Revisit date',c.revisit));if(c.note)f.append(row('Closure notes',c.note));}
 if(r.notes)f.append(e('p',r.notes,'r-wide r-sponsor-notes'));

 f.append(b('Close',()=>d.close()));
}
function paintSponsorAppearance(node,record){
 const look=fundMeta(record).appearance;if(!look)return;
 if(['teal','blue','purple','rose','slate'].includes(look.color)&&['glass','solid'].includes(look.style)){node.dataset.sponsorColor=look.color;node.dataset.sponsorStyle=look.style;}
}
function sponsorRecord(r){
 const item=e('div',undefined,'r-sponsor-record'),info=e('button',undefined,'r-sponsor-info'),text=e('div');info.type='button';const sponsorCopy=e('div'),identity=e('div',undefined,'r-sponsor-identity');sponsorCopy.append(e('strong',r.title),e('small',[sponsorName(r),r.date].filter(Boolean).join(' · ')),sponsorTeamTags(r));const tierBadge=sponsorTierBadge(r);if(tierBadge)sponsorCopy.append(tierBadge);identity.append(sponsorLogo(r),sponsorCopy);text.append(identity);info.append(text,sponsorStatus(r),e('strong',sponsorAmountLabel(r)));info.onclick=()=>showSponsor(r);paintSponsorAppearance(item,r);item.append(info);
 if(editableSponsor(r)&&r.status==='pledged'){const actions=e('div',undefined,'r-actions');actions.append(b('Mark received',()=>moveSponsor(r,'received')));item.append(actions)}return item;
}
function sponsorDateSection(rows,key,title){
 const c=homeSection(title),items=rows.filter(r=>fundMeta(r)[key]&&!['received','rejected'].includes(r.status)&&(key!=='deadline'||fundMeta(r).type==='grant')).sort((a,b)=>fundMeta(a)[key].localeCompare(fundMeta(b)[key])).slice(0,6);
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
 if(window.innerWidth<=760){
  const list=e('div',undefined,'r-recent-sponsor-list');
  for(const r of rows.slice(0,5)){
   const item=e('button',undefined,'r-recent-sponsor-row');item.type='button';item.onclick=()=>showSponsor(r);paintSponsorAppearance(item,r);
   const copy=e('span',undefined,'r-recent-sponsor-copy'),name=e('strong',sponsorName(r)),meta=e('span',undefined,'r-recent-sponsor-meta');
   const dateLabel=r.date&&Number.isFinite(Date.parse(r.date))?new Intl.DateTimeFormat(loc(),{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(r.date)):'—';
   meta.append(e('span',t(fundMeta(r).type==='grant'?'Grant':'Sponsor')+' · '+dateLabel));const tier=sponsorTier(r);if(tier)meta.append(e('span',tier.name));copy.append(name,meta);
   const end=e('span',undefined,'r-recent-sponsor-end');end.append(e('strong',sponsorAmountLabel(r)),sponsorStatus(r));item.append(sponsorLogo(r),copy,end);list.append(item);
  }recent.append(list);return recent;
 }
 const scroll=e('div',undefined,'r-fund-table-scroll'),table=e('table',undefined,'r-fund-table'),thead=e('thead'),hr=e('tr'),tbody=e('tbody');
 for(const label of ['Sponsor','Category','Amount','Status','Date'])hr.append(e('th',t(label)));thead.append(hr);table.append(thead,tbody);
 for(const r of rows.slice(0,5)){const tr=e('tr'),identity=e('button',undefined,'r-fund-table-sponsor');identity.type='button';identity.append(sponsorLogo(r),e('span',sponsorName(r)));identity.onclick=()=>showSponsor(r);const first=e('td');first.append(identity);const cat=e('td');cat.append(e('span',t(fundMeta(r).type==='grant'?'Grant':'Sponsor'),'r-tag'));const tierBadge=sponsorTierBadge(r);if(tierBadge)cat.append(tierBadge);const status=e('td');status.append(sponsorStatus(r));tr.append(first,cat,e('td',sponsorAmountLabel(r)),status,e('td',r.date||'—'));tbody.append(tr)}
 scroll.append(table);recent.append(scroll);return recent;
}
function summarySponsors(main,rows,goal){
 const received=sponsorSum(rows,'received'),pledged=sponsorSum(rows,'pledged'),total=received+pledged,grid=e('section',undefined,'r-fund-metrics r-fund-reference-metrics');
 const mobileSummary=e('section',undefined,'r-approved-sponsor-summary');const active=rows.filter(r=>['received','pledged'].includes(r.status)),mobileMetrics=e('div',undefined,'r-approved-sponsor-metrics dw-ref-metrics');mobileMetrics.append(sponsorMetric('Active sponsors',String(active.filter(r=>fundMeta(r).type!=='grant').length),'members'),sponsorMetric('Total funding',sponsorMoney(total),'budgets'));for(const node of mobileMetrics.children)node.classList.add('dw-ref-card','dw-ref-metric');mobileSummary.append(mobileMetrics);const recent=refSection('Sponsorships',()=>{sponsorTab='dashboard';render()});for(const r of rows.slice(0,5)){const n=refRow('sponsors',sponsorName(r),[sponsorStageLabel(r),sponsorAmountLabel(r)].filter(Boolean).join(' · '),'›',()=>showSponsor(r));n.firstElementChild.replaceChildren(sponsorLogo(r));recent.list.append(n)}if(!rows.length)recent.list.append(e('p',t('No sponsorships yet'),'dw-ref-empty'));mobileSummary.append(recent.section);if(canCreateSponsor())mobileSummary.append(refAction('Add sponsor',()=>sponsorForm(),true,'sponsors'));main.append(mobileSummary);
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
 const lower=e('div',undefined,'r-fund-summary-grid r-fund-reference-lower');lower.append(allocationCard(goal),recentSponsorTable(rows));if(!matchMedia('(max-width:760px)').matches)main.append(lower);else main.append(allocationCard(goal));
 const due=e('div',undefined,'r-fund-summary-grid r-fund-reference-due');due.append(sponsorDateSection(rows,'followUp','Upcoming follow-ups'),sponsorDateSection(rows,'deadline','Grant deadlines'));main.append(due);
}
function kanbanSponsors(main,rows){
 const board=e('section',undefined,'r-kanban');let dragged=null;
 function clearMarks(){for(const col of board.querySelectorAll('[data-drag-over]'))col.removeAttribute('data-drag-over');for(const tile of board.querySelectorAll('[data-order-drop]'))tile.removeAttribute('data-order-drop')}
 function clearDrag(){dragged=null;clearMarks();for(const tile of board.querySelectorAll('.r-kanban-dragging'))tile.classList.remove('r-kanban-dragging')}
 function validDrop(){return !!dragged&&editableSponsor(dragged)&&!sponsorMovesPending.has(dragged.id)&&!sponsorOrderSaving}
 function insertion(col,ev){const tiles=[...col.querySelectorAll('.r-kanban-tile')].filter(n=>n.dataset.record!==dragged.id);const index=tiles.findIndex(n=>{const rect=n.getBoundingClientRect();return ev.clientY<rect.top+rect.height/2});return {tiles,index:index<0?tiles.length:index}}
 for(const [stage,label] of stages){const col=e('section',undefined,'r-kanban-col');col.dataset.stage=stage;const heading=e('div',undefined,'r-kanban-head'),items=sponsorBoardItems(rows,stage);heading.append(e('strong',t(label)+' ('+items.length+')'),e('span',sponsorMoney(sponsorSum(items))));col.append(heading);
  col.ondragover=ev=>{if(!validDrop())return;ev.preventDefault();ev.dataTransfer.dropEffect='move';clearMarks();if(dragged.status!==stage){col.dataset.dragOver='true';return}const {tiles,index}=insertion(col,ev);if(tiles.length){if(index<tiles.length)tiles[index].dataset.orderDrop='before';else tiles.at(-1).dataset.orderDrop='after'}};
  col.ondragleave=ev=>{if(!col.contains(ev.relatedTarget))clearMarks()};
  col.ondrop=ev=>{if(!validDrop())return;ev.preventDefault();const r=dragged,recordId=ev.dataTransfer.getData('text/plain'),index=insertion(col,ev).index;clearDrag();if(r.id!==recordId)return;if(r.status===stage)void reorderSponsor(r,items,index);else moveSponsor(r,stage)};
  for(const r of items){const tile=e('button',undefined,'r-kanban-tile');tile.type='button';const identity=e('div',undefined,'r-sponsor-identity');identity.append(sponsorLogo(r),e('strong',sponsorName(r)));tile.append(identity,e('span',sponsorAmountLabel(r)),sponsorTeamTags(r));const tierBadge=sponsorTierBadge(r);if(tierBadge)tile.append(tierBadge);if(fundMeta(r).followUp)tile.append(e('small',t('Follow-up date')+' · '+fundMeta(r).followUp));tile.onclick=()=>showSponsor(r);tile.draggable=editableSponsor(r);tile.dataset.record=r.id;paintSponsorAppearance(tile,r);
   if(tile.draggable){tile.title=t('Drag to reorder or move sponsorship. On mobile, open the card to change position. Alt + Up/Down to reorder.');tile.setAttribute('aria-keyshortcuts','Alt+ArrowUp Alt+ArrowDown');const grip=e('span','⠿','r-kanban-grip');grip.setAttribute('aria-hidden','true');tile.append(grip);tile.ondragstart=ev=>{if(sponsorOrderSaving||sponsorMovesPending.size){ev.preventDefault();return}dragged=r;ev.dataTransfer.setData('text/plain',r.id);ev.dataTransfer.effectAllowed='move';tile.classList.add('r-kanban-dragging')};tile.ondragend=clearDrag;tile.onkeydown=ev=>{if(!ev.altKey||!['ArrowUp','ArrowDown'].includes(ev.key))return;ev.preventDefault();const i=items.findIndex(x=>x.id===r.id),next=i+(ev.key==='ArrowUp'?-1:1);if(next>=0&&next<items.length)void reorderSponsor(r,items,next)}}
   col.append(tile)}
  if(canCreateSponsor())col.append(b('+ '+t('Add'),()=>sponsorForm(null,stage)));board.append(col);
 }main.append(board,sponsorArchive(rows));
}

function sponsorArchive(rows){
 const closed=rows.filter(r=>r.status==='rejected').sort((a,b)=>String(sponsorClosure(b).closedOn||b.date||'').localeCompare(String(sponsorClosure(a).closedOn||a.date||''))),archive=e('details',undefined,'r-sponsor-archive'),summary=e('summary',undefined,'r-sponsor-archive-toggle'),symbol=icon('more');symbol.firstChild.setAttribute('d','M3 4h18v4H3zM5 8v12h14V8M10 12h4');summary.append(symbol,e('strong',t('Closed sponsorships')),e('span',String(closed.length),'r-sponsor-archive-count'),financeChevron());archive.append(summary);archive.open=sponsorArchiveOpen;archive.addEventListener('toggle',()=>{sponsorArchiveOpen=archive.open});const list=e('div',undefined,'r-sponsor-archive-list');if(!closed.length)list.append(e('p',t('No closed sponsorships.'),'r-home-empty'));
 for(const r of closed){const c=sponsorClosure(r),item=e('div',undefined,'r-sponsor-archive-row'),identity=e('button',undefined,'r-sponsor-archive-identity'),copy=e('div');identity.type='button';copy.append(e('strong',sponsorName(r)),e('small',[sponsorReason(r),c.closedOn,c.note].filter(Boolean).join(' · ')));if(c.revisit)copy.append(e('small',t('Revisit date')+' · '+c.revisit));identity.append(sponsorLogo(r),copy);identity.onclick=()=>showSponsor(r);item.append(identity,sponsorStatus(r));if(editableSponsor(r)){const reopen=b('Reopen',()=>sponsorForm(r,'pledged',null,'sponsor',true));reopen.setAttribute('aria-label',t('Reopen')+' '+sponsorName(r));item.append(reopen)}list.append(item)}archive.append(list);return archive;
}
function dashboardSponsors(main,rows){
 const section=homeSection('Sponsor directory'),tools=e('div',undefined,'r-sponsor-filters'),q=input('search','search',{placeholder:t('Search')});q.setAttribute('aria-label',t('Search'));const filter=select('status',[['all','All'],...sponsorStatuses]);filter.setAttribute('aria-label',t('Status'));tools.append(q,filter);const grid=e('div',undefined,'r-sponsor-directory'),list=e('div',undefined,'r-sponsor-list');section.append(tools,grid);const ledger=homeSection('Sponsorship records');ledger.append(list);
 function draw(){const term=q.value.trim().toLowerCase(),filtered=rows.filter(r=>(filter.value==='all'||r.status===filter.value)&&[r.title,r.vendor,r.notes,sponsorTier(r)?.name,r.status==='rejected'?sponsorReason(r):'',r.status==='rejected'?sponsorClosure(r).note:'',...sponsorContacts(r).flatMap(c=>[c.name,c.email,c.role,c.phone])].join(' ').toLowerCase().includes(term));grid.replaceChildren();list.replaceChildren();
  if(!filtered.length){grid.append(e('p',t('No sponsorships yet'),'r-home-empty'));return}
  for(const r of filtered){const tile=e('button',undefined,'r-sponsor-tile r-directory-tile');tile.type='button';const head=e('div',undefined,'r-sponsor-tile-head'),symbol=sponsorLogo(r);head.append(symbol,e('strong',sponsorName(r)));tile.append(head,sponsorStatus(r),e('strong',sponsorAmountLabel(r),'r-value'),sponsorTeamTags(r));const tierBadge=sponsorTierBadge(r);if(tierBadge)tile.append(tierBadge);if(r.status==='rejected')tile.append(e('small',sponsorReason(r)));tile.onclick=()=>showSponsor(r);paintSponsorAppearance(tile,r);grid.append(tile);list.append(sponsorRecord(r))}
 }q.oninput=draw;filter.onchange=draw;draw();main.append(section,ledger);
}

function renderSponsors(main){
 if(!['summary','kanban','dashboard','campaigns'].includes(sponsorTab))sponsorTab='summary';
 const key=sponsorKey(),ready=sponsorSnapshot?.key===key,rows=currentSponsorRows();
 const picker=fundingPicker();picker.classList.add('r-sponsor-scope-compact');const scopeLabel=picker.querySelector('.r-fund-picker-toggle span');scopeLabel.textContent=effectiveScope().length+' '+t(effectiveScope().length===1?'Team':'Teams');picker.querySelector('summary').setAttribute('aria-label',t('Funding for')+': '+scopeLabel.textContent);
 const menu=e('details',undefined,'r-sponsor-toolbar-menu'),toggle=e('summary',undefined,'r-sponsor-toolbar-toggle'),panel=e('div',undefined,'r-sponsor-toolbar-panel');toggle.setAttribute('aria-label',t('More sponsorship actions'));toggle.title=t('More sponsorship actions');const dots=icon('more');dots.firstChild.setAttribute('d','M4 12h.01M12 12h.01M20 12h.01');dots.setAttribute('stroke-width','3.5');toggle.append(dots);
 const menuAction=(label,action)=>b(label,()=>{menu.open=false;action()});if(manage())panel.append(menuAction('Manage sponsorship tiers',manageSponsorshipTiers));const exportButton=menuAction('Export CSV',()=>{if(ready)sponsorCSV(rows)});exportButton.disabled=!ready;panel.append(exportButton);menu.append(toggle,panel);
 for(const [current,other] of [[menu,picker],[picker,menu]]){current.addEventListener('toggle',()=>{if(current.open)other.open=false});current.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&current.open){ev.preventDefault();current.open=false;current.querySelector('summary').focus()}});current.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!current.contains(ev.relatedTarget))current.open=false});}
 const add=canCreateSponsor()?b('+ Add sponsor',()=>{menu.open=false;picker.open=false;sponsorForm()},true):null;if(add){add.classList.add('r-sponsor-toolbar-add');add.setAttribute('aria-label',t('Add sponsorship'))}
 heading(main,t('Sponsorships'),picker,...(add?[add]:[]),menu);if(!matchMedia('(max-width:760px)').matches)main.lastElementChild.classList.add('r-sponsor-compact-toolbar');
 const tabs=e('nav',undefined,'r-fund-tabs r-shared-segmented-tabs dw-ref-tabs');tabs.setAttribute('aria-label',t('Sponsorships'));for(const [key,label] of [['summary','Summary'],['kanban','Board'],['dashboard','Directory'],['campaigns','Campaigns']]){const n=b(label,()=>{sponsorTab=key;render()});n.dataset.sponsorTab=key;if(sponsorTab===key)n.setAttribute('aria-current','page');tabs.append(n)}main.append(tabs);
 // Renders replace the rail, so reveal the current segment without moving the page.
 if(window.innerWidth<=760)requestAnimationFrame(()=>{if(!tabs.isConnected)return;const active=tabs.querySelector('[aria-current=page]');if(!active)return;const rail=tabs.getBoundingClientRect(),item=active.getBoundingClientRect(),padding=4;const delta=item.left<rail.left+padding?item.left-rail.left-padding:item.right>rail.right-padding?item.right-rail.right+padding:0;if(delta)tabs.scrollLeft+=delta;});
 if(sponsorTab==='campaigns'){operationPanel('campaign',main,true);return}
 if(!ready){if(sponsorError){main.append(e('p',sponsorError,'r-error'),b('Refresh',()=>{resetSponsors();render()}));return}main.append(e('p',t('loading'),'r-home-empty'));if(!sponsorPending)void loadSponsorScope();return;}
 if(rows.some(r=>fundScope(r).length>1))main.append(e('p',t('Shared sponsorships are counted once; funds are not allocated to individual teams.'),'r-fund-scope-note'));
 if(sponsorTab==='kanban')kanbanSponsors(main,rows);else if(sponsorTab==='dashboard')dashboardSponsors(main,rows);else summarySponsors(main,rows,sponsorSnapshot.goal);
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
function workspaceActivityPanel(financeOnly=false,compact=false,reference=false){const id=team?.id,who=session?.user?.id,panel=homeSection(financeOnly?'Expense activity':'Activity history'),status=e('p','Loading activity…','r-note'),list=e('div');if(reference){panel.querySelector('.r-home-section-head')?.classList.add('dw-ref-head');panel.querySelector('.r-home-section-head h2').textContent=t('Team Activity');status.classList.add('dw-ref-empty');list.classList.add('dw-ref-card','dw-ref-list')}panel.append(status,list);if(!id)return panel;const routes={purchase:'purchases',request:'approvals',reimbursement:'reimbursements',funding:'sponsors',saving:'reports',department:'budgets',task:'tasks',resource:'resources',campaign:'sponsors'};const finance=new Set(['purchase','request','reimbursement','funding','saving','department']);void api(operationPath('activity',id)).then(value=>{if(!panel.isConnected||team?.id!==id||session?.user?.id!==who)return;const items=(Array.isArray(value)?value:[]).filter(r=>r.data?.entity!=='inventory'&&(!financeOnly||finance.has(r.data?.entity)));status.textContent=items.length?'':'No recorded changes yet. New changes appear here.';for(const r of items.slice(0,compact?5:50)){const route=routes[r.data?.entity]||'overview',actor=(team.members||[]).find(m=>m.id===r.created_by)?.name||'Team member',when=new Date(r.created_at);const detail=actor+' · '+String(r.data?.action||'changed')+' · '+(Number.isFinite(+when)?when.toLocaleString(loc()):'');const n=reference?refRow(route,r.title,detail,'',()=>go(route)):workLink(r.title,detail,route);list.append(n)}}).catch(err=>{if(panel.isConnected)status.textContent=err.message});return panel;}
function financeTabs(active){const selected=({reports:'budgets',reimbursements:'purchases','reimbursement-approvals':'approvals'})[active]||active,n=e('nav',undefined,'r-finance-tabs r-shared-segmented-tabs r-finance-primary-tabs');n.setAttribute('aria-label',t('Finance & Budgeting'));for(const [key,label,glyph] of [['budgets','Overview','overview'],['allocations','Allocations','budgets'],['purchases','Expenses','purchases'],['approvals','Approvals','approvals'],['dues','Team Dues','members']]){const btn=b(label,()=>go(key));btn.replaceChildren(icon(glyph),e('span',t(label)));if(key===selected)btn.setAttribute('aria-current','page');n.append(btn)}return n}
function financeSubnav(active,items){const bar=e('nav',undefined,'r-finance-subnav');bar.setAttribute('aria-label',t('Finance section'));for(const [key,label] of items){const n=b(label,()=>go(key));if(key===active)n.setAttribute('aria-current','page');bar.append(n)}return bar}
function financeOverviewSubnav(){return financeSubnav(page,[['budgets','Budget overview'],['reports','Analytics & reports']])}
function breakdown(){const c=homeSection('Spending by Category'),values=spendingDepartmentNames().map(name=>[name,depSpent(name)]).filter(x=>x[1]>0);const sum=values.reduce((a,x)=>a+x[1],0);if(!sum){c.append(e('p',t('noExpenses')));return c}const colors=['#60F1AD','#4DC7C0','#83B7D8','#7296B3','#ABC6D7','#3985A0'];let offset=0;for(const [index,[name,value]] of values.entries()){const line=e('div',undefined,'r-breakdown-line'),dot=e('i'),pct=value/sum*100;dot.style.background=colors[index%colors.length];line.append(dot,e('span',t(name)),e('strong',Math.round(pct)+'%'));c.append(line);offset+=pct}return c}

let duesSnapshot=null,duesLoading=false,duesTicket=0,duesError='',duesFee='season',duesQuery='',duesFilter='all';
function duesSummary(){return team&&duesSnapshot&&duesSnapshot.team===team.id?duesSnapshot.value?.summary||null:null}
function duesCollected(){return (duesSummary()?.collected||0)/100}
async function loadDuesSummary(id=team?.id,who=session?.user?.id){if(!id)return;const ticket=++duesTicket;duesLoading=true;duesError='';try{const value=await api(operationPath('dues',id));if(!value||!value.summary||typeof value.summary.collected!=='number')throw Error('Team dues are temporarily unavailable.');if(ticket!==duesTicket||team?.id!==id||session?.user?.id!==who)return;duesSnapshot={team:id,value}}catch(err){if(ticket===duesTicket)duesError=err.message}finally{if(ticket===duesTicket){duesLoading=false;if(page==='overview')document.dispatchEvent(new Event('doweo:wallet-ready'));if(team?.id===id&&session?.user?.id===who&&['dues','budgets','reports'].includes(page)&&!dialog?.open)render()}}}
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
 body.dw-robotics #r-app main[data-page="dues"] .r-dues-progress-percent{font-size:24px!important;white-space:nowrap!important;flex:0 0 auto!important;min-width:max-content!important;overflow-wrap:normal!important;word-break:normal!important}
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

function financePair(...panels){const n=e('div',undefined,'r-finance-pair');n.append(...panels);return n}
function financeRecent(title,rows,route,empty){const panel=homeSection(title,'View all',()=>go(route));panel.classList.add('r-finance-panel');for(const r of rows.slice(0,4)){const item=e('button',undefined,'r-finance-mini-row'),copy=e('div');item.type='button';copy.append(e('strong',r.title),e('small',[r.department||t('Uncategorized'),r.date||'',r.kind==='reimbursement'?t('Reimbursement'):''].filter(Boolean).join(' · ')));item.append(copy,e('strong',money(Number(r.amount))));item.onclick=()=>go(r.kind==='reimbursement'?'reimbursement-approvals':route);panel.append(item)}if(!rows.length)panel.append(e('p',t(empty),'r-note'));return panel}
function renderBudgets(main){
 main.classList.add('r-finance-page','r-finance-organized');heading(main,t('Finance & Budgeting'),b('Export CSV',exportCSV),...(manage()?[b('Edit season budget',editBudget,true)]:[]));if(matchMedia('(max-width:760px)').matches){const options=e('details',undefined,'dw-ref-details');options.append(e('summary',t('Finance views & tools')),financeTabs('budgets'),financeOverviewSubnav());const headerTools=main.querySelector('.r-approved-heading-tools');if(headerTools)options.append(headerTools);main.append(options);options.classList.add('dw-ref-finance-options')}else main.append(financeTabs('budgets'),financeOverviewSubnav());
 const s=stats(),g=e('div',undefined,'r-grid r-reference-finance-metrics r-finance-four');g.append(financeMetric('Season budget',money(s.budget),'budgets'),financeMetric('Recorded expenses',money(s.spent),'purchases'),financeMetric('Committed purchases',money(s.committed),'approvals'),financeMetric('Available to spend',money(s.available),'budgets',s.available!==null&&s.available>=0));if(!matchMedia('(max-width:760px)').matches)main.append(g);
 const mobileBudget=e('section',undefined,'r-approved-budget-summary'),budgetCard=matchMedia('(max-width:760px)').matches?refBalance('Total budget',money(s.budget),'budgets'):wideMetric('Season budget',money(s.budget),'budgets','budget');budgetCard.classList.add('r-approved-total-budget');mobileBudget.append(budgetCard);const breakdownCard=e('section',undefined,'r-card r-approved-budget-breakdown dw-ref-card dw-ref-section'),track=e('div',undefined,'r-approved-budget-track dw-ref-bar');const fraction=s.budget>0?Math.max(0,Math.min(100,100*s.spent/s.budget)):0,fill=e('span');fill.style.width=fraction+'%';track.append(fill);track.setAttribute('role','img');track.setAttribute('aria-label',t('Recorded expenses')+' '+money(s.spent));const legendRow=e('div',undefined,'r-approved-budget-legend dw-ref-legend');for(const [label,value] of [['Recorded expenses',s.spent],['Available to spend',s.available]]){const item=e('div');item.append(e('small',t(label)),e('strong',money(value)));legendRow.append(item)}breakdownCard.append(track,legendRow);if(s.budget!==null&&s.available<0)breakdownCard.append(e('p',t('Spending and commitments exceed the season budget.'),'r-error'));mobileBudget.append(breakdownCard);main.append(mobileBudget);if(matchMedia('(max-width:760px)').matches){const categories=refSection('By Category',()=>go('allocations'));for(const d of departments()){const used=depSpent(d.title)+total('request',r=>r.department===d.title&&r.status==='approved');categories.list.append(refRow('budgets',d.title,Number(d.amount)>0?money(d.amount)+' '+t('allocated'):t('No allocation'),money(used),()=>go('allocations')))}if(!departments().length)categories.list.append(e('p',t('No departments yet.'),'dw-ref-empty'));main.append(categories.section,refAction('Manage allocations',()=>go('allocations'),true,'budgets'));const options=main.querySelector('.dw-ref-finance-options');if(options)main.append(options);}
 const usage=homeSection('Budget breakdown');usage.classList.add('r-finance-panel');const ring=e('div',undefined,'r-finance-donut'),den=Math.max(0,s.budget||0,s.spent+s.committed),spent=den?100*s.spent/den:0,committed=den?100*s.committed/den:0;ring.style.setProperty('--spent',spent+'%');ring.style.setProperty('--committed',(spent+committed)+'%');ring.classList.toggle('r-finance-donut-empty',!den||s.budget===null);const center=e('div');center.append(e('strong',s.budget>0?Math.round(s.spent/s.budget*100)+'%':'—'),e('small',t('Spent')));ring.append(center);ring.setAttribute('role','img');ring.setAttribute('aria-label',t('Recorded expenses')+' '+money(s.spent)+', '+t('Committed purchases')+' '+money(s.committed)+', '+t('Available to spend')+' '+money(s.available));
 const wrap=e('div',undefined,'r-finance-usage-body'),legend=e('div',undefined,'r-finance-usage-legend');for(const [label,value,key] of [['Recorded expenses',s.spent,'spent'],['Committed purchases',s.committed,'committed'],['Available to spend',s.available,'available']]){const line=e('div',undefined,'r-finance-legend-line'),dot=e('i');dot.dataset.segment=key;line.append(dot,e('span',t(label)),e('strong',money(value)));legend.append(line)}wrap.append(ring,legend);usage.append(wrap);if(s.available!==null&&s.available<0)usage.append(e('p',t('Spending and commitments exceed the season budget.'),'r-error'));
 const deps=homeSection('Department budgets','View allocations',()=>go('allocations'));deps.classList.add('r-finance-panel');for(const d of departments()){const allocated=Number(d.amount)||0,used=depSpent(d.title)+total('request',r=>r.department===d.title&&r.status==='approved'),line=e('div',undefined,'r-finance-dep-line'),head=e('div');head.append(e('strong',d.title),e('small',allocated>0?money(used)+' / '+money(allocated):used>0?money(used)+' · '+t('No allocation'):t('No allocation')));line.append(head);const track=e('div',undefined,'r-finance-dep-track'),fill=e('span');fill.style.width=(allocated>0?Math.min(100,used/allocated*100):used>0?100:0)+'%';if(used>allocated)fill.classList.add('r-finance-over');track.append(fill);line.append(track);deps.append(line)}if(!departments().length)deps.append(e('p',t('No departments yet.'),'r-note'));
 main.append(...(matchMedia('(max-width:760px)').matches?[]:[financePair(usage,deps)]),financePair(financeRecent('Recent expenses',records.filter(r=>r.kind==='purchase'||r.kind==='request'&&r.status==='completed'),'purchases','No recorded expenses.'),financeRecent('Pending approvals',records.filter(r=>['request','reimbursement'].includes(r.kind)&&r.status==='pending'),'approvals','No pending requests.')),duesFinanceCard());
}
function allocationSnapshot(deps,budget,spentOf,committedOf){
 const rows=deps.map(d=>{const amount=Math.round(Number(d.amount||0)*100),spent=Math.round(spentOf(d.title)*100),committed=Math.round(committedOf(d.title)*100);return {d,amount,spent,committed,remaining:amount-spent-committed}});
 const allocated=rows.reduce((sum,r)=>sum+r.amount,0),unallocated=budget==null?null:Math.round(budget*100)-allocated;return {rows,allocated,unallocated}
}
function editAllocation(department,initialDirection=1){
 if(!manage())return;
 const {d,f}=modal(initialDirection===-1?'Remove funds':'Allocate funds');d.classList.add('r-polished-dialog','r-allocate-dialog');
 const current=Math.round(Number(department.amount||0)*100),budget=stats().budget,allocated=departments().reduce((n,x)=>n+Math.round(Number(x.amount||0)*100),0),free=budget==null?null:Math.round(budget*100)-allocated;
 const floor=Math.round((depSpent(department.title)+total('request',r=>r.department===department.title&&r.status==='approved'))*100);
 const identity=e('div',undefined,'r-wide r-allocation-identity'),badge=e('span',undefined,'r-allocation-dialog-icon'),glyph=departmentSymbol(departmentIconKey(department));glyph.setAttribute('width','22');glyph.setAttribute('height','22');glyph.setAttribute('aria-hidden','true');badge.append(glyph);identity.append(badge,e('strong',department.title));f.append(identity);
 const summary=e('div',undefined,'r-wide r-allocation-summary'),metric=(label,value)=>{const n=e('div');n.append(e('small',t(label)),e('strong',money(value)));return n};summary.append(metric('Currently allocated',current/100),metric('Unallocated funds',free==null?null:free/100));f.append(summary);
 let direction=1;const modes=e('div',undefined,'r-wide r-allocation-modes'),plus=b('Allocate funds',()=>setDirection(1)),minus=b('Remove funds',()=>setDirection(-1));modes.append(plus,minus);f.append(modes);
 const amount=field(f,'Amount ('+currency()+')',input('allocation-amount','number',{required:true,min:'0.01',max:'10000000000',step:'0.01',placeholder:'0.00'}),true),reason=field(f,'Reason',Object.assign(e('textarea'),{required:true,maxLength:500,rows:2,placeholder:'e.g. New motors and mechanical components'}),true);
 const preview=e('div',undefined,'r-wide r-allocation-summary r-allocation-preview'),newBudget=metric('New department budget',current/100),remaining=metric('Remaining unallocated funds',free==null?null:free/100),hint=e('p','','r-wide r-note');preview.append(newBudget,remaining);f.append(preview,hint);hint.setAttribute('aria-live','polite');
 function validate(){const n=Number(amount.value),c=Math.round(n*100),delta=direction*c;let error='';if(!amount.value||!Number.isFinite(n)||c<=0||Math.abs(n*100-c)>.0001)error='Enter a positive amount with up to two decimal places.';else if(direction===1&&(free===null||c>free))error=free===null?'Set a season budget first.':'Amount exceeds unallocated funds.';else if(direction===-1&&current-c<Math.max(0,floor))error='Cannot remove funds needed for existing expenses and commitments.';else if(current+delta>1e12)error='Department budget is too large.';return {delta,error}}
 function update(){const {delta,error}=validate(),validNumber=Number.isFinite(delta)?delta:0;newBudget.lastChild.textContent=money((current+validNumber)/100);remaining.lastChild.textContent=money(free==null?null:(free-validNumber)/100);hint.textContent=amount.value?error:'';hint.classList.toggle('r-error',!!error&&!!amount.value);amount.setCustomValidity(amount.value?error:'');reason.setCustomValidity(reason.value&&!reason.value.trim()?'Enter a reason.':'');}
 function setDirection(value){direction=value;plus.setAttribute('aria-pressed',String(value===1));minus.setAttribute('aria-pressed',String(value===-1));const save=f.querySelector('button[type=submit]');if(save){save.textContent=t(value===1?'Allocate funds':'Remove funds');save.classList.toggle('r-allocation-remove',value===-1)}d.querySelector(':scope > h2').textContent=t(value===1?'Allocate funds':'Remove funds');update()}
 amount.oninput=update;reason.oninput=update;
 formActions(f,d,async()=>{if(!manage())throw Error('Permission denied.');const {delta,error}=validate();if(error)throw Error(error);if(!reason.value.trim())throw Error('Enter a reason.');await api(endpoint('robotics/'+department.id),'PATCH',{allocation_delta:delta/100,expected_amount:current/100,reason:reason.value.trim()});await refresh()});
 setDirection(initialDirection===-1?-1:1);
 d.scrollTop=0;
}
function allocationHistory(){const id=team.id,who=session.user.id,panel=homeSection('Allocation history'),status=e('p',t('Loading activity…'),'r-note');panel.classList.add('r-finance-panel');panel.append(status);void api(operationPath('activity',id)).then(value=>{if(!panel.isConnected||team?.id!==id||session?.user?.id!==who)return;const rows=(Array.isArray(value)?value:[]).filter(r=>r.data?.entity==='department').slice(0,20);status.textContent=rows.length?'':t('No recorded allocation changes yet.');for(const r of rows){const item=e('div',undefined,'r-finance-mini-row'),copy=e('div'),actor=(team.members||[]).find(m=>m.id===r.created_by)?.name||t('Team member'),when=new Date(r.created_at);copy.append(e('strong',r.title),e('small',[actor,r.data?.action||'changed',Number.isFinite(+when)?when.toLocaleString(loc()):''].filter(Boolean).join(' · ')));const data=r.data||{};if(data.reason)copy.append(e('p',data.reason,'r-note'));if(Number.isFinite(Number(data.delta))&&data.delta!=null){copy.append(e('small',money(Number(data.previous_amount))+' → '+money(Number(data.new_amount))));item.append(copy,e('strong',(Number(data.delta)>0?'+':'−')+money(Math.abs(Number(data.delta)))))}else item.append(copy);panel.append(item)}}).catch(err=>{if(panel.isConnected)status.textContent=err.message});return panel}
function renderAllocations(main){
 main.classList.add('r-finance-page','r-finance-organized');heading(main,t('Budget allocations'),...(manage()?[b('Edit season budget',editBudget),b('+ Add department',()=>departmentForm(),true)]:[]));main.append(financeTabs('allocations'));
 const budget=stats().budget,{rows,allocated,unallocated}=allocationSnapshot(departments(),budget,depSpent,name=>total('request',r=>r.department===name&&r.status==='approved')),g=e('div',undefined,'r-grid r-reference-finance-metrics');g.append(financeMetric('Season budget',money(budget),'budgets'),financeMetric('Allocated',money(allocated/100),'operations'),financeMetric(unallocated!==null&&unallocated<0?'Overallocated':'Unallocated',money(unallocated===null?null:Math.abs(unallocated)/100),'budgets',unallocated!==null&&unallocated>=0));main.append(g);
 const chart=homeSection('Allocation breakdown');chart.classList.add('r-finance-panel');const colors=['#759ed0','#9b90cf','#62b5a8','#c49aba','#7cadd1','#9cad80'],parts=rows.map((r,i)=>({title:r.d.title,amount:r.amount,color:colors[i%colors.length]}));if(unallocated!==null&&unallocated>0)parts.push({title:t('Unallocated'),amount:unallocated,color:'var(--rp-line)'});const den=parts.reduce((n,x)=>n+Math.max(0,x.amount),0),bar=e('div',undefined,'r-finance-allocation-bar');bar.setAttribute('role','img');bar.setAttribute('aria-label',parts.map(x=>x.title+' '+money(x.amount/100)).join(', '));for(const p of parts){if(p.amount<=0)continue;const segment=e('span');segment.style.background=p.color;segment.style.flex=String(p.amount);segment.title=p.title+' · '+money(p.amount/100);bar.append(segment)}chart.append(bar);const legend=e('div',undefined,'r-finance-allocation-legend');for(const p of parts){const line=e('div',undefined,'r-finance-legend-line'),dot=e('i');dot.style.background=p.color;line.append(dot,e('span',p.title),e('strong',money(p.amount/100)),e('small',den?(p.amount/den*100).toFixed(1)+'%':'—'));legend.append(line)}chart.append(legend);if(unallocated!==null&&unallocated<0)chart.append(e('p',t('Department allocations exceed the season budget.'),'r-error'));if(!den)chart.append(e('p',t('Set a season budget and department allocations to get started.'),'r-note'));main.append(chart);
 const panel=homeSection('Department budgets');panel.classList.add('r-finance-panel','r-allocation-table-panel');panel.append(e('p',t('Allocations are planned spending limits. Remaining amounts include approved purchase commitments.'),'r-note'));if(!rows.length)panel.append(financeEmpty('operations','No departments yet','Create a department to allocate funding.','Add department',manage()?()=>departmentForm():null));else{const wrap=e('div',undefined,'r-scroll'),table=e('table',undefined,'r-data r-allocation-table'),head=e('thead'),hr=e('tr'),labels=['Department','Allocated','Spent','Committed','Remaining',...(manage()?['Actions']:[])];for(const label of labels)hr.append(e('th',t(label)));head.append(hr);table.append(head);const body=e('tbody');for(const r of rows){const tr=e('tr'),name=e('td'),identity=e('div',undefined,'r-allocation-identity');identity.append(departmentSymbol(departmentIconKey(r.d)),e('strong',r.d.title));name.append(identity);tr.append(name,e('td',money(r.amount/100)),e('td',money(r.spent/100)),e('td',money(r.committed/100)),e('td',money(r.remaining/100),r.remaining<0?'r-finance-over-text':'r-finance-remaining'));if(manage()){const action=e('td',undefined,'r-allocation-action-cell'),group=e('div',undefined,'r-allocation-row-actions'),allocate=b('Allocate',()=>editAllocation(r.d,1),true),remove=b('Remove',()=>editAllocation(r.d,-1));remove.classList.add('r-allocation-remove');allocate.setAttribute('aria-label',t('Allocate funds')+' · '+r.d.title);remove.setAttribute('aria-label',t('Remove funds')+' · '+r.d.title);group.append(allocate,remove);action.append(group);tr.append(action)}[...tr.children].forEach((cell,i)=>cell.dataset.label=t(labels[i]));body.append(tr)}table.append(body);wrap.append(table);panel.append(wrap)}const unassignedSpend=stats().spent-rows.reduce((n,r)=>n+r.spent/100,0),unassignedCommit=stats().committed-rows.reduce((n,r)=>n+r.committed/100,0);if(unassignedSpend>0.005||unassignedCommit>0.005)panel.append(e('p',t('Spending outside configured departments')+': '+money(unassignedSpend)+' · '+t('Committed')+': '+money(unassignedCommit),'r-note'));main.append(panel,allocationHistory());
}

function renderRecords(main,kind,title){main.classList.add('r-finance-page');const canAdd=['funding','saving','department'].includes(kind)?manage():add();const approvals=['approvals','reimbursement-approvals'].includes(page);heading(main,t(title),...(canAdd?[b(kind==='purchase'?'+ Record expense':kind==='request'?'+ Purchase request':'+ Reimbursement',()=>recordForm(kind),true)]:[]));main.append(financeTabs(page),approvals?financeSubnav(page,[['approvals','Purchase requests'],['reimbursement-approvals','Reimbursement requests']]):financeSubnav(page,[['purchases','Purchase history'],['reimbursements','Reimbursements']]));main.classList.add('r-finance-organized');const config=({purchase:{key:'purchases',total:'Total expenses',empty:'No purchases yet',desc:'Record a purchase to start tracking expenses.',action:'Add purchase'},request:{key:'approvals',total:'Total requested',empty:'No approval requests yet',desc:'Request spending approval for your team.',action:'Request approval'},reimbursement:{key:'reimbursements',total:'Total reimbursements',empty:'No reimbursements yet',desc:'Submit a reimbursement to track team payments.',action:'Add reimbursement'}})[kind]||{key:'budgets',total:'Total',empty:'No records yet',desc:'Add a record to get started.',action:'Add record'};
 const grid=e('div',undefined,'r-grid r-reference-finance-metrics');grid.append(financeMetric(config.total,money(total(kind)),config.key));if(kind==='purchase')grid.append(financeMetric('Purchases',String(records.filter(r=>r.kind===kind).length),'reimbursements'),financeMetric('remaining',money(stats().remaining),'budgets',true));if(kind==='request'||kind==='reimbursement')grid.append(financeMetric('Pending',money(total(kind,r=>r.status==='pending')),'events'),financeMetric('Approved',money(total(kind,r=>r.status==='approved')),'approvals',true));main.append(grid);
 const tools=e('div',undefined,'r-finance-filters r-finance-toolbar'),searchWrap=e('div',undefined,'r-finance-search'),q=input('search','search',{placeholder:t('Search '+title.toLowerCase()+'...')});q.value=search;q.setAttribute('aria-label',t('Search'));
 // This search has one native field and an absolute icon. A stretched, zero
 // minimum grid track avoids percentage-width overflow when the toolbar wraps.
 for(const [key,value] of Object.entries({display:'grid','grid-template-columns':'minmax(0,1fr)','min-width':'0','box-sizing':'border-box'}))searchWrap.style.setProperty(key,value,'important');
 for(const [key,value] of Object.entries({display:'block',width:'auto','min-width':'0','max-width':'100%','min-inline-size':'0','max-inline-size':'100%','margin-inline':'0','justify-self':'stretch','box-sizing':'border-box'}))q.style.setProperty(key,value,'important');
 searchWrap.append(financeSymbol('search'),q);const filter=select('filter',[['',kind==='purchase'?'All categories':'All statuses'],...(kind==='purchase'?spendingDepartmentNames().map(x=>[x,x]):['pending','approved','completed','rejected'].map(x=>[x,x]))]);filter.setAttribute('aria-label',t('Filter'));const period=select('period',[['','All time'],['month','This month'],['30','Last 30 days'],['90','Last 90 days']]);period.setAttribute('aria-label',t('Date range'));// Give the search its own row on physical phone widths. The desktop-derived
 // release may otherwise squeeze it beside two intrinsically sized selects.
 if(window.innerWidth<=760){
  for(const [key,value] of Object.entries({display:'flex','flex-wrap':'wrap','align-items':'center',gap:'8px',width:'100%','max-width':'100%','min-width':'0','box-sizing':'border-box'}))tools.style.setProperty(key,value,'important');
  for(const [key,value] of Object.entries({flex:'1 0 100%',width:'100%','min-width':'0','max-width':'100%'}))searchWrap.style.setProperty(key,value,'important');
  for(const control of [filter,period])for(const [key,value] of Object.entries({flex:'1 1 0',width:'0','min-width':'0','max-width':'100%'}))control.style.setProperty(key,value,'important');
 }
 tools.append(searchWrap,filter,period);main.append(tools);
 const c=card();c.classList.add('r-finance-panel','r-finance-records');const draw=()=>{const now=new Date(),cutoff=new Date(now.getFullYear(),now.getMonth(),now.getDate());if(period.value==='month')cutoff.setDate(1);else if(period.value)cutoff.setDate(cutoff.getDate()-Number(period.value)+1);const all=records.filter(r=>r.kind===kind),rows=all.filter(r=>{const d=new Date(String(r.date||'')+'T00:00:00');return (!filter.value||(kind==='purchase'?r.department:r.status)===filter.value)&&(!period.value||(Number.isFinite(+d)&&d>=cutoff&&d<=now))&&[r.title,r.department,r.vendor,r.notes,r.status].join(' ').toLowerCase().includes(search.toLowerCase())});c.replaceChildren(rows.length?recordTable(rows):all.length?financeEmpty(config.key,'No matching records','Try changing your search or filters.','Clear filters',()=>{q.value='';search='';filter.value='';period.value='';draw()}):financeEmpty(config.key,config.empty,config.desc,config.action,canAdd?()=>recordForm(kind):null))};q.oninput=()=>{search=q.value;draw()};filter.onchange=draw;period.onchange=draw;draw();main.append(c);if(kind==='purchase'){main.append(workspaceActivityPanel(true,true))}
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
function joinTeamForm(selected){
 const {d,f,status}=modal('Join team');d.classList.add('r-polished-dialog');d.insertBefore(e('p',t('Request access to an existing team tracker. Its owner will receive a notification.'),'r-dialog-subtitle'),f);
 const program=field(f,'Robotics program',select('program',[['FTC','FTC'],['FRC','FRC'],['FLL','FLL']]),true);
 const number=field(f,'Team number',input('team_number','text',{required:true,inputMode:'numeric',pattern:'[0-9]{1,7}',placeholder:'18657'}),true);
 if(selected&&/^[1-9]\d{0,4}$/.test(String(selected.team_number))){program.value='FTC';number.value=String(selected.team_number);d.insertBefore(e('p',String(selected.name||'FTC team')+' · FTC #'+number.value,'r-dialog-subtitle'),f);}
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
 function draw(){if(!valid())return;for(const [key,n] of tabButtons)n.setAttribute('aria-pressed',String(key===active));content.replaceChildren();if(active==='all'||active==='activity'||active==='announcements')content.append(activityPanel(active==='announcements'));if(team&&(active==='all'||active==='activity'))content.append(workspaceActivityPanel());if(active==='all'||active==='requests')content.append(requestsPanel());refreshButton.disabled=loading}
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

function createTeam(selected){
 const claim=selected&&/^[1-9]\d{0,4}$/.test(String(selected.team_number));
 const {d,f,status}=modal(claim?'Claim team':'create');d.classList.add('r-polished-dialog');
 const program=field(f,'program',select('program',[['FTC','FTC'],['FRC','FRC'],['FLL','FLL']]));
 const searchHost=e('section',undefined,'r-wide');f.append(searchHost);
 const name=field(f,'name',input('name','text',{required:true,maxLength:45}),true),number=field(f,'number',input('number','text',{required:true,pattern:'[0-9]{1,7}',inputMode:'numeric'}));
 const availability=e('p',undefined,'r-wide r-message');availability.setAttribute('aria-live','polite');f.append(availability);
 const y=new Date().getMonth()>=6?new Date().getFullYear():new Date().getFullYear()-1;
 const season=field(f,'season',input('season','text',{required:true,pattern:'[0-9]{4}[–-][0-9]{2}',value:y+'–'+String(y+1).slice(-2)}));
 const cur=field(f,'currency',select('currency',['USD','CAD','EUR','GBP','ILS','AUD','JPY','CNY','INR','MXN','BRL','KRW','CHF','SEK','NOK','PLN','TRY','AED','ZAR'].map(c=>[c,c]))),budget=field(f,'budget',input('budget','number',{required:true,min:'0.01',step:'0.01',max:'10000000000'}));
 if(claim){program.value='FTC';name.value=String(selected.name||'').slice(0,45);number.value=String(selected.team_number);const confirm=input('claim-authority','checkbox',{required:true});const label=e('label',undefined,'r-wide');label.append(confirm,e('span','I am authorized by this team to create and manage its DoWeo workspace.'));f.append(label);d.insertBefore(e('p','Claiming creates a DoWeo workspace for your team, not ownership of the official FIRST team.','r-dialog-subtitle'),f);}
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
 const save=f.querySelector('button[type=submit]');if(save)save.textContent=t(claim?'Claim team':'create');
}
function editBudget(){const {d,f}=modal('budget');const amount=field(f,'budget',input('amount','number',{required:true,min:'0.01',max:'10000000000',step:'0.01',value:team.budget??''}),true);formActions(f,d,async()=>{await api(endpoint('budget'),'PATCH',{amount:Number(amount.value)});await refresh()})}
function recordForm(kind){if(!team)return;if(kind==='department'){departmentForm();return;}if(kind==='funding'){sponsorForm(null,'pledged',page==='sponsors'?effectiveScope():[team.id]);return;}const {d,f}=modal(({department:'Add department',purchase:'Purchases',request:'Approvals',reimbursement:'Reimbursements',funding:'Add sponsorship',saving:'Cost savings'})[kind]);const title=field(f,kind==='funding'?'Sponsorship or grant name':'Name',input('title','text',{required:true,maxLength:120}),true),amount=field(f,'Amount',input('amount','number',{required:true,min:kind==='department'?'0':'0.01',step:'0.01',max:'10000000000'}));let dep=null,vendor=null,when=null,notes=null,file=null,status=null;if(!['department','funding'].includes(kind))dep=field(f,'Department',select('department',[['','uncategorized'],...departmentNames().map(n=>[n,n])]));if(kind!=='department'){vendor=field(f,kind==='funding'?'Sponsor':'Vendor',input('vendor','text',{maxLength:120}));when=field(f,'Date',input('date','date',{required:true,value:date()}));notes=field(f,kind==='funding'?'Contact and follow-up notes':'Notes',Object.assign(e('textarea'),{name:'notes',maxLength:1000}),true)}if(kind==='funding')status=field(f,'Status',select('status',[['pledged','Pledged'],['received','Received']]));if(['purchase','request','reimbursement'].includes(kind))file=field(f,'Receipt',input('receipt','file',{accept:'image/png,image/jpeg,image/webp'}),true);formActions(f,d,async()=>{let receipt=null;if(file?.files?.[0]){const item=file.files[0];if(item.size>1000000||!['image/png','image/jpeg','image/webp'].includes(item.type))throw Error('Choose a PNG, JPEG or WebP image under 1 MB.');receipt=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(item)})}const owner=session?.user?.id,teamId=team?.id;
  const saved=await api(endpoint('robotics'),'POST',{kind,title:title.value.trim(),amount:Number(amount.value),department:dep?.value||'',vendor:vendor?.value||'',date:when?.value||date(),notes:notes?.value||'',status:status?.value,receipt});
  if(owner!==session?.user?.id||teamId!==team?.id)return;
  if(saved?.id&&saved.kind===kind){
   // Paint the actual returned record immediately. Totals never include an unsaved purchase.
   records=[...records.filter(row=>row.id!==saved.id),saved];try{render()}catch(error){console.warn('Purchase saved; workspace repaint deferred',error)}
   void refresh().catch(err=>{if(owner===session?.user?.id&&teamId===team?.id)msg('Saved. Could not refresh the workspace: '+err.message,true)});
  }else{
   // A successful POST is not a failed write if the follow-up read is unavailable.
   void refresh().catch(err=>{if(owner===session?.user?.id&&teamId===team?.id)msg('Saved. Refresh the workspace to see the new record.',true)});
  }})}
function newMenu(){if(!team){createTeam();return}const {d,f}=modal('Add');d.classList.add('r-add-menu-dialog','r-polished-dialog');d.insertBefore(e('p',t('What would you like to create?'),'r-dialog-subtitle'),f);
 const menu=e('div',undefined,'r-create-menu r-wide');
 for(const [kind,label,key,description] of [['purchase','Purchases','purchases','Record a purchase'],['request','Approvals','approvals','Request spending approval'],['reimbursement','Reimbursements','reimbursements','Submit a reimbursement'],['funding','Add sponsorship','sponsors','Track sponsorship funding'],['department','Add department','teams','Set a budget and assign members'],['saving','Cost savings','reports','Record savings'],['event','Create Event','events','Schedule a team event']]){
  if(!(['funding','department','saving'].includes(kind)?manage():add()))continue;
  const n=b(label,()=>{d.close();if(kind==='event')scheduleForm(false);else recordForm(kind)}),copy=e('div');copy.append(e('strong',t(label)),e('small',t(description)));n.replaceChildren(icon(key),copy,e('span','›'));n.className='r-create-action';n.setAttribute('aria-label',t(label));menu.append(n)
 }if(window.innerWidth<=760){const extra=(label,key,description,fn)=>{const n=b(label,()=>{d.close();fn()}),copy=e('div');copy.append(e('strong',t(label)),e('small',t(description)));n.replaceChildren(icon(key),copy,e('span','›'));n.className='r-create-action';n.setAttribute('aria-label',t(label));menu.append(n)};if(operationWrite('task'))extra('Create task','tasks','Add a task to the board',()=>{go('tasks');app.querySelector('.r-task-hero .r-primary')?.click()});if(operationWrite('resource'))extra('New document','resources','Add a document to the team',()=>{go('resources');app.querySelector('main[data-page=resources] [data-document-action=new-document]')?.click()});extra('Open chat','chat','Message your team',()=>go('chat'));}if(allowed('manage_members')){const n=b('Invite member',()=>{d.close();void invite()}),copy=e('div');copy.append(e('strong',t('Invite member')),e('small',t('Invite a new team member')));n.replaceChildren(icon('members'),copy,e('span','›'));n.className='r-create-action';n.setAttribute('aria-label',t('Invite member'));menu.append(n)}f.append(menu,b('Close',()=>d.close()));f.lastChild.classList.add('r-wide')}
async function showReceipt(r){const data=await api(endpoint('robotics/'+r.id+'/receipt'));if(!/^data:image\/(?:png|jpeg|webp);base64,/.test(data.receipt||''))throw Error('Invalid receipt');const {d,f}=modal('Receipt'),img=e('img');img.src=data.receipt;img.alt=t('Receipt');img.style.cssText='max-width:100%;grid-column:1/-1';f.append(img,b('Close',()=>d.close()))}
/* Shared account avatars and invitations. */
function memberAvatar(m){const face=e('span',Array.from(m.name||m.displayName||'?')[0].toUpperCase(),'r-avatar r-person-avatar');if(m.photo&&m.id){const user=session?.user?.id;void (async()=>{try{const {data}=await sb.auth.getSession();if(!data.session)return;const res=await fetch('/api/profile/photo/'+encodeURIComponent(m.id)+'?v='+encodeURIComponent(m.photo),{headers:{Authorization:'Bearer '+data.session.access_token},cache:'no-store'});if(!res.ok||user!==session?.user?.id)return;const url=URL.createObjectURL(await res.blob()),img=e('img');img.alt='';img.onload=()=>URL.revokeObjectURL(url);img.onerror=()=>URL.revokeObjectURL(url);img.src=url;face.replaceChildren(img)}catch(_){}})()}return face}
function openSharedChat(memberId){
 if(!team){go('teams');return}
 const url=new URL('/robotics/',location.origin);url.hash='chat';url.searchParams.set('team',team.id);if(memberId)url.searchParams.set('member',memberId);location.assign(url.href);
}

function memberDetails(m){
 const {d,f}=modal(m.name||m.displayName||t('Member'));d.classList.add('r-member-profile-dialog');f.classList.add('r-member-profile-form');
 const title=d.querySelector(':scope > h2'),hero=e('div',undefined,'r-member-profile-hero'),identity=e('div',undefined,'r-member-profile-identity'),face=memberAvatar(m),badge=e('span',undefined,'r-member-profile-role');
 const glyph=path=>{const n=icon('more');n.firstChild.setAttribute('d',path);return n};
 const crown='M2 7l5 4 5-6 5 6 5-4-3 12H5L2 7zM5 22h14';
 badge.append(m.role==='owner'||m.robotics_role==='Department Lead'?glyph(crown):rosterActionIcon('profile'),e('span',roleName(m)));
 identity.append(title,badge);hero.append(face,identity);
 if(m.username){identity.append(e('small','@'+m.username,'r-member-profile-username'))}
 const close=b('Close',()=>d.close());close.className='r-member-profile-x';close.setAttribute('aria-label',t('Close'));close.title=t('Close');close.replaceChildren(glyph('M6 6l12 12M18 6L6 18'));hero.append(close);f.append(hero);
 const details=e('div',undefined,'r-member-profile-details');
 function item(label,value,path){const box=e('div',undefined,'r-member-profile-field'),caption=e('span',undefined,'r-member-profile-label');caption.append(glyph(path),e('span',t(label)));box.append(caption,e('strong',value));details.append(box)}
 const joined=Date.parse(m.joinedAt||m.joined_at||'');
 item('Email',m.email||'—','M3 5h18v14H3zM3 6l9 7 9-7');
 item('Joined',Number.isFinite(joined)?new Intl.DateTimeFormat(loc(),{dateStyle:'medium'}).format(new Date(joined)):'—','M3 6h18v15H3zM3 10h18M7 3v5M17 3v5');
 f.append(details);
 const actions=e('div',undefined,'r-member-profile-actions'),dismiss=b('Close',()=>d.close()),own=m.id===session?.user?.id,primary=b(own?'Edit profile':'Message',()=>{d.close();if(own)go('settings');else openSharedChat(m.id)},true);
 primary.replaceChildren(own?rosterActionIcon('edit'):glyph('M22 2L9 15M22 2l-7 20-6-7-7-6 20-7'),e('span',t(own?'Edit profile':'Message')));actions.append(dismiss,primary);f.append(actions);f.onsubmit=ev=>ev.preventDefault();
 close.focus({preventScroll:true});
}

function rosterActionIcon(key){
 const paths={profile:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21v-2a8 8 0 0 1 16 0v2',edit:'M4 17l-1 4 4-1L20 7l-3-3L4 17zm11-11 3 3',departments:'M3 7l9-5 9 5-9 5-9-5zm0 5 9 5 9-5M3 17l9 5 9-5',permissions:'M12 2l8 4v6c0 5-8 10-8 10s-8-5-8-10V6l8-4zm-4 10 3 3 5-6',activity:'M12 8v5l3 2M4 4v5h5M4 9a9 9 0 1 1-1 6',leave:'M9 4H4v16h5M9 12h12m-4-4 4 4-4 4',remove:'M3 20v-2a6 6 0 0 1 12 0v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8m8 3h5'};
 if(!paths[key])return icon(key);
 const n=icon('more');n.firstChild.setAttribute('d',paths[key]);return n;
}
function rosterMemberContext(m){
 const id=team.id,who=session.user.id;
 return {id,who,valid:()=>session?.user?.id===who&&team?.id===id&&(team.members||[]).some(x=>x.id===m.id)};
}
function rosterDepartmentsDialog(m,editable=false){
 const ctx=rosterMemberContext(m);editable=editable&&manage();const {d,f}=modal(editable?'Manage departments':'My departments');d.classList.add('r-polished-dialog','r-member-action-dialog');
 f.append(e('p',m.name,'r-wide r-note'));const choices=e('div',undefined,'r-wide r-member-action-list'),checks=new Map();
 for(const dep of departments()){
  const selected=(dep.funding_meta?.member_ids||dep.member_ids||[]).includes(m.id);
  if(editable){const label=e('label',undefined,'r-member-action-item'),check=input('member-department-choice','checkbox',{checked:selected,value:dep.id});label.append(departmentSymbol(departmentIconKey(dep)),e('span',dep.title),check);choices.append(label);checks.set(dep.id,{check,selected});}
  else if(selected){const item=e('div',undefined,'r-member-action-item');item.append(departmentSymbol(departmentIconKey(dep)),e('span',dep.title));choices.append(item)}
 }
 if(!choices.children.length)choices.append(e('p',t(editable?'No departments yet.':'No departments assigned.'),'r-note'));
 f.append(choices);
 if(!editable||!checks.size){f.append(b('Close',()=>d.close()));return}
 formActions(f,d,async()=>{
  if(!ctx.valid()||!manage())throw Error('Team or permissions changed.');
  const latest=await api('trackers/'+encodeURIComponent(ctx.id)+'/robotics');if(!ctx.valid()||!manage())throw Error('Team or permissions changed.');
  if(!Array.isArray(latest))throw Error('Could not load current departments.');
  for(const [id,{check,selected}] of checks){
   if(check.checked===selected)continue;
   if(!ctx.valid()||!manage())throw Error('Team or permissions changed.');
   const dep=latest.find(x=>x.id===id&&x.kind==='department');if(!dep)throw Error('A department changed. Close and reopen this menu.');
   const ids=new Set(dep.funding_meta?.member_ids||dep.member_ids||[]);
   if(check.checked)ids.add(m.id);else ids.delete(m.id);
   await api('trackers/'+encodeURIComponent(ctx.id)+'/robotics/'+encodeURIComponent(id),'PATCH',{member_ids:[...ids]});
  }
  await refresh();
 });
}
function rosterPermissionsDialog(m){
 const ctx=rosterMemberContext(m);if(m.id!==ctx.who)return;
 const {d,f}=modal('My permissions');d.classList.add('r-polished-dialog','r-member-action-dialog');f.append(e('p',roleName(m),'r-wide r-note'));const list=e('div',undefined,'r-wide r-member-action-list');
 for(const [key,label] of roboticsRoleKeys){const item=e('div',undefined,'r-member-action-item'),flag=allowed(key);item.append(rosterActionIcon('permissions'),e('span',t(label)),e('small',t(flag?'Allowed':'Not allowed'),flag?'r-green':'r-note'));list.append(item)}
 f.append(list,b('Close',()=>d.close()));
}
function rosterRoleDialog(m){
 if(team?.role!=='owner'||m.role==='owner'||m.id===session?.user?.id)return;
 const ctx=rosterMemberContext(m),{d,f}=modal('Change role');d.classList.add('r-polished-dialog','r-member-action-dialog');f.append(e('p',m.name,'r-wide r-note'));
 const picker=field(f,'Role',select('member-new-role',roleOptions()),true);
 if(m.robotics_role&&!roleTemplates().some(r=>r.name===m.robotics_role))picker.add(new Option(m.robotics_role+' (saved assignment)','custom:'+m.robotics_role));
 picker.value=m.robotics_role?'custom:'+m.robotics_role:roleValue(m);
 formActions(f,d,async()=>{if(!ctx.valid()||team.role!=='owner'||team.members.find(x=>x.id===m.id)?.role==='owner')throw Error('Team or permissions changed.');await assignRosterRole(m,picker.value)});
}
async function rosterTasksDialog(m,mode){
 const ctx=rosterMemberContext(m);if(mode==='assign'&&!operationWrite('task'))return;
 const {d,f,status}=modal(mode==='assign'?'Assign task':mode==='activity'?'View team activity':'My assigned tasks');d.classList.add('r-polished-dialog','r-member-action-dialog');
 const list=e('div',undefined,'r-wide r-member-action-list');f.append(e('p',m.name,'r-wide r-note'),list,b('Close',()=>d.close()));list.append(e('p',t('Loading tasks…'),'r-note'));
 try{
  const [data,extra]=await Promise.all([api(operationPath('task',ctx.id)),mode==='assign'?api(operationPath('task_column',ctx.id)):Promise.resolve([])]);
  if(!d.open||!ctx.valid())return;if(!Array.isArray(data))throw Error('Could not load tasks.');
  if(mode==='assign'){
   if(!operationWrite('task'))throw Error('You no longer have permission to assign tasks.');
   const columns=[...operationConfigs.task.statuses,...(Array.isArray(extra)?extra:[]).map(x=>[x.id,x.title])];d.close();operationForm('task',null,data,()=>refresh(),{assignee:m.id,columns});return;
  }
  list.replaceChildren();const rows=data.filter(r=>r.data?.assignee===m.id&&(mode!=='activity'||r.data?.status==='done'));
  if(mode==='activity')list.append(e('p',t('Completed tasks assigned to this member.'),'r-note'));
  for(const r of rows){const item=e('div',undefined,'r-member-action-item'),copy=e('div');copy.append(e('strong',r.title),e('small',[r.data?.status==='done'?t('Completed'):t('Open'),r.data?.department,r.data?.due?'Due '+r.data.due:''].filter(Boolean).join(' · ')));item.append(rosterActionIcon(mode==='activity'?'activity':'tasks'),copy);list.append(item)}
  if(!rows.length)list.append(e('p',t(mode==='activity'?'No completed assigned tasks.':'No assigned tasks.'),'r-note'));
  if(rows.length)f.insertBefore(b('Open Tasks',()=>{d.close();go('tasks')}),f.lastChild);
 }catch(err){if(d.open&&ctx.valid()){list.replaceChildren();status.textContent=err.message}}
}
function rosterLeaveDialog(m){
 const ctx=rosterMemberContext(m);if(m.id!==ctx.who||team.role==='owner')return;
 const {d,f}=modal('Leave team');d.classList.add('r-polished-dialog','r-member-action-dialog');
 f.append(e('p',t('You will lose access to this team and will need a new invitation to rejoin.'),'r-wide r-note'));
 formActions(f,d,async()=>{
  if(!ctx.valid()||team.role==='owner')throw Error('The owner cannot leave a team.');
  await api('trackers/'+encodeURIComponent(ctx.id)+'?leave=1','DELETE');
  if(session?.user?.id!==ctx.who)return;
  if(team?.id===ctx.id){++seq;team=null;permissions=null;records=[];chatRows=[];try{localStorage.removeItem(teamKey());if(localStorage.getItem(defaultTeamKey())===ctx.id)localStorage.removeItem(defaultTeamKey())}catch(_){}}
  teams=teams.filter(x=>x.id!==ctx.id);go('teams',true);
 });
 const submit=f.querySelector('[type=submit]');submit.textContent=t('Leave team');submit.classList.add('r-danger');
}

/* UI_RELEASE: robotics-roster-v2 */
function rosterIcon(key){const paths={owner:'M3 7l4 4 5-7 5 7 4-4-2 12H5zM5 16h14',editor:'M4 17l-1 4 4-1L20 7l-3-3L4 17zm11-11 3 3',viewer:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6',link:'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',search:'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14m5 12 5 5'};if(!paths[key])return icon(key);const s=icon('more');s.firstChild.setAttribute('d',paths[key]);return s}

function memberRequestsPanel(teamId,info,badge,openRequests,onCount=()=>{}){
 const panel=card(),title=e('h2'),head=e('div',undefined,'r-members-requests-heading'),count=b('Join requests',openRequests),status=e('p',t('Loading requests…'),'r-note'),list=e('div',undefined,'r-members-request-list');panel.classList.add('r-members-requests');title.append(icon('members'),document.createTextNode(t('Join requests')));count.className='r-members-request-count-button';head.append(title,count);panel.append(head,status,list);let ticket=0;const who=session?.user?.id;
 panel.reloadRequests=async()=>{const version=++ticket;try{const data=await roboticsRequest();if(!panel.isConnected||session?.user?.id!==who||team?.id!==teamId||version!==ticket)return;const rows=(Array.isArray(data.requests)?data.requests:[]).filter(r=>{const key=parse(r.team_name);return r.direction==='incoming'&&r.status==='pending'&&key?.program===info.program&&Number(key.number)===Number(info.number)});badge.textContent=String(rows.length);badge.hidden=!rows.length;onCount(rows.length);count.textContent=rows.length+' '+t(rows.length===1?'pending request':'pending requests')+' ›';status.textContent=rows.length?'':t('No pending join requests.');list.replaceChildren();for(const r of rows){const item=e('article',undefined,'r-members-request'),copy=e('div',undefined,'r-members-request-person'),name=r.applicant_name||t('DoWeo member'),text=e('div');text.append(e('strong',name),e('small',t('Requested to join')));copy.append(memberAvatar({name}),text);const actions=e('div',undefined,'r-actions');for(const [action,label] of [['approve','Approve'],['decline','Decline']]){const button=b(label,async()=>{for(const n of actions.querySelectorAll('button'))n.disabled=true;try{await roboticsRequest('/'+encodeURIComponent(r.id)+'/'+action,'POST',{});if(session?.user?.id!==who||team?.id!==teamId)return;void refreshNotificationBadge();await refresh()}catch(err){status.textContent=err.message;for(const n of actions.querySelectorAll('button'))n.disabled=false}},action==='approve');button.classList.add('r-request-'+action);actions.append(button)}item.append(copy,actions);list.append(item)}}catch(err){if(panel.isConnected&&version===ticket){status.textContent=err.message;onCount(null)}}};
 return panel;
}
let memberViewState={key:'',tab:'roster'};
function memberRoleLabel(role){const label=String(t(role)||'');return label.charAt(0).toLocaleUpperCase()+label.slice(1)}
function renderMembers(main){
 const info=parse(team.name),members=team.members||[],teamId=team.id,owner=session.user.id;const memberDepartments=m=>departments().filter(r=>(r.funding_meta?.member_ids||r.member_ids||[]).includes(m.id)).map(r=>r.title);
 const hero=e('section',undefined,'r-roster-hero r-members-balanced-hero'),heroCopy=e('div'),heroActions=e('div',undefined,'r-team-simple-actions');
 heroCopy.append(e('h1',t('Team')),e('p',t('Manage your team, departments, and membership requests.')),e('p',info.program+' #'+info.number+' · '+departments().length+' '+t(departments().length===1?'Department':'Departments')+' · '+members.length+' '+t(members.length===1?'Member':'Members')));hero.append(heroCopy);
 if(allowed('manage_members'))heroActions.append(b('+ Add people',()=>invite(),true));hero.append(heroActions);main.append(hero);
 const c=card();c.classList.add('r-roster-card');c.setAttribute('aria-label',t('Team roster'));const ownerAccess=team.role==='owner';
 const tools=e('div',undefined,'r-roster-tools'),searchWrap=e('div',undefined,'r-roster-search'),query=input('member-search','search',{placeholder:t('Search members...')});query.setAttribute('aria-label',t('Search members'));searchWrap.append(rosterIcon('search'),query);const filter=select('member-role',[['','All roles'],['owner',memberRoleLabel('owner')],['editor',memberRoleLabel('editor')],['viewer',memberRoleLabel('viewer')],...roleTemplates().map(r=>['custom:'+r.name,r.name])]);filter.setAttribute('aria-label',t('Role'));const depFilter=select('member-department',[['','All departments'],...departments().map(r=>[r.title,r.title]),['__unassigned','Unassigned']]);depFilter.setAttribute('aria-label',t('Department'));const filters=e('details',undefined,'r-members-filters'),filterToggle=e('summary',undefined,'r-button'),filterIcon=icon('more'),filterCount=e('span',undefined,'r-members-filter-count'),filterPanel=e('div',undefined,'r-members-filter-panel');filterIcon.firstChild.setAttribute('d','M4 7h16M4 17h16M9 4v6m6 4v6');filterToggle.append(filterIcon,e('span',t('Filters')),filterCount);filterToggle.setAttribute('aria-label',t('Filters'));const roleLabel=e('label'),depLabel=e('label');roleLabel.append(e('span',t('Role')),filter);depLabel.append(e('span',t('Department')),depFilter);filterPanel.append(roleLabel,depLabel,b('Clear filters',()=>{filter.value='';depFilter.value='';draw()}),b('Done',()=>{filters.open=false},true));filters.append(filterToggle,filterPanel);tools.append(searchWrap,filters);if(ownerAccess){const menu=e('details',undefined,'r-roster-menu r-roster-toolbar-menu'),toggle=e('summary','⋯'),choices=e('div',undefined,'r-roster-menu-panel');toggle.setAttribute('aria-label',t('More member actions'));choices.append(b('Manage roles',()=>{menu.open=false;manageRosterRoles()}),b('Import',()=>{menu.open=false;invite(true)}));menu.append(toggle,choices);tools.append(menu);filters.ontoggle=()=>{if(filters.open)menu.open=false};menu.ontoggle=()=>{if(menu.open)filters.open=false}}c.append(tools);
 const table=e('div',undefined,'r-roster-table');table.setAttribute('role','table');table.setAttribute('aria-label',t('Team roster'));const headers=e('div',undefined,'r-roster-table-head');headers.setAttribute('role','row');for(const label of ['Member','Role','Departments','Joined','Actions']){const n=e('span',t(label));n.setAttribute('role','columnheader');headers.append(n)}table.append(headers);const list=e('div',undefined,'r-roster-list');list.setAttribute('role','rowgroup');table.append(list);c.append(table);
 const draw=()=>{list.replaceChildren();const count=Number(!!filter.value)+Number(!!depFilter.value);filterCount.hidden=!count;filterCount.textContent=String(count);const rows=members.filter(m=>(!filter.value||m.role===filter.value||('custom:'+m.robotics_role)===filter.value)&&(!depFilter.value||(depFilter.value==='__unassigned'?!memberDepartments(m).length:memberDepartments(m).includes(depFilter.value)))&&[m.name,m.username,m.email,m.role,m.robotics_role,...memberDepartments(m)].join(' ').toLowerCase().includes(query.value.trim().toLowerCase()));if(!rows.length){list.append(e('p',t('No matching members'),'r-roster-empty'));return}
 for(const m of rows.sort((a,b)=>Number(b.role==='owner')-Number(a.role==='owner')||String(a.name).localeCompare(String(b.name)))){const line=e('div',undefined,'r-roster-line');line.setAttribute('role','row');const identity=e('div',undefined,'r-roster-head'),copy=e('div');copy.append(e('strong',m.name),e('small',(m.username?'@'+m.username:m.email||'')+(m.id===owner?' · '+t('You'):'')));identity.append(memberAvatar(m),copy);
 const mobileRoster=window.innerWidth<=760;const role=e('div',undefined,'r-roster-role-cell');role.append(rosterIcon(m.role));role.dataset.role=m.role;if(!mobileRoster&&team.role==='owner'&&m.role!=='owner'){const picker=select('role',roleOptions());if(m.robotics_role&&!roleTemplates().some(r=>r.name===m.robotics_role))picker.add(new Option(m.robotics_role+' (saved assignment)','custom:'+m.robotics_role));picker.value=m.robotics_role?'custom:'+m.robotics_role:roleValue(m);picker.setAttribute('aria-label',t('Role')+' · '+m.name);picker.onchange=()=>task(()=>assignRosterRole(m,picker.value));role.append(picker)}else role.append(e('span',roleName(m)));

 const actions=e('div',undefined,'r-roster-row-actions');if(!mobileRoster&&m.id!==owner){const message=b('Message',()=>openSharedChat(m.id));message.replaceChildren(icon('chat'));message.setAttribute('aria-label',t('Message')+' · '+m.name);message.title=t('Message');actions.append(message)}
 const menu=e('details',undefined,'r-roster-menu r-member-row-menu'),toggle=e('summary','⋯');toggle.setAttribute('aria-label',t('Member options')+' · '+m.name);
 const choices=e('div',undefined,'r-roster-menu-panel'),action=(label,key,fn,danger=false)=>{const button=b(label,()=>{menu.open=false;fn()});button.replaceChildren(rosterActionIcon(key),e('span',t(label)));if(danger)button.classList.add('r-member-menu-danger');return button};
 const own=m.id===owner;
 choices.append(action('View profile','profile',()=>memberDetails(m)));
 if(own){
  choices.append(action('Edit profile','edit',()=>go('settings')),action('My departments','departments',()=>rosterDepartmentsDialog(m)),action('My assigned tasks','tasks',()=>rosterTasksDialog(m,'tasks')),action('My permissions','permissions',()=>rosterPermissionsDialog(m)));
  if(team.role!=='owner'){choices.append(e('hr'),action('Leave team','leave',()=>rosterLeaveDialog(m),true));}
 }else{
  choices.append(action('Send message','chat',()=>openSharedChat(m.id)));
  if(ownerAccess&&m.role!=='owner')choices.append(action('Change role','permissions',()=>rosterRoleDialog(m)));
  if(manage())choices.append(action('Manage departments','departments',()=>rosterDepartmentsDialog(m,true)));
  if(operationWrite('task'))choices.append(action('Assign task','tasks',()=>rosterTasksDialog(m,'assign')));
  if(ownerAccess||manage())choices.append(action('View team activity','activity',()=>rosterTasksDialog(m,'activity')));
  if(allowed('manage_members')&&m.role!=='owner'){choices.append(e('hr'),action('Remove member','remove',()=>task(async()=>{if(!confirm(t('Remove')+' '+m.name+'?'))return;await api(endpoint('members/'+encodeURIComponent(m.id)),'DELETE');await refresh()}),true));}
 }
 menu.append(toggle,choices);menu.ontoggle=()=>{if(menu.open)for(const other of list.querySelectorAll('.r-roster-menu[open]'))if(other!==menu)other.open=false};menu.addEventListener('keydown',ev=>{if(ev.key==='Escape'){menu.open=false;toggle.focus()}});actions.append(menu);
 const assigned=e('div',undefined,'r-roster-departments');const names=memberDepartments(m);for(const name of names){const chip=e('span',undefined,'r-tag');chip.append(departmentSymbol(departmentIconKey(departments().find(r=>r.title===name))),e('span',name));assigned.append(chip)}if(!names.length)assigned.append(e('small',t('Unassigned')));const joinedValue=m.joinedAt||m.joined_at,joined=e('span',joinedValue&&Number.isFinite(Date.parse(joinedValue))?new Intl.DateTimeFormat(loc(),{dateStyle:'medium'}).format(new Date(joinedValue)):'—','r-roster-joined');for(const cell of [identity,role,assigned,joined,actions]){cell.setAttribute('role','cell');line.append(cell)}list.append(line)}};
 query.oninput=draw;filter.onchange=draw;depFilter.onchange=draw;draw();
 const tabBar=e('div',undefined,'r-members-tabs'),workspace=e('div',undefined,'r-members-workspace');tabBar.setAttribute('role','tablist');tabBar.setAttribute('aria-label',t('Member views'));const tabButtons=new Map();
 const depPanel=e('div',undefined,'r-team-dashboard'),overview=card(),side=e('aside',undefined,'r-team-dashboard-side'),requestSlot=e('div',undefined,'r-team-request-slot');
 overview.classList.add('r-team-dashboard-panel','r-team-department-overview');
 const depHead=e('div',undefined,'r-team-dashboard-head'),depCopy=e('div');depCopy.append(e('h2',t('Department overview')),e('p',t('A quick look at your departments and assigned members.')));depHead.append(depCopy);if(manage())depHead.append(b('+ Add department',()=>departmentForm(),true));overview.append(depHead);
 const depList=e('div',undefined,'r-team-department-list');
 const memberCount=n=>n+' '+t(n===1?'Member':'Members');
 const peopleOf=record=>members.filter(m=>(record.funding_meta?.member_ids||record.member_ids||[]).includes(m.id));
 for(const record of departments()){
  const assigned=peopleOf(record),group=e('details',undefined,'r-team-department-item'),summary=e('summary',undefined,'r-team-department-summary'),symbol=e('span',undefined,'r-team-department-icon'),copy=e('span',undefined,'r-team-department-copy'),avatars=e('span',undefined,'r-team-avatar-stack'),lead=e('span',undefined,'r-team-department-lead'),chevron=e('span','⌄','r-team-department-chevron');
  symbol.append(departmentSymbol(departmentIconKey(record)));copy.append(e('strong',record.title),e('small',memberCount(assigned.length)));for(const m of assigned.slice(0,3)){const face=memberAvatar(m);face.title=m.name;avatars.append(face)}if(assigned.length>3)avatars.append(e('span','+'+(assigned.length-3),'r-team-avatar-overflow'));if(!assigned.length)avatars.append(e('small',t('No members yet')));
  const leaders=assigned.filter(m=>m.robotics_role==='Department Lead');if(leaders.length){lead.append(e('small',t(leaders.length===1?'Department lead':'Department leads')),e('strong',leaders.map(m=>m.name).join(', ')))}else{lead.append(e('small',t('Department lead')),e('strong',t('Not assigned')))}
  summary.append(symbol,copy,avatars,lead,chevron);group.append(summary);
  const details=e('div',undefined,'r-team-department-details');if(record.notes)details.append(e('p',record.notes,'r-note'));
  for(const m of assigned){const person=e('button',undefined,'r-team-dashboard-person');person.type='button';const identity=e('span',undefined,'r-team-person-copy');identity.append(e('strong',m.name),e('small',roleName(m),'r-team-member-role-pill'));person.append(memberAvatar(m),identity,e('span','›'));person.onclick=()=>memberDetails(m);details.append(person)}
  if(!assigned.length)details.append(e('p',t('No members assigned.'),'r-note'));if(manage())details.append(b('Edit department',()=>departmentForm(record)));group.append(details);depList.append(group);
 }
 if(!departments().length)depList.append(e('p',t('No departments yet.'),'r-note'));overview.append(depList);
 const unassigned=members.filter(m=>!memberDepartments(m).length),joinedAt=m=>Date.parse(m.joinedAt||m.joined_at||''),recent=members.filter(m=>Number.isFinite(joinedAt(m))).sort((a,b)=>joinedAt(b)-joinedAt(a));
 function widget(title,count,action){const p=card(),head=e('div',undefined,'r-team-dashboard-head'),copy=e('div',undefined,'r-team-widget-title');copy.append(e('h2',t(title)),e('span',String(count),'r-team-widget-count'));head.append(copy);if(action)head.append(b('View all',action));p.classList.add('r-team-dashboard-panel','r-team-dashboard-widget');p.append(head);return p}
 function rosterView(unassignedOnly=false){query.value='';filter.value='';depFilter.value=unassignedOnly?'__unassigned':'';draw();selectTab('roster')}
 function personRow(m,sub,action){const line=e('div',undefined,'r-team-dashboard-person'),identity=e('button',undefined,'r-team-person-identity'),copy=e('span',undefined,'r-team-person-copy');identity.type='button';copy.append(e('strong',m.name),e('small',sub));identity.append(memberAvatar(m),copy);identity.onclick=()=>memberDetails(m);line.append(identity);if(action)line.append(action);return line}
 const recentPanel=widget('Recent joins',recent.length,()=>rosterView());for(const m of recent.slice(0,3)){const age=Math.max(0,Math.floor((Date.now()-joinedAt(m))/86400000)),when=age===0?t('Today'):new Intl.RelativeTimeFormat(loc(),{numeric:'auto'}).format(-age,'day');const names=memberDepartments(m);recentPanel.append(personRow(m,names.length?names.join(', '):t('No department assigned'),e('small',when,'r-team-joined-time')))}if(!recent.length)recentPanel.append(e('p',t('No join dates available.'),'r-note'));
 const unassignedPanel=widget('Unassigned members',unassigned.length,()=>rosterView(true));for(const m of unassigned.slice(0,3))unassignedPanel.append(personRow(m,t('No department assigned'),manage()?b('Assign',()=>rosterDepartmentsDialog(m,true),true):null));if(!unassigned.length)unassignedPanel.append(e('p',t('All members have a department.'),'r-note'));
 if(ownerAccess)side.append(requestSlot);side.append(recentPanel,unassignedPanel);depPanel.append(overview,side);
 const metrics=e('div',undefined,'r-team-dashboard-metrics'),requestValue=e('strong',ownerAccess?'…':'—'),requestMeta=e('small',ownerAccess?t('Loading requests…'):t('Owner access only'));
 function stat(label,value,key,action,meta){const n=b(label,action);n.className='r-team-dashboard-stat';const glyph=e('span',undefined,'r-team-stat-icon'),copy=e('span',undefined,'r-team-stat-copy');glyph.append(key==='operations'?departmentSymbol('operations'):icon(key));copy.append(e('small',t(label)),value);n.replaceChildren(glyph,copy);if(meta)n.append(meta);return n}
 metrics.append(stat('Members',e('strong',String(members.length)),'teams',()=>rosterView()),stat('Departments',e('strong',String(departments().length)),'operations',()=>selectTab('departments')));if(ownerAccess)metrics.append(stat('Requests',requestValue,'members',()=>selectTab('requests'),requestMeta));else metrics.append(stat('Unassigned',e('strong',String(unassigned.length)),'members',()=>rosterView(true)));
 const viewKey=owner+':'+teamId;let active=memberViewState.key===viewKey?memberViewState.tab:'roster',requestPanel=null;const requestCount=e('span','0','r-members-request-count');requestCount.hidden=true;
 function selectTab(key){if(!tabButtons.has(key))key='roster';active=key;memberViewState={key:viewKey,tab:key};for(const [id,button] of tabButtons){button.setAttribute('aria-selected',String(id===key));button.tabIndex=id===key?0:-1}c.hidden=key!=='roster';depPanel.hidden=key!=='departments';if(requestPanel){if(key==='departments'){requestSlot.append(requestPanel);requestPanel.hidden=false;requestPanel.classList.add('r-team-request-preview')}else{workspace.append(requestPanel);requestPanel.classList.remove('r-team-request-preview');requestPanel.hidden=key!=='requests'}if(key==='requests')void requestPanel.reloadRequests()}}
 for(const [key,label,which] of [['roster','Members','teams'],['departments','Departments','operations'],...(ownerAccess?[['requests','Requests','members']]:[])]){const button=b(label,()=>selectTab(key));button.replaceChildren(key==='departments'?departmentSymbol('operations'):icon(which),e('span',t(label)));if(key==='requests')button.append(requestCount);button.setAttribute('role','tab');button.setAttribute('aria-selected',String(key==='roster'));button.tabIndex=key==='roster'?0:-1;tabButtons.set(key,button);tabBar.append(button)}
 tabBar.addEventListener('keydown',ev=>{const keys=[...tabButtons.keys()],i=keys.indexOf(active);if(!['ArrowLeft','ArrowRight','Home','End'].includes(ev.key))return;ev.preventDefault();const next=ev.key==='Home'?keys[0]:ev.key==='End'?keys.at(-1):keys[(i+(ev.key==='ArrowRight'?1:keys.length-1))%keys.length];selectTab(next);tabButtons.get(next).focus()});
 workspace.append(c,depPanel);main.append(tabBar,metrics,workspace);
 if(ownerAccess){requestPanel=memberRequestsPanel(teamId,info,requestCount,()=>selectTab('requests'),count=>{requestValue.textContent=count===null?'—':String(count);requestMeta.textContent=count===null?t('Unavailable'):count?t('Pending review'):t('No pending requests')});workspace.append(requestPanel)}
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
function fitRoboticsMobileChat(){
 const shell=app.querySelector('.r-native-chat-shell');if(!shell)return;
 const mobile=matchMedia('(max-width:760px)').matches;
 if(!mobile){shell.style.removeProperty('--r-chat-viewport');shell.style.removeProperty('--r-chat-dock');shell.classList.remove('r-chat-keyboard');return}
 const vv=window.visualViewport,height=Math.round(vv?.height||innerHeight),top=Math.max(0,Math.round(vv?.offsetTop||0)),keyboard=Math.max(0,document.documentElement.clientHeight-height-top)>100;
 shell.classList.toggle('r-chat-keyboard',keyboard);const dock=shell.querySelector('.r-mobile-nav');const dockHeight=keyboard?0:Math.ceil(dock?.getBoundingClientRect().height||0);
 shell.style.setProperty('--r-chat-viewport',height+'px');shell.style.setProperty('--r-chat-dock',dockHeight+'px');shell.style.setProperty('--r-chat-top',top+'px');
}
window.addEventListener('resize',fitRoboticsMobileChat,{passive:true});window.visualViewport?.addEventListener('resize',fitRoboticsMobileChat,{passive:true});window.visualViewport?.addEventListener('scroll',fitRoboticsMobileChat,{passive:true});
function renderChat(main){
 if(!team)return;
 main.classList.add('r-native-chat-host');main.closest('.r-app-shell')?.classList.add('r-native-chat-shell');
 const style=e('style');style.textContent='@layer dwNativeChatHost{body.dw-robotics #r-app .r-native-chat-shell{height:100dvh!important;min-height:0!important;overflow:hidden!important}body.dw-robotics #r-app .r-native-chat-shell>.r-content{display:flex!important;flex-direction:column!important;min-width:0!important;min-height:0!important;height:100dvh!important;overflow:hidden!important}body.dw-robotics #r-app .r-native-chat-shell .r-top{display:none!important}body.dw-robotics #r-app .r-native-chat-host{display:flex!important;flex:1 1 0!important;min-height:0!important;min-width:0!important;height:auto!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;gap:0!important;overflow:hidden!important;background:none!important;border:0!important;border-radius:0!important;box-sizing:border-box!important}body.dw-robotics #r-app .r-native-chat-host iframe{display:block!important;flex:1 1 0!important;width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;border:0!important;background:transparent!important} @media(max-width:900px){body.dw-robotics #r-app .r-native-chat-shell>.r-content{height:calc(100dvh - 70px)!important}}}';main.append(style);
 const url=new URL('/',location.origin);url.searchParams.set('roboticsChat','1');url.searchParams.set('roboticsEmbed','1');url.searchParams.set('roboticsTheme',roboticsTheme());url.searchParams.set('team',team.id);
 const member=new URL(location.href).searchParams.get('member');if(member)url.searchParams.set('member',member);
 const frame=e('iframe');frame.title=t('Chat');frame.className='r-shared-chat-frame';frame.src=url.href;main.append(frame);fitRoboticsMobileChat();requestAnimationFrame(fitRoboticsMobileChat);
}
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
 const choices=[['profile','Profile'],['payments','Payments'],['notifications','Notifications'],['customization','Customization'],['account','Account']];
 for(const [key,label] of choices){const n=b(label,()=>selectSettingsTab(key));n.setAttribute('role','tab');n.setAttribute('aria-selected',String(settingsTab===key));n.setAttribute('aria-pressed',String(settingsTab===key));n.id='r-settings-tab-'+key;n.setAttribute('aria-controls','r-settings-content');n.tabIndex=settingsTab===key?0:-1;tabs.append(n)}
 tabs.onkeydown=ev=>{const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(ev.key))return;ev.preventDefault();const index=choices.findIndex(x=>x[0]===settingsTab),next=ev.key==='Home'?0:ev.key==='End'?choices.length-1:(index+(ev.key==='ArrowRight'?1:choices.length-1))%choices.length;selectSettingsTab(choices[next][0]);document.getElementById('r-settings-tab-'+choices[next][0])?.focus()};main.append(tabs)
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
 c.append(settingsLink('teams','Team Info'));const pub=settingsLink('teams','Public Team Profile');pub.onclick=()=>{publicProfileTeamId=team?.id||'';publicProfileEditing=false;go('public-profile')};c.append(pub);return c
}
const roboticsCompetitionPhotos=[{"id":"roboticsCrescendo","label":"Crescendo Arena","file":"FIRST_Robotics_Competition_(FRC)_2024_Crescendo_Playing_Field.jpg","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/FIRST_Robotics_Competition_%28FRC%29_2024_Crescendo_Playing_Field.jpg/1280px-FIRST_Robotics_Competition_%28FRC%29_2024_Crescendo_Playing_Field.jpg","author":"Dmhll","license":"CC BY 4.0","licenseUrl":"https://creativecommons.org/licenses/by/4.0/"},{"id":"roboticsDecode","label":"DECODE Competition","file":"FTC_Decode_Triple_Base_Zone_Park.webp","url":"https://upload.wikimedia.org/wikipedia/commons/8/8b/FTC_Decode_Triple_Base_Zone_Park.webp","author":"Quicklearn234132","license":"CC BY-SA 4.0","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},{"id":"roboticsBuild","label":"Competition Robot","file":"FIRST_Robotics_robot.jpg","url":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/FIRST_Robotics_robot.jpg/1280px-FIRST_Robotics_robot.jpg","author":"Canoe1967","license":"CC BY 3.0","licenseUrl":"https://creativecommons.org/licenses/by/3.0/"}];
const roboticsLegacyBackgrounds={'r-bg-ocean':{label:'Ocean',css:'linear-gradient(120deg,#071b2b,#245472)'},'r-bg-forest':{label:'Forest',css:'linear-gradient(120deg,#071b2b,#245343)'},'r-bg-night':{label:'Night',css:'linear-gradient(120deg,#071b2b,#3c4568)'}};
function roboticsBackgrounds(){
 const items=[...Object.values(window.DoWeoBackdropCatalog||{}).filter(x=>x.group!=='animals'),...(window.DoWeoAnimalWallpapers||[])];
 for(const p of roboticsCompetitionPhotos){const css='linear-gradient(180deg,#0a1b2e18,#0a1b2e88),url("'+p.url+'"),linear-gradient(135deg,#173750,#0A1B2E)';items.push({...p,group:'competition',css,preview:css,source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.file)})}
 return items;
}
function roboticsThemeKey(){return 'doweo-robotics-theme'+(session?.user?.id?':'+session.user.id:'')}
function roboticsTheme(){try{const id=session?.user?.id;const saved=id?(localStorage.getItem('doweo-theme:'+id)||localStorage.getItem('doweo-personal-theme:'+id)||localStorage.getItem(roboticsThemeKey())):(localStorage.getItem(roboticsThemeKey())||localStorage.getItem('doweo-theme-device'));return saved==='light'?'light':'dark'}catch{return 'dark'}}
function themeSetting(){const section=e('section',undefined,'r-theme-setting'),options=e('div',undefined,'r-theme-options');section.append(e('h3',t('Theme')),e('p',t('Choose the appearance of your Robotics workspace.')),options);for(const [mode,label,symbol] of [['light','Light theme','☀'],['dark','Dark theme','☾']]){const button=b(label,()=>{try{const id=session?.user?.id;if(id){localStorage.setItem('doweo-theme:'+id,mode);localStorage.setItem('doweo-personal-theme:'+id,mode)}localStorage.setItem(roboticsThemeKey(),mode);paintBackground();render()}catch(err){msg(err.message,true)}});button.replaceChildren(e('span',symbol),e('span',t(label)));button.type='button';button.dataset.roboticsTheme=mode;button.setAttribute('aria-pressed',String(roboticsTheme()===mode));options.append(button)}return section}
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
 const {d,f}=modal('Choose background');d.classList.add('r-bg-dialog','r-polished-dialog');let selected=roboticsBgId(),category='all';const all=roboticsBackgrounds(),categories=[['all','All'],...(window.DoWeoBackdropCategories||[]).filter(x=>x.id!=='all').map(x=>[x.id,x.label]),['competition','Robotics & Competitions']];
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
 const c=settingsSection('Language','Choose your preferred DoWeo language.','language-globe'),f=e('div',undefined,'r-form r-as-fields');field(f,'Language',lang(),true);c.append(f);return c
}
function roboticsAppearance(){
 const current=roboticsBg(),section=e('div',undefined,'r-bg-setting'),preview=e('div',undefined,'r-bg-current-preview'),copy=e('div');preview.style.backgroundImage=current?.preview||current?.css||'linear-gradient(135deg,#0A1B2E,#173750)';copy.append(e('strong',t(current?.label||'Default')),e('small',t('Choose a background for your Robotics workspace.')));section.append(preview,copy,b('Change background',openBackgroundPicker));const wrap=e('div',undefined,'r-appearance-controls');wrap.append(e('h3',t('Background')),section,backgroundCredits(current),themeSetting());return wrap
}
function settingsPreferences(){return languageCard()}
function settingsCustomization(){
 const grid=e('div',undefined,'r-as-two r-customization-grid');
 const theme=settingsSection('Theme','Choose how DoWeo looks in your workspace.','settings');theme.classList.add('r-customization-theme');
 const controls=themeSetting();for(const [index,button] of [...controls.querySelectorAll('button')].entries()){const label=button.lastChild;label.textContent=t(index===0?'Light':'Dark');const check=e('span','✓','r-customization-check');check.setAttribute('aria-hidden','true');button.append(check)}theme.append(controls);
 const accent=settingsSection('Accent color','Personalize buttons, highlights, and interactive elements.','settings'),slot=e('div',undefined,'r-customization-accent');accent.classList.add('r-customization-colors');slot.dataset.dwAccentSlot='';accent.append(slot);
 const background=settingsSection('Background','Set a workspace background to give your space a distinct look and feel.','events');background.classList.add('r-customization-background');
 const layout=e('div',undefined,'r-customization-background-layout'),info=e('div',undefined,'r-customization-background-info');info.append(background.firstChild);
 const current=roboticsBg(),preview=e('div',undefined,'r-customization-preview'),image=current?.preview||current?.css||'linear-gradient(135deg,#0A1B2E,#173750)';preview.style.backgroundImage=image;preview.setAttribute('role','img');preview.setAttribute('aria-label',t(current?.label||'Default')+' '+t('background'));
 const actions=e('div',undefined,'r-customization-background-actions');
 function choose(id){try{localStorage.setItem(roboticsBgKey(),id);paintBackground();render()}catch(err){msg(err.message,true)}}
 const change=b('Change background',openBackgroundPicker,true);change.prepend(icon('events'));const reset=b('Restore default',()=>choose(''));reset.prepend(icon('settings'));actions.append(change,reset);info.append(actions,backgroundCredits(current));
 const sample=e('div',undefined,'r-customization-sample'),sampleHead=e('div',undefined,'r-customization-sample-heading');sampleHead.append(e('strong',t('Workspace preview')),e('small',t('See how your theme, accent, and background look together.')));sample.append(sampleHead);
 const mini=e('div',undefined,'r-customization-mini');mini.style.backgroundImage=image;mini.setAttribute('aria-hidden','true');
 const rail=e('div',undefined,'r-customization-mini-rail'),brandRow=e('div',undefined,'r-customization-mini-brand'),logo=e('img');logo.src='/robotics/brand.svg?v=2';logo.alt='';brandRow.append(logo,e('span','DoWeo'));rail.append(brandRow);
 for(let i=0;i<5;i++)rail.append(e('i',undefined,i===2?'r-mini-selected':''));
 const body=e('div',undefined,'r-customization-mini-body'),header=e('i',undefined,'r-mini-heading'),stats=e('div',undefined,'r-mini-stats'),cards=e('div',undefined,'r-mini-cards');for(let i=0;i<3;i++)stats.append(e('i'));for(let i=0;i<2;i++)cards.append(e('i'));body.append(header,stats,cards);mini.append(rail,body);sample.append(mini);
 layout.append(info,preview,sample);background.append(layout);
 const presets=e('div',undefined,'r-customization-presets');presets.setAttribute('role','group');presets.setAttribute('aria-label',t('Quick backgrounds'));
 const catalog=roboticsBackgrounds(),currentId=roboticsBgId(),ids=[currentId,'midnightOcean','snowyPeaks','forestCanopy','auroraBorealis','desertDunesScenic','cottonCandySky'];
 for(const id of [...new Set(ids)].slice(0,6)){const item=id?catalog.find(x=>x.id===id)||roboticsBg(id):{...defaultRoboticsBackdrop(),id:''};if(!item)continue;const tile=backgroundTile({...item,id},currentId,id=>choose(id));tile.title=t(item.label);tile.setAttribute('aria-label',t(item.label));tile.append(e('span','✓','r-customization-check'));presets.append(tile)}
 background.append(presets);grid.append(theme,accent,background);return grid
}
function settingsNotifications(){
 const c=settingsSection('Notification preferences','Preferences sync across devices.','approvals'),list=e('div',undefined,'r-as-notifications'),status=e('p',t('loading'),'r-as-muted');status.setAttribute('role','status');c.append(list,status);
 const keys=[['expenses','New expenses'],['payments','Payments and confirmations'],['messages','Group chat messages'],['mentions','Mentions in group chat'],['reminders','Due-date reminders']],who=session?.user?.id;
 api('notification-preferences').then(prefs=>{if(!c.isConnected||who!==session?.user?.id)return;status.textContent=t('Preferences synced with your account.');
 for(const [key,label] of keys){const row=e('label',undefined,'r-as-notification-row'),control=input(key,'checkbox',{checked:prefs[key]!==false});row.append(e('span',t(label)),control);list.append(row);control.onchange=async()=>{const value=control.checked;control.disabled=true;try{await api('notification-preferences','PATCH',{[key]:value});if(c.isConnected)status.textContent=t('Saved to your account.')}catch(err){control.checked=!value;status.textContent=err.message}finally{control.disabled=false}}}
 }).catch(err=>{status.textContent=err.message});return c
}
function settingsAccount(){
 const c=settingsSection('Account & security','Manage your sign-in and account security.','account-security');c.append(e('p',session.user.email||'','r-as-muted'));
 const pw=settingsLink('password-key','Change password');pw.onclick=()=>task(async()=>{const {error}=await sb.auth.resetPasswordForEmail(session.user.email,{redirectTo:location.origin+'/robotics/'});if(error)throw error;msg('Check your email.')});c.append(pw);
 if(profile?.photo){const n=settingsLink('photo-remove','Remove profile photo');n.onclick=()=>task(async()=>{await api('profile/photo','DELETE');await loadProfile()});c.append(n)}
 const out=settingsLink('logout','Log out');out.onclick=()=>task(signOutRobotics);c.append(out);
 const remove=settingsLink('account-security','Delete account');remove.style.color='var(--danger,#c43e45)';remove.onclick=()=>task(async()=>{if(!confirm('Permanently delete your DoWeo account and account-specific data? Resolve ownership of your trackers and teams first. Some shared records may remain. This cannot be undone.'))return;if(prompt('Type DELETE to permanently delete your account:')!=='DELETE')return;remove.disabled=true;try{await api('account','DELETE',{confirmation:'DELETE'});try{await sb.auth.signOut({scope:'local'})}catch{};location.replace(location.origin+'/robotics/')}catch(err){remove.disabled=false;throw err}});c.append(remove);
 const owner=session?.user?.id;const tester=settingsLink('password-key','Test Onboarding');tester.onclick=()=>window.open('/?onboardingPreview=robotics#settings','_blank','noopener,noreferrer');
 if(owner)void api('tester/onboarding').then(result=>{if(result.allowed===true&&session?.user?.id===owner&&c.isConnected)c.append(tester)}).catch(()=>{});
 return c
}
function settingsPrivacy(){
 const c=e('div');c.append(e('p',t('Your payment handles are shared with members of your shared trackers.'),'r-as-muted'));
 for(const [label,href] of [['Privacy policy','/privacy/'],['Terms of service','/terms/']]){const a=e('a',t(label),'r-button');a.href=href;c.append(a)}
 c.append(b('Notification preferences',()=>selectSettingsTab('notifications')));return settingsFold('Privacy','Review how your information is used and shared.','privacy-lock',c)
}
function renderSettings(main){
 const title=e('div',undefined,'r-as-heading');if(settingsTab==='customization'){main.classList.add('r-customization-page');const mark=e('span',undefined,'r-customization-heading-icon'),copy=e('div');mark.append(icon('settings'));copy.append(e('h1',t('Customization')),e('p',t('Theme, colors and backgrounds.')));title.append(mark,copy)}else title.append(e('h1',t('Account Settings')),e('p',t('Manage your profile, payments, privacy, and account preferences.')));main.append(title);settingsTabs(main);
 const panel=e('div',undefined,'r-as-content');panel.id='r-settings-content';panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','r-settings-tab-'+settingsTab);main.append(panel);
 const p=profile||{};
 if(settingsTab==='profile'){
  main.classList.add('r-as-profile-page');
  const grid=e('div',undefined,'r-settings-grid r-as-profile-grid r-profile-layout-v2'),display=p.displayName||session.user.user_metadata?.full_name||session.user.email||'',hero=e('div',undefined,'r-as-hero r-profile-identity-v2');
  const identity=e('div',undefined,'r-as-identity');identity.append(e('h2',display),e('small',p.username?'@'+p.username:session.user.email||''));
  const photo=input('profile-photo','file',{accept:'image/jpeg,image/png,image/webp'});photo.hidden=true;const upload=b('Change profile picture',()=>photo.click()),photoActions=e('div',undefined,'r-as-photo-actions');photoActions.append(upload,e('small',t('JPG, PNG or WebP · up to 2 MB')),photo);
  photo.onchange=()=>task(async()=>{const file=photo.files?.[0];if(!file)return;if(file.size>2*1024*1024)throw Error('Choose an image under 2 MB.');const {data}=await sb.auth.getSession();if(!data.session)throw Error('Sign in again.');const r=await fetch('/api/profile/photo',{method:'PUT',headers:{Authorization:'Bearer '+data.session.access_token,'Content-Type':file.type},body:file});if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'Photo upload failed');await loadProfile()});
  hero.append(memberAvatar({id:session.user.id,name:display,photo:p.photo}),identity,photoActions);
  const personal=settingsSection('Personal Info','Your basic profile information and how others see you on DoWeo.','members'),form=e('form',undefined,'r-form r-as-fields');personal.classList.add('r-profile-personal-v2');personal.prepend(hero);form.id='r-as-profile-form';
  const name=field(form,'Display name',input('name','text',{required:true,maxLength:60,value:p.displayName||''})),username=field(form,'Username',input('username','text',{maxLength:24,pattern:'[a-z0-9_]{3,24}',value:p.username||''}));username.parentElement.append(e('small',t('3–24 letters, numbers, or underscores.'),'r-as-muted'));
  const bio=field(form,'Bio',Object.assign(e('textarea'),{name:'bio',maxLength:180,value:p.bio||'',placeholder:t('A little about you (optional)')}),true),counter=e('small',bio.value.length+' / 180','r-as-counter');bio.parentElement.append(counter);bio.oninput=()=>counter.textContent=bio.value.length+' / 180';field(form,'Email',input('email','email',{readOnly:true,value:session.user.email||''}),true);
  const save=b('Save Changes',()=>{},true);save.classList.add('r-as-save');save.type='submit';save.setAttribute('form',form.id);save.disabled=!profile;const footer=e('div',undefined,'r-profile-save-v2');footer.append(e('small',t('Profile changes apply to your DoWeo account.')),save);form.append(footer);form.onsubmit=ev=>{ev.preventDefault();task(async()=>{const body={displayName:name.value,bio:bio.value};if(username.value.trim())body.username=username.value.trim();await api('profile','PATCH',body);await loadProfile();msg(t('Save'))})};
  if(profile)personal.append(form);else personal.append(e('p',t('loading')),b('refresh',loadProfile));
  const teamCard=settingsTeamCard();teamCard.classList.add('r-profile-team-v2');
  const primary=e('div',undefined,'r-profile-column-v2'),secondary=e('div',undefined,'r-profile-column-v2 r-profile-secondary-v2');primary.append(personal);secondary.append(teamCard);grid.append(primary,secondary);panel.append(grid)
 }else if(settingsTab==='payments'){
  const grid=e('div',undefined,'r-as-two');grid.append(settingsPaymentForm(p),paymentSummary(p));panel.append(grid)
 }else if(settingsTab==='notifications'){panel.append(settingsNotifications())}
 else if(settingsTab==='customization'){panel.append(settingsCustomization())}
 else {const mode=modeCard();mode.classList.add('r-as-mode','r-as-panel');mode.firstChild.replaceWith(settingsSection('DoWeo Experience','Choose which versions of DoWeo you use.','settings').firstChild);panel.append(settingsAccount(),languageCard(),mode,settingsPrivacy())}
}

/* Shared team schedules: outreach categories are stored in a namespaced description prefix. */
let scheduleRows=[],scheduleTeam=null,scheduleRequest=0,scheduleError='',scheduleLoaded=false,scheduleFilter='upcoming',outreachFilter='all',eventsSection=matchMedia('(max-width:760px)').matches?'team':'competitions',competitionScope='world',outreachPeriod='upcoming';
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
function competitionCountdownStart(r){
 const raw=new Date(r.starts_at),options=r.robotics_options||{};if(!Number.isFinite(+raw))return NaN;
 // Imported all-day FTC dates are stored as UTC dates, not confirmed start times.
 if(options.all_day&&options.ftc_key)return +new Date(raw.getUTCFullYear(),raw.getUTCMonth(),raw.getUTCDate());
 if(options.all_day)return +new Date(raw.getFullYear(),raw.getMonth(),raw.getDate());
 return +raw;
}
function competitionCountdownParts(start,now=Date.now()){
 const total=Math.max(0,Math.ceil((start-now)/1000));return [Math.floor(total/86400),Math.floor(total%86400/3600),Math.floor(total%3600/60),total%60];
}
function upcomingCompetitionCountdown(rows){
 const card=e('section',undefined,'r-overview-comp-countdown');card.setAttribute('aria-label',t('Next competition'));
 const candidates=rows.filter(r=>!eventType(r)&&(r.robotics_options?.ftc_key||r.robotics_options?.category==='competition')&&Number.isFinite(competitionCountdownStart(r))).sort((a,b)=>competitionCountdownStart(a)-competitionCountdownStart(b));
 const current=()=>candidates.find(r=>Date.parse(r.ends_at)>=Date.now());
 let selected=current(),digits=[],timer=null,stateLabel=null,units=null;
 function draw(){
  card.replaceChildren();digits=[];stateLabel=null;units=null;
  if(!selected){const message=e('div',undefined,'r-overview-comp-empty');message.append(e('strong',t('Next competition')),e('small',t('No upcoming competition scheduled.')));card.append(message,b('View competitions',()=>{eventsSection='competitions';competitionScope='my';go('events')}));return}
  const options=selected.robotics_options||{},identity=e('div',undefined,'r-overview-comp-identity'),symbol=e('span',undefined,'r-overview-comp-icon'),copy=e('div',undefined,'r-overview-comp-copy');symbol.append(icon('events'));copy.append(e('small',t('Next competition')),e('h3',selected.title),e('p',[scheduleDate(selected),selected.location].filter(Boolean).join(' · ')));identity.append(symbol,copy);
  units=e('div',undefined,'r-overview-comp-units');units.setAttribute('role','timer');units.setAttribute('aria-live','off');
  for(const [index,label] of ['Days','Hours','Min','Sec'].entries()){const unit=e('div',undefined,'r-overview-comp-unit'),value=e('strong','00');digits[index]=value;unit.append(value,e('small',t(label)));units.append(unit)}
  const footer=e('div',undefined,'r-overview-comp-footer');stateLabel=e('small',options.all_day?t('Until event date · local midnight'):t('Until scheduled start'));footer.append(stateLabel,b('View event',()=>scheduleDetails(selected,false),true));card.append(identity,units,footer);
 }
 function tick(){const next=current();if(next!==selected){selected=next;draw()}if(!selected)return;const start=competitionCountdownStart(selected),now=Date.now(),started=now>=start;units.hidden=started;stateLabel.textContent=started?t(selected.robotics_options?.all_day?'Competition day / in progress':'Competition in progress'):t(selected.robotics_options?.all_day?'Until event date · local midnight':'Until scheduled start');if(!started){const parts=competitionCountdownParts(start,now);for(let i=0;i<parts.length;i++){const value=String(parts[i]).padStart(2,'0');if(digits[i].textContent!==value)digits[i].textContent=value}}}
 draw();tick();if(candidates.length){timer=setInterval(()=>{if(!card.isConnected){clearInterval(timer);return}tick()},1000)}return card;
}
function upcomingCard(){
 const c=homeSection('Competition Countdown','View all',()=>{eventsSection='team';go('events')});
 c.classList.add('r-overview-countdown-only');
 if(scheduleTeam===team?.id&&scheduleLoaded&&!scheduleError){
  c.append(upcomingCompetitionCountdown(scheduleRows));return c;
 }
 const state=e('div',undefined,'r-wide-empty-event');state.setAttribute('role','status');
 state.append(e('p',scheduleError?t('Unable to load competitions'):t('Loading competition countdown…')));
 if(scheduleError)state.append(b('Retry',()=>task(loadSchedule)));
 c.append(state);return c;
}
function scheduleRow(r,outreach){const n=e('button',undefined,'r-schedule-row dw-ref-row');n.type='button';const art=e('span',undefined,'r-schedule-art dw-ref-mark'+(outreach?' r-outreach-art':''));art.append(icon(outreach?'outreach':'events'));const copy=e('div');copy.append(e('strong',r.title),e('small',scheduleDate(r)+(r.location?' · '+r.location:'')));if(outreach)copy.append(e('small',t(outreachTypes.find(x=>x[0]===eventType(r))?.[1]||'Programs')));n.append(art,copy,e('span','›','r-schedule-chevron'));const o=r.robotics_options||{};if(o.ftc_key)copy.append(e('small','FIRST FTC · Added to dashboard'));if(o.color&&o.color!=='default')n.dataset.eventColor=o.color;if(o.series_id)copy.append(e('small','Repeats · '+o.repeat));if(o.all_day)copy.append(e('small','All day'));if(o.require_rsvp)copy.append(e('small','RSVP requested'));if(!outreach&&o.category)copy.append(e('small',teamEventTypes.find(x=>x[0]===o.category)?.[1]||o.category));n.onclick=()=>scheduleDetails(r,outreach);return n}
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
  const hasTeam=info?.program==='FTC'&&/^[1-9][0-9]{0,4}$/.test(String(info.number));if(!hasTeam)competitionScope='world';area.classList.add('r-competition-workspace');
  const split=e('div',undefined,'r-competition-split');split.dataset.scope=competitionScope;split.classList.toggle('r-competition-single',!hasTeam);
  const scope=e('div',undefined,'r-event-subtabs r-competition-mobile-scope');scope.setAttribute('aria-label',t('Competition scope'));
  if(hasTeam){for(const [key,label] of [['world','Worldwide'],['my','My Team']]){const n=b(label,()=>{competitionScope=key;split.dataset.scope=key;for(const button of scope.children)button.setAttribute('aria-pressed',String(button.dataset.scope===key))});n.dataset.scope=key;n.setAttribute('aria-pressed',String(competitionScope===key));scope.append(n)}head.append(scope)}
  const world=ftcEventsPanel('',true,{dashboard:true});world.dataset.competitionScope='world';split.append(world);
  if(hasTeam){const mine=ftcEventsPanel(String(info.number),true,{dashboard:true,teamName:info.name});mine.dataset.competitionScope='my';split.append(mine)}
  area.append(head,split);main.append(area);return;
 }
 const isOutreach=mode==='outreach',area=e('section',undefined,'r-event-workspace'),head=e('div',undefined,'r-event-workspace-head'),copy=e('div');copy.append(e('h2',isOutreach?'Outreach events':'Team calendar'),e('p',isOutreach?'Plan workshops, mentoring, recruiting and community initiatives with your team.':'Manage meetings, practice, travel and other internal events.'));head.append(copy);
 const tabs=e('div',undefined,'r-event-subtabs r-event-period-tabs'),active=isOutreach?outreachPeriod:scheduleFilter;
 for(const [key,label] of [['upcoming','Upcoming'],['past','Past'],['all','All']]){const n=b(label,()=>{if(isOutreach)outreachPeriod=key;else scheduleFilter=key;render()});if(active===key)n.setAttribute('aria-pressed','true');tabs.append(n)}head.append(tabs);area.append(head);
 if(isOutreach){const cat=select('outreachCategory',[['all','All categories'],...outreachTypes]);cat.value=outreachFilter;cat.setAttribute('aria-label','Outreach category');cat.onchange=()=>{outreachFilter=cat.value;render()};const filter=e('div',undefined,'r-event-category');filter.append(cat);area.append(filter)}
 const controls=e('div',undefined,'r-events-view-controls'),searchBox=input('private-event-search','search',{placeholder:'Search by name or location',value:privateEventQuery}),viewButtons=e('div',undefined,'r-event-subtabs r-event-view-tabs');searchBox.setAttribute('aria-label','Search team events');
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
 const n=e('button',undefined,sidebar?'r-nav-item':'r-settings-link');n.type='button';n.append(icon(sidebar?'sidebar-feedback':'chat'),e('span',t('Send feedback')));if(!sidebar)n.append(e('span','›'));n.title=t('Send feedback');n.setAttribute('aria-label',t('Send feedback'));n.setAttribute('aria-haspopup','dialog');n.onclick=()=>openRoboticsFeedback();return n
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
let roboticsMoreCategory='workspace',roboticsMoreReturn='overview';
function closeRoboticsMore(){const target=roboticsMoreReturn==='more'?'overview':roboticsMoreReturn;go(target,true)}
function renderMore(main){
 main.classList.add('r-more-launcher-page');
 const header=e('div',undefined,'r-more-launcher-header'),heading=e('h1',t('More')),close=b('Close',closeRoboticsMore);close.className='r-button r-more-close';const x=icon('more');x.firstChild.setAttribute('d','M6 6l12 12M18 6L6 18');close.replaceChildren(x);close.setAttribute('aria-label',t('Close'));header.append(heading,close);main.append(header);
 const host=e('div',undefined,'r-more-launcher'),tabs=e('div',undefined,'r-more-tabs'),tiles=e('div',undefined,'r-more-tiles'),footer=e('div',undefined,'r-more-footer');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',t('More categories'));tiles.id='r-more-panel';tiles.setAttribute('role','tabpanel');
 const route=(name,key,glyph=key)=>({name,key,glyph,action:()=>go(key)});
 const groups=[
  ['workspace','Workspace',[route('Overview','overview'),route('Team','members'),route('Tasks','tasks'),route('Documents','resources'),route('Events','events'),route('Manage teams','teams'),...(team&&manage()?[route('Team setup','setup')]:[])]],
  ['finance','Finance',[route('Finance & Budgeting','budgets'),route('Sponsorships','sponsors'),route('Allocations','allocations','budgets'),route('Expenses','purchases'),route('Approvals','approvals'),route('Team Dues','dues','members'),route('Reports','reports')]],
  ['community','Community',[{name:'Directory',key:'directory',glyph:'sidebar-directory',action:openFtcDirectory},...(team?[route('Announcements','announcements'),route('Chat','chat')]:[]),route('Notifications','notifications')]],
  ['support','Support',[{name:'Send feedback',key:'feedback',glyph:'sidebar-feedback',action:openRoboticsFeedback},{name:'Privacy policy',key:'privacy',glyph:'privacy-lock',action:()=>location.assign('/privacy/')},{name:'Terms of service',key:'terms',glyph:'account-security',action:()=>location.assign('/terms/')}]]
 ];
 function makeAction(item,row=false){const n=b(item.name,item.action);n.className='r-button '+(row?'r-more-footer-row':'r-more-tile')+' dw-ref-row';n.dataset.moreDestination=item.key;const mark=e('span',undefined,'r-more-icon');mark.append(item.glyph==='notifications'?bellIcon():icon(item.glyph));n.replaceChildren(mark,e('strong',t(item.name)));if(row){const chevron=icon('more');chevron.firstChild.setAttribute('d','M9 6l6 6-6 6');chevron.classList.add('r-more-chevron');n.append(chevron)}return n}
 const buttons=new Map();let active=groups.some(g=>g[0]===roboticsMoreCategory)?roboticsMoreCategory:'workspace';
 const theme=themeSetting();theme.classList.add('r-more-theme');
 function selectCategory(key){active=key;roboticsMoreCategory=key;for(const [id,n] of buttons){n.setAttribute('aria-selected',String(id===key));n.tabIndex=id===key?0:-1}tiles.setAttribute('aria-labelledby','r-more-tab-'+key);tiles.replaceChildren(...groups.find(g=>g[0]===key)[2].map(item=>makeAction(item)));theme.hidden=key!=='support';footer.querySelector('[data-more-destination=feedback]').hidden=key==='support'}
 for(const [key,label] of groups){const n=b(label,()=>selectCategory(key));n.id='r-more-tab-'+key;n.setAttribute('role','tab');n.setAttribute('aria-controls',tiles.id);buttons.set(key,n);tabs.append(n)}
 tabs.addEventListener('keydown',ev=>{const keys=[...buttons.keys()];let i=keys.indexOf(active),rtl=document.documentElement.dir==='rtl';if(ev.key==='ArrowRight')i=(i+(rtl?-1:1)+keys.length)%keys.length;else if(ev.key==='ArrowLeft')i=(i+(rtl?1:-1)+keys.length)%keys.length;else if(ev.key==='Home')i=0;else if(ev.key==='End')i=keys.length-1;else return;ev.preventDefault();selectCategory(keys[i]);buttons.get(keys[i]).focus()});
 let swipe=null,suppressUntil=0;
 tiles.addEventListener('touchstart',ev=>{swipe=null;if(ev.touches.length!==1)return;const p=ev.touches[0];swipe={x:p.clientX,y:p.clientY,id:p.identifier,time:Date.now()}},{passive:true});
 tiles.addEventListener('touchmove',ev=>{if(!swipe)return;const p=ev.touches[0];if(ev.touches.length!==1||p.identifier!==swipe.id||(Math.abs(p.clientY-swipe.y)>18&&Math.abs(p.clientY-swipe.y)>Math.abs(p.clientX-swipe.x)))swipe=null},{passive:true});
 tiles.addEventListener('touchend',ev=>{const first=swipe;swipe=null;if(!first||ev.changedTouches.length!==1)return;const p=ev.changedTouches[0],dx=p.clientX-first.x,dy=p.clientY-first.y;if(p.identifier!==first.id||Math.abs(dx)<65||Math.abs(dx)<Math.abs(dy)*1.8||Date.now()-first.time>1200)return;const i=groups.findIndex(g=>g[0]===active),delta=(dx<0?1:-1)*(document.documentElement.dir==='rtl'?-1:1),next=Math.max(0,Math.min(groups.length-1,i+delta));if(next===i)return;if(ev.cancelable)ev.preventDefault();suppressUntil=Date.now()+400;selectCategory(groups[next][0])},{passive:false});
 tiles.addEventListener('touchcancel',()=>{swipe=null},{passive:true});
 tiles.addEventListener('click',ev=>{if(Date.now()<suppressUntil){ev.preventDefault();ev.stopImmediatePropagation()}},true);
 footer.append(makeAction(route('Settings','settings','sidebar-settings'),true),makeAction({name:'Send feedback',key:'feedback',glyph:'sidebar-feedback',action:openRoboticsFeedback},true));
 if(preferred()==='both'){const switcher=makeAction({name:'Switch to Personal',key:'personal',glyph:'sidebar-switch',action:()=>{if(preferred()==='both')location.assign('/')}} ,true);switcher.classList.add('r-more-switch');host.append(switcher)}
 const logout=makeAction({name:'Log out',key:'logout',glyph:'logout',action:()=>task(signOutRobotics)},true);logout.classList.add('r-more-logout');
 const teamSlot=e('div',undefined,'r-more-team-slot');teamSlot.append(e('small',t('Current team'),'r-more-team-caption'));host.prepend(teamSlot);
 host.append(tabs,tiles,theme,footer,logout);main.append(host);positionWorkspaceControls();selectCategory(active);
}

function paintBackground(){const mode=roboticsTheme(),dark=mode==='dark';if(session?.user?.id)try{localStorage.setItem('doweo-theme-device',mode)}catch(_){}document.documentElement.style.colorScheme=mode;document.documentElement.dataset.dwInitialTheme=mode;document.body.classList.toggle('r-theme-dark',dark);const darkSheet=document.getElementById('r-dark-theme-stylesheet');if(darkSheet)darkSheet.media=dark?'all':'not all';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#181923':'#f6f6f9');document.body.classList.remove('r-bg-ocean','r-bg-forest','r-bg-night');const item=session?roboticsBg():null;document.body.classList.toggle('r-bg-custom',!!item);document.body.classList.toggle('r-bg-selected',!!item?.css&&item.id!==DEFAULT_ROBOTICS_BACKGROUND);if(item?.css&&item.id!==DEFAULT_ROBOTICS_BACKGROUND)document.body.style.setProperty('--dw-robotics-wall-art',item.css);else document.body.style.removeProperty('--dw-robotics-wall-art');if(item?.id===DEFAULT_ROBOTICS_BACKGROUND)document.body.style.setProperty('--r-workspace-bg',item.css);else if(item?.css)document.body.style.setProperty('--r-workspace-bg',(dark?'linear-gradient(180deg,rgba(10,27,46,.26),rgba(10,27,46,.48)), ':'linear-gradient(180deg,rgba(245,242,235,.36),rgba(245,242,235,.56)), ')+item.css);else document.body.style.removeProperty('--r-workspace-bg')}
window.addEventListener('storage',event=>{if(session?.user?.id&&event.key==='doweo-theme:'+session.user.id){paintBackground();document.querySelectorAll('[data-robotics-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.roboticsTheme===roboticsTheme())));const frame=document.querySelector('.r-shared-chat-frame');if(frame){const url=new URL(frame.src);if(url.searchParams.get('roboticsTheme')!==roboticsTheme()){url.searchParams.set('roboticsTheme',roboticsTheme());frame.src=url.href}}}});
/* Robotics authentication: one responsive view, separate from workspace styles. */
function renderAuth(){
 app.replaceChildren();
 document.documentElement.dir=['he','ar'].includes(loc())?'rtl':'ltr';
 if(authView==='landing'&&roboticsPublicEligible()&&renderRoboticsPublic())return;
 if(authView==='landing')authView='login';
 paintBackground();
 const signup=authView==='signup',reset=authView==='reset',invited=!!pendingRobotInvite(),joining=invitationPreview;
 const root=e('div',undefined,'ra26'),head=e('header',undefined,'ra26-head'),nav=e('nav',undefined,'ra26-nav'),menu=e('details',undefined,'ra26-menu'),menuTitle=e('summary','☰','ra26-menu-trigger');
 menuTitle.setAttribute('aria-label',t('Menu'));
 const desktopLanguage=lang(),mobileLanguage=lang();
 const link=(label,href,cls)=>{const a=e('a',t(label),cls);a.href=href;return a};
 const action=(label,fn,cls='ra26-button')=>{const a=e('button',t(label),cls);a.type='button';a.onclick=fn;return a};
 nav.append(desktopLanguage,link('Open DoWeo','/','ra26-button'));
 const menuBody=e('div',undefined,'ra26-menu-body');menuBody.append(mobileLanguage,link('Open DoWeo','/','ra26-button'));menu.append(menuTitle,menuBody);head.append(brand(),nav,menu);
 const main=e('main',undefined,'ra26-main'),copy=e('section',undefined,'ra26-copy'),title=e('h1');
 title.append(e('span',t('Team finance,')),document.createElement('br'),e('span',t('built for ')),e('em',t('robotics.')));
 if(invited){title.replaceChildren(e('span',t('Join your robotics team.')));copy.append(e('div',joining?joining.program+' #'+joining.number:'DOWeo Robotics','ra26-eyebrow'),title,e('p',joining?'You’ve been invited to '+joining.name+'. Create your account to collaborate with your team.':'Use your team invitation to join its robotics workspace.'));}else copy.append(e('div','FTC · FRC · FLL','ra26-eyebrow'),title,e('p',t('Manage season budgets, shared expenses, and team members with your existing DoWeo account.')));
 const features=e('div',undefined,'ra26-features');
 for(const [key,label,desc] of [['budgets','Track team finances','Budgets, expenses, and reimbursements'],['members','Work with your team','Manage members, roles, and access'],['reports','Stay organized all season','Tools built for FTC, FRC, and FLL teams']]){
  const row=e('div',undefined,'ra26-feature'),symbol=e('span',undefined,'ra26-feature-icon'),words=e('div');symbol.append(icon(key));words.append(e('strong',t(label)),e('small',t(desc)));row.append(symbol,words);features.append(row);
 }
 copy.append(features);
 const card=e('section',undefined,'ra26-card'),heading=e('h2',t(signup?'Create your account':reset?'Reset your password':'Sign in')),subtitle=e('p',t(signup?'Join DoWeo Robotics to manage your team.':reset?'Enter your email to receive a password reset link.':'Welcome back to DoWeo Robotics.'),'ra26-subtitle');
 const status=e('p',notice,'ra26-status r-message');status.id='r-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const switchView=view=>{authView=view;notice='';renderAuth();window.scrollTo(0,0)};
 const back=action('←',()=>switchView('login'),'ra26-back');back.setAttribute('aria-label',t('Back to sign in'));back.title=t('Back to sign in');back.hidden=!signup&&!reset;
 card.append(heading,subtitle);const tabs=e('div',undefined,'ra26-auth-tabs');if(!reset){for(const [view,label] of [['login','Sign in'],['signup','Create account']]){const tab=action(label,()=>switchView(view),'ra26-auth-tab');tab.setAttribute('aria-pressed',String(authView===view));tabs.append(tab)}card.append(tabs)}
 if(invited){const banner=e('div',undefined,'ra26-invite-context'),copy=e('div'),glyph=e('span',undefined,'ra26-feature-icon');glyph.append(icon('teams'));copy.append(e('strong',joining?joining.name:t('Robotics team invitation')),e('small',joining?joining.program+' #'+joining.number+' · Robotics workspace':invitationError||t('Checking invitation…')));banner.append(glyph,copy);card.insertBefore(banner,heading);if(!joining&&!invitationError)void resolveRobotInvite().then(()=>{if(root.isConnected&&!session)renderAuth()});heading.textContent=t(reset?'Reset your password':signup?'Join your team':'Sign in to join your team');subtitle.textContent=t(reset?'Enter your email to reset your password.':signup?'Create a Robotics account to accept your invitation.':'Use your existing DoWeo account to accept the invitation.');}
 const google=action('Sign in with Google (existing accounts)',()=>task(async()=>{if(ageBlockedHere||signupAgeBlocked())throw Error('Registration is unavailable. Contact help@doweo.app if you need assistance.');const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:roboticsAuthRedirect()}});if(error)throw error}),'ra26-button ra26-google');
 if(invited&&!joining)google.disabled=true;
 const g=e('span',undefined,'ra26-google-icon');g.setAttribute('aria-hidden','true');g.innerHTML='<svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.24 5.48-4.76 7.18l7.73 6C44.42 38.04 46.98 31.94 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.28-3.13.78-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';google.prepend(g);
 const divider=e('div',t('or'),'ra26-divider');if(!reset&&!signup)card.append(google,divider);
 const form=e('form',undefined,'ra26-form'),credentials=e('div',undefined,'ra26-fields');
 let legalAge=null,legalAccept=null,legalMeta=null;
 if(signup){legalAge=field(credentials,'Age in years',input('signup-age','number',{required:true,min:0,max:120,step:1,autocomplete:'off',inputMode:'numeric'}));legalAge.onchange=()=>{if(legalAge.value!==''&&legalAge.validity.valid&&Number(legalAge.value)<13){try{signupEligibility(legalAge.value,false)}catch(err){legalAge.value='';legalAge.disabled=true;msg(err.message,true)}}};}
 const email=field(credentials,'Email',input('email','email',{required:true,autocomplete:'email',placeholder:t('Enter your email'),maxLength:254}));
 let password=null;
 if(!reset){
  password=field(credentials,'Password',input('password','password',{required:true,minLength:signup?6:1,autocomplete:signup?'new-password':'current-password',placeholder:t(signup?'Create a password':'Enter your password')}));
  const holder=e('div',undefined,'ra26-password'),show=action('',()=>{const reveal=password.type==='password';password.type=reveal?'text':'password';show.setAttribute('aria-pressed',String(reveal));show.setAttribute('aria-label',t(reveal?'Hide password':'Show password'))},'ra26-eye');
  show.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';show.setAttribute('aria-label',t('Show password'));show.setAttribute('aria-pressed','false');password.before(holder);holder.append(password,show);
 }
 if(!signup&&!reset)credentials.append(action('Forgot password?',()=>switchView('reset'),'ra26-link ra26-forgot'));
 form.append(credentials);
 let details=null,name=null,mode=null,step=1,submitting=false;
 const submit=action(signup?'Create account':reset?'Send reset link':'Sign in',()=>{},'ra26-button ra26-primary');submit.type='submit';if(invited&&!joining&&!reset)submit.disabled=true;
 if(signup){
  details=e('div',undefined,'ra26-fields ra26-details');details.hidden=true;
  name=field(details,'Display name',input('name','text',{required:true,disabled:true,maxLength:60,autocomplete:'name',placeholder:t('Enter your full name')}));
  const modeLabel=e('label',undefined,'ra26-mode-label');mode=select('experience',[['robotics','Robotics'],['personal','Personal'],['both','Both']]);mode.value='robotics';if(!invited){modeLabel.append(e('span',t('Choose your mode')),mode);details.append(modeLabel)}else details.append(e('p',t('Your account will be set up for Robotics automatically.'),'ra26-invite-mode'));
  const agree=e('label',undefined,'ra26-legal');legalAccept=input('legal-accept','checkbox',{required:true,disabled:true});agree.append(legalAccept,document.createTextNode(' I agree to the '),link('Terms of Service','/terms/'),document.createTextNode(' and acknowledge the '),link('Privacy Policy','/privacy/'),document.createTextNode('. If I am below the age of majority, I have my parent or guardian’s permission.'));for(const a of agree.querySelectorAll('a')){a.target='_blank';a.rel='noopener'}details.append(agree);form.append(details);
 }
 const switchRow=e('div',undefined,'ra26-switch');switchRow.append(e('span',t(signup||reset?'Already have an account?':'New to DoWeo?')),action(signup||reset?'Sign in':'Create account',()=>switchView(signup||reset?'login':'signup'),'ra26-link'));
 const legal=e('p',undefined,'ra26-legal');legal.append(document.createTextNode(t('By creating an account, you agree to DoWeo’s')+' '),link('Terms of Service','/terms/'),document.createTextNode(' '+t('and')+' '),link('Privacy Policy','/privacy/'),document.createTextNode('.'));
 function setStep(next){
  step=next;const more=step===2;credentials.hidden=more;details.hidden=!more;name.disabled=!more;legalAccept.disabled=!more;legalAge.disabled=more||ageBlockedHere||signupAgeBlocked();google.hidden=true;divider.hidden=true;switchRow.hidden=more;tabs.hidden=more;
  heading.textContent=t(more?'Finish setting up your account':invited?'Join your team':'Create your account');subtitle.textContent=t(invited?(more?'Choose the display name your teammates will see.':'Create a Robotics account to accept your invitation.'):(more?'Choose your display name and how you want to use DoWeo.':'Join DoWeo Robotics to manage your team.'));
  submit.textContent=t('Create account');back.onclick=more?()=>{msg('');setStep(1);email.focus()}:()=>switchView('login');
  back.setAttribute('aria-label',t(more?'Back to account details':'Back to sign in'));back.title=back.getAttribute('aria-label');
  if(more)name.focus();
 }
 form.append(submit);
 form.onsubmit=async ev=>{
  ev.preventDefault();if(submitting)return;
  if(signup&&step===1){if(!form.reportValidity())return;try{legalMeta=signupEligibility(legalAge.value,true);msg('');setStep(2)}catch(err){msg(err.message,true)}return}
  if(!form.reportValidity())return;
  submitting=true;submit.disabled=true;google.disabled=true;back.disabled=true;
  const done=beginLoading();
  try{
   let response;
   if(signup){if(!legalMeta||!legalAccept.checked||ageBlockedHere||signupAgeBlocked())throw Error('Please complete the age and legal acceptance steps.');if(!name.value.trim())throw Error(t('Enter your display name.'));if(invited&&!await resolveRobotInvite())throw Error(invitationError||'Invalid invitation');const chosen=invited?'robotics':mode.value;response=await sb.auth.signUp({email:email.value,password:password.value,options:{data:{full_name:name.value.trim(),doweo_experience:chosen,...legalMeta},emailRedirectTo:chosen==='personal'?location.origin+'/?setup=1':roboticsAuthRedirect()}})}
   else if(reset)response=await sb.auth.resetPasswordForEmail(email.value,{redirectTo:roboticsAuthRedirect()});
   else response=await sb.auth.signInWithPassword({email:email.value,password:password.value});
   if(response.error)throw response.error;
   if(signup||reset){if(password)password.value='';if(!response.data?.session){authView='login';notice=t('Check your email.');renderAuth()}}
  }catch(err){msg(err.message,true)}finally{submitting=false;submit.disabled=false;google.disabled=false;back.disabled=false;done()}
 };
 card.append(form,switchRow);if(signup)card.append(legal);card.append(status);
 if(!invited&&!reset&&roboticsPublicEligible())card.append(action('← Back to Robotics',()=>openRoboticsPublicAuth('landing'),'ra26-landing-back'));
 const pronunciation=e('small','(doo-wee-oh)','ra26-pronunciation');head.append(pronunciation);main.append(card);root.append(head,main,back);app.append(root);
}
async function recovery(){const {d,f}=modal('Change password');const password=field(f,'Password',input('password','password',{required:true,minLength:8}),true);formActions(f,d,async()=>{const {error}=await sb.auth.updateUser({password:password.value});if(error)throw error;msg('Password updated.')})}
async function finishRobotInvite(token,departmentId,owner){
 if(session?.user?.id!==owner)throw Error('Account changed. Sign in again.');
 const joined=await api('join/'+encodeURIComponent(token),'POST',departmentId?{department_id:departmentId}:{});
 if(session?.user?.id!==owner||!joined?.id||!parse(joined.name))throw Error('This is not a robotics team invitation.');
 const user=session.user,mode=user.user_metadata?.doweo_experience,createdAt=Date.parse(user.created_at||''),recent=Number.isFinite(createdAt)&&Date.now()-createdAt>=0&&Date.now()-createdAt<86400000;
 const desired=mode==='both'?'both':mode==='robotics'?'robotics':mode==='personal'||!recent?'both':'robotics';
 if(mode!==desired)await saveExperience(desired);
 if(session?.user?.id!==owner)throw Error('Account changed. Sign in again.');
 try{localStorage.setItem(teamKey(),joined.id)}catch{}
 await refreshTeams();await loadTeam(joined.id,false);
 if(session?.user?.id!==owner||team?.id!==joined.id)throw Error('Could not open your team. Please try again.');
 clearRobotInvite();go('overview',true);void refreshNotificationBadge();
}
function renderInviteDepartments(token,options){
 const owner=session?.user?.id,info=parse(options.name),choices=Array.isArray(options.departments)?options.departments:[];app.replaceChildren();
 const root=e('div',undefined,'ra26 r-invite-department-page'),head=e('header',undefined,'ra26-head'),main=e('main',undefined,'r-invite-department-main'),panel=e('section',undefined,'ra26-card r-invite-department-card'),form=e('form',undefined,'ra26-form'),status=e('p','','ra26-status r-message');status.setAttribute('role','status');status.id='r-status';
 head.append(brand());const eyebrow=e('div',info?info.program+' #'+info.number+' · '+info.name:options.name,'ra26-eyebrow');
 panel.append(eyebrow,e('h2',t('Choose your department')),e('p',t('Pick the department you want to join. Your team administrators can update your assignment later.'),'ra26-subtitle'));
 const list=e('fieldset',undefined,'r-invite-department-options');list.append(e('legend',t('Available departments'),'r-invite-department-legend'));let selected='',working=false;
 for(const dep of choices){const label=e('label',undefined,'r-invite-department-option'),check=input('invite-department','radio',{value:dep.id});const glyph=e('span',undefined,'ra26-feature-icon');glyph.append(departmentSymbol(dep.icon));label.append(glyph,e('strong',dep.title),check);check.onchange=()=>{selected=check.value;submit.disabled=false};list.append(label)}
 const submit=b('Join department & continue',()=>{},true);submit.className='ra26-button ra26-primary';submit.type='submit';submit.disabled=true;
 const skip=b('Choose later',()=>accept(''));skip.className='ra26-button r-invite-skip';
 const accept=async id=>{if(working||session?.user?.id!==owner||!root.isConnected)return;working=true;submit.disabled=true;skip.disabled=true;status.textContent='';try{await finishRobotInvite(token,id,owner)}catch(err){if(root.isConnected)status.textContent=err.message||t('Unable to join. Please try again.')}finally{working=false;if(root.isConnected){submit.disabled=!selected;skip.disabled=false}}};
 form.onsubmit=ev=>{ev.preventDefault();if(selected)void accept(selected)};
 form.append(list,submit,skip,status);panel.append(form);main.append(panel);root.append(head,main);app.append(root);
}
async function onSession(next){const old=session?.user?.id,oldMode=preferred();if(old!==next?.user?.id)roboticsReadFlights.clear();session=next;paintBackground();if(old===next?.user?.id&&old){if(oldMode!==preferred()&&page!=='settings'&&!app.querySelector('.dw-mode-choices,.r-invite-department-page'))render();return;}if(dialog?.open)dialog.close();if(old&&old!==next?.user?.id){history.replaceState({...history.state,dwRoboticsDepth:0},'',location.href);signalBackHistory()}seq++;publicProfileTeamId='';publicProfileEditing=false;scheduleRequest++;scheduleRows=[];scheduleTeam=null;scheduleError='';resetSponsors();settingsTab='profile';sponsorScope=[];sponsorTab='summary';team=null;teams=[];records=[];permissions=null;profile=null;chatRows=[];notice='';workspaceLoadFailure='';roboticsNotificationCount=0;roboticsNotificationUser='';roboticsNotificationSeq++;if(!next){renderAuth();return}if(authView==='signup'&&preferred()==='personal'&&!pendingRobotInvite()){location.replace('/?setup=1');return}app.replaceChildren();loadingNode.classList.add('r-loading-startup');const done=beginLoading(true);try{const join=pendingRobotInvite();if(join){try{if(!await resolveRobotInvite())throw Error(invitationError||'Invalid invitation');const options=await api('join/'+encodeURIComponent(join));if(!options?.id||!parse(options.name)||!Array.isArray(options.departments))throw Error('Unable to load team departments. Please try again.');if(options.departments.length){renderInviteDepartments(join,options);return}await finishRobotInvite(join,'',next.user.id);return}catch(err){await load();msg(err.message||'Unable to accept invitation.',true);return}}const created=Date.parse(next.user.created_at||'');const newMode=next.user.user_metadata?.doweo_experience;if(['robotics','both'].includes(newMode)&&Date.now()-created>=0&&Date.now()-created<86400000&&!location.hash.includes('type=recovery')){try{const existing=await api('profile');if(session?.user?.id!==next.user.id)return;if(!existing?.username){location.replace('/?setup=1&mode='+encodeURIComponent(newMode));return}}catch(_){/* Keep normal workspace entry available if profile lookup fails. */}}if(!next.user.user_metadata?.doweo_experience&&next.user.app_metadata?.provider==='google'&&Date.now()-created>=0&&Date.now()-created<86400000&&!location.hash.includes('type=recovery')){chooseFirstExperience();return}await load();void refreshNotificationBadge()}catch(err){if(session?.user?.id!==next.user.id)return;workspaceLoadFailure=err.message||'Connection unavailable. Please try again.';renderWorkspaceLoadFailure()}finally{done()}}
if(inviteToken&&robotInvitePattern.test(inviteToken))try{sessionStorage.setItem('doweo-robotics-invite',inviteToken)}catch(_){}
document.addEventListener('doweo:languagechange',()=>{document.documentElement.dir=['he','ar'].includes(loc())?'rtl':'ltr';if(!dialog?.open&&!app.querySelector('.r-invite-department-page'))render()});
window.addEventListener('popstate',()=>{if(!session)return;const route=new URL(location.href),id=route.searchParams.get('team');if(id&&id!==team?.id&&teams.some(x=>x.id===id)){task(async()=>{await loadTeam(id,false);go(route.hash.slice(1),true)})}else{const raw=route.hash.slice(1),next=canonicalRoute(raw);taskMine=raw==='my-work';page=routes.includes(next)||next==='more'?next:'overview';if(raw!==page&&!(raw==='my-work'&&page==='tasks')){route.hash=page;history.replaceState({...history.state,dwRoboticsDepth:roboticsBackDepth()},'',route)}render();signalBackHistory();if(page==='teams')refreshManageTeamsOnEntry();if(['overview','events'].includes(page)&&team)loadSchedule();if(page==='settings')loadProfile()}});
showLoading();
paintBackground();
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
sb.auth.onAuthStateChange((event,next)=>{setTimeout(async()=>{await onSession(next);if(event==='PASSWORD_RECOVERY')recovery()},0)});
try{const {data,error}=await sb.auth.getSession();if(error)throw error;await onSession(data.session)}catch(err){authView='login';renderAuth();msg(err.message,true)}finally{finishBoot()}

function renderReports(main){main.classList.add('r-finance-page');heading(main,t('Analytics & Reports'),b('Export CSV',exportCSV,true),...(manage()?[b('Cost savings',()=>recordForm('saving'))]:[]));const s=stats(),g=e('div',undefined,'r-grid r-reference-finance-metrics');g.append(financeMetric('spent',money(s.spent),'purchases'),financeMetric('Funding received',money(s.funding),'sponsors',true),financeMetric('Cost savings',money(total('saving')),'reports'));main.classList.add('r-finance-organized');main.append(financeTabs('reports'),financeOverviewSubnav(),g);const layout=e('div',undefined,'r-finance-overview');const flow=homeCashFlow();flow.querySelector('.r-text-link')?.remove();layout.append(flow,breakdown());main.append(layout,departmentCard());const c=homeSection('Cost savings');c.classList.add('r-finance-panel');const rows=records.filter(r=>r.kind==='saving');c.append(rows.length?recordTable(rows):financeEmpty('reports','No cost savings yet','Record savings from reused parts and other cost reductions.','Add cost savings',manage()?()=>recordForm('saving'):null));main.append(c)}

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
function publicSocialLinks(host,links){
 let count=0;
 for(const [key,label] of Object.entries(publicSocialNames)){
  const raw=links?.[key];if(!raw)continue;
  let url;try{url=new URL(raw);if(url.protocol!=='https:'||url.username||url.password)continue}catch{continue}
  const a=e('a',undefined,'r-profile-link');a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';a.append(e('strong',label),e('span',url.hostname+' ↗'));host.append(a);count++;
 }
 if(!count)host.append(e('p','No official team links have been added.','r-profile-empty'));
}
function ftcTeamDetails(item,visitor=false,initialTab='Overview'){
 publicProfilePageStyles();const number=String(item.team_number),{d,f}=modal('Team profile');d.classList.add('r-public-team-dialog','r-polished-dialog','r-profile-v3');
 const banner=e('div',undefined,'r-profile-banner');banner.setAttribute('aria-hidden','true');
 const identity=e('div',undefined,'r-profile-identity'),avatar=e('div',item.name.split(/\s+/).slice(0,3).map(w=>w[0]).join('').toUpperCase().slice(0,3)||'FTC','r-profile-avatar'),copy=e('div'),name=e('h3',item.name),meta=e('small','FTC #'+number),availability=e('small','','r-profile-status');copy.append(name,meta,availability);identity.append(avatar,copy);
 const facts=e('div',undefined,'r-profile-facts'),socialBar=e('div',undefined,'r-profile-socialbar'),tabs=e('div',undefined,'r-profile-tabs'),pane=e('section',undefined,'r-profile-pane');tabs.setAttribute('role','tablist');pane.setAttribute('role','tabpanel');const footer=e('div',undefined,'r-profile-footer'),toolbar=e('div',undefined,'r-profile-toolbar');const back=b('← Directory',openFtcDirectory),close=b('×',()=>d.close());close.setAttribute('aria-label','Close profile');toolbar.append(back,e('span','Team profile'),close);d.firstElementChild.hidden=true;
 let detail=null,profile=null,current=initialTab==='Contact'?'Socials':initialTab,loadVersion=0,selectedSeason=null;
 function drawFacts(){facts.replaceChildren();for(const [value,label] of [['FTC','Program'],[publicRegion(detail),'Region'],[detail?.country||'—','Country']]){const cell=e('div');cell.append(e('strong',value),e('small',label));facts.append(cell)}}
 function draw(tab){current=tab;const version=++loadVersion;for(const n of tabs.children)n.setAttribute('aria-selected',String(n.textContent===tab));pane.replaceChildren();
  if(tab==='Overview'){
   const layout=e('div',undefined,'r-profile-overview-layout'),main=e('div',undefined,'r-profile-overview-main'),side=e('aside',undefined,'r-profile-overview-side');
   const about=e('section',undefined,'r-profile-overview-about');about.append(e('h3','About the team'),e('p',profile?.bio||'No team biography has been published yet.',profile?.bio?'':'r-profile-empty'));main.append(about);
   if(profile?.interests){const interests=e('section',undefined,'r-profile-overview-about');interests.append(e('h3','Collaboration interests'));const tags=e('div',undefined,'r-profile-tags');for(const x of profile.interests.split(',').map(x=>x.trim()).filter(Boolean))tags.append(e('span',x));interests.append(tags);main.append(interests)}
   side.append(e('h3','Team details'),facts);
   if(profile?.collaboration){const collaboration=e('section',undefined,'r-profile-collaboration');collaboration.append(e('strong','Open to collaboration'),e('p','Explore the team’s official channels to get in touch.'),b('Team links',()=>draw('Socials')));side.append(collaboration)}
   layout.append(main,side);pane.append(layout);
  }
  else if(tab==='Projects'){pane.append(e('h3','Team projects'));appendPublicProjects(pane,profile);}
  else if(tab==='Socials'||tab==='Contact'){pane.append(e('h3','Official team links'),e('p','Connect through the team’s published organization channels.','r-profile-empty'));const links=e('div',undefined,'r-profile-link-grid');publicSocialLinks(links,{website:detail?.website,...profile?.links});pane.append(links);}
  else if(tab==='Competitions'){pane.append(ftcEventsPanel(number));}
  else if(tab==='Awards'){
   const bar=e('div',undefined,'r-actions'),status=e('p','Loading official season awards…','r-profile-empty'),list=e('div');pane.append(bar,status,list);
   if(!selectedSeason){status.textContent='Loading the official season…';return}
   const picker=select('awardSeason',Array.from({length:Math.max(1,selectedSeason-2019+1)},(_,i)=>[String(selectedSeason-i),String(selectedSeason-i)+'–'+String(selectedSeason-i+1).slice(-2)]));picker.setAttribute('aria-label','Award season');picker.value=String(selectedSeason);bar.append(picker);
   let queryVersion=0;async function awards(){const id=++queryVersion;status.textContent='Loading official season awards…';list.replaceChildren();try{const data=await ftcRequest({mode:'awards',number,season:picker.value});if(!d.open||version!==loadVersion||id!==queryVersion)return;status.textContent=data.awards.length?data.awards.length+' published team awards · Updated '+new Date(data.syncedAt).toLocaleDateString():'No team awards published for this season yet.';for(const award of data.awards){const row=e('div',undefined,'r-profile-award'),info=e('div');info.append(e('strong',award.name),e('small',[award.event,award.date?.slice(0,10)].filter(Boolean).join(' · ')));row.append(info);list.append(row)}}catch(err){if(d.open&&version===loadVersion&&id===queryVersion){status.textContent=err.message;list.append(b('Retry',awards))}}}picker.onchange=awards;awards();
  }
 }
 for(const tab of ['Overview','Projects','Awards','Competitions','Socials']){const btn=b(tab,()=>draw(tab));btn.setAttribute('role','tab');tabs.append(btn)}
 const header=e('div',undefined,'r-profile-head'),infoBlock=e('div',undefined,'r-profile-info');infoBlock.append(identity,socialBar);header.append(banner,infoBlock);const credit=ftcAttribution();footer.append(credit);f.append(toolbar,header,tabs,pane,footer);drawFacts();draw(current);
 ftcRequest({mode:'profile',number}).then(data=>{if(!d.open)return;detail=data.team;profile=data.profile;selectedSeason=data.season;name.textContent=detail.name;meta.textContent=['FTC #'+number,[detail.city,detail.state,detail.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ');availability.textContent=profile?.collaboration?'Open to collaboration':'';applyPublicImages(banner,avatar,profile);for(const [key,label] of Object.entries(publicSocialNames)){const raw=({website:detail?.website,...profile?.links})[key];if(!raw)continue;try{const url=new URL(raw);if(url.protocol!=='https:'||url.username||url.password)continue;const link=e('a',label+' ↗','r-profile-social-chip');link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';socialBar.append(link)}catch{}}const mine=data.canEdit===true?teams.find(x=>x.id===data.editableTrackerId&&x.role==='owner'&&parse(x.name)?.program==='FTC'&&String(parse(x.name)?.number)===number):null;if(mine&&!visitor){const edit=b('Edit profile',()=>{d.close();editPublicTeam(mine)},true);infoBlock.append(edit)}drawFacts();draw(current)}).catch(err=>{if(!d.open)return;availability.textContent='Official profile unavailable: '+err.message;});
}
function publicRegion(d){
 const known={USNYNY:'New York City',USNY:'New York'};
 return known[d?.region]||d?.state||d?.region||'—';
}
function safePublicImage(v){return typeof v==='string'&&/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)?v:''}
function applyPublicImages(banner,avatar,p){
 const cover=safePublicImage(p?.banner),logo=safePublicImage(p?.logo);
 if(cover){banner.style.backgroundImage='linear-gradient(0deg,rgba(7,18,31,.22),rgba(7,18,31,.12)),url("'+cover+'")';banner.style.backgroundSize='cover';banner.style.backgroundPosition='center';banner.classList.add('r-profile-has-cover');for(const el of banner.children)el.hidden=true}
 if(logo){const img=e('img');img.src=logo;img.alt='Team logo';img.className='r-profile-image';avatar.replaceChildren(img)}
}
function publicProjects(p){return Array.isArray(p?.projectItems)?p.projectItems.map(x=>({title:String(x.title||''),description:String(x.description||'')})):p?.projects?[{title:'Team projects',description:p.projects}]:[]}
function appendPublicProjects(host,p){const projects=publicProjects(p).filter(x=>x.title.trim());if(!projects.length){host.append(e('p','No projects published yet.','r-profile-empty'));return}for(const x of projects){const row=e('div',undefined,'r-public-project');row.append(icon('resources'));const copy=e('div');copy.append(e('strong',x.title));if(x.description)copy.append(e('p',x.description));row.append(copy);host.append(row)}}
function editPublicTeam(x){if(!x||parse(x.name)?.program!=='FTC'||!teams.some(t=>t.id===x.id&&t.role==='owner'))return;publicProfileTeamId=x.id;publicProfileEditing=true;go('public-profile')}
function publicProfilePageStyles(){
 publicTeamStyles();if(document.getElementById('r-profile-page-style'))return;
 const css=e('style');css.id='r-profile-page-style';css.textContent=
 'body .r-public-profile-page{--pp-panel:var(--rp-panel,var(--r-card,#f6f8fb));--pp-line:var(--rp-line,rgba(100,130,150,.35));--pp-ink:var(--rp-ink,inherit);--pp-muted:var(--rp-muted,inherit);--pp-active:var(--rp-accent,#60f1ad);width:100%;min-width:0;box-sizing:border-box}'+
 'body.r-theme-dark .r-public-profile-page{--pp-panel:#102637;--pp-line:#294454;--pp-ink:#edf6fc;--pp-muted:#abc6d7;--pp-active:#60f1ad}'+
 '.r-public-profile-page .r-pp-heading{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:18px}.r-public-profile-page .r-pp-heading h1{margin:0 0 4px;font-size:clamp(25px,3vw,34px)}.r-public-profile-page .r-pp-heading p{margin:0;color:var(--pp-muted);font-size:14px}.r-public-profile-page .r-pp-nav{display:flex;align-items:center;gap:8px;overflow:auto;border-bottom:1px solid var(--pp-line);padding:0 0 10px;margin-bottom:18px;scrollbar-width:thin}.r-public-profile-page .r-pp-nav button{flex:1;white-space:nowrap}.r-public-profile-page .r-pp-nav button[aria-current=page]{background:#183e46!important;color:#a3f6d2!important;border-color:#315a5e!important}'+
 '.r-public-profile-page .r-pp-layout{display:grid;grid-template-columns:minmax(200px,24%) minmax(0,1fr);gap:16px;align-items:start}.r-public-profile-page .r-pp-card{background:var(--pp-panel);border:1px solid var(--pp-line);border-radius:12px;padding:18px;min-width:0;color:var(--pp-ink);box-sizing:border-box}.r-public-profile-page .r-pp-card h2,.r-public-profile-page .r-pp-card h3{margin:0}.r-public-profile-page .r-pp-card h2{font-size:20px}.r-public-profile-page .r-pp-card h3{font-size:16px}.r-public-profile-page .r-pp-card p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.r-public-profile-page .r-pp-list{display:grid;gap:7px;align-content:start}.r-public-profile-page .r-pp-card-head,.r-public-profile-page .r-pp-actions{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}.r-public-profile-page .r-pp-card-head{margin-bottom:14px}.r-public-profile-page .r-pp-team{width:100%;display:flex;align-items:center;gap:10px;border:1px solid transparent;background:transparent;color:inherit;border-radius:9px;padding:10px;text-align:left;cursor:pointer;min-width:0}.r-public-profile-page .r-pp-team[aria-selected=true]{border-color:var(--pp-line);background:rgba(105,153,176,.15)}.r-public-profile-page .r-pp-team strong,.r-public-profile-page .r-pp-team small{display:block;overflow-wrap:anywhere}.r-public-profile-page .r-pp-team small{opacity:.72;font-size:12px}.r-public-profile-page .r-pp-team .r-profile-avatar{width:42px;height:42px;font-size:15px}.r-public-profile-page .r-pp-body{display:grid;gap:14px;min-width:0}.r-public-profile-page .r-pp-hero{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.r-public-profile-page .r-pp-hero .r-pp-actions{margin-left:auto}.r-public-profile-page .r-pp-hero h2{font-size:23px}.r-public-profile-page .r-pp-sub{font-size:13px;color:var(--pp-muted);margin-top:4px!important}.r-public-profile-page .r-pp-summary{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:12px 0 18px}.r-public-profile-page .r-pp-summary>div{border:1px solid var(--pp-line);padding:14px;border-radius:10px;display:grid;gap:10px;align-content:start;min-width:0}.r-public-profile-page .r-pp-toggle{display:flex!important;gap:10px;align-items:center;justify-content:space-between;padding:10px 0;min-width:0}.r-public-profile-page .r-pp-toggle+.r-pp-toggle{border-top:1px solid var(--pp-line)}.r-public-profile-page .r-pp-toggle small{display:block;opacity:.72;margin-top:4px}.r-public-profile-page .r-pp-toggle input{appearance:none!important;width:38px!important;height:22px!important;min-width:38px!important;border:1px solid var(--pp-line)!important;border-radius:99px!important;background:#61717f!important;position:relative;cursor:pointer;margin:0!important;padding:0!important}.r-public-profile-page .r-pp-toggle input:before{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;background:white;border-radius:50%;transition:transform .15s}.r-public-profile-page .r-pp-toggle input:checked{background:#23b988!important}.r-public-profile-page .r-pp-toggle input:checked:before{transform:translateX(16px)}.r-public-profile-page .r-pp-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.r-public-profile-page .r-pp-tile{display:flex;gap:12px;align-items:center;min-width:0;text-align:left;border:1px solid var(--pp-line);background:rgba(105,153,176,.07);color:inherit;border-radius:9px;padding:12px;cursor:pointer}.r-public-profile-page .r-pp-tile small{display:block;opacity:.72;margin-top:4px}.r-public-profile-page .r-pp-tile>svg{flex:none;width:21px;height:21px}.r-public-profile-page .r-pp-tile .r-pp-chevron{margin-left:auto}.r-public-profile-page .r-pp-editor-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start}.r-public-profile-page .r-pp-fields{display:grid;gap:12px}.r-public-profile-page .r-pp-fields label{display:grid;gap:5px}.r-public-profile-page .r-pp-fields input:not([type=checkbox]),.r-public-profile-page .r-pp-fields textarea{width:100%;min-width:0;box-sizing:border-box}.r-public-profile-page .r-pp-fields textarea{min-height:78px;resize:vertical}.r-public-profile-page .r-pp-media{display:grid;grid-template-columns:minmax(0,1fr) 92px;gap:10px}.r-public-profile-page .r-pp-upload{position:relative;overflow:hidden;height:84px;border:1px solid var(--pp-line);border-radius:9px;background:#173750;color:#f3f8fc;display:grid;place-items:center}.r-public-profile-page .r-pp-upload img{position:absolute;width:100%;height:100%;object-fit:cover}.r-public-profile-page .r-pp-upload button{position:relative;z-index:1;background:#102b40!important;color:white!important;padding:6px 8px!important;font-size:12px}.r-public-profile-page .r-pp-preview{position:sticky;top:12px;display:grid;gap:12px}.r-public-profile-page .r-profile-banner{min-height:90px;display:grid;place-content:center;text-align:center;background:#102b40;color:white;border-radius:9px;overflow:hidden;padding:10px;gap:5px}.r-public-profile-page .r-profile-banner small{color:#abc6d7}.r-public-profile-page .r-profile-identity{display:flex;align-items:center;gap:12px}.r-public-profile-page .r-profile-identity h3{margin:0;font-size:19px}.r-public-profile-page .r-profile-identity small{display:block;margin-top:4px}.r-profile-avatar{overflow:hidden}.r-profile-image{width:100%;height:100%;object-fit:cover}.r-public-profile-page .r-profile-facts{margin:4px 0}.r-public-project{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--pp-line,var(--rp-line,#567080));padding:10px;border-radius:8px;margin:5px 0;min-width:0}.r-public-project svg{flex:none;width:18px;height:18px}.r-public-project p{font-size:13px;margin:4px 0 0!important}.r-public-profile-page .r-pp-project-edit{display:grid;gap:7px;border:1px solid var(--pp-line);border-radius:8px;padding:10px}.r-public-profile-page .r-pp-project-edit button{justify-self:end}.r-public-profile-page .r-pp-links{display:flex;gap:8px;flex-wrap:wrap}.r-public-profile-page .r-pp-links span{font-size:12px;border:1px solid var(--pp-line);padding:5px 8px;border-radius:7px}.r-public-profile-page .r-pp-status{min-height:18px;font-size:13px;overflow-wrap:anywhere}.r-public-profile-page .r-pp-footer{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}.r-public-profile-page .r-pp-divider{border:0;border-top:1px solid var(--pp-line);margin:4px 0}.r-public-profile-page .r-pp-readonly{font-size:12px;opacity:.75}'+
 'body .r-public-team-dialog .r-profile-tabs button{border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;border-bottom:2px solid transparent!important;font-weight:500!important}body .r-public-team-dialog .r-profile-tabs button[aria-selected=true]{border-bottom-color:#60f1ad!important;font-weight:700!important}'+
 '@media(max-width:1150px){.r-public-profile-page .r-pp-editor-grid{grid-template-columns:1fr}.r-public-profile-page .r-pp-preview{position:static}}@media(max-width:760px){.r-public-profile-page .r-pp-layout,.r-public-profile-page .r-pp-summary,.r-public-profile-page .r-pp-grid{grid-template-columns:1fr}.r-public-profile-page .r-pp-list{display:flex;overflow-x:auto;align-items:center}.r-public-profile-page .r-pp-team{min-width:155px}.r-public-profile-page .r-pp-card{padding:13px}.r-public-profile-page .r-pp-hero .r-pp-actions{margin-left:0}.r-public-profile-page .r-pp-nav button{flex:none}.r-public-profile-page .r-pp-media{grid-template-columns:minmax(0,1fr) 82px}}';
 css.textContent+="\nhtml body.dw-robotics #r-app main.r-main.r-page[data-page=\"public-profile\"].r-public-profile-page{--pp-panel:#f8fbfd;--pp-line:#d4e0e7;--pp-ink:#102b40;--pp-muted:#536b7b;--pp-field:#fff;--pp-accent:#146f54;--pp-primary:#167a5a;--pp-primary-ink:#fff;max-width:none!important;gap:0!important;padding:24px 26px 40px!important;background:transparent!important;color:var(--pp-ink)!important}\nhtml body.dw-robotics.r-theme-dark #r-app main.r-main.r-page[data-page=\"public-profile\"].r-public-profile-page{--pp-panel:#112a3c;--pp-line:#304d60;--pp-ink:#f3f8fc;--pp-muted:#abc6d7;--pp-field:#0d2132;--pp-accent:#60f1ad;--pp-primary:#60f1ad;--pp-primary-ink:#0a2530}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] :is(.r-pp-card,.r-pp-team,.r-pp-tile,.r-pp-summary>div){box-shadow:none!important;color:var(--pp-ink)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-card{background:var(--pp-panel)!important;border:1px solid var(--pp-line)!important;border-radius:13px!important;padding:17px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-layout{grid-template-columns:minmax(168px,200px) minmax(0,1fr)!important;gap:16px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-editor-grid{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);gap:14px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] :is(button.r-button,button.r-pp-team,button.r-pp-tile){min-height:34px!important;height:auto!important;font-size:13px!important;line-height:1.2!important;font-weight:600!important;border-radius:7px!important;box-shadow:none!important;background-image:none!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] button.r-button{background:var(--pp-field)!important;color:var(--pp-ink)!important;-webkit-text-fill-color:var(--pp-ink)!important;border:1px solid var(--pp-line)!important;padding:8px 11px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] button.r-button.r-primary{background:var(--pp-primary)!important;color:var(--pp-primary-ink)!important;-webkit-text-fill-color:var(--pp-primary-ink)!important;border-color:var(--pp-primary)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav{padding-bottom:0!important;gap:24px!important;margin-bottom:19px!important;justify-content:flex-start}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav button.r-button{flex:0 0 auto!important;background:transparent!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;color:var(--pp-muted)!important;-webkit-text-fill-color:var(--pp-muted)!important;min-height:42px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav button[aria-current=\"page\"]{border-bottom-color:var(--pp-accent)!important;color:var(--pp-accent)!important;-webkit-text-fill-color:var(--pp-accent)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-team{background:transparent!important;border:1px solid transparent!important;padding:9px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-team[aria-selected=true]{background:color-mix(in srgb,var(--pp-accent) 10%,var(--pp-panel))!important;border-color:var(--pp-line)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-team strong{font-size:13px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-list{margin-bottom:12px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-card-head h2{font-size:17px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-hero{padding:13px 16px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-hero .r-profile-avatar{width:48px;height:48px;font-size:18px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-hero h2{font-size:20px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-heading{margin:0 0 8px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-heading h1{font-size:28px!important;letter-spacing:-.6px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-fields{gap:12px!important;margin-top:12px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-fields label>span{font-size:13px!important;font-weight:600;color:var(--pp-ink)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-fields :is(input:not([type=checkbox]):not([type=file]),textarea){background:var(--pp-field)!important;color:var(--pp-ink)!important;-webkit-text-fill-color:var(--pp-ink)!important;border:1px solid var(--pp-line)!important;border-radius:7px!important;min-height:36px!important;padding:9px 11px!important;font-size:13px!important;box-shadow:none!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-toggle{padding:8px 0!important;gap:8px!important;margin:0!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-toggle input[type=checkbox]{appearance:none!important;display:block!important;position:relative!important;flex:0 0 36px!important;width:36px!important;height:20px!important;min-height:20px!important;min-width:36px!important;max-height:20px!important;max-width:36px!important;box-shadow:none!important;border-radius:99px!important;border:1px solid var(--pp-line)!important;background:#647684!important;margin:0!important;padding:0!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-toggle input[type=checkbox]:before{content:\"\"!important;position:absolute!important;width:14px!important;height:14px!important;top:2px!important;left:2px!important;border-radius:50%!important;background:white!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-toggle input[type=checkbox]:checked{background:#16885f!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-toggle input[type=checkbox]:checked:before{transform:translateX(16px)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-switches{display:grid;gap:0;border-block:1px solid var(--pp-line);padding:4px 0}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-media{grid-template-columns:minmax(0,1fr) 100px!important;gap:10px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-media-group>strong{display:block;font-size:12px;margin-bottom:6px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-upload{height:82px!important;background:var(--pp-field)!important;border:1px dashed var(--pp-line)!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-upload button.r-button{min-height:28px!important;font-size:11px!important;padding:6px 7px!important;max-width:95%}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-upload button.r-pp-image-remove{position:absolute!important;top:5px;right:5px;width:24px!important;height:24px!important;min-height:24px!important;padding:0!important;font-size:16px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-preview{gap:12px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-preview .r-profile-banner{min-height:94px!important;background:#173750;color:#fff!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-preview .r-profile-avatar{width:52px;height:52px;font-size:18px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-preview .r-profile-facts{gap:6px;margin:4px 0 0}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-preview .r-profile-facts strong{font-size:13px}\n.r-pp-preview-tabs{display:flex;gap:12px;border-block:1px solid var(--pp-line);padding:10px 0;font-size:12px;overflow:auto;color:var(--pp-muted)}.r-pp-preview-tabs span:first-child{color:var(--pp-accent);font-weight:700}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-footer{position:sticky;bottom:0;background:var(--pp-panel);padding:10px 0 4px;z-index:2;border-top:1px solid var(--pp-line)}\nhtml body.dw-robotics dialog.r-dialog.r-public-team-dialog.r-profile-v3{--profile-bg:#f8fbfd;--profile-field:#eef4f7;--profile-ink:#102b40;--profile-muted:#536b7b;--profile-line:#d4e0e7;--profile-accent:#146f54;max-width:850px!important;width:min(850px,calc(100vw - 24px))!important;padding:20px!important;background:var(--profile-bg)!important;color:var(--profile-ink)!important;border:1px solid var(--profile-line)!important;border-radius:14px!important}\nhtml body.dw-robotics.r-theme-dark dialog.r-dialog.r-public-team-dialog.r-profile-v3{--profile-bg:#0d2132;--profile-field:#112a3c;--profile-ink:#f3f8fc;--profile-muted:#abc6d7;--profile-line:#29495d;--profile-accent:#60f1ad}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px;color:var(--profile-muted);font-size:13px}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-toolbar button.r-button{background:transparent!important;color:var(--profile-ink)!important;border:0!important;box-shadow:none!important;min-height:32px!important;padding:5px 8px!important;font-size:14px!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-toolbar button:last-child{font-size:24px!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-head{border:1px solid var(--profile-line);border-radius:10px;overflow:hidden;background:var(--profile-field)}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-banner{height:108px!important;min-height:0!important;margin:0!important;border-radius:0!important;background-color:#173750!important;background-image:linear-gradient(110deg,#102b40,#204158);padding:12px!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-banner.r-profile-has-cover{background-color:#102b40!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-info{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 18px 0}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-identity{margin:0!important;flex:1 1 230px;gap:12px}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-identity h3{font-size:24px!important;line-height:1.15!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-identity small{font-size:13px;color:var(--profile-muted)}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-avatar{width:58px;height:58px;border-radius:10px}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-info button.r-primary{background:var(--profile-accent)!important;color:var(--profile-bg)!important;-webkit-text-fill-color:var(--profile-bg)!important;border:0!important;min-height:34px!important;font-size:13px!important}\n.r-profile-socialbar{display:flex;gap:6px;flex-wrap:wrap}.r-profile-social-chip{border:1px solid var(--profile-line);border-radius:6px;padding:6px 9px;font-size:12px;text-decoration:none;color:var(--profile-ink)!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-facts{padding:13px 16px 16px;margin:0!important;gap:8px}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-facts>div+div{border-left:1px solid var(--profile-line)}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-facts strong{font-size:15px!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-tabs{border-top:0!important;border-bottom:1px solid var(--profile-line)!important;margin:12px 0 18px!important;gap:14px}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-tabs button.r-button{flex:1!important;min-height:38px!important;padding:8px 2px!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:var(--profile-muted)!important;-webkit-text-fill-color:var(--profile-muted)!important;font-size:13px!important;font-weight:500!important;border-bottom:2px solid transparent!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-tabs button[aria-selected=true]{border-bottom-color:var(--profile-accent)!important;color:var(--profile-accent)!important;-webkit-text-fill-color:var(--profile-accent)!important;font-weight:700!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-pane{min-height:0!important;gap:12px!important}\n.r-profile-overview-about{display:grid;gap:8px}.r-profile-quick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}\nhtml body.dw-robotics dialog.r-profile-v3 button.r-profile-quick-item{display:flex;align-items:center;gap:9px;background:var(--profile-field)!important;color:var(--profile-ink)!important;border:1px solid var(--profile-line)!important;border-radius:9px!important;min-width:0;padding:12px!important;text-align:left;cursor:pointer}\n.r-profile-quick-item svg{width:20px;height:20px;flex:none}.r-profile-quick-item strong,.r-profile-quick-item small{display:block}.r-profile-quick-item small{font-size:11px;color:var(--profile-muted);margin-top:4px}.r-profile-quick-item>span{margin-left:auto}\nhtml body.dw-robotics dialog.r-profile-v3 .r-profile-footer{justify-content:flex-start;margin-top:20px;border-top:1px solid var(--profile-line);padding-top:8px;background:transparent!important}\nhtml body.dw-robotics dialog.r-profile-v3 .r-ftc-credit{font-size:11px;color:var(--profile-muted);margin-top:0}\n@media(max-width:1200px){html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-editor-grid{grid-template-columns:1fr!important}.r-public-profile-page .r-pp-preview{position:static!important}}\n@media(max-width:760px){html body.dw-robotics #r-app main.r-main.r-page[data-page=\"public-profile\"].r-public-profile-page{padding:14px 12px 90px!important}html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-layout{grid-template-columns:1fr!important}html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav{gap:12px!important}.r-profile-quick{grid-template-columns:1fr}.r-profile-v3 .r-profile-socialbar{flex-basis:100%}}\n";
 css.textContent+="\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-section{display:grid;gap:8px;padding-top:12px;border-top:1px solid var(--pp-line)}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-field{display:grid;gap:4px;min-width:0;padding:9px;border:1px solid var(--pp-line);border-radius:8px;background:var(--pp-panel)}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-field>span:first-child{font-size:13px;font-weight:650}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-field .r-pp-social-prefix{font-size:10px!important;color:var(--pp-muted)!important;font-weight:400!important;overflow-wrap:anywhere}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-website{grid-column:1/-1}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-field input{min-width:0;width:100%;min-height:32px!important;padding:7px 8px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px!important;background:var(--pp-field);padding:4px!important;border:1px solid var(--pp-line);border-radius:9px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav button.r-button{min-height:35px!important;border:1px solid transparent!important;border-radius:6px!important;padding:7px!important;white-space:normal!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav button[aria-current=\"page\"]{border-color:var(--pp-line)!important;background:var(--pp-panel)!important;color:var(--pp-accent)!important;-webkit-text-fill-color:var(--pp-accent)!important}\n@media(max-width:420px){html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-grid{grid-template-columns:1fr}html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-nav{grid-template-columns:repeat(2,minmax(0,1fr))}}\n";
 css.textContent+="\nhtml body.dw-robotics #r-app main.r-main.r-page[data-page=\"public-profile\"] .r-pp-layout{grid-template-columns:minmax(168px,190px) minmax(0,1fr)!important;gap:16px!important}\nhtml body.dw-robotics #r-app main.r-main.r-page[data-page=\"public-profile\"] .r-pp-editor-grid{grid-template-columns:minmax(0,1.12fr) minmax(0,.88fr)!important;gap:14px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-hero{display:grid!important;grid-template-columns:48px minmax(0,1fr) auto;align-items:center;gap:12px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-actions{display:flex!important;gap:8px!important;align-items:center;flex-wrap:wrap;justify-content:flex-end}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-section{gap:9px!important;margin-top:4px}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-field{background:transparent!important;padding:10px!important;gap:5px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-title{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:650;min-width:0}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-title svg{width:16px;height:16px;flex:none;color:var(--pp-accent)}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-social-prefix{font-size:11px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-footer{display:flex!important;justify-content:flex-end;gap:8px!important}\nhtml body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-editor{container-type:inline-size}\n@container(max-width:300px){.r-pp-editor .r-pp-social-grid{grid-template-columns:1fr!important}}\n@media(max-width:1130px){html body.dw-robotics #r-app main.r-main.r-page[data-page=\"public-profile\"] .r-pp-editor-grid{grid-template-columns:1fr!important}}\n@media(max-width:760px){html body.dw-robotics #r-app main.r-main.r-page[data-page=\"public-profile\"] .r-pp-layout{grid-template-columns:1fr!important}html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-hero{grid-template-columns:48px minmax(0,1fr)}html body.dw-robotics #r-app main[data-page=\"public-profile\"] .r-pp-actions{grid-column:1/-1;justify-content:flex-start;margin:0!important}}\n";
 document.head.append(css);
}
function publicInitials(name){return String(name||'FTC').split(/\s+/).slice(0,3).map(x=>x[0]).join('').toUpperCase()||'FTC'}
function publicAvatar(name,logo){const a=e('div',publicInitials(name),'r-profile-avatar');const src=safePublicImage(logo);if(src){const img=e('img');img.loading='lazy';img.decoding='async';img.src=src;img.alt='';img.className='r-profile-image';a.replaceChildren(img)}return a}
async function publicImageFile(file,cover){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Choose a JPG, PNG or WebP image under 8 MB.');
 const url=URL.createObjectURL(file);
 try{const img=new Image();img.src=url;await img.decode();const w=cover?1200:256,h=cover?380:256,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d');ctx.fillStyle='#102b40';ctx.fillRect(0,0,w,h);const scale=Math.max(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;ctx.drawImage(img,(w-dw)/2,(h-dh)/2,dw,dh);const out=canvas.toDataURL('image/jpeg',.78);if(out.length>(cover?420000:140000))throw Error('Image is too detailed. Choose a smaller file.');return out}finally{URL.revokeObjectURL(url)}
}
function renderPublicProfiles(main){
 publicProfilePageStyles();main.classList.add('r-public-profile-page');
 const heading=e('div',undefined,'r-pp-heading'),copy=e('div');copy.append(e('h1','Team Settings'),e('p','Manage your teams and public profiles.'));heading.append(copy,b('Directory',openFtcDirectory));main.append(heading);
 const nav=e('nav',undefined,'r-pp-nav r-team-segmented');nav.setAttribute('aria-label','Team settings sections');for(const [label,action] of [['Team',()=>go('teams')],['Public Profile',()=>{}],['Members',()=>go('members')],['Account Settings',()=>go('settings')]]){const n=b(label,action);if(label==='Public Profile')n.setAttribute('aria-current','page');nav.append(n)}main.append(nav);
 const layout=e('div',undefined,'r-pp-layout'),rail=e('section',undefined,'r-pp-card'),railHead=e('div',undefined,'r-pp-card-head'),list=e('div',undefined,'r-pp-list'),body=e('div',undefined,'r-pp-body');railHead.append(e('h2','Manage teams'),b('+',createTeam));rail.append(railHead,list,b('+ Create team',createTeam));layout.append(rail,body);main.append(layout);
 const selected=()=>teams.find(x=>x.id===publicProfileTeamId)||teams.find(x=>x.id===team?.id)||teams[0];let active=selected(),version=0,dirty=false;
 function choose(x){if(dirty&&!confirm('Discard your unsaved profile changes?'))return;active=x;publicProfileTeamId=x.id;publicProfileEditing=false;dirty=false;load()}
 function drawList(){list.replaceChildren();for(const x of teams){const info=parse(x.name);if(!info)continue;const n=e('button',undefined,'r-pp-team');n.type='button';n.setAttribute('aria-selected',String(x.id===active?.id));const text=e('div');text.append(e('strong',info.name),e('small',info.program+' #'+info.number+' · '+(x.role==='owner'?'Owner':'Member')));n.append(publicAvatar(info.name,x.robotics_profile?.logo),text);n.onclick=()=>choose(x);list.append(n)}}
 function load(){drawList();const token=++version;body.replaceChildren();if(!active){const empty=e('section',undefined,'r-pp-card');empty.append(e('h2','No teams yet'),e('p','Create or join a robotics team to manage its public profile.'));body.append(empty);return}
  const x=active,info=parse(x.name);if(info.program!=='FTC'){const empty=e('section',undefined,'r-pp-card');empty.append(e('h2',info.name),e('p','Official profiles are currently available for FTC teams.'));body.append(empty);return}
  body.append(e('p','Loading public profile…','r-pp-status'));ftcRequest({mode:'profile',number:String(info.number)}).then(data=>{if(token!==version||!body.isConnected)return;renderBody(x,info,data)}).catch(err=>{if(token!==version||!body.isConnected)return;body.replaceChildren(e('p',err.message,'r-pp-status'),b('Retry',load))});
 }
 function renderBody(x,info,data){
  body.replaceChildren();const owner=x.role==='owner'&&data.canEdit===true&&data.editableTrackerId===x.id,p=owner?(data.editable||{}):(data.profile||{}),detail=data.team||{},item={team_number:info.number,name:info.name};
  const hero=e('section',undefined,'r-pp-card r-pp-hero'),identity=e('div'),actions=e('div',undefined,'r-pp-actions');identity.append(e('h2',info.name),e('p',['FTC #'+info.number,[detail.city,detail.state,detail.country].filter(Boolean).join(', ')].filter(Boolean).join(' · '),'r-pp-sub'));hero.append(publicAvatar(info.name,p.logo||x.robotics_profile?.logo),identity,actions);actions.append(b('View as visitor',()=>ftcTeamDetails(item,true)));if(owner){const edit=b(publicProfileEditing?'Back to profile':'Edit Profile',()=>{if(publicProfileEditing&&dirty&&!confirm('Discard your unsaved profile changes?'))return;dirty=false;publicProfileEditing=!publicProfileEditing;renderBody(x,info,data)},true);if(publicProfileEditing)edit.setAttribute('data-dw-profile-editor-back','');actions.append(edit)}body.append(hero);
  if(publicProfileEditing&&owner){drawEditor(x,info,data,p,detail);return}if(!owner)publicProfileEditing=false;
  const c=e('section',undefined,'r-pp-card'),head=e('div',undefined,'r-pp-card-head'),text=e('div');text.append(e('h2','Public Team Profile'),e('p','This is the information other teams see in the Directory.','r-pp-sub'));head.append(text,e('span',p.published?'Published':'Not published','r-profile-status'));c.append(head);
  const summary=e('div',undefined,'r-pp-summary'),about=e('div'),vis=e('div');about.append(e('h3','About our team'),e('p',p.bio||'No biography yet.','r-profile-empty'),e('h3','Collaboration interests'));const tags=e('div',undefined,'r-profile-tags');for(const tag of String(p.interests||'').split(',').map(t=>t.trim()).filter(Boolean))tags.append(e('span',tag));if(!tags.childElementCount)tags.append(e('small','No interests added'));about.append(tags);
  const makeToggle=(title,desc,key)=>{const label=e('label',undefined,'r-pp-toggle'),copy=e('div'),control=input(key,'checkbox',{checked:!!p[key],disabled:!owner});copy.append(e('strong',title),e('small',desc));label.append(copy,control);control.onchange=async()=>{const next=control.checked;control.disabled=true;try{await api('ftc-directory?mode=publish-profile&number='+encodeURIComponent(info.number),'POST',{...p,trackerId:x.id,[key]:next});load()}catch(err){control.checked=!next;control.disabled=false;msg(err.message,true)}};return label};
  vis.append(makeToggle('Profile visibility','Show your team-written details to other DoWeo users.','published'),makeToggle('Open to collaboration','Show that your team is interested in working with others.','collaboration'));summary.append(about,vis);c.append(summary,e('hr',undefined,'r-pp-divider'),e('h3','Profile content'));
  const grid=e('div',undefined,'r-pp-grid');for(const [label,desc,ico,tab] of [['Team overview','Bio, mission and focus areas','teams','Overview'],['Projects','Team projects and highlights','resources','Projects'],['Awards','Official FIRST season awards','reports','Awards'],['Socials','Team social links and website','chat','Socials'],['Competitions','Events from the season','events','Competitions'],['Contact','Official team contact channels','members','Contact']]){const n=e('button',undefined,'r-pp-tile');n.type='button';const t=e('div');t.append(e('strong',label),e('small',desc));n.append(icon(ico),t,e('span','›','r-pp-chevron'));n.onclick=()=>{if(owner&&['Overview','Projects','Socials','Contact'].includes(tab)){publicProfileEditing=true;renderBody(x,info,data);body.querySelector('[data-pp-section="'+(tab==='Contact'?'Socials':tab)+'"]')?.scrollIntoView({block:'nearest'})}else ftcTeamDetails(item,true,tab)};grid.append(n)}c.append(grid);if(!owner)c.append(e('p','Read only. You must be a current owner and member of the claimed team workspace to edit.','r-pp-readonly'));body.append(c);
 }
 function drawEditor(x,info,data,p,detail){
  const grid=e('div',undefined,'r-pp-editor-grid'),editor=e('section',undefined,'r-pp-card r-pp-editor'),preview=e('section',undefined,'r-pp-card r-pp-preview'),form=e('form',undefined,'r-pp-fields');editor.append(e('h2','Profile setup'),e('p','Customize what other teams see.','r-pp-sub'),form);grid.append(editor,preview);body.append(grid);
  let logo=p.logo||'',banner=p.banner||'',projects=publicProjects(p);const media=e('div',undefined,'r-pp-media');
  function upload(label,cover){const group=e('div'),box=e('div',undefined,'r-pp-upload'),file=input(label,'file',{accept:'image/png,image/jpeg,image/webp'});file.hidden=true;const pick=b(cover?'Change banner':'Change logo',()=>file.click()),clear=b('Remove',()=>{if(cover)banner='';else logo='';dirty=true;paintMedia();drawPreview()});clear.classList.add('r-pp-image-remove');clear.setAttribute('aria-label','Remove '+label.toLowerCase());clear.textContent='×';group.classList.add('r-pp-media-group');group.append(e('strong',label),box,file);box.append(clear);function paint(){box.replaceChildren();const src=safePublicImage(cover?banner:logo);if(src){const img=e('img');img.src=src;img.alt='';box.append(img)}box.append(pick);if(src)box.append(clear)}file.onchange=async()=>{try{const out=await publicImageFile(file.files[0],cover);if(cover)banner=out;else logo=out;dirty=true;paint();drawPreview()}catch(err){status.textContent=err.message}finally{file.value=''}};media.append(group);return paint}
  const paintBanner=upload('Team banner',true),paintLogo=upload('Team logo',false);function paintMedia(){paintBanner();paintLogo()}paintMedia();form.append(media);
  const toggle=(label,desc,value)=>{const row=e('label',undefined,'r-pp-toggle'),copy=e('div'),control=input(label,'checkbox',{checked:!!value});copy.append(e('strong',label),e('small',desc));row.append(copy,control);form.append(row);return control};const publish=toggle('Visible in Directory','Publish team-written details.',p.published),collab=toggle('Open to collaboration','Show other teams you are open to working together.',p.collaboration);const switches=e('div',undefined,'r-pp-switches');switches.append(publish.parentElement,collab.parentElement);form.append(switches);
  const bio=field(form,'Team description',Object.assign(e('textarea'),{maxLength:500,value:p.bio||''}),true);bio.parentElement.dataset.ppSection='Overview';const counter=e('small',bio.value.length+' / 500','r-pp-sub');bio.parentElement.append(counter);const interests=field(form,'Collaboration interests',input('interests','text',{maxLength:240,value:p.interests||'',placeholder:'Outreach, mentoring, engineering'}),true);
  const projectSection=e('div',undefined,'r-pp-fields');projectSection.dataset.ppSection='Projects';const projectList=e('div',undefined,'r-pp-fields');projectSection.append(e('h3','Projects & highlights'),projectList,b('+ Add project',()=>{if(projects.length>=12)return;projects.push({title:'',description:''});dirty=true;drawProjects();drawPreview()}));form.append(projectSection);
  function drawProjects(){projectList.replaceChildren();projects.forEach((project,i)=>{const box=e('div',undefined,'r-pp-project-edit'),title=field(box,'Project title',input('projectTitle','text',{maxLength:100,value:project.title}),true),description=field(box,'Description',Object.assign(e('textarea'),{maxLength:300,value:project.description}),true);title.oninput=()=>{project.title=title.value;dirty=true;drawPreview()};description.oninput=()=>{project.description=description.value;dirty=true;drawPreview()};box.append(b('Remove project',()=>{projects.splice(i,1);dirty=true;drawProjects();drawPreview()}));projectList.append(box)})}drawProjects();
  const socials=e('section',undefined,'r-pp-social-section');socials.dataset.ppSection='Socials';socials.append(e('h3','Team socials'),e('p','Enter your team’s username or paste its profile link.','r-pp-sub'));const socialGrid=e('div',undefined,'r-pp-social-grid'),fields={};
  const handlePrefixes={instagram:'instagram.com/',tiktok:'tiktok.com/@',youtube:'youtube.com/@',github:'github.com/'};
  function displaySocial(key,raw){if(key==='website')return raw||'';try{const url=new URL(raw),segments=url.pathname.split('/').filter(Boolean);if(segments.length===1&&(key!=='youtube'||segments[0].startsWith('@')))return decodeURIComponent(segments[0]).replace(/^@/,'');return raw}catch{return raw||''}}
  for(const key of ['instagram','tiktok','youtube','github','website']){
   const label=publicSocialNames[key],wrap=e('label',undefined,'r-pp-social-field');if(key==='website')wrap.classList.add('r-pp-social-website');const title=e('span',undefined,'r-pp-social-title');title.append(icon('social-'+key),e('span',label));const prefix=e('span',handlePrefixes[key]||'Website address','r-pp-social-prefix'),control=input(key,'text',{maxLength:500,placeholder:key==='website'?'yourteam.org':'team_username',value:displaySocial(key,p.links?.[key]),autocomplete:'off',spellcheck:false,autocapitalize:'none'});
   fields[key]=control;wrap.append(title,prefix,control);socialGrid.append(wrap);
  }
  socials.append(socialGrid);form.append(socials,e('p','Only add official team-managed accounts. Do not publish personal contact details.','r-pp-readonly'));
  const status=e('p','','r-pp-status');status.setAttribute('role','status');const footer=e('div',undefined,'r-pp-footer'),save=b('Save Changes',()=>{},true);save.type='submit';footer.append(b('Cancel',()=>{if(dirty&&!confirm('Discard your unsaved profile changes?'))return;dirty=false;publicProfileEditing=false;renderBody(x,info,data)}),save);form.append(status,footer);
  function drawPreview(){counter.textContent=bio.value.length+' / 500';preview.replaceChildren(e('h2','Profile Preview'),e('p',publish.checked?'How your profile will look to other teams.':'Draft — team-written details are not published.','r-pp-sub'));const cover=e('div',undefined,'r-profile-banner');cover.setAttribute('aria-hidden','true');const avatar=publicAvatar(info.name,logo),identity=e('div',undefined,'r-profile-identity'),text=e('div');text.append(e('h3',info.name),e('small',['FTC #'+info.number,[detail.city,detail.state,detail.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ')));if(collab.checked)text.append(e('small','Open to collaboration','r-profile-status'));identity.append(avatar,text);applyPublicImages(cover,avatar,{banner,logo});preview.append(cover,identity);
   const links=e('div',undefined,'r-pp-links');for(const [key,label] of Object.entries(publicSocialNames))if(fields[key].value.trim())links.append(e('span',label));if(links.childElementCount)preview.append(links);
   const facts=e('div',undefined,'r-profile-facts');for(const [value,label] of [['FTC','Program'],[publicRegion(detail),'Region'],[detail.country||'—','Country']]){const cell=e('div');cell.append(e('strong',value),e('small',label));facts.append(cell)}const previewTabs=e('div',undefined,'r-pp-preview-tabs');for(const t of ['Overview','Projects','Awards','Competitions','Socials'])previewTabs.append(e('span',t));preview.append(previewTabs,facts,e('h3','About the team'),e('p',bio.value||'No biography yet.','r-profile-empty'),e('h3','Collaboration interests'));const tags=e('div',undefined,'r-profile-tags');for(const tag of interests.value.split(',').map(t=>t.trim()).filter(Boolean))tags.append(e('span',tag));preview.append(tags,e('hr',undefined,'r-pp-divider'),e('h3','Projects & highlights'));appendPublicProjects(preview,{projectItems:projects});
  }form.addEventListener('input',()=>{dirty=true;drawPreview()});form.addEventListener('change',()=>{dirty=true;drawPreview()});form.onsubmit=async ev=>{ev.preventDefault();if(!form.reportValidity())return;save.disabled=true;status.textContent='Saving…';try{await api('ftc-directory?mode=publish-profile&number='+encodeURIComponent(info.number),'POST',{trackerId:x.id,published:publish.checked,collaboration:collab.checked,bio:bio.value,interests:interests.value,projects:'',projectItems:projects,logo,banner,links:Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value.trim()]))});dirty=false;publicProfileEditing=false;load()}catch(err){status.textContent=err.message;save.disabled=false}};drawPreview();
 }
 load();
}
function ftcRoster(event){
 const {d,f}=modal(event.name);const list=e('div',undefined,'r-ftc-list r-wide'),status=e('p','Loading published roster…','r-wide r-ftc-status'),actions=e('div',undefined,'r-actions r-wide');let page=1,max=1;
 const trackerId=team?.id,who=session?.user?.id,key=event.season+':'+String(event.code).toUpperCase(),saveArea=e('div',undefined,'r-wide'),saveStatus=e('small','','r-ftc-status');saveStatus.setAttribute('role','status');const saved=()=>scheduleTeam===trackerId&&scheduleRows.some(r=>r.robotics_options?.ftc_key===key);const save=b('Add to team calendar',async()=>{if(team?.id!==trackerId||session?.user?.id!==who||save.disabled)return;save.disabled=true;saveStatus.textContent='Saving to team calendar…';try{await api('events/import-ftc','POST',{tracker_id:trackerId,season:event.season,code:event.code});if(team?.id!==trackerId||session?.user?.id!==who)return;await loadSchedule();if(d.open){save.textContent='Added to team calendar';saveStatus.textContent='Saved in Team Events. This does not register your team with FIRST.'}}catch(err){if(d.open){save.disabled=false;saveStatus.textContent=err.message}}},true);save.style.width='100%';function syncSaved(){if(d.open&&saved()){save.disabled=true;save.textContent='Added to team calendar';saveStatus.textContent='Already in your team calendar.'}}if(trackerId&&add()&&event.season&&event.start){saveArea.append(save,saveStatus);syncSaved();if(!saved())void loadSchedule().then(syncSaved)}
 f.append(e('p',[event.code,event.start?.slice(0,10)||'Date TBD',event.city,event.state,event.country,event.venue].filter(Boolean).join(' · '),'r-wide'),saveArea,e('p','Official team roster when available; registration may change before the event.','r-wide'),status,list,actions,ftcAttribution());
 async function load(){list.replaceChildren();status.textContent='Loading published roster…';actions.replaceChildren(b('Close',()=>d.close()));try{const data=await ftcRequest({mode:'roster',code:event.code,page:String(page)});if(!d.open)return;max=data.pageTotal;status.textContent=data.teams.length?'Published participating teams · Page '+page+' of '+max:'No participating teams have been published yet.';for(const item of data.teams){list.append(ftcTeamRow(item,ftcTeamDetails))}if(page>1)actions.prepend(b('Previous',()=>{page--;load()}));if(page<max)actions.prepend(b('Next',()=>{page++;load()}));}catch(err){if(d.open){status.textContent=err.message;actions.prepend(b('Retry',load))}}}load();
}
function ftcEventsPanel(number='',full=false,config={}){
 const panel=e('section',undefined,'r-ftc-events'+(full?' r-ftc-full':'')),filters=e('div',undefined,'r-ftc-filters'),query=input('ftcEventSearch','search',{placeholder:'Search event, code, city or country',maxLength:80}),scope=select('ftcScope',[['all','All season'],['upcoming','Upcoming'],['past','Past'],['undated','Date TBD']]),country=select('ftcCountry',[['','All countries']]),region=select('ftcRegion',[['','All regions']]),type=select('ftcType',[['','All event types']]),status=e('p','Loading competitions…','r-ftc-status'),list=e('div',undefined,'r-ftc-list'),pages=e('div',undefined,'r-actions');let p=1,timer,version=0;
 for(const [field,label] of [[query,'Search competitions'],[scope,'Time period'],[country,'Country'],[region,'Region'],[type,'Event type']])field.setAttribute('aria-label',label);
 status.setAttribute('role','status');let nextEvent=null,nextReady=false;const highlight=e('div',undefined,'r-competition-next');const isTeam=!!number&&!!config.dashboard;
 if(config.dashboard){
  panel.classList.add('r-competition-panel');const header=e('header',undefined,'r-competition-panel-head'),label=e('div',undefined,'r-competition-panel-title');label.append(icon(isTeam?'teams':'events'),e('h3',t(isTeam?'My Team':'Worldwide')));header.append(label,e('small',isTeam?(config.teamName||'')+' · FTC #'+number:t('Official FTC competition directory')));panel.append(header);
  if(isTeam){highlight.setAttribute('aria-live','polite');highlight.append(e('small',t('Next competition')),e('p',t('Loading schedule…')));panel.append(highlight)}
  const menu=e('details',undefined,'r-competition-filter'),toggle=e('summary',undefined,'r-button'),glyph=icon('more'),badge=e('span',undefined,'r-competition-filter-count');glyph.firstChild.setAttribute('d','M4 7h16M7 12h10M10 17h4');badge.hidden=true;toggle.append(glyph,e('span',t('Filters')),badge);const body=e('div',undefined,'r-competition-filter-body');
  for(const [label,control] of [['Time period',scope],['Country',country],['Region',region],['Event type',type]]){const field=e('label');field.append(e('span',t(label)),control);body.append(field)}
  const footer=e('div',undefined,'r-competition-filter-footer');const clear=b('Clear',()=>{scope.value='all';country.value='';region.value='';type.value='';clearTimeout(timer);p=1;load();updateBadge()});footer.append(clear,b('Done',()=>{menu.open=false;toggle.focus()}));body.append(footer);menu.append(toggle,body);filters.append(query,menu);query.placeholder=t('Search competitions…');
  function updateBadge(){const count=Number(scope.value!=='all')+[country,region,type].filter(x=>x.value).length;badge.hidden=!count;badge.textContent=String(count);clear.disabled=!count}updateBadge();for(const control of [scope,country,region,type])control.addEventListener('change',updateBadge);menu.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&menu.open){ev.preventDefault();menu.open=false;toggle.focus()}});menu.addEventListener('focusout',ev=>{if(ev.relatedTarget&&!menu.contains(ev.relatedTarget))menu.open=false});
 }else filters.append(query,scope,country,region,type);
 const scheduleLabel=e('h4',t('Team competitions'),'r-competition-schedule-label');panel.append(filters,status);if(isTeam)panel.append(scheduleLabel);panel.append(list,pages,ftcAttribution());
 function showNext(event,season){if(!isTeam)return;highlight.replaceChildren(e('small',t('Next competition')));if(!event){highlight.append(e('strong',t('No upcoming competitions')),e('p',t('New registrations will appear here.')));return}const today=new Date().toISOString().slice(0,10),start=event.start.slice(0,10),days=Math.max(0,Math.round((Date.parse(start+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000));const countdown=e('strong',days===0?t('Today / in progress'):days+' '+t(days===1?'day':'days'),'r-competition-countdown');highlight.append(countdown,e('h4',event.name),e('p',[new Date(start+'T12:00:00Z').toLocaleDateString(loc(),{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}),[event.city,event.state,event.country].filter(Boolean).join(', ')].filter(Boolean).join(' · ')),b('View event',()=>ftcRoster({...event,season})))}
 if(isTeam){const loadNext=async()=>{try{const data=await ftcRequest({mode:'events',number,scope:'upcoming',page:'1'});if(!panel.isConnected)return;nextEvent=data.events.find(ev=>ev.start);nextReady=true;showNext(nextEvent,data.season)}catch(err){if(panel.isConnected&&!nextReady){highlight.replaceChildren(e('small',t('Next competition')),e('p',t('Unable to load upcoming competitions.')),b('Retry',loadNext))}}};queueMicrotask(loadNext)}
 function options(field,values,label){const selected=field.value;const entries=[...new Set([...(values||[]),...(selected?[selected]:[])])].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}));field.replaceChildren(new Option(label,''),...entries.map(v=>new Option(v,v)));field.value=selected}
 async function load(){const id=++version;status.textContent='Loading competitions…';list.replaceChildren();pages.replaceChildren();try{
  const data=await ftcRequest({mode:'events',number,q:query.value,scope:scope.value,country:country.value,region:region.value,type:type.value,page:String(p)});
  if(id!==version||!panel.isConnected)return;
  options(country,data.countries,'All countries');options(region,data.regions,'All regions');options(type,data.types,'All event types');
  const count=isTeam?data.seasonCounts:(data.worldwideCounts||data.seasonCounts);status.textContent=(data.total?data.total.toLocaleString()+' '+t(config.dashboard?'competitions':'matching events'):t('No events match your filters.'))+' · '+data.season+'–'+String(data.season+1).slice(-2)+(count?' · '+count.upcoming.toLocaleString()+' '+t('upcoming'):'');
  for(const event of data.events){const row=e('button',undefined,'r-ftc-row r-ftc-event-row');row.type='button';const date=e('span',undefined,'r-ftc-event-date'),start=event.start?.slice(0,10)||'';date.append(e('strong',start.slice(8,10)||'—'),e('small',start?new Date(start+'T12:00:00Z').toLocaleDateString(loc(),{month:'short',timeZone:'UTC'}):'TBD'));const copy=e('div',undefined,'r-ftc-event-copy');const location=[event.city,event.state,event.country].filter(Boolean).join(', ');copy.append(e('strong',event.name),e('small',[location||event.region,event.venue].filter(Boolean).join(' · ')),e('small',[event.type,event.code,start&&event.end?.slice(0,10)!==start?start+' – '+event.end?.slice(0,10):start].filter(Boolean).join(' · ')));row.append(date,copy,e('span','View teams ›','r-ftc-roster-link'));row.onclick=()=>ftcRoster({...event,season:data.season});const tile=e('article',undefined,'r-mobile-ftc-card');tile.append(row);if(team&&add()&&event.start){const action=b('Add to team calendar',()=>ftcRoster({...event,season:data.season}),true);action.classList.add('r-mobile-ftc-add');tile.append(action)}list.append(tile)}
  if(config.dashboard&&!data.events.length){const empty=e('div',undefined,'r-competition-empty');empty.append(e('strong',t('No competitions to show')),e('small',t('Try changing your search or filters.')));list.append(empty)}if(p>1)pages.append(b('Previous',()=>{p--;list.scrollTop=0;load()}));if(data.total>30||(!config.dashboard&&data.total))pages.append(e('small','Page '+p+' of '+Math.ceil(data.total/30)));if(p*30<data.total)pages.append(b('Next',()=>{p++;list.scrollTop=0;load()}));
 }catch(err){if(id===version&&panel.isConnected){status.textContent=err.message;const link=e('a','Browse official FIRST events');link.href='https://ftc-events.firstinspires.org/';link.target='_blank';link.rel='noopener noreferrer';list.append(b('Retry',()=>load()),link)}}}
 query.addEventListener('input',()=>{version++;clearTimeout(timer);timer=setTimeout(()=>{p=1;load()},350)});for(const control of [scope,country,region,type])control.addEventListener('change',()=>{clearTimeout(timer);p=1;load()});queueMicrotask(load);return panel;
}
async function openOnboardingTeamAction(item){
 const owner=session?.user?.id,number=String(item.team_number);if(!owner||! /^[1-9]\d{0,4}$/.test(number))return;
 const mine=teams.find(x=>{const p=parse(x.name);return p?.program==='FTC'&&String(Number(p.number))===number});if(mine){await loadTeam(mine.id,false);go('overview');return;}
 try{const result=await api('robotics-team-availability?'+new URLSearchParams({program:'FTC',number}));if(session?.user?.id!==owner)return;if(result.available===true)createTeam(item);else if(result.available===false)joinTeamForm(item);else throw Error('Team availability unavailable.');}catch(err){if(session?.user?.id===owner){ftcTeamDetails(item);msg('Could not verify team availability. Try again from the Teams page.',true);}}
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
