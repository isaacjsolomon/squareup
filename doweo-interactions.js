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