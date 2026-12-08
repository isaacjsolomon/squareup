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
