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
html.dw-personal-light body:not(.dw-robotics){--dw-page-bg:#f5f2eb;--dw-page-panel:#fcfaf6;--dw-page-line:#d5d9d1;--dw-page-ink:#122a39;--dw-page-muted:#51636b}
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
html body.dw-personal-light,html.dw-personal-light body {--p-panel:#fcfaf6;--p-soft:#efeee8;--p-line:#d5d9d1;--p-ink:#122a39;--p-muted:#51636b;--p-accent:#17694e;--p-page:#f5f2eb}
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
if(matchMedia('(min-width:901px)').matches){
 let footer=nav.querySelector('.dw-personal-utility-footer');
 if(!footer){footer=node('div','dw-personal-utility-footer');nav.append(footer);}
 const settings=document.getElementById('dw-rail-settings')||document.getElementById('nav-profile');
 const feedback=document.getElementById('dw-beta-launch'),robotics=document.getElementById('dw-switch-robotics-web');
 const items=[settings,feedback,robotics].filter(Boolean);
 if(items.some((button,i)=>footer.children[i]!==button)||footer.children.length!==items.length){
  for(const child of [...footer.children])if(!items.includes(child))nav.insertBefore(child,footer);
  for(const button of items)footer.append(button);
 }
 if(nav.lastElementChild!==footer)nav.append(footer);
}else{const footer=nav.querySelector('.dw-personal-utility-footer');if(footer){while(footer.firstChild)nav.insertBefore(footer.firstChild,footer);footer.remove();}}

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
document.addEventListener('change',schedule);window.addEventListener('resize',schedule);schedule();
})();
