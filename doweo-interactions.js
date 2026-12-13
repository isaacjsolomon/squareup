(()=>{'use strict';if(window.dwInteraction)return;
const css=document.createElement('style');css.textContent=`
@keyframes dw-ix-shake{25%,75%{transform:translateX(-4px)}50%{transform:translateX(4px)}}@keyframes dw-ix-pop{50%{transform:scale(1.04)}}@keyframes dw-ix-spin{to{transform:rotate(360deg)}}@keyframes dw-ix-enter{from{opacity:0;scale:.97;transition-duration:70ms}to{opacity:1;scale:1}}
button:not(:disabled),[role=button]:not([aria-disabled=true]){transition:scale .18s cubic-bezier(.2,.75,.25,1),filter .12s ease-out}button:not(:disabled):active,[role=button]:not([aria-disabled=true]):active{scale:.97}
.dw-ix-error{animation:dw-ix-shake .3s ease}.dw-ix-pop{animation:dw-ix-pop .3s ease}
.dw-ix-busy::after{content:'';display:inline-block;width:.8em;height:.8em;margin-inline-start:.5em;border:2px solid currentColor;border-inline-end-color:transparent;border-radius:50%;animation:dw-ix-spin .65s linear infinite;vertical-align:middle}
.dw-ix-ok::after{content:' ✓';margin-inline-start:.35em}
dialog[open]{animation:dw-ix-enter .2s ease-out}
[role=switch],input[type=checkbox]{transition:scale .16s ease-out}
#dw-ix-feedback{position:fixed;z-index:2147483647;bottom:calc(env(safe-area-inset-bottom,0px) + 82px);left:50%;translate:-50% 0;max-width:min(90vw,440px);padding:10px 16px;background:#173750;color:#f3f8fc;border:1px solid #355e72;border-radius:12px;font:500 13px system-ui;box-shadow:0 4px 18px #0003;pointer-events:none}
.dw-ix-confirm{max-width:min(90vw,360px);padding:22px;border:1px solid #355e72;border-radius:16px;background:#173750;color:#f3f8fc;font:15px system-ui}.dw-ix-confirm::backdrop{background:#0007}.dw-ix-confirm button{padding:10px 14px;border-radius:8px;border:1px solid #abc6d7;background:transparent;color:inherit}.dw-ix-confirm input{width:100%;accent-color:#60f1ad}.dw-ix-confirm .dw-ix-hold{background:linear-gradient(90deg,#60f1ad66 var(--progress,0%),transparent var(--progress,0%))}
@media(prefers-reduced-motion:reduce){.dw-ix-error,.dw-ix-pop,.dw-ix-busy::after,dialog[open]{animation:none!important}button,[role=button],[role=switch],input[type=checkbox]{transition:none!important;scale:1!important}}`;document.head.append(css);
let timer,active;function feedback(message,anchor){let node=document.getElementById('dw-ix-feedback');if(!node){node=document.createElement('div');node.id='dw-ix-feedback';node.setAttribute('role','status')}const host=anchor?.closest('dialog[open]')||document.querySelector('dialog[open]')||document.body;host.append(node);node.textContent=message;clearTimeout(timer);timer=setTimeout(()=>node.remove(),2300)}
const pulseTimers=new WeakMap();function pulse(el,cls){if(!el)return;const old=pulseTimers.get(el);if(old){clearTimeout(old.timer);el.classList.remove(old.cls)}el.classList.add(cls);pulseTimers.set(el,{cls,timer:setTimeout(()=>{el.classList.remove(cls);pulseTimers.delete(el)},650)})}
function busy(el,on){if(!el)return;el.classList.toggle('dw-ix-busy',on);if(on)el.setAttribute('aria-busy','true');else el.removeAttribute('aria-busy')}
function success(el,message){busy(el,false);pulse(el,'dw-ix-ok');if(message)feedback(message,el)}
function error(el,message){busy(el,false);pulse(el,'dw-ix-error');if(message)feedback(message,el)}
document.addEventListener('click',e=>{const b=e.target.closest?.('button,[role=button]');if(!b)return;active=b;if(b.getAttribute('aria-disabled')==='true'){feedback(b.title||b.dataset.disabledReason||'Complete the required information first.',b);return}if(/^(like|react|favorite|♥|♡)$/i.test((b.getAttribute('aria-label')||b.textContent).trim()))pulse(b,'dw-ix-pop')},true);
document.addEventListener('pointerover',e=>{const b=e.target.closest?.('button:disabled,[aria-disabled=true]');if(b&&!b.title){const reason=b.dataset.disabledReason||'This action is currently unavailable.';b.title=reason;b.dataset.dwIxTitle=reason}},true);
document.addEventListener('invalid',e=>{pulse(e.target,'dw-ix-error');feedback(e.target.validationMessage||'Check this field.',e.target)},true);
document.addEventListener('change',e=>{if(e.target.matches('[role=switch]')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pulse(e.target,'dw-ix-pop')},true);
try{const clip=navigator.clipboard;if(clip&&clip.writeText){const write=clip.writeText.bind(clip);clip.writeText=async function(value){const b=active;const result=await write(value);success(b,'Copied to clipboard');return result}}}catch{}
function confirmAction(message,mode='hold'){return new Promise(resolve=>{const d=document.createElement('dialog');d.className='dw-ix-confirm';const p=document.createElement('p');p.textContent=message;d.append(p);const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.type='button';const ok=document.createElement('button');ok.type='button';ok.textContent='Confirm';const row=document.createElement('div');row.style.cssText='display:flex;gap:10px;justify-content:flex-end;margin-top:14px';let accepted=false,frame=0,start=0;const finish=()=>{accepted=true;d.close()};cancel.onclick=()=>d.close();ok.onclick=finish;
if(mode==='slide'){const range=document.createElement('input');range.type='range';range.min='0';range.max='100';range.value='0';range.setAttribute('aria-label','Slide to enable confirmation');range.oninput=()=>{ok.disabled=Number(range.value)<100};ok.disabled=true;d.append(range);const alternative=document.createElement('button');alternative.type='button';alternative.textContent='Use button instead';alternative.onclick=()=>{ok.disabled=false;range.hidden=true;alternative.hidden=true};d.append(alternative)}
else{const hold=document.createElement('button');hold.type='button';hold.className='dw-ix-hold';hold.textContent='Hold to confirm';const stop=()=>{cancelAnimationFrame(frame);hold.style.setProperty('--progress','0%')};hold.onpointerdown=e=>{if(e.button!==0)return;hold.setPointerCapture(e.pointerId);start=performance.now();const tick=now=>{const progress=Math.min(100,(now-start)/9);hold.style.setProperty('--progress',progress+'%');if(progress>=100)finish();else frame=requestAnimationFrame(tick)};frame=requestAnimationFrame(tick)};hold.onpointerup=hold.onpointercancel=hold.onlostpointercapture=stop;d.append(hold);d.addEventListener('close',stop,{once:true})}
row.append(cancel,ok);d.append(row);document.body.append(d);d.addEventListener('close',()=>{d.remove();resolve(accepted)},{once:true});try{d.showModal()}catch{d.remove();resolve(false)}})}
// Retargetable scalar spring for explicitly opted-in gesture components.
function spring({value=0,response=.35,damping=1,onFrame=()=>{}}={}){
 let x=value,v=0,target=value,frame=0,last=0;
 const w=2*Math.PI/Math.max(.05,response);
 const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0};
 function tick(now){const dt=last?Math.min(.032,(now-last)/1000):1/60;last=now;
 const steps=Math.max(1,Math.ceil(dt/.004)),h=dt/steps;
 for(let i=0;i<steps;i++){v+=(-w*w*(x-target)-2*damping*w*v)*h;x+=v*h}
 if(Math.abs(x-target)<.05&&Math.abs(v)<.1){x=target;v=0;stop();onFrame(x);return}
 onFrame(x);frame=requestAnimationFrame(tick)}
 return {get value(){return x},get velocity(){return v},set(next){stop();x=target=next;v=0;onFrame(x)},to(next,velocity){target=next;if(Number.isFinite(velocity))v=velocity;if(matchMedia('(prefers-reduced-motion: reduce)').matches){this.set(next);return}if(!frame)frame=requestAnimationFrame(tick)},stop};
}
window.dwInteraction={busy,success,error,feedback,confirm:confirmAction,spring};
})();

