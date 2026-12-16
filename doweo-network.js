/* Shared transport. Never blindly replay an unprotected mutation. */
(function(root){
'use strict';
const pending=new Map(), active=new Set();
let refreshFlight=null, banner, bannerText, bannerAction, generation=0;
const messages={offline:'You are offline. Saved balances may be out of date.',slow:'Still connecting…',unavailable:'DoWeo cannot reach the server. Check your connection and try again.',unknown:'Save not confirmed. It may already be recorded. Retry the same operation, not a new one.',auth:'Your session expired. Sign in again to continue.'};
function show(message,action,label='Retry'){
 if(!root.document)return;
 if(!banner){
  banner=document.createElement('aside');banner.id='dw-network-status';banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');
  bannerText=document.createElement('span');bannerAction=document.createElement('button');bannerAction.type='button';
  banner.append(bannerText,bannerAction);(document.body||document.documentElement).append(banner);
 }
 bannerText.textContent=message;bannerAction.textContent=label;bannerAction.hidden=!action;bannerAction.onclick=action||null;banner.hidden=false;
}
function hide(){if(banner)banner.hidden=true}
function error(message,status=0,uncertain=false){return Object.assign(new Error(message),{status,uncertain})}
function canonical(value){if(Array.isArray(value))return value.map(canonical);if(value&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));return value}
function fingerprint(body){const rows=Array.isArray(body?.entries)?body.entries:[body];return JSON.stringify(rows.map(row=>{const {id,date,...rest}=row||{};return canonical(rest)}))}
function read(key){if(pending.has(key))return pending.get(key);try{const v=JSON.parse(sessionStorage.getItem(key)||'null');if(v)pending.set(key,v);return v}catch{return null}}
function write(key,value){try{sessionStorage.setItem(key,JSON.stringify(value))}catch{throw error('Browser storage is unavailable. Enable it before saving financial entries.',400)}pending.set(key,value)}
function clear(key){pending.delete(key);try{sessionStorage.removeItem(key)}catch{}}
async function deadline(work,ms=30000){const c=new AbortController();let timer;try{return await Promise.race([Promise.resolve().then(()=>work(c.signal)),new Promise((_,reject)=>{timer=setTimeout(()=>{c.abort();reject(error('Request timed out.',0,true))},ms)})])}finally{clearTimeout(timer)}}
async function session(client,refresh=false){
 if(refresh){if(!refreshFlight)refreshFlight=deadline(()=>client.auth.refreshSession(),12000).finally(()=>refreshFlight=null);return refreshFlight}
 return deadline(()=>client.auth.getSession(),12000);
}
async function request(client,path,method='GET',body,opts={}){
 method=String(method||'GET').toUpperCase();
 const ledger=method==='POST'&&/^trackers\/[0-9a-f-]{36}\/entries$/.test(path);
 const readOnly=method==='GET'||method==='HEAD';
 const expected=opts.userId;
 const ticket=++generation;
 let key,op,slow,wasPending=false;
 try{
  if(root.navigator?.onLine===false)throw error(messages.offline);
  let auth=await session(client);
  let current=auth.data?.session;
  if(auth.error)throw error(messages.unavailable);
  if(!current||expected&&current.user?.id!==expected)throw error(messages.auth,401);
  const owner=current.user?.id||expected;
  if(!owner)throw error(messages.auth,401);
  if(ledger){
   key='dw-pending-entry:'+owner+':'+path;
   if(active.has(key))throw error('This operation is already saving.',409);
   const signature=fingerprint(body);
   op=read(key);wasPending=!!op;
   if(op&&op.signature!==signature)throw error('A previous save is unresolved. Restore its original details and retry before creating another entry.',409,true);
   if(!op){op={id:crypto.randomUUID(),signature,body:JSON.parse(JSON.stringify(body))};write(key,op)}
   active.add(key);
  }
  slow=setTimeout(()=>{if(ticket===generation)show(messages.slow)},5000);
  const send=token=>deadline(async signal=>{
   const res=await fetch('/api/'+path,{method,signal,credentials:'same-origin',cache:'no-store',
    headers:{Authorization:'Bearer '+token,...(!readOnly&&body!=null?{'Content-Type':'application/json'}:{}),...(op?{'Idempotency-Key':op.id}:{})},
    body:readOnly||body==null?undefined:JSON.stringify(op?op.body:body)});
   const data=await res.json().catch(()=>null);
   if(!res.ok)throw error(data?.error||'Server request failed.',res.status,res.status>=500||res.status===408||res.status===429);
   if(data===null)throw error('Invalid server response.',0,true);
   return data;
  });
  let data;
  try{data=await send(current.access_token)}catch(err){
   if(err.status===401){
    auth=await session(client,true);current=auth.data?.session;
    if(auth.error||!current||current.user?.id!==owner)throw error(messages.auth,401);
    // Only reads and protected ledger writes can be retried automatically.
    if(!readOnly&&!ledger)throw error('Session refreshed. Review the previous action before trying again.',401,true);
    data=await send(current.access_token);
   }else throw err;
  }
  if(key)clear(key);
  if(ticket===generation)hide();
  return data;
 }catch(err){
  if(err.status===401){show(messages.auth,opts.signIn,'Sign in')}
  else if(ledger&&op){
   // A 4xx validation failure from the server before any commit can be corrected.
   // A 409 is deliberately retained: it could represent a conflicting operation.
   if(!wasPending&&[400,403,404,422,428].includes(err.status)&&!err.uncertain){clear(key);show(err.message)}
   else {err.uncertain=true;show(messages.unknown,()=>offerPending(client,path,opts),'Review save')}
  }else if(readOnly){show(err.status&&err.status<500?err.message:messages.unavailable,opts.retry)}
  else show(err.status&&err.status<500?err.message:'Action not confirmed. Review before retrying.');
  throw err;
 }finally{clearTimeout(slow);if(key&&op)active.delete(key)}
}
function draftKey(scope,name){return 'dw-network-draft:'+scope+':'+name}
function saveDraft(scope,name,value){if(!scope)return;try{sessionStorage.setItem(draftKey(scope,name),JSON.stringify(value))}catch{}}
function loadDraft(scope,name){if(!scope)return null;try{return JSON.parse(sessionStorage.getItem(draftKey(scope,name))||'null')}catch{return null}}
function clearDraft(scope,name){if(!scope)return;try{sessionStorage.removeItem(draftKey(scope,name))}catch{}}
function offerPending(client,path,opts={}){
 const owner=opts.userId;if(!owner)return;
 const key='dw-pending-entry:'+owner+':'+path,op=read(key);
 if(!op||active.has(key))return;
 show(messages.unknown,async()=>{
  const rows=Array.isArray(op.body.entries)?op.body.entries:[op.body];
  const summary=rows.map(x=>x.type+' · '+x.from+' → '+x.to+' · '+x.amount+' '+(x.currency||'')).join('\n');
  if(!root.confirm('Retry this exact pending save? DoWeo will reuse its original save ID.\n\n'+summary))return;
  try{
   await request(client,path,'POST',op.body,opts);
   opts.onRecovered?.();
   show('Save confirmed. Refresh to see the latest balances.',()=>location.reload(),'Refresh');
  }catch{}
 },'Review and retry');
}
root.DoWeoNetwork={request,deadline,show,hide,fingerprint,offerPending,saveDraft,loadDraft,clearDraft};
if(root.addEventListener&&root.document){
 root.addEventListener('offline',()=>show(messages.offline));
 root.addEventListener('online',()=>show('Connection restored. Refresh to check your balances.',()=>location.reload(),'Refresh'));
 root.addEventListener('error',event=>{
  const img=event.target;if(img?.tagName==='IMG'&&!img.dataset.dwFallback){img.dataset.dwFallback='true';img.removeAttribute('srcset');img.src='/icons/icon-192.png';return}
  if(event.error||img?.tagName==='SCRIPT')show('A part of DoWeo could not load. Refresh to try again.',()=>location.reload(),'Refresh');
 },true);
 root.addEventListener('unhandledrejection',()=>show('A part of DoWeo could not load. Refresh to try again.',()=>location.reload(),'Refresh'));
 if(root.navigator?.onLine===false)root.addEventListener('DOMContentLoaded',()=>show(messages.offline),{once:true});
}
})(globalThis);