/* Shared back-control presentation. Keep original nodes, labels and handlers. */
(()=>{
'use strict';
const selector='#settings-back,#notifications-back,#split-back,#sq-bills-back,#sq-ng-back,#sqev-back-home,#dw-chat-home,#dw-polls-mobile-back,#sq-sidebar-back,.dw-mobile-section-back button,.dw-mobile-more-back,.dw-trip-directory-back,#sq-ng-workspace-back,#sqev-back-events,#dw-chat-back,#dw-people-back,.dw-standalone-back,.sq-social-back,#sq-tour-back,#dw-household-back,#dw-split-step-back,.sq-perm-close,.r-mobile-auth-back';
const style=document.createElement('style');
style.textContent=`
html body .dw-sleek-back.dw-sleek-back:not([hidden]) {
 box-sizing:border-box!important; border-radius:999px!important;
 min-height:44px!important; min-width:44px!important; width:auto!important;
 padding:0 13px!important; gap:6px!important;
 align-items:center!important; justify-content:center!important;
 border:1px solid color-mix(in srgb,currentColor 17%,transparent)!important;
 background:color-mix(in srgb,currentColor 7%,transparent)!important;
 box-shadow:none!important; font-size:14px!important; font-weight:600!important;
 line-height:1.2!important; text-decoration:none!important;
 transition:scale .16s ease,background-color .16s ease!important;
}
html body .dw-sleek-back.dw-sleek-back.dw-sleek-icon:not([hidden]){
 width:44px!important; padding:0!important; flex-shrink:0!important;
}
html body .dw-sleek-back.dw-sleek-back:hover{background:color-mix(in srgb,currentColor 13%,transparent)!important}
html body .dw-sleek-back.dw-sleek-back:active{scale:.94}
html body .dw-sleek-back.dw-sleek-back:focus-visible{outline:2px solid currentColor!important;outline-offset:3px!important}
html body .dw-sleek-back svg{width:20px!important;height:20px!important;flex-shrink:0}
html body .dw-sleek-back.dw-sleek-icon:not(:has(svg)){font-size:27px!important;font-weight:400!important}
@media(prefers-reduced-motion:reduce){html body .dw-sleek-back.dw-sleek-back{transition:none!important;scale:1!important}}
`;
document.head.append(style);
function decorate(el){
 if(!el.matches('button,a,[role="button"]'))return;
 const label=(el.getAttribute('aria-label')||'').trim();
 const content=el.textContent.trim();
 if(!el.matches(selector)&&!/^Back(?:\\s|$)/i.test(label)&&!/^←\\s*\\S/.test(content)&&!/^‹\\s*(?:Back|Chats|More)\\b/i.test(content))return;
 el.classList.add('dw-sleek-back');
 el.classList.toggle('dw-sleek-icon',!content||/^[←‹❮]$/.test(content));
}
function scan(root){
 if(root.nodeType!==1)return;
 if(root.matches('button,a,[role="button"]'))decorate(root);
 root.querySelectorAll('button,a,[role="button"]').forEach(decorate);
}
scan(document.body);
new MutationObserver(records=>{
 for(const record of records){
  if(record.type==='attributes')decorate(record.target);
  else for(const node of record.addedNodes){if(node.nodeType===1)scan(node);else if(node.parentElement?.matches('button,a,[role="button"]'))decorate(node.parentElement)}
 }
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-label']});
})();


/* Personal desktop: align with the Robotics rail and normalize secondary workspaces. */
(()=>{
const style=document.createElement('style');
style.textContent=`
@layer dwPersonalWorkspaceDec8 {
html body:not(.dw-robotics){--dw-page-bg:#0A1B2E;--dw-page-panel:#102B40;--dw-page-line:#355E72;--dw-page-ink:#F3F8FC;--dw-page-muted:#ABC6D7}
html.dw-personal-light body:not(.dw-robotics){--dw-page-bg:#F1F4F5;--dw-page-panel:#FFFFFF;--dw-page-line:#D2DEE2;--dw-page-ink:#122a39;--dw-page-muted:#526976}
@media(min-width:901px){
html body:not(.dw-robotics)>aside.sidebar{background:#0B2130!important;background-image:none!important;border-inline-end:1px solid #29495D!important;box-shadow:none!important;padding:17px 12px!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .sidebar-top-row{min-height:38px!important;margin:0 0 12px!important;padding:0 9px!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .logo-btn img.logo{width:32px!important;height:32px!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav{gap:3px!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .squareup-nav :is(button.sq-nav-link,.dw-nav-social-trigger,summary):not([hidden]){min-height:38px!important;height:auto!important;padding:8px 9px!important;gap:10px!important;border-radius:8px!important;border:0!important;background:transparent!important;color:#F3F8FC!important;font-size:13px!important;font-weight:550!important;line-height:1.3!important;box-shadow:none!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(.sq-nav-icon,svg){width:18px!important;height:18px!important;color:#ABC6D7!important;flex-shrink:0!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(button.sq-nav-link,.dw-nav-social-trigger,summary):hover{background:#173750!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(button.sq-nav-link,.dw-nav-social-trigger):is(.active,[aria-current=page]){background:#194C59!important;color:#60F1AD!important;box-shadow:inset 2px 0 #60F1AD!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(.active,[aria-current=page]) :is(.sq-nav-label,.sq-nav-icon,svg){color:#60F1AD!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .dw-rail-add{margin:4px 0 12px!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .dw-rail-add>summary{min-height:38px!important;padding:8px 10px!important;border-radius:8px!important;background:#60F1AD!important;color:#0B2130!important;font-size:13px!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav #dw-switch-robotics-web:not([hidden]){border:1px solid #355E72!important;color:#60F1AD!important;margin-top:8px!important}
html body:is(.analytics-view,.sqev-page-open,.dw-standalone-active) #dw-all-topbar{background:transparent!important;background-image:none!important;box-shadow:none!important}
html body:is(.analytics-view,.sqev-page-open,.dw-standalone-active) #dw-all-top-tabs{display:none!important}
html body:is(.analytics-view,.sqev-page-open) #dw-all-topbar #dw-all-top-tools{margin-inline-start:auto!important}
html body.analytics-view #analytics-page#analytics-page .dw-analytics-redesign{padding:24px 28px 36px!important}
html body.analytics-view #analytics-page#analytics-page .sq-analytics-header{padding:12px 180px 18px 0!important;background:transparent!important;border:0!important;box-shadow:none!important}
html body.analytics-view #analytics-page#analytics-page .sq-analytics-header h2{font-size:28px!important;line-height:1.2!important;margin:0 0 6px!important}
html body.analytics-view #analytics-page#analytics-page #analytics-stats{gap:0!important;padding:0!important;border-radius:10px!important;background:var(--dw-page-panel)!important;overflow:hidden}
html body.analytics-view #analytics-page#analytics-page #analytics-stats .analytics-stat{background:transparent!important;border:0!important;border-radius:0!important;padding:15px!important;box-shadow:none!important}
html body.analytics-view #analytics-page#analytics-page #analytics-stats .analytics-stat+.analytics-stat{border-inline-start:1px solid var(--dw-page-line)!important}
html body.analytics-view #analytics-page#analytics-page #sq-monthly-recap{padding:16px!important;border-radius:10px!important}
html body.analytics-view #analytics-page#analytics-page #sq-recap-summary{gap:10px!important;margin-top:12px!important}
html body.sqev-page-open #sqev-view{background:var(--dw-page-bg)!important;background-image:none!important;padding:24px 28px 36px!important}
html body.sqev-page-open #sqev-view .sqev-toolbar{background:transparent!important;border:0!important;box-shadow:none!important;padding:0 0 18px!important;margin:0 0 12px!important}
html body.sqev-page-open #sqev-view .sqev-toolbar h2{font-size:28px!important;margin:0 0 6px!important}
html body.sqev-page-open #sqev-view .sqev-feed{padding:18px!important;border-radius:10px!important;background:var(--dw-page-panel)!important;box-shadow:none!important}
html body:not(.dw-robotics) #sq-details-overlay.dw-desktop-standalone{background:var(--dw-page-bg)!important;background-image:none!important;color:var(--dw-page-ink)!important;padding:24px 28px 36px!important}
html body #sq-details-overlay.dw-desktop-standalone>.dw-standalone-head{display:flex!important;justify-content:flex-start!important;align-items:center!important;gap:16px!important;text-align:start!important;background:transparent!important;border:0!important;box-shadow:none!important;margin:0 auto 20px!important;padding:0!important}
html body #sq-details-overlay.dw-desktop-standalone .dw-standalone-copy{text-align:start!important;flex:1!important}
html body #sq-details-overlay.dw-desktop-standalone .dw-standalone-copy h1{font-size:28px!important;color:var(--dw-page-ink)!important;margin:0 0 5px!important}
html body #sq-details-overlay.dw-desktop-standalone .dw-standalone-copy :is(p,.dw-standalone-eyebrow){color:var(--dw-page-muted)!important}
html body #sq-details-overlay.dw-desktop-standalone .sq-details-card{background:var(--dw-page-panel)!important;color:var(--dw-page-ink)!important;border-color:var(--dw-page-line)!important;border-radius:12px!important;box-shadow:none!important}
html body #tracker-dashboard #dw-ref-home .dw-ref-lower{gap:16px!important}
html body #tracker-dashboard #dw-ref-home .dw-ref-greeting{margin-bottom:14px!important}
html body #tracker-dashboard #dw-ref-home .dw-ref-stat{min-width:0!important}
html body #tracker-dashboard #dw-ref-home .dw-ref-lower :is(.dw-ref-card,.dw-ref-recent,.dw-ref-settle){padding:16px!important;border-radius:10px!important}
}
html body:not(.dw-robotics) :is(#analytics-page,#sqev-view) :is(.sq-analytics-header,.sqev-toolbar) :is(h2,h1){color:var(--dw-page-ink)!important;-webkit-text-fill-color:currentColor!important}
html body:not(.dw-robotics) :is(#analytics-page,#sqev-view) :is(.sq-analytics-header,.sqev-toolbar) p{color:var(--dw-page-muted)!important}
}
`;
document.head.append(style);
})();


/* Personal workspace parity: keep the native controls and live data. */
(()=>{
if(document.body.classList.contains('dw-robotics'))return;
const style=document.createElement('style');
style.textContent=`
@layer dwGlobalBackTheme {
html body.dw-personal-light,html.dw-personal-light body {--p-panel:#FFFFFF;--p-soft:#E7EEF0;--p-line:#D2DEE2;--p-ink:#122a39;--p-muted:#526976;--p-accent:#17694e;--p-page:#F1F4F5}
html body:not(.dw-personal-light):not(.dw-robotics){--p-panel:#102B40;--p-soft:#173750;--p-line:#355E72;--p-ink:#F3F8FC;--p-muted:#ABC6D7;--p-accent:#60F1AD;--p-page:#0A1B2E}
html body:not(.dw-robotics) :is(#dw-ref-home,#settings-page,#analytics-page,#sqev-view,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#sq-details-overlay) :is(.settings-panel,.sq-analytics-panel,.sqev-feed,.sq-ng-card,.sq-bills-card,.sq-details-card,.dw-ref-paper,.dw-ref-settle,.dw-ref-stat,.cf-card,.friend-card){background:var(--p-panel)!important;background-image:none!important;color:var(--p-ink)!important;border:1px solid var(--p-line)!important;border-radius:10px!important;box-shadow:none!important}
html body:not(.dw-robotics) :is(#settings-page,#analytics-page,#sqev-view,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#sq-details-overlay) :is(h1,h2,h3,h4){color:var(--p-ink)!important;-webkit-text-fill-color:currentColor!important;letter-spacing:-.025em!important}
html body:not(.dw-robotics) :is(#settings-page,#analytics-page,#sqev-view,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page) :is(.settings-muted,.dw-as-subtitle,.sqev-subtitle,.sq-stat-label){color:var(--p-muted)!important;-webkit-text-fill-color:currentColor!important}
html body:not(.dw-robotics) #settings-page .settings-tab[aria-selected=true]{background:var(--p-panel)!important;border:1px solid var(--p-accent)!important;color:var(--p-ink)!important;-webkit-text-fill-color:currentColor!important}
html body:not(.dw-robotics) #settings-page .settings-tab{border-radius:8px!important}
html body:not(.dw-robotics) #settings-page :is(.settings-action,input,textarea,select){border-radius:8px!important}
html body:not(.dw-robotics) #sq-details-overlay.dw-desktop-standalone{background:var(--p-page)!important;background-image:none!important;color:var(--p-ink)!important}
@media(min-width:901px){
html body:not(.dw-robotics):not(.sq-auth-guest)>aside.sidebar{background:#0B2130!important;background-image:none!important;border-inline-end:1px solid #29495D!important;padding:12px!important;box-shadow:none!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .sidebar-top-row{display:flex!important;align-items:center!important;justify-content:space-between!important;min-height:34px!important;margin:0 0 12px!important;padding:0!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .logo-btn{display:flex!important;align-items:center!important;gap:8px!important;width:auto!important;color:#F3F8FC!important;font-size:14px!important;font-weight:700!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .logo-btn img.logo{width:28px!important;height:28px!important}
html body:not(.dw-robotics)>aside.sidebar .dw-personal-brand-label{white-space:nowrap}
html body.side-collapsed .dw-personal-brand-label,html body.side-collapsed .dw-personal-context,html body.side-collapsed .dw-personal-section-caption,html body.side-collapsed .dw-personal-account-copy{display:none!important}
html body:not(.dw-robotics)>aside.sidebar .dw-personal-collapse{border:0!important;background:transparent!important;color:#ABC6D7!important;width:29px!important;height:32px!important;padding:4px!important;border-radius:7px!important;cursor:pointer}
html body:not(.dw-robotics)>aside.sidebar .dw-personal-context{width:100%;box-sizing:border-box;display:flex;align-items:center;gap:9px;padding:9px!important;border:1px solid #355E72!important;background:#102B40!important;color:#F3F8FC!important;border-radius:8px!important;text-align:start;min-height:56px;margin:0 0 10px}
.dw-personal-context-icon{display:grid;place-items:center;width:30px;height:30px;background:#204158;color:#60F1AD;border-radius:7px;flex:none}
.dw-personal-context-copy{display:grid;gap:3px;flex:1;min-width:0}
.dw-personal-context-copy strong{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dw-personal-context-copy small{font-size:10px;color:#ABC6D7}
.dw-personal-section-caption{color:#8DAABA;font-size:10px;font-weight:650;text-transform:uppercase;letter-spacing:.07em;margin:4px 8px 2px}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav{gap:2px!important}
html body:not(.dw-robotics):not(.side-collapsed)>aside.sidebar .squareup-nav :is(button.sq-nav-link,.dw-nav-social-trigger,summary):not([hidden]){min-height:35px!important;height:auto!important;padding:7px 9px!important;gap:10px!important;border-radius:8px!important;background:transparent!important;color:#F3F8FC!important;font-size:13px!important;font-weight:550!important;box-shadow:none!important;border:0!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(.sq-nav-icon,.dw-all-nav-icon,svg){width:18px!important;height:18px!important;color:#ABC6D7!important;flex-shrink:0!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(.active,[aria-current=page]){background:#194C59!important;color:#60F1AD!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(.active,[aria-current=page]) :is(.sq-nav-label,svg){color:#60F1AD!important}
html body:not(.dw-robotics)>aside.sidebar .squareup-nav :is(button,summary):hover{background:#173750!important}
html body:not(.dw-robotics)>aside.sidebar .dw-personal-account{display:flex;align-items:center;gap:9px;border-top:1px solid #355E72;padding:12px 4px 4px;margin-top:10px;color:#F3F8FC;background:transparent;width:100%;text-align:start;cursor:pointer}
.dw-personal-account img{width:34px;height:34px;object-fit:cover;border-radius:50%}
.dw-personal-account-copy{display:grid;gap:3px;min-width:0;flex:1}
.dw-personal-account-copy strong{font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dw-personal-account-copy small{font-size:10px;color:#ABC6D7}
html body:not(.dw-robotics) .dw-rail-edge{display:none!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-greeting{background:var(--p-panel)!important;background-image:none!important;border:1px solid var(--p-line)!important;border-radius:10px!important;padding:12px 16px!important;margin:0 0 12px!important;min-height:60px!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-greeting-copy h1{color:var(--p-ink)!important;-webkit-text-fill-color:currentColor!important;font-size:23px!important;font-weight:750!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home :is(.dw-ref-greeting-date,.dw-ref-balance-line){color:var(--p-muted)!important;-webkit-text-fill-color:currentColor!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-personal-hero{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px;background:var(--p-panel);color:var(--p-ink);border:1px solid var(--p-line);border-radius:10px;margin-bottom:12px}
.dw-personal-hero h2{margin:0 0 4px;font-size:clamp(24px,2.4vw,36px);line-height:1.15;letter-spacing:-.035em;color:var(--p-ink)}
.dw-personal-hero p{margin:0;font-size:13px;color:var(--p-muted)}
.dw-personal-hero button{border:0;border-radius:8px;padding:12px 18px;background:#60F1AD;color:#0B2130;font-weight:700;cursor:pointer;white-space:nowrap}
html body:not(.dw-robotics) #tracker-dashboard.sq-tab-overview #dw-ref-home .dw-ref-stats{display:grid!important;grid-template-columns:1.55fr 1fr 1fr!important;gap:10px!important;border:0!important;background:transparent!important;overflow:visible!important}
html body:not(.dw-robotics) #tracker-dashboard.sq-tab-overview #dw-ref-home .dw-ref-stats>.dw-ref-stat{background:var(--p-panel)!important;background-image:none!important;border:1px solid var(--p-line)!important;border-radius:10px!important;padding:18px!important;box-shadow:none!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-stat-amount{color:var(--p-ink)!important;-webkit-text-fill-color:currentColor!important;font-size:28px!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home :is(.dw-ref-stat-label,.dw-ref-stat-detail){color:var(--p-muted)!important;-webkit-text-fill-color:currentColor!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-lower{gap:12px!important}
html body:not(.dw-robotics) #settings-page .settings-heading-area{margin-bottom:20px!important}
html body:not(.dw-robotics) #settings-page .settings-heading{font-size:36px!important;color:var(--p-ink)!important}
html body:not(.dw-robotics) #settings-page .settings-panel{padding:18px!important;border-radius:10px!important}
html body:not(.dw-robotics) #settings-page .settings-tab-grid{gap:12px!important}
}
@media(max-width:900px){.dw-personal-context,.dw-personal-collapse,.dw-personal-brand-label,.dw-personal-section-caption,.dw-personal-account,.dw-personal-hero{display:none!important}}
}
`;
document.head.append(style);
let queued=false;
const node=(tag,cls,txt)=>{const el=document.createElement(tag);el.className=cls;if(txt)el.textContent=txt;return el};
const svg='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h4"/></svg>';
function sync(){
queued=false;
const sidebar=document.querySelector('body>aside.sidebar'),nav=sidebar?.querySelector('.squareup-nav'),top=sidebar?.querySelector('.sidebar-top-row'),logo=top?.querySelector('.logo-btn'),picker=document.getElementById('tracker-select');
const name=picker?.selectedOptions[0]?.textContent?.trim()||'My trackers';
if(sidebar&&nav&&top&&logo){
 if(!logo.querySelector('.dw-personal-brand-label'))logo.append(node('span','dw-personal-brand-label','DoWeo'));
 if(!top.querySelector('.dw-personal-collapse')){const b=node('button','dw-personal-collapse');b.type='button';b.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-12-4 4 4 4"/></svg>';b.setAttribute('aria-label','Toggle sidebar');b.onclick=()=>document.getElementById('side-toggle')?.click();top.append(b)}
 let context=sidebar.querySelector('.dw-personal-context');
 if(!context){context=node('button','dw-personal-context');context.type='button';context.innerHTML='<span class="dw-personal-context-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/></svg></span><span class="dw-personal-context-copy"><strong></strong><small>Current tracker</small></span><span class="dw-personal-context-chevron" aria-hidden="true">⌄</span>';context.onclick=()=>{const target=document.getElementById('dw-trackers-menu')||document.getElementById('nav-trackers');target?.click()};nav.before(context);const caption=node('div','dw-personal-section-caption','Workspace');nav.before(caption)}
 if(context.querySelector('strong').textContent!==name)context.querySelector('strong').textContent=name;
 let account=sidebar.querySelector('.dw-personal-account');if(!account){account=node('button','dw-personal-account');account.type='button';account.innerHTML='<img src="/icons/icon-192.png" alt=""><span class="dw-personal-account-copy"><strong>My account</strong><small>Account settings</small></span><span aria-hidden="true">⋯</span>';account.onclick=()=>document.getElementById('nav-profile')?.click();sidebar.querySelector('.side-account')?.append(account)}

// Keep utility controls pinned below the scrollable navigation, using the
// original buttons so their event listeners and authentication state survive.

// A single presentation-only rail, insulated from legacy navigation CSS.
// Original destinations remain in place and keep their handlers.
const desktop=matchMedia('(min-width:901px)').matches;
const enabled=desktop&&!document.body.matches('.dw-robotics,.sq-auth-guest,.sq-auth-loading');
let host=sidebar.querySelector('#dw-clean-personal-rail');
if(enabled&&!host){
 host=document.createElement('div');host.id='dw-clean-personal-rail';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{display:block;position:absolute;inset:0;z-index:30;background:#111F2D;color:#F3F8FC;font:14px/1.3 Inter,system-ui,sans-serif}
 *{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer;border:0;background:none;text-align:left;min-width:0;outline-offset:2px}
 .rail{display:flex;flex-direction:column;height:100%;padding:12px;gap:4px;overflow:hidden}
 .brand{display:flex;align-items:center;justify-content:space-between;height:36px;flex:none;padding:0 7px;font-weight:600}
 .brand button{padding:5px}.context{display:flex;align-items:center;gap:9px;padding:10px;border:1px solid #355E72;border-radius:8px;background:#102B40;min-height:60px;flex:none;width:100%}
 .copy{display:flex;flex-direction:column;min-width:0;flex:1;gap:2px}.copy strong{font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.copy small{font-size:12px;color:#ABC6D7}
 .add{height:34px;flex:none;text-align:center;background:#60F1AD;color:#0A1B2E;border-radius:6px;font-weight:600}
 .caption{font-size:11px;color:#ABC6D7;padding:8px 7px 4px}
 .row{display:flex;align-items:center;gap:10px;height:36px;flex:none;width:100%;padding:0 8px;border-radius:6px;font-size:13px;white-space:nowrap}
 .row:hover{background:#192F40}.row.active{background:#1C3D42;color:#60F1AD}
 svg{width:16px;height:16px;flex:none;stroke:currentColor;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
 .space{flex:1;min-height:6px}.utility{display:flex;flex-direction:column;gap:3px;border-top:1px solid #355E72;padding-top:9px}
 .switch{border:1px solid #355E72;color:#60F1AD;margin-top:3px}.account{display:flex;align-items:center;gap:9px;min-height:58px;border-top:1px solid #355E72;margin-top:8px;padding:10px 7px 0;width:100%;flex:none}.account img{width:27px;height:27px;border-radius:50%;object-fit:cover}
 [hidden]{display:none!important}
 @media(max-height:740px){.row{height:32px}.context{min-height:50px;padding:7px}.rail{gap:2px}.account{min-height:48px}.caption{padding:5px 7px 3px}}
 @media(max-height:580px){.row{height:26px;font-size:12px}.rail{padding:7px;gap:1px}.brand{height:28px}.context{min-height:39px}.add{height:27px}.utility{padding-top:4px}.account{min-height:38px;padding-top:4px;margin-top:4px}.caption{font-size:10px}}
 /* Give the tracker selector, Add button and workspace heading distinct breathing room. */
 .context{margin-top:3px;margin-bottom:6px}
 .add{margin-bottom:5px}
 .caption{padding-top:12px;padding-bottom:6px}
 @media(max-height:740px){.context{margin-top:2px;margin-bottom:4px}.add{margin-bottom:3px}.caption{padding-top:8px;padding-bottom:4px}}
 @media(max-height:580px){.context{margin:0}.add{margin:0}.caption{padding-top:5px;padding-bottom:3px}}
 :host([data-collapsed]) .label,:host([data-collapsed]) .copy,:host([data-collapsed]) .caption,:host([data-collapsed]) .chevron{display:none}
 :host([data-collapsed]) .row,:host([data-collapsed]) .context,:host([data-collapsed]) .account{justify-content:center;padding-inline:0}
 </style><div class="rail"></div>`;
 const rail=root.querySelector('.rail');
 const paths={home:'<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/>',chat:'<path d="M20 4H4v13h4v4l5-4h7z"/>',layers:'<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',wallet:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-5 5h3"/>',users:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-3a6 6 0 0 1 12 0v3m3-10v8m-4-4h8"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',robot:'<rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3M8 12h1m6 0h1m-7 4h6"/>',collapse:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m7-12-4 4 4 4"/>'};
 const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[k]+'</svg>';
 const button=(cls,markup,action)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=markup;b.onclick=action;rail.append(b);return b;};
 const click=id=>document.getElementById(id)?.click();
 const brand=document.createElement('div');brand.className='brand';brand.innerHTML='<span class="label">DoWeo</span><button aria-label="Toggle sidebar">'+icon('collapse')+'</button>';brand.querySelector('button').onclick=()=>click('side-toggle');rail.append(brand);
 button('context',icon('layers')+'<span class="copy"><strong id="tracker-name">My trackers</strong><small>Current tracker</small></span><span class="chevron">⌄</span>',()=>click('nav-trackers'));
 // The visible sidebar owns its Add menu; never proxy to hidden legacy details.
 const addButton=button('add','+ Add',null);
 addButton.dataset.dwNativeAdd='true';addButton.setAttribute('aria-expanded','false');
 addButton.setAttribute('aria-haspopup','true');
 const addMenu=document.createElement('div');addMenu.id='dw-rail-create-menu';addMenu.hidden=true;addMenu.setAttribute('role','group');addMenu.setAttribute('aria-label','Create new');
 addButton.setAttribute('aria-controls',addMenu.id);
 const addStyle=document.createElement('style');
 addStyle.textContent='#dw-rail-create-menu{position:fixed;inset:auto;margin:0;z-index:2147483000;display:grid;gap:3px;padding:6px;width:232px;max-width:calc(100vw - 20px);border:1px solid var(--mc-line,#353642);background:var(--mc-panel,#20212d);color:var(--mc-ink,#eeedf5);border-radius:10px;box-shadow:0 12px 32px #0005;box-sizing:border-box}#dw-rail-create-menu[hidden]{display:none!important}#dw-rail-create-menu button{display:flex;align-items:center;gap:11px;width:100%;font:600 13px/1.4 Inter,system-ui,sans-serif;text-align:left;color:inherit;background:transparent;border:0;border-radius:6px;padding:10px 12px;cursor:pointer}#dw-rail-create-menu button svg{display:block;width:18px;height:18px;flex:0 0 18px;pointer-events:none;color:inherit}#dw-rail-create-menu button:hover,#dw-rail-create-menu button:focus-visible{background:var(--mc-raised,#292a36);outline:none}';
 // Place the menu in the document rather than the rail, so overflow and shadow-root styles cannot clip it.
 document.head.append(addStyle);document.body.append(addMenu);
 function closeRailAdd(restoreFocus=false){addMenu.hidden=true;addButton.setAttribute('aria-expanded','false');if(restoreFocus)addButton.focus()}
 function openRailAdd(){const rect=addButton.getBoundingClientRect();addMenu.style.left=Math.max(10,Math.min(rect.left,window.innerWidth-242))+'px';addMenu.style.top=Math.min(rect.bottom+6,Math.max(10,window.innerHeight-270))+'px';addMenu.hidden=false;addButton.setAttribute('aria-expanded','true')}
 for(const [label,id] of [['Add expense','quick-expense'],['Pay now','quick-pay-now'],['Log payment','quick-payment'],['Split bill','quick-split'],['Scan receipt','quick-receipt'],['Create tracker','tb-new']]){
  const item=document.createElement('button');item.type='button';
  const glyphs={
   'quick-expense':'<path d="M12 20l-3-2-3 2V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v8M9 7h6M9 11h4"/><circle cx="18" cy="18" r="4"/><path d="M16 18h4m-2-2v4"/>',
   'quick-pay-now':'<path d="m3 3 18 9-18 9 4-9-4-9Zm4 9h14"/>',
   'quick-payment':'<path d="M20 7V5a2 2 0 0 0-2.5-2L5 6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H5"/><path d="M17 14h.01"/>',
   'quick-split':'<path d="M12 21v-5c0-5-4-8-9-8m9 8c0-5 4-8 9-8M6 4 2 8l4 4m12-8 4 4-4 4"/>',
   'quick-receipt':'<path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M8 7h8v10l-2-1.5-2 1.5-2-1.5L8 17V7Zm2 3h4m-4 3h4"/>',
   'tb-new':'<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5"/>'
  };
  item.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+glyphs[id]+'</svg>';
  const caption=document.createElement('span');caption.textContent=label;item.append(caption);
  item.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();closeRailAdd();const target=document.getElementById(id);if(!target){alert('This action is currently unavailable.');return}if(id!=='tb-new'&&!window.sqLastOpenedTrackerDetail?.id){alert('Open a tracker first.');return}target.click()});addMenu.append(item);
 }
 addButton.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(addMenu.hidden)openRailAdd();else closeRailAdd()},true);
 document.addEventListener('pointerdown',event=>{const path=event.composedPath();if(!path.includes(addButton)&&!path.includes(addMenu))closeRailAdd()},true);
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!addMenu.hidden)closeRailAdd(true)});
 window.addEventListener('resize',()=>closeRailAdd());window.addEventListener('hashchange',()=>closeRailAdd());
 sidebar.addEventListener('scroll',()=>closeRailAdd(),{passive:true});
 const cap=document.createElement('div');cap.className='caption';cap.textContent='WORKSPACE';rail.append(cap);
 const row=(label,k,id,action)=>{const b=button('row',icon(k)+'<span class="label">'+label+'</span>',action);b.dataset.destination=id;b.title=label;b.setAttribute('aria-label',label);return b;};
 row('Overview','home','nav-home',()=>click('nav-home'));
 row('Chat','chat','nav-chat',()=>click('nav-chat'));
 row('Trackers','layers','nav-trackers',()=>click('nav-trackers'));
 row('Personal Finance','wallet','dw-personal-finance',()=>click('dw-personal-finance'));
 row('Social','users','social',()=>sidebar.querySelector('.dw-nav-social-trigger')?.click());
 const moreButton=row('More','more','more',()=>{
  const trigger=sidebar.querySelector('summary[aria-controls="dw-more-flyout"]');
  const panel=document.getElementById('dw-more-flyout');
  if(!trigger||!panel)return;
  panel.style.removeProperty('translate');
  trigger.click();
  requestAnimationFrame(()=>{
   if(!panel.getClientRects().length)return;
   const a=moreButton.getBoundingClientRect(),p=panel.getBoundingClientRect();
   if(!p.width||!p.height)return;
   const x=Math.max(8,Math.min(a.right+12,innerWidth-p.width-8));
   const y=Math.max(8,Math.min(a.top+(a.height-p.height)/2,innerHeight-p.height-8));
   panel.style.setProperty('translate',(x-p.left)+'px '+(y-p.top)+'px','important');
  });
 });
 window.addEventListener('resize',()=>document.getElementById('dw-more-flyout')?.style.removeProperty('translate'));
 const space=document.createElement('div');space.className='space';rail.append(space);
 const utility=document.createElement('div');utility.className='utility';rail.append(utility);
 utility.append(row('Settings','settings','nav-profile',()=>click('nav-profile')));
 utility.append(row('Send feedback','chat','dw-beta-launch',()=>click('dw-beta-launch')));
 const sw=row('Switch to Robotics','robot','dw-switch-robotics-web',()=>click('dw-switch-robotics-web'));sw.classList.add('switch');utility.append(sw);
 button('account','<img src="/icons/icon-192.png" alt=""><span class="copy"><strong>My account</strong><small>Account settings</small></span><span class="chevron">⋯</span>',()=>click('nav-profile'));
 sidebar.append(host);
}
if(host){
 host.hidden=!enabled;
 host.toggleAttribute('data-collapsed',document.body.classList.contains('side-collapsed'));
 const root=host.shadowRoot;
 const title=root.getElementById('tracker-name');if(title.textContent!==name)title.textContent=name;
 for(const b of root.querySelectorAll('[data-destination]')){
 const target=document.getElementById(b.dataset.destination);
 b.classList.toggle('active',!!target?.classList.contains('active'));
 if(b.dataset.destination==='dw-switch-robotics-web')b.hidden=!target||target.hidden;
 }
 const avatar=document.querySelector('#me-avatar img,#settings-avatar img');const img=root.querySelector('.account img');if(avatar?.src&&img.src!==avatar.src)img.src=avatar.src;
}

 const who=document.getElementById('dw-as-name')?.textContent?.trim();if(who&&who!=='Your profile'&&account.querySelector('strong').textContent!==who)account.querySelector('strong').textContent=who;
 const avatar=document.querySelector('#me-avatar img,#settings-avatar img');if(avatar?.src&&account.querySelector('img').src!==avatar.src)account.querySelector('img').src=avatar.src;
}
// The current tracker remains accessible from the sidebar; the overview no longer
// creates a duplicate tracker banner or duplicate Add action.
const home=document.getElementById('dw-ref-home');
if(home){
 const hero=home.querySelector('.dw-personal-hero');if(hero)hero.remove();
 const stats=home.querySelector('.dw-ref-stats');
 if(stats&&!home.querySelector('.dw-personal-finance-heading')){
  const heading=node('div','dw-personal-finance-heading');
  heading.innerHTML='<h2>Financial overview</h2><span>Current balance and personal cash flow</span>';
  stats.before(heading);
 }
}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(sync)}}
new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});document.addEventListener('click',schedule);window.addEventListener('hashchange',schedule);document.addEventListener('change',schedule);window.addEventListener('resize',schedule);schedule();
})();

/* UI_RELEASE: dw-notifications-inbox-20261210-v1. Presentation only; keep the existing inbox renderer and handlers. */
(function(){
 const style=document.createElement('style');style.id='dw-notifications-inbox-v1';
 style.textContent="@layer dwMercuryTester {\n\nhtml body.notifications-view:not(.dw-robotics) > .wrap {background:var(--mc-bg)!important;max-width:none!important;align-items:stretch!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page {--inbox-bg:var(--mc-bg);--inbox-card:var(--mc-panel);--inbox-line:var(--mc-line);--inbox-text:var(--mc-ink);--inbox-muted:var(--mc-muted);--inbox-mint:var(--mc-link);color:var(--mc-ink)!important;background-color:var(--mc-bg)!important;background-size:cover!important;background-position:center!important;border-radius:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-panel{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;color:var(--mc-ink)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page :is(h2,h3,b,strong,.dw-inbox-title-action){color:var(--mc-ink)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page :is(p,small,.note,time,.sq-inbox-group span,.dw-inbox-chevron){color:var(--mc-muted)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-smart-inbox-top{margin:0 0 18px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-smart-inbox-top h2{font-size:30px!important;font-weight:700!important;letter-spacing:-.035em!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #dw-inbox-settings{width:38px!important;height:38px!important;min-width:38px!important;background:var(--mc-panel)!important;color:var(--mc-muted)!important;border:1px solid var(--mc-line)!important;border-radius:8px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:0!important;margin:0 0 16px!important;background:var(--mc-panel)!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;overflow:hidden!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary>div{display:grid!important;grid-template-columns:20px minmax(0,1fr)!important;grid-template-rows:auto auto!important;align-content:center!important;align-items:center!important;gap:3px 10px!important;padding:12px 16px!important;min-height:68px!important;border:0!important;border-radius:0!important;background:transparent!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary>div+div{border-inline-start:1px solid var(--mc-line)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary svg{grid-row:1 / 3;width:18px!important;height:18px!important;color:var(--mc-link)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary strong{font-size:22px!important;font-weight:650!important;margin:0!important;line-height:1.1!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary small{font-size:12px!important;line-height:1.2!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest{background:var(--mc-panel)!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;margin:0 0 16px!important;box-shadow:none!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest::before{content:none!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest summary{min-height:52px!important;padding:10px 14px!important;color:var(--mc-ink)!important;gap:10px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest summary>svg{color:var(--mc-link)!important;width:20px!important;height:20px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest-copy strong{font-size:13px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest-copy small{font-size:11px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-filters{gap:6px!important;padding:0!important;border-bottom:1px solid var(--mc-line)!important;background:var(--mc-panel)!important;border-radius:10px 10px 0 0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-filters button{background:transparent!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;color:var(--mc-muted)!important;-webkit-text-fill-color:currentColor!important;padding:10px 13px!important;min-height:43px!important;font-weight:550!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-filters button[aria-pressed=true]{background:transparent!important;color:var(--mc-link)!important;border-bottom-color:var(--mc-link)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-utility{padding:0 13px!important;background:var(--mc-panel)!important;margin:0!important;border-radius:0 0 10px 10px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-utility button{color:var(--mc-muted)!important;-webkit-text-fill-color:currentColor!important;min-height:36px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-smart-inbox .sq-inbox-items{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:0!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;overflow:hidden!important;background:var(--mc-panel)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry{background:var(--mc-panel)!important;border:0!important;border-bottom:1px solid var(--mc-line)!important;border-radius:0!important;padding:14px!important;box-shadow:none!important;color:var(--mc-ink)!important;min-height:68px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry:last-child{border-bottom:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry.sq-unread-notification{background:var(--mc-raised)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry:hover{background:var(--mc-hover)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-icon{background:var(--mc-raised)!important;color:var(--mc-link)!important;border-radius:9px!important;width:36px!important;height:36px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-dot{background:var(--mc-link)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-inbox-row-actions button{background:var(--mc-raised)!important;color:var(--mc-ink)!important;border-color:var(--mc-line)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-inbox-row-actions .dw-inbox-read-action{background:transparent!important;color:var(--mc-link)!important;border:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .sq-enhanced-empty{background:var(--mc-panel)!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;color:var(--mc-ink)!important;padding:26px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .sq-enhanced-empty span{color:var(--mc-muted)!important}\n@media(min-width:901px){\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page{width:100%!important;max-width:none!important;min-height:calc(100dvh - 54px)!important;padding:30px clamp(24px,3.2vw,52px) 60px!important;margin:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-brandbar{display:none!important}\n}\n@media(max-width:600px){\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary>div{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto!important;padding:10px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary svg{display:none!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary small{font-size:10px!important}\n}\n\n}\n\nhtml body.notifications-view:not(.dw-robotics) > .wrap {background:var(--mc-bg)!important;max-width:none!important;align-items:stretch!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page {--inbox-bg:var(--mc-bg);--inbox-card:var(--mc-panel);--inbox-line:var(--mc-line);--inbox-text:var(--mc-ink);--inbox-muted:var(--mc-muted);--inbox-mint:var(--mc-link);color:var(--mc-ink)!important;background-color:var(--mc-bg)!important;background-size:cover!important;background-position:center!important;border-radius:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-panel{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;color:var(--mc-ink)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page :is(h2,h3,b,strong,.dw-inbox-title-action){color:var(--mc-ink)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page :is(p,small,.note,time,.sq-inbox-group span,.dw-inbox-chevron){color:var(--mc-muted)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-smart-inbox-top{margin:0 0 18px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-smart-inbox-top h2{font-size:30px!important;font-weight:700!important;letter-spacing:-.035em!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #dw-inbox-settings{width:38px!important;height:38px!important;min-width:38px!important;background:var(--mc-panel)!important;color:var(--mc-muted)!important;border:1px solid var(--mc-line)!important;border-radius:8px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:0!important;margin:0 0 16px!important;background:var(--mc-panel)!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;overflow:hidden!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary>div{display:grid!important;grid-template-columns:20px minmax(0,1fr)!important;grid-template-rows:auto auto!important;align-content:center!important;align-items:center!important;gap:3px 10px!important;padding:12px 16px!important;min-height:68px!important;border:0!important;border-radius:0!important;background:transparent!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary>div+div{border-inline-start:1px solid var(--mc-line)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary svg{grid-row:1 / 3;width:18px!important;height:18px!important;color:var(--mc-link)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary strong{font-size:22px!important;font-weight:650!important;margin:0!important;line-height:1.1!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary small{font-size:12px!important;line-height:1.2!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest{background:var(--mc-panel)!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;margin:0 0 16px!important;box-shadow:none!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest::before{content:none!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest summary{min-height:52px!important;padding:10px 14px!important;color:var(--mc-ink)!important;gap:10px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest summary>svg{color:var(--mc-link)!important;width:20px!important;height:20px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest-copy strong{font-size:13px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-digest-copy small{font-size:11px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-filters{gap:6px!important;padding:0!important;border-bottom:1px solid var(--mc-line)!important;background:var(--mc-panel)!important;border-radius:10px 10px 0 0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-filters button{background:transparent!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;color:var(--mc-muted)!important;-webkit-text-fill-color:currentColor!important;padding:10px 13px!important;min-height:43px!important;font-weight:550!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-filters button[aria-pressed=true]{background:transparent!important;color:var(--mc-link)!important;border-bottom-color:var(--mc-link)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-utility{padding:0 13px!important;background:var(--mc-panel)!important;margin:0!important;border-radius:0 0 10px 10px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-utility button{color:var(--mc-muted)!important;-webkit-text-fill-color:currentColor!important;min-height:36px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-smart-inbox .sq-inbox-items{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:0!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;overflow:hidden!important;background:var(--mc-panel)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry{background:var(--mc-panel)!important;border:0!important;border-bottom:1px solid var(--mc-line)!important;border-radius:0!important;padding:14px!important;box-shadow:none!important;color:var(--mc-ink)!important;min-height:68px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry:last-child{border-bottom:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry.sq-unread-notification{background:var(--mc-raised)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-smart-inbox .entry:hover{background:var(--mc-hover)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-icon{background:var(--mc-raised)!important;color:var(--mc-link)!important;border-radius:9px!important;width:36px!important;height:36px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-dot{background:var(--mc-link)!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-inbox-row-actions button{background:var(--mc-raised)!important;color:var(--mc-ink)!important;border-color:var(--mc-line)!important;-webkit-text-fill-color:currentColor!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page #notifications-list .dw-inbox-row-actions .dw-inbox-read-action{background:transparent!important;color:var(--mc-link)!important;border:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .sq-enhanced-empty{background:var(--mc-panel)!important;border:1px solid var(--mc-line)!important;border-radius:10px!important;color:var(--mc-ink)!important;padding:26px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .sq-enhanced-empty span{color:var(--mc-muted)!important}\n@media(min-width:901px){\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page{width:100%!important;max-width:none!important;min-height:calc(100dvh - 54px)!important;padding:30px clamp(24px,3.2vw,52px) 60px!important;margin:0!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-brandbar{display:none!important}\n}\n@media(max-width:600px){\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary>div{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto!important;padding:10px!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary svg{display:none!important}\nhtml body.notifications-view:not(.dw-robotics) #notifications-page#notifications-page .dw-inbox-summary small{font-size:10px!important}\n}\n";
 document.head.append(style);
})();

/* UI_RELEASE: dw-notifications-edge-to-edge-20261210-v2 */
(function(){
 const style=document.createElement('style');style.id='dw-notifications-edge-to-edge-v2';style.textContent="@layer dwWorkspaceWallpaper {\n\n@media(min-width:901px){\nhtml body.notifications-view:not(.dw-robotics):not(.sq-auth-guest):not(.sq-auth-loading)>.wrap{\n box-sizing:border-box!important;position:relative!important;inset:auto!important;transform:none!important;\n width:calc(100% - var(--ui-rail,220px))!important;max-width:none!important;min-width:0!important;\n margin:0 0 0 var(--ui-rail,220px)!important;padding:0!important;\n min-height:100dvh!important;height:auto!important;max-height:none!important;gap:0!important;\n background:var(--mc-bg)!important;border:0!important;border-radius:0!important;box-shadow:none!important;\n}\nhtml body.notifications-view[data-dw-wallpaper]:not(.dw-robotics):not(.sq-auth-guest):not(.sq-auth-loading)>.wrap{\n background-color:var(--dw-wall-base,var(--mc-bg))!important;background-image:var(--dw-wall-art,none)!important;\n background-size:var(--dw-wall-size,cover)!important;background-position:center!important;background-repeat:no-repeat!important;background-attachment:local!important;\n}\nhtml body.notifications-view:not(.dw-robotics):not(.sq-auth-guest):not(.sq-auth-loading)>.wrap>#notifications-page#notifications-page{\n box-sizing:border-box!important;position:relative!important;inset:auto!important;transform:none!important;\n display:block!important;width:100%!important;max-width:none!important;min-width:0!important;min-height:100dvh!important;\n margin:0!important;padding:calc(var(--dw-notifications-header-height,48px) + 28px) clamp(24px,3.2vw,52px) 48px!important;\n background:transparent!important;background-image:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;\n}\n}\n\n}\n\n@media(min-width:901px){\nhtml body.notifications-view:not(.dw-robotics):not(.sq-auth-guest):not(.sq-auth-loading)>.wrap{\n box-sizing:border-box!important;position:relative!important;inset:auto!important;transform:none!important;\n width:calc(100% - var(--ui-rail,220px))!important;max-width:none!important;min-width:0!important;\n margin:0 0 0 var(--ui-rail,220px)!important;padding:0!important;\n min-height:100dvh!important;height:auto!important;max-height:none!important;gap:0!important;\n background:var(--mc-bg)!important;border:0!important;border-radius:0!important;box-shadow:none!important;\n}\nhtml body.notifications-view[data-dw-wallpaper]:not(.dw-robotics):not(.sq-auth-guest):not(.sq-auth-loading)>.wrap{\n background-color:var(--dw-wall-base,var(--mc-bg))!important;background-image:var(--dw-wall-art,none)!important;\n background-size:var(--dw-wall-size,cover)!important;background-position:center!important;background-repeat:no-repeat!important;background-attachment:local!important;\n}\nhtml body.notifications-view:not(.dw-robotics):not(.sq-auth-guest):not(.sq-auth-loading)>.wrap>#notifications-page#notifications-page{\n box-sizing:border-box!important;position:relative!important;inset:auto!important;transform:none!important;\n display:block!important;width:100%!important;max-width:none!important;min-width:0!important;min-height:100dvh!important;\n margin:0!important;padding:calc(var(--dw-notifications-header-height,48px) + 28px) clamp(24px,3.2vw,52px) 48px!important;\n background:transparent!important;background-image:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;\n}\n}\n";document.head.append(style);
 const sync=()=>{const bar=document.getElementById('dw-all-topbar');if(bar&&document.body.classList.contains('notifications-view')){const rect=bar.getBoundingClientRect();if(rect.height>0)document.body.style.setProperty('--dw-notifications-header-height',Math.ceil(rect.bottom)+'px')}};
 new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});window.addEventListener('resize',sync);sync();
})();

/* UI_RELEASE: dw-notifications-viewport-20261210-v3
   Measure the actual desktop chrome. Do not depend on historical workspace gutters. */
(function(){
 const body=document.body,desktop=matchMedia('(min-width:901px)');
 const page=document.getElementById('notifications-page');
 if(!page)return;
 const original=new Map();
 function set(node,name,value){
  if(!node)return;
  if(!original.has(node))original.set(node,new Map());
  const props=original.get(node);
  if(!props.has(name))props.set(name,[node.style.getPropertyValue(name),node.style.getPropertyPriority(name),value]);
  else props.get(name)[2]=value;
  if(node.style.getPropertyValue(name)!==value||node.style.getPropertyPriority(name)!=='important')node.style.setProperty(name,value,'important');
 }
 function restore(){
  for(const [node,props] of original)for(const [name,[value,priority,last]] of props){
   if(node.style.getPropertyValue(name)!==last||node.style.getPropertyPriority(name)!=='important')continue;
   if(value)node.style.setProperty(name,value,priority);else node.style.removeProperty(name);
  }
  original.clear();
 }
 let queued=false;
 function sync(){
  queued=false;
  const rail=document.getElementById('dw-clean-personal-rail')?.shadowRoot;
  if(rail&&!rail.getElementById('dw-personal-no-favorites')){
   const s=document.createElement('style');s.id='dw-personal-no-favorites';s.textContent='.dw-lab-favorites{display:none!important}';rail.append(s);
  }
  if(!desktop.matches||!body.classList.contains('notifications-view')||body.matches('.dw-robotics,.sq-auth-guest,.sq-auth-loading')){restore();return}
  const sidebar=document.querySelector('body > aside.sidebar'),bar=document.getElementById('dw-all-topbar');
  if(!sidebar||!bar)return;
  const sb=sidebar.getBoundingClientRect(),tb=bar.getBoundingClientRect();
  const left=Math.max(0,Math.min(innerWidth-1,Math.round(sb.right))),top=Math.max(0,Math.min(innerHeight-1,Math.round(tb.bottom)));
  const wrap=page.closest('.wrap');
  for(const [name,value] of Object.entries({'transform':'none','filter':'none','perspective':'none','contain':'none','overflow':'visible','padding':'0px','margin-left':left+'px','margin-right':'0px','width':'calc(100% - '+left+'px)','max-width':'none','min-height':'100dvh'}))set(wrap,name,value);
  const wallpaper=body.hasAttribute('data-dw-wallpaper');
  for(const [name,value] of Object.entries({
   'position':'fixed','top':top+'px','left':left+'px','right':'0px','bottom':'0px','width':'auto','height':'auto','max-width':'none','max-height':'none','min-width':'0px','min-height':'0px','margin':'0px','padding':'28px clamp(24px, 3.2vw, 52px) 48px','box-sizing':'border-box','transform':'none','border':'0px','border-radius':'0px','box-shadow':'none','overflow-x':'hidden','overflow-y':'auto','background-color':wallpaper?'var(--dw-wall-base, var(--mc-bg))':'var(--mc-bg)','background-image':wallpaper?'var(--dw-wall-art, none)':'none','background-size':'var(--dw-wall-size, cover)','background-position':'center','background-repeat':'no-repeat','z-index':'20'
  }))set(page,name,value);
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 new MutationObserver(schedule).observe(body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-dw-wallpaper']});
 if(typeof ResizeObserver==='function'){const ro=new ResizeObserver(schedule);for(const n of [document.querySelector('body > aside.sidebar'),document.getElementById('dw-all-topbar')])if(n)ro.observe(n)}
 window.addEventListener('resize',schedule);window.addEventListener('hashchange',schedule);schedule();
})();


/* UI_RELEASE: sitewide-back-v2 — compact, collision-aware back control in both workspaces. */
(()=>{
'use strict';
if(document.getElementById('dw-global-back'))return;
const style=document.createElement('style');
style.id='dw-global-back-style';
style.textContent="\nhtml body #dw-global-back{--dw-back-bg:#102b40;--dw-back-ink:#f3f8fc;--dw-back-line:#355e72;position:fixed!important;right:max(var(--dw-back-right,16px),env(safe-area-inset-right,0px))!important;bottom:max(var(--dw-back-bottom,16px),env(safe-area-inset-bottom,0px))!important;left:auto!important;top:auto!important;z-index:2147483300!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:40px!important;min-width:40px!important;max-width:40px!important;height:40px!important;min-height:40px!important;max-height:40px!important;margin:0!important;padding:0!important;border:1px solid var(--dw-back-line)!important;border-radius:50%!important;background:var(--dw-back-bg)!important;background-image:none!important;color:var(--dw-back-ink)!important;-webkit-text-fill-color:var(--dw-back-ink)!important;box-shadow:0 2px 8px #0002!important;cursor:pointer!important;touch-action:manipulation;direction:ltr;transition:background-color .15s ease,border-color .15s ease!important}\nhtml.dw-personal-light body:not(.dw-robotics) #dw-global-back,html body.dw-robotics:not(.r-theme-dark) #dw-global-back{--dw-back-bg:#fff;--dw-back-ink:#173750;--dw-back-line:#c8d8e2}\nhtml body #dw-global-back[hidden]{display:none!important}\nhtml body #dw-global-back svg{width:19px!important;height:19px!important;flex:none;color:inherit!important;pointer-events:none!important}\nhtml body #dw-global-back:not(:disabled):hover{--dw-back-bg:#204158;--dw-back-ink:#fff;--dw-back-line:#60f1ad}\nhtml body #dw-global-back:focus-visible{outline:2px solid #60f1ad!important;outline-offset:3px!important}\n@media(max-width:900px){html body #dw-global-back{width:44px!important;min-width:44px!important;max-width:44px!important;height:44px!important;min-height:44px!important;max-height:44px!important}}\n@media(prefers-reduced-motion:reduce){html body #dw-global-back{transition:none!important}}\n";
document.head.append(style);
const button=document.createElement('button');
button.id='dw-global-back';button.type='button';button.hidden=true;
button.setAttribute('aria-label','Go to previous page');
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','2');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
const arrow=document.createElementNS(svg.namespaceURI,'path');arrow.setAttribute('d','M19 12H5m7-7-7 7 7 7');svg.append(arrow);
button.title='Back';button.append(svg);document.body.append(button);
const robotics=()=>document.body.classList.contains('dw-robotics');
const visible=node=>{if(!node||node.hidden||!node.getClientRects().length||node.closest('[hidden],[aria-hidden=true], [inert]'))return false;const cs=getComputedStyle(node);return cs.visibility!=='hidden'&&cs.display!=='none'&&cs.opacity!=='0'};
const find=selector=>[...document.querySelectorAll(selector)].find(visible);
function localBack(){
 if(robotics())return find('#r-app [data-dw-profile-editor-back]');
 if(document.body.classList.contains('dw-standalone-active'))return find('#sq-details-overlay .dw-standalone-back');
 if(document.body.classList.contains('dw-chats-open')&&visible(document.getElementById('dw-chat-thread')))return find('#dw-chat-back');
 return null;
}
function workspaceKind(url){return url.pathname.startsWith('/robotics')?'robotics':url.searchParams.has('roboticsChat')?'robotics-chat':url.pathname==='/'||url.pathname==='/index.html'?'personal':''}
function previousWorkspace(){
 try{
  const here=new URL(location.href);
  // Use the browser's actual previous entry when available, never leave DoWeo.
  const nav=window.navigation;
  if(nav&&typeof nav.entries==='function'&&nav.currentEntry){
   const prev=nav.entries()[nav.currentEntry.index-1];if(!prev?.url)return false;
   const url=new URL(prev.url);return url.origin===here.origin&&!!workspaceKind(url)&&workspaceKind(url)!==workspaceKind(here);
  }
  if(!document.referrer||history.length<2)return false;
  const url=new URL(document.referrer);
  return url.origin===here.origin&&!!workspaceKind(url)&&workspaceKind(url)!==workspaceKind(here);
 }catch{return false}
}
function historyApi(){return robotics()?window.dwRoboticsBackHistory:window.dwPageBackHistory}
function available(){return !!localBack()||Number(historyApi()?.depth?.()||0)>0||previousWorkspace()}
function authenticated(){
 if(robotics())return !!document.querySelector('#r-app .r-app-shell')&&!document.querySelector('#r-loading:not([hidden])');
 return !document.body.matches('.sq-auth-guest,.sq-auth-loading')&&!!document.getElementById('tracker-dashboard');
}
function blocked(){
 if(find('dialog[open],.modal-bg.open,.sq-balanced-overlay:not([hidden]),[role=dialog][aria-modal=true]:not([aria-hidden=true]):not(#sq-details-overlay),#dw-calendar-fullscreen:not([hidden]),#sq-ng-txn-overlay:not([hidden])'))return true;
 const overlay=document.getElementById('sq-details-overlay');
 return !!(overlay?.classList.contains('open')&&!document.body.classList.contains('dw-standalone-active')&&visible(overlay));
}
// Never place the control over another feature. Test the actual viewport, including
// fixed mobile navigation, inputs, action menus, media, and visible text.
const protectedSelector='button,a[href],input,textarea,select,summary,label,[role=button],[role=tab],[role=menuitem],[role=slider],[role=checkbox],[contenteditable=true],iframe,canvas,video,img:not([aria-hidden=true]),svg:not([aria-hidden=true]),[role=img]:not([aria-hidden=true]),.sq-mobile-nav,.r-mobile-nav';
const overlaps=(a,b,gap=6)=>a.left<b.right+gap&&a.right>b.left-gap&&a.top<b.bottom+gap&&a.bottom>b.top-gap;
function safePosition(){
 const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight;
 const vv=window.visualViewport;
 // When zooming or the keyboard is open, do not obscure the reduced viewport.
 if(vv&&(vv.scale>1.01||vv.height<h-120))return null;
 const mobile=matchMedia('(max-width:900px)').matches,size=mobile?44:40;
 let bottom=mobile?12:16,right=mobile?12:16;
 const dock=find('.sq-mobile-nav,.r-mobile-nav');
 if(dock){const r=dock.getBoundingClientRect();if(r.bottom>h-120&&r.top<h)bottom=Math.max(bottom,h-r.top+10)}
 // The visible dock geometry already includes its safe area.
 const rects=[];
 for(const node of document.querySelectorAll(protectedSelector)){
  if(node===button||button.contains(node))continue;
  const r=node.getBoundingClientRect();
  if(r.width&&r.height&&r.right>w-180&&r.bottom>h-bottom-180&&r.top<h&&visible(node))rects.push(r);
 }
 function textOrFeatureAt(rect){
  // Inspect the painted content below the floating control, not its own DOM.
  const seen=new Set();
  for(const dx of [3,size/2,size-3])for(const dy of [3,size/2,size-3]){
   const hit=document.elementsFromPoint(rect.left+dx,rect.top+dy).find(n=>n!==button&&!button.contains(n));
   for(let n=hit;n&&n!==document.body&&n!==document.documentElement;n=n.parentElement){
    if(seen.has(n))continue;seen.add(n);
    if(n.matches(protectedSelector))return true;
    if(n.matches('[role=menu],[role=listbox],[role=dialog],.dw-chat-thread'))return true;
    const cs=getComputedStyle(n);
    if((cs.position==='fixed'||cs.position==='sticky')&&n.getBoundingClientRect().height<180)return true;
    for(const child of n.childNodes){
     if(child.nodeType!==3||!child.textContent.trim())continue;
     const range=document.createRange();range.selectNodeContents(child);
     for(const r of range.getClientRects())if(overlaps(rect,r,4))return true;
    }
   }
  }
  return false;
 }
 // Prefer the bottom-right corner, then a nearby clear position above it.
 // If none is safe, stay hidden until the viewport/content changes.
 for(const lift of [0,52,104])for(const shift of [0,52]){
  const b=bottom+lift,r=right+shift;
  const rect={left:w-r-size,right:w-r,top:h-b-size,bottom:h-b};
  if(rect.left<8||rect.top<8||rects.some(x=>overlaps(rect,x))||textOrFeatureAt(rect))continue;
  return {bottom:b,right:r};
 }
 return null;
}
let frame=0,settleTimer=0,going=false,unlockTimer=0,scrollTimer=0,scrolling=false;
function refresh(){
 frame=0;
 const pos=authenticated()&&!blocked()&&!going&&!scrolling&&available()?safePosition():null;
 if(pos){
  const r=pos.right+'px',b=pos.bottom+'px';
  if(button.style.getPropertyValue('--dw-back-right')!==r)button.style.setProperty('--dw-back-right',r);
  if(button.style.getPropertyValue('--dw-back-bottom')!==b)button.style.setProperty('--dw-back-bottom',b);
 }
 if(button.hidden!==!pos)button.hidden=!pos;
}
function onScroll(){scrolling=true;if(!button.hidden)button.hidden=true;clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{scrolling=false;schedule()},100)}
function schedule(){if(!frame)frame=requestAnimationFrame(refresh)}
function later(){schedule();clearTimeout(settleTimer);settleTimer=setTimeout(schedule,180)}
function unlock(){going=false;clearTimeout(unlockTimer);later()}
button.addEventListener('click',event=>{
 event.preventDefault();if(going||button.hidden||!authenticated()||blocked())return;
 const local=localBack();if(local){local.click();later();return}
 const api=historyApi();
 if(Number(api?.depth?.()||0)>0&&api.back()){going=true;unlockTimer=setTimeout(unlock,650);later();return}
 if(previousWorkspace()){going=true;unlockTimer=setTimeout(unlock,1000);history.back();later()}
});
new MutationObserver(schedule).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','aria-hidden','data-page','data-section','data-dw-trip-detail']});
document.addEventListener('click',later,true);
document.addEventListener('change',later,true);
window.addEventListener('dw-back-history-change',later);
window.addEventListener('squareup:tracker-detail',later);
window.addEventListener('popstate',unlock);
window.addEventListener('hashchange',later);
window.addEventListener('pageshow',unlock);
window.addEventListener('resize',schedule);
window.addEventListener('scroll',onScroll,{capture:true,passive:true});
window.visualViewport?.addEventListener('resize',schedule);
window.visualViewport?.addEventListener('scroll',schedule);
later();
})();

/* dw-reel-glass-preview-v1 — never activates on doweo.app or production pages.dev. */
;(()=>{
 if(location.hostname!=='personal-ui-rebuild.doweo.pages.dev')return;
 if(location.pathname==='/robotics'||location.pathname.startsWith('/robotics/'))return;
 const root=document.documentElement;
 if(document.getElementById('dw-reel-glass-preview-v1'))return;
 const style=document.createElement('style');style.id='dw-reel-glass-preview-v1';
 style.textContent="/* dw-reel-glass-preview-v1: preview-only visual layer. Real controls and content stay intact. */\n@layer dwReelGlassPreview {\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading){\n --reel-base:#21172f;--reel-panel:#392941;--reel-raised:#483751;--reel-line:rgba(225,198,242,.23);--reel-ink:#faf3fc;--reel-muted:#d6c1df;--reel-accent:#f3a4d2;--reel-secondary:#b7a0ff;--reel-income:#a2eacb;--reel-spend:#f3a4d2;--reel-on:#28192f;\n --reel-glass:linear-gradient(145deg,rgba(121,84,133,.36),rgba(52,36,68,.83) 78%);\n --reel-hero:radial-gradient(ellipse at 87% 0%,rgba(225,143,195,.4),transparent 65%),linear-gradient(145deg,#654467,#382648 78%);\n --reel-scene:radial-gradient(ellipse at 76% -7%,#93617e 0%,transparent 41%),radial-gradient(ellipse at 13% 85%,#402087 0%,transparent 49%),radial-gradient(ellipse at 99% 76%,#45264c 0%,transparent 43%),linear-gradient(135deg,#1e162d,#34243c 53%,#191427);\n --reel-nav:linear-gradient(165deg,#2e1d42 0%,#21152f 45%,#3b1c76 100%);\n --reel-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 8px 24px rgba(11,6,22,.16);\n --personal-bg:var(--reel-base)!important;--personal-panel:var(--reel-panel)!important;--personal-raised:var(--reel-raised)!important;--personal-line:var(--reel-line)!important;--personal-ink:var(--reel-ink)!important;--personal-muted:var(--reel-muted)!important;--personal-accent:var(--reel-accent)!important;--personal-on-accent:var(--reel-on)!important;\n --ui-bg:var(--reel-base)!important;--ui-card:var(--reel-panel)!important;--ui-raised:var(--reel-raised)!important;--ui-line:var(--reel-line)!important;--ui-ink:var(--reel-ink)!important;--ui-muted:var(--reel-muted)!important;--ui-accent:var(--reel-accent)!important;\n --mc-bg:var(--reel-base)!important;--mc-panel:var(--reel-panel)!important;--mc-raised:var(--reel-raised)!important;--mc-line:var(--reel-line)!important;--mc-ink:var(--reel-ink)!important;--mc-muted:var(--reel-muted)!important;--mc-link:var(--reel-accent)!important;--mc-accent:var(--reel-accent)!important;--mc-on:var(--reel-on)!important;\n color:var(--reel-ink)!important;background:var(--reel-scene) fixed!important;\n}\nhtml.dw-reel-preview.dw-personal-light:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading),html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading).dw-personal-light{\n --reel-base:#f2e8f5;--reel-panel:#fff9ff;--reel-raised:#ecdff1;--reel-line:rgba(102,64,122,.22);--reel-ink:#35213f;--reel-muted:#65506f;--reel-accent:#91436f;--reel-secondary:#6940ad;--reel-income:#176b50;--reel-spend:#a33766;--reel-on:#fff;\n --reel-glass:linear-gradient(145deg,rgba(255,255,255,.86),rgba(249,237,252,.74));--reel-hero:linear-gradient(145deg,#fff8fd,#e8d7f4);--reel-scene:radial-gradient(ellipse at 78% 0%,#f3c9e0 0%,transparent 48%),radial-gradient(ellipse at 8% 93%,#d7c2f8 0%,transparent 58%),linear-gradient(145deg,#f8eff9,#e7d9f2);--reel-shadow:inset 0 1px 0 #fff,0 8px 24px #48265c12;\n}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay){--text:var(--reel-ink)!important;--muted:var(--reel-muted)!important;--text-muted:var(--reel-muted)!important;--surface-1:var(--reel-panel)!important;--surface-2:var(--reel-raised)!important;--surface-3:var(--reel-raised)!important;--border:var(--reel-line)!important;--accent:var(--reel-accent)!important;color:var(--reel-ink)!important;background-color:transparent!important;background-image:none!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(.wrap,#dw-mobile-home-layered,.dw-mh-finance-panel,.dw-ref-stats){background:transparent!important;box-shadow:none!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats){background:var(--reel-scene) fixed!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(.dw-ref-paper,.dw-ref-stat,.dw-ref-tracker-tile,.dw-personal-hero,.dw-mh-hero,.dw-mh-personal-summary,.dw-mh-tracker-tile,.dw-mh-workspace-tile,.dw-mh-card,.card,.settings-panel,.sq-analytics-panel,.sq-analytics-card,.analytics-stat,.sqev-feed,.sqev-card,.sq-ng-card,.sq-bills-card,.sq-premium-calendar,.dw-bills-upcoming,.dw-bills-stat,.dw-bills-recurring,.cf-card,.tracker-tile,.friend-card,.sq-friend-row,.sq-member-profile,.dw-poll-card,.sq-poll-card,.dw-polls-card,.dw-polls-stat,.sq-notification-group,#dw-expense-tools,#history){background:var(--reel-glass)!important;color:var(--reel-ink)!important;border:1px solid var(--reel-line)!important;border-radius:16px!important;box-shadow:var(--reel-shadow)!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(h1,h2,h3,h4,.dw-ref-stat-amount,.dw-ref-tracker-copy strong,.dw-mh-tracker-copy strong,.dw-mh-personal-stat strong,#dw-mh-amount,.settings-heading){color:var(--reel-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(.dw-ref-stat-label,.dw-ref-stat-detail,.dw-ref-greeting-date,.dw-ref-tracker-copy small,.dw-mh-tracker-copy small,.dw-mh-personal-stat small,.dw-mh-hero-title,#dw-mh-caption,.settings-muted,.dw-as-subtitle,.dw-bills-stat-label){color:var(--reel-muted)!important;-webkit-text-fill-color:currentColor!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home #dw-ref-stat-net,html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-finance-panel .dw-mh-hero{background:var(--reel-hero)!important;border:1px solid var(--reel-line)!important;box-shadow:var(--reel-shadow)!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-stats{border:0!important;gap:12px!important;overflow:visible!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-stats>.dw-ref-stat{border:1px solid var(--reel-line)!important;border-radius:16px!important;min-width:0!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home :is(.dw-ref-stat-icon,.dw-ref-settle-icon),html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-balance-icon{background:var(--reel-raised)!important;border:1px solid var(--reel-line)!important;color:var(--reel-accent)!important;border-radius:10px!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-chart-bar.dw-ref-bar-income{background:linear-gradient(0deg,#59bfa5,var(--reel-income))!important;border-radius:5px 5px 2px 2px!important;box-shadow:0 0 9px #7ae9c43b!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-chart-bar.dw-ref-bar-spending,html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-chart-bar.dw-ref-bar-spend,html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-chart-bar.dw-ref-bar-expense{background:linear-gradient(0deg,#9b6bd8,var(--reel-spend))!important;border-radius:5px 5px 2px 2px!important;box-shadow:0 0 9px #e4a0de38!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-chart-gridline{border-color:var(--reel-line)!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home :is(.dw-ref-chart-range,.dw-ref-chart-legend,.dw-ref-chart-month){color:var(--reel-muted)!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home :is(#dw-ref-settle-action),html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-actions button svg{background:var(--reel-raised)!important;border:1px solid var(--reel-line)!important;color:var(--reel-ink)!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(input:not([type=checkbox],[type=radio],[type=file],[type=range],[type=color]),select,textarea){background:var(--reel-panel)!important;border-color:var(--reel-line)!important;color:var(--reel-ink)!important;-webkit-text-fill-color:currentColor!important;border-radius:10px!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(aside.sidebar,#dw-all-topbar,.sq-mobile-nav){background:var(--reel-nav)!important;border-color:#a98bcb35!important;color:#faf3fc!important;--text:#faf3fc!important;--text-muted:#d6c1df!important;--surface-1:#352342!important;--surface-2:#483455!important;--border:#a98bcb35!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-all-topbar{background:rgba(40,27,53,.91)!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(aside.sidebar,#dw-all-topbar,.sq-mobile-nav) :is(.active,[aria-current=page],[aria-selected=true]){background:linear-gradient(110deg,#78529c,#553575)!important;color:#fff2fc!important;-webkit-text-fill-color:currentColor!important;border-radius:10px!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) aside.sidebar :is(.dw-personal-context,.dw-personal-context-icon){background:#483253!important;border-color:#a98bcb35!important;color:#f5e4ff!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) aside.sidebar .dw-rail-add>summary,html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) .sq-mobile-nav :is(.sq-mobile-add,#sq-mobile-add){background:linear-gradient(115deg,#f4add6,#bca4ff)!important;color:#291936!important;border:0!important;}\nhtml.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(button,a,input,select,textarea):focus-visible{outline:2px solid var(--reel-secondary)!important;outline-offset:3px!important;}\n@media(min-width:901px){\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-lower{gap:14px!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-stats>.dw-ref-stat{padding:18px 20px!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-ref-home .dw-ref-greeting{padding-block:8px!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-all-topbar{backdrop-filter:blur(14px);}\n}\n@media(max-width:900px){\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) .wrap>.sq-mobile-top{background:transparent!important;color:var(--reel-ink)!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-finance-panel{background:transparent!important;border:0!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-finance-panel .dw-mh-personal-summary{background:var(--reel-glass)!important;border:1px solid var(--reel-line)!important;border-radius:16px!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-finance-panel .dw-mh-personal-stat{background:transparent!important;border-color:var(--reel-line)!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-finance-panel .dw-mh-actions button span{color:var(--reel-ink)!important;-webkit-text-fill-color:currentColor!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-mobile-home-layered .dw-mh-tracker-section{background:transparent!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) .sq-mobile-nav{backdrop-filter:blur(12px);}\n}\n@media(hover:hover) and (prefers-reduced-motion:no-preference){\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(button.dw-ref-stat,button.dw-ref-tracker-tile,button.dw-mh-tracker-tile){transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease!important;}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#tracker-dashboard,#dw-ref-home,#dw-expense-workspace,#sq-bills-page,#sq-nextgen,#trackers-page,#friends-page,#dw-polls-page,#sqev-view,#settings-page,#analytics-page,#notifications-page,#dw-chats,#sq-details-overlay) :is(button.dw-ref-stat,button.dw-ref-tracker-tile,button.dw-mh-tracker-tile):hover{border-color:var(--reel-secondary)!important;box-shadow:0 8px 24px #120a2b38!important;transform:translateY(-2px);}\n}\n@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading){--reel-glass:var(--reel-panel);--reel-hero:var(--reel-panel);--reel-scene:var(--reel-base);}\n html.dw-reel-preview:not(.dw-robotics-chat-embedded) body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) :is(#dw-all-topbar,.sq-mobile-nav){backdrop-filter:none!important;}\n}\n}";
 // Important CSS layers are ordered in reverse, so insert before existing layers.
 document.head.prepend(style);root.classList.add('dw-reel-preview');
})();
