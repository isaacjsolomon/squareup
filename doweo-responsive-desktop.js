/* Presentation only. The drawer contains the real desktop navigation. */
(()=>{'use strict';
const doc=document,body=doc.body,phone=matchMedia('(max-width:760px)'),robot=location.pathname.startsWith('/robotics/'),embedded=new URL(location.href).searchParams.get('roboticsEmbed')==='1';
if(embedded){
 // A same-origin Robotics chat iframe reveals its parent workspace wallpaper.
 // No preference is written in the iframe and no cross-account state is copied.
 try{
  if(window.parent!==window&&window.parent.location.origin===location.origin){
   const host=window.parent.document.body;
   const sync=()=>doc.documentElement.toggleAttribute('data-dw-embedded-wallpaper',host.classList.contains('r-bg-selected'));
   sync();
   const observer=new MutationObserver(sync);
   observer.observe(host,{attributes:true,attributeFilter:['class']});
   window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
  }
 }catch(_){}
 return;
}
const $=s=>doc.querySelector(s),icons={menu:'M4 6h16M4 12h16M4 18h16',home:'M3 10l9-7 9 7v10h-6v-7H9v7H3z',stack:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',plus:'M12 5v14M5 12h14',chat:'M21 11a8 8 0 0 1-8 8H9l-5 2 1.5-5A8 8 0 1 1 21 11z',search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',account:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',more:'M5 12h.01M12 12h.01M19 12h.01'};
Object.assign(icons,{expense:'M12 5v14M5 12h14',payment:'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',pay:'M3 5h18v14H3zM3 10h18M6 15h4',calculator:'M5 2h14v20H5zM8 6h8M8 11h1m3 0h1m3 0h1M8 15h1m3 0h1m3 0h1M8 19h1m3 0h5',camera:'M3 6h4l2-3h6l2 3h4v15H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',split:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M22 21v-2a4 4 0 0 0-3-4M17 3a4 4 0 0 1 0 8',close:'M6 6l12 12M18 6 6 18',chevron:'M9 5l7 7-7 7'});
const glyph=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const click=s=>{const el=$(s);if(el&&!el.disabled){el.click();return true}return false};
const robotRoute=key=>{const route=window.dwRobotPreferences?.pages?.().find(x=>x[0]===key);if(route){route[2]();return true}return false};
const search=()=>robot?click('#r-app .r-header-search'):typeof window.dwOpenGlobalSearch==='function'?(window.dwOpenGlobalSearch(),true):click('#sq-mobile-search');
const robotNav=label=>{const el=[...doc.querySelectorAll('#r-app .r-side .r-nav-item')].find(n=>[n.querySelector('span')?.textContent,n.textContent,n.getAttribute('aria-label')].some(t=>t?.trim().toLowerCase()===label.toLowerCase()));if(el){el.click();return true}return false};
const side=()=>$(robot?'#r-app .r-side':'body>aside.sidebar');let header,dock,scrim,menuBtn,createDialog,personalDrawer;
function closeDrawer(restore=false){const wasOpen=body.classList.contains('dw-phone-drawer-open');body.classList.remove('dw-phone-drawer-open');if(scrim)scrim.hidden=true;if(personalDrawer){personalDrawer.hidden=true;for(const el of side()?.children||[]){if(el.dataset.dwDrawerInert==='true'){el.inert=false;delete el.dataset.dwDrawerInert}}}for(const panel of doc.querySelectorAll('.dw-desktop-side-flyout:not([hidden]),#dw-trackers-flyout:not([hidden])'))panel.hidden=true;menuBtn?.setAttribute('aria-expanded','false');if(wasOpen&&restore)menuBtn?.focus({preventScroll:true})}
function toggleDrawer(){if(body.classList.contains('dw-phone-drawer-open')){closeDrawer();return}if(robot){const shell=$('#r-app .r-app-shell');if(shell?.classList.contains('r-sidebar-collapsed'))shell.querySelector('.r-sidebar-collapse')?.click()}else if(body.classList.contains('side-collapsed'))click('#side-toggle');body.classList.add('dw-phone-drawer-open');if(!robot){mountPersonalDrawer();refreshPersonalDrawer();personalDrawer.hidden=false;for(const el of side().children){if(el!==personalDrawer&&!el.inert){el.inert=true;el.dataset.dwDrawerInert='true'}}side().scrollTop=0;}else syncDrawerTracker();scrim.hidden=false;menuBtn.setAttribute('aria-expanded','true');requestAnimationFrame(()=>{const first=robot?side()?.querySelector('button:not([disabled]),a[href],summary'):personalDrawer?.shadowRoot?.querySelector('.brand-close');first?.focus({preventScroll:true})})}
function button(icon,label,handler,caption=false){const b=doc.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.innerHTML=glyph(icon)+(caption?'<span>'+label+'</span>':'');b.addEventListener('click',handler);return b}
function openCreate(){
 closeDrawer();if(robot){click('#r-app .r-parity-add');return}
 if(!createDialog){createDialog=doc.createElement('dialog');createDialog.id='dw-phone-create-dialog';createDialog.setAttribute('aria-label','Create');body.append(createDialog)}
 createDialog.replaceChildren();const head=doc.createElement('div');head.className='dw-create-heading';const title=doc.createElement('h2');title.textContent='Create';const close=button('close','Close',()=>createDialog.close());close.className='dw-create-close';close.autofocus=true;head.append(title,close);createDialog.append(head);
 for(const [label,target,icon] of [['Create tracker','#tb-new','stack'],['Add expense','#quick-expense','expense'],['Log payment','#quick-payment','payment'],['Pay now','#quick-pay-now','pay'],['Quick split calculator','#sq-quick-calc-launch','calculator'],['Scan receipt','#quick-receipt','camera'],['Split a bill','#quick-split','split']]){
  const node=$(target);if(!node)continue;const item=button(icon,label,()=>{createDialog.close();if(target!=='#tb-new'&&body.matches('.dw-chats-open,.settings-view,.trackers-view,.analytics-view,.notifications-view,.friends-view,.about-view,.sq-finance-open,.sq-bills-open,.sqev-page-open,.dw-polls-open'))click('#nav-home');if(['#quick-receipt','#quick-split','#quick-expense','#quick-payment','#quick-pay-now'].includes(target)&&typeof window.dwOpenExpenseTool==='function')window.dwOpenExpenseTool(target.slice(1));else click(target)},true);item.disabled=!!node.disabled;item.className='dw-create-row';item.dataset.createAction=icon;item.insertAdjacentHTML('beforeend',glyph('chevron'));createDialog.append(item)
 }
 if(!createDialog.open)createDialog.showModal()
}
Object.assign(icons,{
 calendar:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18',
 tasks:'M4 3h16v18H4zM8 12l3 3 6-7',
 coins:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 6v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 chart:'M4 20v-8m8 8V4m8 16V8', target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-4 0h4v4',
 trend:'M3 18l7-7 4 4 7-9m-6 0h6v6',file:'M5 2h10l4 4v16H5zM9 11h6M9 15h6M14 2v5h5',
 burn:'M12 2c2 6-5 7-3 12-3-1-3-4-3-4C-2 24 23 27 20 11c-1-4-3-5-3-5s1 4-2 5c1-5-3-9-3-9Z'
});
function workspaceTab(key){
 closeDrawer();
 if(!click('#dw-all-top-tabs [data-dw-all-tab="'+key+'"]')){
  click('#nav-home');click('#tracker-dashboard [data-sq-tab="'+key+'"]');
 }
 requestAnimationFrame(queue);
}
function mount(){
 if(header)return;
 header=doc.createElement('header');header.id='dw-phone-header';
 menuBtn=button('menu','Open menu',toggleDrawer);menuBtn.setAttribute('aria-expanded','false');
 menuBtn.className='dw-phone-brand';
 menuBtn.innerHTML='<img alt="" src="/images/logo.png"><span>DoWeo<small>'+(robot?'Robotics':'Personal')+'</small></span>';
 const searchButton=button('search','Search',()=>{closeDrawer();search()}),bellButton=button('bell','Notifications',()=>{closeDrawer();robot?robotRoute('notifications'):click('#notifications-toggle')}),accountButton=button('account','Account',()=>{closeDrawer();if(robot&&typeof window.dwRobotPreferences?.openPhoneAccount==='function')window.dwRobotPreferences.openPhoneAccount(accountButton);else if(!robot&&!$('#dw-profile-popover'))click('#nav-profile');else if(robot)robotRoute('settings')});searchButton.dataset.phoneAction='search';bellButton.dataset.phoneAction='notifications';accountButton.dataset.phoneAction='account';accountButton.setAttribute('aria-haspopup','dialog');accountButton.setAttribute('aria-expanded','false');const dot=doc.createElement('span');dot.className='dw-phone-notification-dot';dot.hidden=true;dot.setAttribute('aria-hidden','true');bellButton.append(dot);
 const add=button('plus','Create actions',openCreate);add.className='dw-phone-create';
 header.append(menuBtn);if(robot)header.append(add);header.append(searchButton,bellButton,accountButton);
 dock=doc.createElement('nav');dock.id='dw-phone-dock';dock.setAttribute('aria-label','Mobile navigation');
 const destinations=robot?[
  ['overview','home','Home',()=>robotRoute('overview')],
  ['primary','coins','Finance',()=>robotRoute('budgets')],
  ['tasks','tasks','Tasks',()=>robotRoute('tasks')],
  ['members','split','Team',()=>robotRoute('members')]
 ]:[
  ['overview','home','Overview',()=>workspaceTab('overview')],
  ['trackers','stack','Trackers',()=>click('#nav-trackers')],
  ['create','plus','Create',openCreate],
  ['chat','chat','Chat',()=>click('#nav-chat')]
 ];
 for(const [key,icon,label,run] of [...destinations,['more',robot?'more':'grid','More',toggleDrawer]]){
  const item=button(icon,label,()=>{if(key!=='more')closeDrawer();run()},key!=='create');
  if(key==='create')item.classList.add('dw-phone-create');
  item.dataset.destination=key;dock.append(item);
 }
 scrim=doc.createElement('button');scrim.type='button';scrim.id='dw-phone-drawer-scrim';scrim.hidden=true;scrim.setAttribute('aria-label','Close menu');scrim.addEventListener('click',()=>closeDrawer(true));body.append(header,dock,scrim)
}

let avatarObserver=null,avatarSource=null,moneyObserver=null,amountsObserved=null,moneyFrame=0;
function updateHeader(){
 if(!header||!phone.matches)return;
 const dst=header.querySelector('[data-phone-action=account]'),bell=header.querySelector('.dw-phone-notification-dot');
 const original=robot?$('#r-app .r-account-tool .r-person-avatar'):$('#me-avatar');
 if(avatarSource!==original){avatarObserver?.disconnect();avatarSource=original;if(original){avatarObserver=new MutationObserver(queue);avatarObserver.observe(original,{attributes:true,attributeFilter:['style','class','src'],childList:true,subtree:true,characterData:true})}}
 const photo=robot?original?.querySelector('img'):null;
 const bg=!robot&&original?getComputedStyle(original).backgroundImage:'none';
 const name=robot?original?.textContent?.trim():$('#dw-all-top-tools .dw-all-avatar-text')?.textContent?.trim()||$('#who')?.textContent?.trim()?.split(/\s+/).slice(0,2).map(s=>s[0]).join('');
 if(dst){
  const face=dst.querySelector('.dw-phone-avatar');
  const image=photo?.getAttribute('src')||'';
  if(image||bg&&bg!=='none'||name){
   const next=face||doc.createElement('span');next.className='dw-phone-avatar';next.setAttribute('aria-hidden','true');
   if(image){if(next.dataset.photo!==image){const copy=photo.cloneNode(true);copy.alt='';copy.style.cssText='width:100%;height:100%;object-fit:cover;display:block';next.replaceChildren(copy);next.dataset.photo=image}next.style.backgroundImage='none'}
   else{if(next.textContent!==(bg&&bg!=='none'?'':String(name||'').slice(0,2).toUpperCase()))next.textContent=bg&&bg!=='none'?'':String(name||'').slice(0,2).toUpperCase();next.style.backgroundImage=bg&&bg!=='none'?bg:'none';delete next.dataset.photo}
   if(!face)dst.append(next);dst.classList.add('dw-phone-has-avatar')
  }else{face?.remove();dst.classList.remove('dw-phone-has-avatar')}
 }
 if(bell){const source=robot?$('#r-app .r-reel-notifications'):$('#notifications-count');const count=robot?source?.querySelector('.r-notification-count,.r-notification-dot,.r-bell-count,.r-notification-badge,[data-count]'):source;bell.hidden=!(count&&!count.hidden&&((Number(count.textContent?.trim())>0)||count.classList.contains('r-notification-dot')||Number(count.dataset.count)>0))}
}
function fitMoney(){
 moneyFrame=0;if(robot||!phone.matches||!body.classList.contains('dw-phone-ready'))return;
 const root=$('#dw-ref-home .dw-ref-stats');if(!root)return;
 if(amountsObserved!==root){moneyObserver?.disconnect();amountsObserved=root;moneyObserver=new ResizeObserver(queueMoney);moneyObserver.observe(root);for(const n of root.querySelectorAll('.dw-ref-stat'))moneyObserver.observe(n);new MutationObserver(queueMoney).observe(root,{childList:true,subtree:true,characterData:true})}
 const ctx=doc.createElement('canvas').getContext('2d');if(!ctx)return;
 for(const n of root.querySelectorAll('.dw-ref-stat-amount')){const w=n.getBoundingClientRect().width;if(w<10)continue;const font=getComputedStyle(n),max=n.closest('#dw-ref-stat-net')?34:15;ctx.font='650 '+max+'px '+font.fontFamily;const measured=ctx.measureText(n.textContent.trim()).width;const size=Math.max(10,Math.min(max,Math.floor(max*(w-2)/Math.max(1,measured))));const value=size+'px';if(n.style.getPropertyValue('--dw-money-font')!==value)n.style.setProperty('--dw-money-font',value)}
}
function queueMoney(){if(!moneyFrame)moneyFrame=requestAnimationFrame(fitMoney)}

let currentPhoneRoute='',memberWatcher=null,memberContainer=null;
let chromeAnchors=null,wallpaperObserver=null;
function syncWallpaper(){
 if(robot||!phone.matches)return;
 const art=$('#backdrop');if(!art)return;
 const image=art.style.backgroundImage;
 const fallback=body.matches('.dw-personal-light,[data-personal-theme=light]')||doc.documentElement.classList.contains('dw-personal-light')?'none':'linear-gradient(155deg,#021b29,#01131e)';
 const value=image&&image!=='none'?image:fallback;
 if(body.style.getPropertyValue('--dw-phone-wallpaper')!==value)body.style.setProperty('--dw-phone-wallpaper',value);
 if(!wallpaperObserver){wallpaperObserver=new MutationObserver(syncWallpaper);wallpaperObserver.observe(art,{attributes:true,attributeFilter:['style','class']})}
}
function flowChrome(ready){
 if(robot||!header)return;
 const tabs=$('#dw-all-topbar');
 if(!ready){
  if(chromeAnchors){for(const [node,anchor] of chromeAnchors){if(anchor.parentNode)anchor.after(node);anchor.remove()}chromeAnchors=null}
  return;
 }
 if(!tabs)return;
 if(!chromeAnchors){chromeAnchors=[header,tabs].map(node=>{const marker=doc.createComment('phone-chrome-origin');node.before(marker);return [node,marker]});body.prepend(header,tabs)}
 syncWallpaper()
}

function layoutMembers(){
 const box=$('#sq-tracker-profiles');if(!box)return;
 if(memberContainer!==box){memberWatcher?.disconnect();memberContainer=box;memberWatcher=new MutationObserver(queue);memberWatcher.observe(box,{childList:true,subtree:true})}
 const root=box.querySelector('dw-desktop-members')?.shadowRoot;if(!root||root.getElementById('dw-phone-member-layout'))return;
 const style=doc.createElement('style');style.id='dw-phone-member-layout';style.textContent=`@media(max-width:760px){
 .head{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:12px!important;margin:0 0 14px!important}
 .head h2{font-size:25px!important;line-height:1.2!important}.head p{font-size:13px!important}
 .controls{display:flex!important;flex-wrap:wrap!important;gap:8px!important;width:100%!important;min-width:0!important}
 .search{flex:1 1 140px!important;width:auto!important;min-width:0!important}.invite{flex:0 1 auto!important;padding:0 12px!important}
 .row:not(.labels){display:grid!important;grid-template-columns:minmax(0,1fr) 86px 36px!important;grid-template-rows:auto auto!important;gap:7px 8px!important;padding:12px!important;min-width:0!important}
 .row.labels{display:none!important}.identity{grid-area:1/1!important;gap:8px!important;min-width:0!important}
 .avatar{width:34px!important;height:34px!important;flex:0 0 34px!important;aspect-ratio:1!important;border-radius:50%!important;overflow:hidden!important}.avatar img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}.name{font-size:14px!important;overflow-wrap:anywhere!important}.table,.row:not(.labels){background:var(--dw-phone-panel,var(--mc-panel))!important;color:var(--dw-phone-ink,var(--mc-ink))!important}.email{overflow-wrap:anywhere!important;white-space:normal!important}
 .email{grid-area:2/1/3/4!important;padding-left:42px!important;font-size:12px!important;min-width:0!important;color:var(--mc-muted)!important}
 .row:not(.labels)>div:nth-child(3){grid-area:1/2!important;min-width:0!important}.row:not(.labels)>div:nth-child(4){grid-area:1/3!important}
 .role{font-size:12px!important;width:100%!important;padding:7px 4px!important}.more{min-height:40px!important;width:36px!important}
 }`;root.append(style)
}
// The spaces workspace is a body-level overlay in the desktop app. On
// phones place it next to the shared header instead of below dormant overlays.
let phoneSpaceAnchor=null,phoneSpaceNode=null;
function placePhoneSpace(active){
 const n=$('#sq-nextgen');
 if(!active){
  if(phoneSpaceAnchor?.parentNode&&phoneSpaceNode)phoneSpaceAnchor.after(phoneSpaceNode);
  phoneSpaceAnchor?.remove();phoneSpaceAnchor=null;phoneSpaceNode=null;return;
 }
 if(!n||n.hidden)return;
 if(!phoneSpaceAnchor){phoneSpaceAnchor=doc.createComment('phone-space-origin');n.before(phoneSpaceAnchor);phoneSpaceNode=n}
 const tabs=$('#dw-all-topbar');
 if(tabs?.parentNode===body&&tabs.nextElementSibling!==n)tabs.after(n);
}

/* UI_RELEASE: approved mobile sidebar — one isolated presentation, original actions. */
function mountPersonalDrawer(){
 if(robot||personalDrawer)return;
 const sidebar=side();if(!sidebar)return;
 const host=doc.createElement('div');host.id='dw-phone-personal-drawer';host.hidden=true;personalDrawer=host;
 host.style.cssText='position:absolute!important;inset:0!important;z-index:2147483000!important;display:block;width:100%;height:100%;max-height:100%;overflow:hidden;box-sizing:border-box';
 const root=host.attachShadow({mode:'open'});
 const paths={...icons,wallet:'M3 6h18v12H3zM3 10h18',calendar:'M3 6h18v15H3zM3 10h18M7 3v6M17 3v6',analytics:'M3 3v18h18M7 16v-5m5 5V7m5 9V4',users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M19 8v6m-3-3h6',gear:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 2h4l1 3 3 1 3-1 2 4-2 2v2l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-2L1 9l2-4 3 1 3-1z',robot:'M4 8h16v12H4zM12 8V3m-2 0h4M8 12h1m6 0h1m-7 4h6',bolt:'M13 2 4 14h7l-1 8 10-12h-7z',chevron:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',close:'M6 6l12 12M18 6 6 18'};
 const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
 root.innerHTML=`<style>
 :host{--drawer-bg:var(--dw-phone-bg,#0a1b2e);--drawer-panel:var(--dw-phone-panel,#102b40);--drawer-text:var(--dw-phone-ink,#f3f8fc);--drawer-muted:var(--dw-phone-muted,#abc6d7);--drawer-line:var(--dw-phone-line,#355e72);--drawer-accent:var(--mc-link,var(--dw-phone-accent,#75d8cd));--drawer-action:var(--mc-accent,var(--drawer-accent));--drawer-on:var(--mc-on,var(--dw-phone-on,#092b30));--drawer-selected:color-mix(in srgb,var(--drawer-accent) 19%,var(--drawer-bg));color:var(--drawer-text);font:14px/1.3 Inter,system-ui,sans-serif;background:var(--drawer-bg);color-scheme:inherit}
 :host([data-theme=dark]){--drawer-bg:var(--dw-slate-drawer,#29394d);--drawer-panel:var(--dw-slate-panel,#35455b);--drawer-text:var(--dw-slate-ink,#f5f8fc);--drawer-muted:var(--dw-slate-muted,#c0cddd);--drawer-line:var(--dw-slate-line,#52657b);--drawer-selected:var(--dw-slate-selected,#4a6077);color-scheme:dark} :host([data-theme=light]){--drawer-bg:var(--dw-slate-drawer,#e6eef6);--drawer-panel:var(--dw-slate-panel,#f0f5fa);--drawer-text:var(--dw-slate-ink,#172b42);--drawer-muted:var(--dw-slate-muted,#465e76);--drawer-line:var(--dw-slate-line,#bdcddd);--drawer-selected:var(--dw-slate-selected,#d0e0ef);color-scheme:light} :host([hidden]){display:none!important}*{box-sizing:border-box}button,select{font:inherit;color:inherit;min-width:0}button{cursor:pointer;border:0;background:none;text-align:left;padding:0}button:focus-visible,select:focus-visible{outline:2px solid var(--drawer-accent);outline-offset:-2px}svg{width:20px;height:20px;flex:none;display:block} [hidden]{display:none!important}
 .drawer{display:flex;flex-direction:column;height:100%;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 14px);gap:9px;scrollbar-width:thin;background:var(--drawer-bg)}
 .brand{display:flex;align-items:center;gap:9px;min-height:52px;flex:none;padding:0 4px;font-size:25px;font-weight:740;letter-spacing:-.025em}.brand img{width:30px;height:30px;object-fit:contain}.brand-close{margin-left:auto;width:44px;height:44px;display:grid;place-items:center;color:var(--drawer-muted);border-radius:8px}
 .tracker{display:grid;grid-template-columns:24px minmax(0,1fr) 18px;align-items:center;gap:9px;position:relative;min-height:56px;padding:7px 11px;border:1px solid var(--drawer-line);border-radius:10px;background:var(--drawer-panel);flex:none}.tracker>svg:first-child{color:var(--drawer-accent);width:23px;height:23px}.tracker>svg:last-child{width:17px;height:17px}.tracker-copy{display:grid;gap:2px;min-width:0}.tracker-name{font-size:15px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tracker small,.account small{color:var(--drawer-muted);font-size:12px;font-weight:450}.tracker select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.tracker:focus-within{outline:2px solid var(--drawer-accent)}
 .add{display:flex;justify-content:center;align-items:center;gap:6px;min-height:44px;flex:none;width:100%;background:var(--drawer-action);color:var(--drawer-on);border-radius:10px;font-size:15px;font-weight:700}.add svg{width:19px;height:19px}
 .groups{display:grid;gap:13px;flex:none}.group{display:grid;gap:2px}.section-title{display:flex;align-items:center;gap:9px;margin:4px 3px 4px;color:var(--drawer-muted);font-size:11px;font-weight:650;text-transform:uppercase;letter-spacing:.045em;min-height:19px}.section-title svg{width:17px;height:17px}.section-title:after{content:"";height:1px;flex:1;background:var(--drawer-line);opacity:.72}
 .row{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:46px;padding:9px 12px;border-radius:10px;font-size:14px;font-weight:570;line-height:1.2;flex:none;background:var(--drawer-panel)}.row svg{width:19px;height:19px}.row .label{flex:1;min-width:0;overflow-wrap:anywhere}.row .chev{width:16px;height:16px;color:var(--drawer-muted)}.row[aria-current=page]{background:var(--drawer-selected);font-weight:650;color:var(--drawer-text)}.row[aria-current=page]>svg:first-child{color:var(--drawer-accent)}.row[aria-current=page]:after{content:"";position:absolute;right:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--drawer-accent)}.row:active,.brand-close:active{background:var(--drawer-selected)}
 .subgroup{padding-left:15px;display:grid;gap:1px}.subgroup .row{font-size:13px;padding-left:10px}.row[aria-expanded=true]>.chev{transform:rotate(180deg)}
 .switch{border:1px solid var(--drawer-accent);color:var(--drawer-accent);justify-content:center;font-weight:650;margin-top:6px}.switch .label{flex:initial}.account{display:flex;align-items:center;gap:9px;width:100%;min-height:62px;flex:none;padding:8px 10px;background:var(--drawer-panel);border:1px solid color-mix(in srgb,var(--drawer-line) 70%,transparent);border-radius:11px;margin-top:4px}.account img{width:39px;height:39px;border-radius:10px;object-fit:cover;background:var(--drawer-bg);padding:4px}.account-copy{flex:1;min-width:0;display:grid;gap:2px}.account strong{font-size:14px;font-weight:650}.account>svg{width:17px;height:17px;color:var(--drawer-muted)} .account{margin-top:auto} .switch{margin-bottom:3px}
 @media(max-height:750px){.drawer{gap:7px;padding-top:calc(env(safe-area-inset-top,0px) + 8px)}.groups{gap:5px}.section-title{margin:2px 3px}.account{margin-top:0}.brand{min-height:40px}.tracker{min-height:52px}}
 </style><div class="drawer" role="navigation" aria-label="Mobile workspace navigation"></div>`;
 const panel=root.querySelector('.drawer');
 const mk=(tag,cls,html)=>{const el=doc.createElement(tag);el.className=cls;if(html)el.innerHTML=html;return el;};
 const brand=mk('div','brand','<img src="/images/logo.png" alt=""><span>DoWeo</span><button type="button" class="brand-close" aria-label="Close navigation menu">'+icon('close')+'</button>');brand.querySelector('button').onclick=()=>closeDrawer(true);panel.append(brand);
 const tracker=mk('label','tracker',icon('stack')+'<span class="tracker-copy"><strong class="tracker-name">My trackers</strong><small>Current tracker</small></span><select aria-label="Current tracker"></select>'+icon('chevron'));panel.append(tracker);
 const picker=tracker.querySelector('select');picker.onchange=async()=>{const value=picker.value;if(!value)return;const original=$('#tracker-select');closeDrawer();click('#nav-home');if(typeof window.sqOpenTrackerForWeo==='function'){try{await window.sqOpenTrackerForWeo(value);click('#nav-home');return}catch(_){}}if(original){original.value=value;original.dispatchEvent(new Event('change',{bubbles:true}));}};
 const add=mk('button','add',icon('plus')+'<span>Add</span>');add.type='button';add.onclick=openCreate;panel.append(add);
 const groups=mk('div','groups');panel.append(groups);
 const go=(selector,after)=>{closeDrawer();if(after)after();else click(selector);};
 const section=(label,key)=>{const g=mk('section','group');const title=mk('div','section-title',icon(key)+'<span>'+label+'</span>');g.append(title);groups.append(g);return g;};
 const row=(g,label,key,dest,action)=>{const b=mk('button','row',icon(key)+'<span class="label">'+label+'</span>');b.type='button';b.dataset.route=dest;b.onclick=action;g.append(b);return b;};
 const submenu=(g,label,key,dest,items)=>{const b=row(g,label,key,dest,()=>{const open=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',String(open));sub.hidden=!open;});b.setAttribute('aria-expanded','false');b.insertAdjacentHTML('beforeend',icon('chevron'));b.lastElementChild.classList.add('chev');const sub=mk('div','subgroup');sub.hidden=true;g.append(sub);for(const [name,i,route,action] of items)row(sub,name,i,route,action);return b;};
 const workspace=section('Workspace','stack');
 row(workspace,'Overview','home','overview',()=>go('#nav-home'));
 row(workspace,'Expenses','wallet','expenses',()=>go(null,()=>{click('#nav-home');click('#dw-all-top-tabs [data-dw-all-tab="expenses"]')||click('#tracker-dashboard [data-sq-tab="expenses"]');}));
 row(workspace,'Bills','calendar','bills',()=>go(null,()=>{click('#nav-home');click('#dw-all-top-tabs [data-dw-all-tab="bills"]')||click('#sq-bills-open');}));
 row(workspace,'Trackers','stack','trackers',()=>go('#nav-trackers'));
 row(workspace,'Analytics','analytics','analytics',()=>go('#nav-analytics'));
 row(workspace,'My Wallet','wallet','wallet',()=>go('#nav-cashflow'));
 const utilities=section('Utilities','bolt');
 row(utilities,'Chat','chat','chat',()=>go('#nav-chat'));
 row(utilities,'Events','calendar','events',()=>go('#sqev-nav'));
 submenu(utilities,'Social','users','social',[
 ['Friends','users','friends',()=>go('#nav-friends')],
 ['Polls','analytics','polls',()=>go(null,()=>{click('#nav-home');if(typeof window.dwOpenPollsPage==='function')window.dwOpenPollsPage();else click('#nav-group-polls');})],
 ['Members','users','members',()=>go(null,()=>{click('#nav-home');click('#dw-all-top-tabs [data-dw-all-tab="members"]')||click('#tracker-dashboard [data-sq-tab="members"]');})]
 ]);
 submenu(utilities,'More','more','more',[
 ['Trips','stack','trip',()=>go(null,()=>{click('#nav-home');window.squareUpOpenFinanceHub?.('trip');})],
 ['Households','home','household',()=>go(null,()=>{click('#nav-home');window.squareUpOpenFinanceHub?.('home');})],
 ['Help Center','chat','help',()=>go('#nav-help-center')],
 ['About','more','about',()=>go('#nav-about')],
 ['Privacy and Terms','gear','legal',()=>go('#nav-privacy-terms')]
 ]);
 const account=section('Account','account');
 row(account,'Settings','gear','settings',()=>go('#nav-profile'));
 row(account,'Send feedback','chat','feedback',()=>go(null,()=>{click('#dw-beta-launch')||click('#dw-beta-more-action');}));
 const sw=row(account,'Switch to Robotics','robot','robotics',()=>go('#dw-switch-robotics-web'));sw.classList.add('switch');
 const profile=mk('button','account','<img src="/icons/icon-192.png" alt=""><span class="account-copy"><strong>My account</strong><small>Account settings</small></span>'+icon('right'));profile.type='button';profile.onclick=()=>go('#nav-profile');panel.append(profile);
 sidebar.append(host);
}
function refreshPersonalDrawer(){
 if(!personalDrawer)return;const root=personalDrawer.shadowRoot,source=$('#tracker-select'),picker=root.querySelector('select');personalDrawer.dataset.theme=body.classList.contains('dw-personal-light')||doc.documentElement.classList.contains('dw-personal-light')?'light':'dark';
 const options=Array.from(source?.options||[]),selected=source?.value||'';
 const signature=JSON.stringify(options.map(o=>[o.value,o.textContent]));if(picker.dataset.signature!==signature){picker.replaceChildren(...options.map(o=>new Option(o.textContent,o.value)));picker.dataset.signature=signature;}picker.disabled=!options.length;if(selected)picker.value=selected;
 const title=root.querySelector('.tracker-name'),name=source?.selectedOptions?.[0]?.textContent?.trim()||'My trackers';if(title.textContent!==name)title.textContent=name;
 const switcher=$('#dw-switch-robotics-web');root.querySelector('.switch').hidden=!switcher||switcher.hidden;
 const feedback=$('#dw-beta-launch')||$('#dw-beta-more-action');root.querySelector('[data-route=feedback]').hidden=!feedback||feedback.hidden||feedback.disabled;
 const tab=$('#tracker-dashboard')?.className.match(/sq-tab-(overview|expenses|members)/)?.[1]||'overview';
 const route=body.matches('.dw-chats-open,.chat-view')?'chat':body.matches('.sq-finance-open')&&['trip','home'].includes($('#sq-nextgen')?.dataset.section)?'trackers':body.matches('.sq-bills-open')?'bills':body.matches('.trackers-view')?'trackers':body.matches('.analytics-view')?'analytics':body.matches('.sqev-page-open')?'events':body.matches('.friends-view,.dw-polls-open')?'social':body.matches('.settings-view')?'settings':body.matches('.sq-help-view,.about-view')?'more':tab;
 for(const b of root.querySelectorAll('.row')){if(b.dataset.route===route)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
}

function ensureDrawerClose(){const sidebar=side();if(!sidebar)return;if(!robot){mountPersonalDrawer();if(body.classList.contains('dw-phone-drawer-open'))refreshPersonalDrawer();return;}if(sidebar.querySelector('.dw-phone-drawer-close'))return;const close=doc.createElement('button');close.type='button';close.className='dw-phone-drawer-close';close.setAttribute('aria-label','Close navigation menu');close.innerHTML='<span>Menu</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';close.addEventListener('click',()=>closeDrawer(true));sidebar.prepend(close);
 }
function syncDrawerTracker(){if(robot)return;const select=$('#dw-phone-current-tracker'),source=$('#tracker-select');if(!select)return;const options=Array.from(source?.options||[]);select.replaceChildren(...options.map(o=>new Option(o.textContent,o.value,o.defaultSelected,o.selected)));select.disabled=!options.length;if(source)select.value=source.value;}
let chatPlacement=null;
function placePhoneChat(active){if(robot)return;const pane=$('#dw-chats'),legal=$('.sq-legal-footer');if(active&&pane&&header){if(!chatPlacement){const nodes=[pane,legal].filter(Boolean);chatPlacement=nodes.map(node=>{const mark=doc.createComment('phone-chat-origin');node.before(mark);return [node,mark]});header.after(pane);if(legal)pane.after(legal);}}else if(chatPlacement){for(const [node,mark] of chatPlacement){if(mark.parentNode)mark.after(node);mark.remove()}chatPlacement=null;}}
function routePhone(){
 if(robot){const page=$('#r-app main[data-page]')?.dataset.page||'overview';if(currentPhoneRoute&&currentPhoneRoute!==page)window.scrollTo(0,0);currentPhoneRoute=page;return page}
 const route=body.matches('.dw-chats-open,.chat-view')?'chat':body.matches('.settings-view,.analytics-view,.notifications-view,.friends-view,.about-view,.sqev-page-open,.dw-polls-open,.split-view,.sq-help-view')?'other':body.classList.contains('sq-finance-open')?'finance':body.classList.contains('sq-bills-open')?'bills':body.classList.contains('trackers-view')?'trackers':'workspace';
 const tab=$('#tracker-dashboard')?.className.match(/sq-tab-(overview|expenses|members)/)?.[1]||'overview';
 const key=route==='workspace'?route+':'+tab:route==='finance'?route+':'+($('#sq-nextgen')?.dataset.section||''):route==='other'?route+':'+[...body.classList].filter(c=>/^(settings-view|analytics-view|notifications-view|friends-view|about-view|sqev-page-open|dw-polls-open|split-view|sq-help-view)$/.test(c)).join(','):route;
 if(body.dataset.phoneRoute!==route)body.dataset.phoneRoute=route;
 body.toggleAttribute('data-phone-workspace-tabs',(route==='workspace'&&tab!=='overview')||route==='bills');
 if(currentPhoneRoute&&currentPhoneRoute!==key){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))}currentPhoneRoute=key;
 if(route==='finance'){const n=$('#sq-nextgen');if(n&&!n.hidden){for(const prop of ['position','inset','height','z-index','transform'])if(n.style.getPropertyPriority(prop)==='important')n.style.removeProperty(prop);if(body.style.overflow==='hidden')body.style.removeProperty('overflow')}}
 placePhoneSpace(route==='finance');placePhoneChat(route==='chat');
 if(route==='chat'&&header&&dock){const top=Math.max(0,Math.round(header.getBoundingClientRect().bottom+8));const bottom=Math.max(0,Math.round(innerHeight-dock.getBoundingClientRect().top+8));body.style.setProperty('--personal-chat-top',top+'px');if(!body.classList.contains('dw-phone-keyboard')&&dock.getClientRects().length)body.style.setProperty('--personal-chat-bottom',bottom+'px');}
 if(route==='workspace'&&tab==='members')layoutMembers();
 return route;
}
// Mobile summaries reuse the loaded ledger, permissions and original page actions.
const node=(tag,cls='',label)=>{
 const n=doc.createElement(tag);n.className=cls;
 if(label!=null)n.textContent=label;
 return n;
};
const action=(cls,run,label)=>{
 const n=node('button',cls,label);n.type='button';n.onclick=run;return n;
};
const monthKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const cents=n=>Number.isFinite(Number(n))?Math.round(Number(n)*100):0;
const sum=(rows,kind)=>rows.reduce((v,r)=>v+(r.kind===kind?cents(r.amount):0),0);
const format=(currency='USD')=>{
 const f=new Intl.NumberFormat(undefined,{style:'currency',currency,currencyDisplay:'narrowSymbol'});
 return n=>n==null?'—':f.format(n/100);
};
function heading(title,icon){
 const cap=node('div','fp-head');cap.innerHTML=glyph(icon);
 cap.append(node('strong','',title));return cap;
}
function period(options,value,run){
 const select=node('select','fp-period');select.setAttribute('aria-label','Chart period');
 for(const [label,id] of options)select.add(new Option(label,id));
 select.value=String(value);select.onchange=()=>run(Number(select.value));return select;
}
function weeklySpending(rows,month){
 const values=Array(4).fill(0);
 for(const row of rows){
  const date=String(row.occurred_on||'');
  if(row.kind!=='expense'||date.slice(0,7)!==month)continue;
  const day=Number(date.slice(8,10));if(day>=1&&day<=31)values[Math.min(3,Math.floor((day-1)/7))]+=cents(row.amount);
 }
 return values;
}
function monthRange(count,now=new Date()){
 return Array.from({length:count},(_,i)=>new Date(now.getFullYear(),now.getMonth()+1-count+i,1));
}
function plot(points,money,line=false){
 const chart=node('div','fp-plot');chart.setAttribute('role','img');
 chart.setAttribute('aria-label',points.map(([k,v])=>k+' '+money(v)).join(', '));
 const values=points.map(p=>p[1]),low=Math.min(0,...values),high=Math.max(0,...values);
 const step=high===low?100:Math.max(1,Math.ceil((high-low)/3)),max=low+step*3;
 const y=v=>100*(max-v)/(max-low);
 const axis=node('div','fp-axis'),area=node('div','fp-area'),labels=node('div','fp-labels');
 const compact=new Intl.NumberFormat(undefined,{notation:'compact',maximumFractionDigits:1});
 for(let i=0;i<4;i++)axis.append(node('span','',step<100?((max-i*step)/100).toFixed(2):compact.format((max-i*step)/100)));
 for(const [label,value] of points){
  labels.append(node('span','',label));
  if(!line){const bar=node('i','fp-bar');bar.style.height=(100-y(value))+'%';bar.title=money(value);area.append(bar)}
 }
 if(line){
  const xy=values.map((v,i)=>[300*(i+.5)/values.length,y(v)]);
  const path=xy.map(([x,h])=>x+','+h).join(' ');
  area.innerHTML='<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fp-fill" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".52"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#fp-fill)" points="'+xy[0][0]+',100 '+path+' '+xy.at(-1)[0]+',100"/><polyline points="'+path+'" stroke="currentColor" stroke-width="2.5" vector-effect="non-scaling-stroke" fill="none"/>'+xy.map(([x,h])=>'<circle fill="currentColor" cx="'+x+'" cy="'+h+'" r="4"/>').join('')+'</svg>';
 }
 chart.append(axis,area,labels);return chart;
}
function metric(label,icon,value,detail,run,cls=''){
 const tile=action('fp-box fp-metric '+cls,run);
 tile.append(heading(label,icon),node('strong','fp-value',value),node('small','',detail));return tile;
}
function rowsCard(title,rows,open,empty){
 const card=node('section','fp-box fp-recent'),head=heading(title,'payment');
 head.append(action('fp-link',open,'View all →'));card.append(head);
 if(!rows.length)card.append(node('p','fp-empty',empty));
 for(const item of rows){
  const row=action('fp-row',item.run||open),left=node('span'),right=node('span');
  const mark=node('i','fp-mark');mark.innerHTML=glyph(item.icon);
  const date=new Date(String(item.date||'').slice(0,10)+'T12:00:00');
  left.append(node('strong','',item.title),node('small','',item.note));
  right.append(node('strong',item.plus?'fp-positive':'',item.amount),node('small','',isNaN(date)?'':date.toLocaleDateString(undefined,{month:'short',day:'numeric'})));
  row.append(mark,left,right);card.append(row);
 }
 return card;
}
let dashboard=null,range=6,offset=0;
function clearDashboard(){
 if(!dashboard)return;
 dashboard.host.remove();dashboard.flow?.remove();dashboard=null;
}
function openBudgets(){
 const pane=$('#dw-planning-pane'),launch=$('#dw-planning-launch');
 if(!pane||!launch){click('#nav-cashflow');return}
 const dialog=node('dialog','fp-dialog'),marker=doc.createComment('planning');
 pane.before(marker);dialog.setAttribute('aria-label','Monthly budgets');dialog.append(pane);body.append(dialog);
 const close=$('#dw-plan-close'),exit=()=>dialog.close();
 close.addEventListener('click',exit,{once:true});
 dialog.onclose=()=>{
  close.removeEventListener('click',exit);pane.hidden=true;launch.setAttribute('aria-pressed','false');
  marker.replaceWith(pane);dialog.remove();if(dashboard&&!robot)loadBudget(dashboard);
 };
 $('#dw-plan-month').value=monthKey(new Date());
 // Select the month before opening. The normal launcher populates the
 // shared goals tracker list and then refreshes the selected tab once.
 pane.hidden=true;$('#dw-plan-budget-tab').click();launch.click();dialog.showModal();
}
async function loadBudget(state){
 const month=monthKey(new Date()),money=format(),target=state.budget;
 try{
  const data=await window.squareUpApi('finance-plus/budgets?month='+month);
  if(state!==dashboard||target!==state.budget||state.owner!==window.dwSearchAccess?.snapshot?.()?.userId)return;
  if(!Array.isArray(data?.budgets))throw Error('Budget unavailable');
  const limit=data.budgets.reduce((v,b)=>v+cents(b.limit_amount),0);
  const spent=data.budgets.reduce((v,b)=>v+cents(b.spent),0);
  const value=state.budget.querySelector('.fp-value'),note=state.budget.querySelector('small');
  target.querySelector('progress')?.remove();
  value.textContent=limit?money(spent):'Set budget';
  if(limit){
   value.append(node('span','',' / '+money(limit)));
   const meter=node('progress');meter.max=limit;meter.value=spent;note.before(meter);
   note.textContent=Math.round(100*spent/limit)+'% used';
  }else note.textContent='Monthly categories';
 }catch{if(state!==dashboard||target!==state.budget)return;state.budget.querySelector('.fp-value').textContent='View budget';state.budget.querySelector('small').textContent='Tap to load'}
}
function personalSummary(state,rows,snapshot){
 const {host,flow}=state,money=format(),loaded=Array.isArray(rows),wallet=()=>click('#nav-cashflow');
 const items=loaded?rows.filter(r=>r&&['expense','income'].includes(r.kind)&&Number(r.amount)>=0):[];
 flow.querySelector('strong').textContent=loaded?money(sum(items,'income')-sum(items,'expense')):'—';
 const group=node('div','fp-personal'),spending=node('section','fp-box fp-spending');
 function draw(){
  const selected=monthRange(2)[1-offset],head=heading('Spending','chart');
  head.append(period([['This month',0],['Last month',1]],offset,n=>{offset=n;draw()}));
  const values=weeklySpending(items,monthKey(selected)),total=values.reduce((a,b)=>a+b,0);
  spending.replaceChildren(head,action('fp-value',wallet,loaded?money(total):'—'));
  if(total)spending.append(plot(values.map((v,i)=>['W'+(i+1),v]),money));
  else spending.append(node('p','fp-empty',loaded?'No spending recorded':rows===false?'Wallet unavailable':'Loading wallet…'));
 }
 draw();
 const budget=metric('Budget','target','—','This month',openBudgets);
 const count=snapshot.trackers?.length||0;
 const accounts=metric('Accounts','pay',count+' tracker'+(count===1?'':'s'),'Shared balances',()=>click('#nav-trackers'));
 group.append(spending,budget,accounts);
 const recent=items.slice().sort((a,b)=>String(b.occurred_on).localeCompare(String(a.occurred_on))).slice(0,3).map(r=>({
  title:r.description||r.category||(r.kind==='income'?'Income':'Expense'),note:r.category||'',date:r.occurred_on,
  amount:(r.kind==='income'?'+':'−')+money(cents(r.amount)),plus:r.kind==='income',icon:r.kind==='income'?'coins':'pay'
 }));
 host.replaceChildren(group,rowsCard('Recent transactions',recent,wallet,loaded?'No wallet transactions yet':rows===false?'Open your wallet to retry.':'Loading…'));
 state.budget=budget;if(rows!==null)loadBudget(state);
}
function teamSeries(rows,dates){
 const net=dates.map(()=>0),expenses=dates.map(()=>0),keys=dates.map(monthKey);
 for(const r of rows){
  const i=keys.indexOf(String(r.date||'').slice(0,7));if(i<0)continue;
  if(r.kind==='funding'&&r.status==='received')net[i]+=cents(r.amount);
  if(r.kind==='purchase'||r.kind==='request'&&r.status==='completed'){net[i]-=cents(r.amount);expenses[i]+=cents(r.amount)}
 }
 return {net,expenses};
}
function teamSummary(host,data){
 const {rows,stats:s,dues,go}=data,money=format(data.currency),cash=cents(s.funding)-cents(s.spent);
 const months=monthRange(7),{net,expenses}=teamSeries(rows,months);
 const burn=Math.round(expenses.slice(-4,-1).reduce((a,b)=>a+b,0)/3);
 const pledged=rows.filter(r=>r.kind==='funding'&&r.status==='pledged');
 const payable=rows.filter(r=>r.kind==='reimbursement'&&r.status==='approved');
 const amount=items=>items.reduce((v,r)=>v+cents(r.amount),0);
 const group=node('div','fp-team'),funding=()=>go('budgets');
 group.append(
  metric('Cash position','pay',money(cash),dues?'Funding less expenses':data.loading?'Updating dues…':'Dues excluded',funding,'fp-feature'),
  metric('Runway','calendar',burn?(Math.max(0,cash)/burn).toFixed(1)+' mo':'—',burn?'At current spend':'No recent spend',funding),
  metric('Revenue','trend',money(cents(s.funding)),'Received',()=>go('sponsors')),
  metric('Expenses','payment',money(cents(s.spent)),'Season',()=>go('purchases')),
  metric('Burn rate','burn',money(burn),'3 mo avg',()=>go('reports')),
  metric('Receivable','file',money(amount(pledged)),pledged.length+' pledged',()=>go('sponsors')),
  metric('Payable','pay',money(amount(payable)),payable.length+' approved refunds',()=>go('reimbursements'))
 );
 const chart=node('section','fp-box fp-line');
 function draw(){
  const head=heading('Cash flow','chart');
  head.append(period([['Last 6 months',6],['Last 3 months',3]],range,n=>{range=n;draw()}));
  const points=months.map((date,i)=>[date.toLocaleDateString(undefined,{month:'short'}),net[i]]).slice(-range);
  chart.replaceChildren(head,plot(points,money,true),node('small','','Monthly funding less expenses · excludes dues'));
 }
 draw();
 const routes={funding:'sponsors',purchase:'purchases',request:'approvals',reimbursement:'reimbursements'};
 const activity=rows.slice(0,3).map(r=>({
  title:r.title||r.kind,note:[r.kind,r.status].join(' · '),date:r.date,amount:money(cents(r.amount)),
  plus:r.kind==='funding'&&r.status==='received',icon:r.kind==='funding'?'coins':'file',run:()=>go(routes[r.kind])
 }));
 host.replaceChildren(group,chart,rowsCard('Recent activity',activity,()=>go('reports'),'No financial activity yet'));
}
// Personal tasks stay on the current device. Robotics records use the existing
// versioned team document store, including folder access and write permissions.
function phoneSheet(title,extraClass=''){
 closeDrawer();
 const d=node('dialog','fp-sheet'+(extraClass?' '+extraClass:'')),head=node('header'),main=node('div','fp-body');
 head.append(node('h2','',title),action('fp-close',()=>d.close(),'Close'));
 d.append(head,main);d.setAttribute('aria-label',title);body.append(d);
 d.onclose=()=>d.remove();d.showModal();return {d,main};
}
function fieldFor(form,label,type,value='',required=true){
 const wrap=node('label','',label),input=node('input');input.type=type;input.required=required;
 input.value=value;input.maxLength=120;
 if(type==='number'){input.min=0;input.max=999999;input.step=1;input.inputMode='numeric'}
 wrap.append(input);form.append(wrap);return input;
}
function tabsFor(items,current,run){
 const bar=node('div','fp-tabs');
 for(const label of items){
  const b=action('',()=>run(label),label);b.setAttribute('aria-pressed',String(current===label));bar.append(b);
 }
 return bar;
}
function personalTasks(){
 const owner=window.dwSearchAccess?.snapshot?.()?.userId;if(!owner)return;
 const key='doweo:'+owner+':phone-tasks-v1',{d,main}=phoneSheet('Tasks');
 const status=node('p','fp-note');status.setAttribute('role','status');
 const read=()=>JSON.parse(localStorage.getItem(key)||'[]');
 function save(fn){
  if(owner!==window.dwSearchAccess?.snapshot?.()?.userId){d.close();return}
  try{const all=read();fn(all);localStorage.setItem(key,JSON.stringify(all));draw()}
  catch{status.textContent='Unable to save. Check device storage and try again.'}
 }
 let tab='My tasks';
 function draw(){
  main.replaceChildren(tabsFor(['My tasks','Completed'],tab,t=>{tab=t;draw()}),node('p','fp-note','Saved on this device for this account.'),status);
  let list;try{list=read()}catch{status.textContent='Unable to open tasks on this device.';return}
  const form=node('form'),title=fieldFor(form,'Task','text'),date=fieldFor(form,'Due date','date','',false);
  if(tab==='My tasks'){
   const submit=node('button','fp-save','Add task');submit.type='submit';form.append(submit);
   form.onsubmit=e=>{e.preventDefault();if(!title.value.trim())return;save(all=>all.push({id:crypto.randomUUID(),title:title.value.trim(),due:date.value,done:false}))};
   main.append(form);
  }
  const today=new Date(),tomorrow=new Date();tomorrow.setDate(today.getDate()+1);
  const day=d=>monthKey(d)+'-'+String(d.getDate()).padStart(2,'0');
  let section='';
  for(const task of list.filter(t=>t.done===(tab==='Completed')).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'))){
   const group=!task.due?'No date':task.due<day(today)?'Overdue':task.due===day(today)?'Today':task.due===day(tomorrow)?'Tomorrow':'Later';
   if(group!==section){section=group;main.append(node('h3','',group))}
   const row=action('fp-item',()=>save(all=>{const item=all.find(t=>t.id===task.id);if(item)item.done=!task.done}));
   row.append(node('strong','',(task.done?'☑ ':'☐ ')+task.title),node('small','',task.due||''));
   row.setAttribute('aria-pressed',String(task.done));main.append(row);
  }
  if(!section)main.append(node('p','fp-note',tab==='Completed'?'No completed tasks.':'No open tasks.'));
 }
 draw();
}
function teamTools(projects){
 const store=window.dwRobotPreferences?.phoneDocuments?.();if(!store)return;
 const open=doc.querySelector('dialog.fp-scouting[open]');if(open)return;
 const {d,main}=phoneSheet(projects?'Robot projects':'Scouting',projects?'':'fp-scouting');
 d.dataset.teamId=store.teamId;d.dataset.ownerId=store.ownerId;
 const folder=projects?'Robot projects':'Scouting',kind=projects?'robot':'match';
 const status=node('p','fp-note','Loading…');status.setAttribute('role','status');main.append(status);
 let items=[],tab='Matches';
 function draw(){
  main.replaceChildren();
  if(!projects)main.append(tabsFor(['Matches','Teams','Analytics'],tab,t=>{tab=t;draw()}));
  if(store.editable)main.append(action('fp-save',()=>edit(),projects?'+ New project':'+ Log match'));
  main.append(node('p','fp-note','Team documents · '+folder+(store.editable?'':' · Managers can add records')));
  if(!items.length){main.append(node('p','fp-note','No records yet.'));return}
  if(!projects&&tab!=='Matches'){
   const groups=new Map();
   for(const {entry} of items){
    const key=tab==='Teams'?entry.team:'All matches';
    if(!groups.has(key))groups.set(key,[]);groups.get(key).push(entry);
   }
   for(const [key,rows] of groups){
    const box=node('section','fp-item'),wins=rows.filter(r=>r.score>r.other).length;
    box.append(node('strong','',tab==='Teams'?'Team '+key:key),node('small','',rows.length+' matches · '+wins+' wins · '+Math.round(wins/rows.length*100)+'% won'));
    const avg=k=>(rows.reduce((v,r)=>v+r[k],0)/rows.length).toFixed(1);
    box.append(node('p','','Average score '+avg('score')),node('small','','Auto '+avg('auto')+' · Teleop '+avg('teleop')+' · Endgame '+avg('endgame')));
    main.append(box);
   }
   return;
  }
  for(const item of items){
   const r=item.entry,box=node('section','fp-item');box.append(node('strong','',r.name));
   if(projects)box.append(node('small','',r.stage));
   else box.append(node('p','','#'+r.team+'  '+r.score+' – '+r.other+'  #'+r.opponent),node('small','','Auto '+r.auto+' · Teleop '+r.teleop+' · Endgame '+r.endgame));
   if(r.notes)box.append(node('p','',r.notes));
   if(store.editable)box.append(action('fp-edit',()=>edit(item),'Edit'));
   main.append(box);
  }
 }
 function edit(item){
  const old=item?.entry||{},form=node('form'),name=fieldFor(form,projects?'Project name':'Match','text',old.name);
  const fields={};
  if(projects){
   const stage=node('select');stage.setAttribute('aria-label','Project status');
   for(const v of ['Planned','In progress','Active','Retired'])stage.add(new Option(v,v));
   stage.value=old.stage||'Planned';form.append(stage);fields.stage=stage;
  }else{
   for(const [key,label] of Object.entries({team:'Team number',opponent:'Opponent number',score:'Alliance score',other:'Opponent score',auto:'Auto',teleop:'Teleop',endgame:'Endgame'})){
    const input=fieldFor(form,label,'number',old[key]??'');if(['team','opponent'].includes(key))input.min=1;
    fields[key]=input;
   }
  }
  const notes=fieldFor(form,'Notes','text',old.notes,false);notes.maxLength=500;
  const submit=node('button','fp-save','Save to team documents');submit.type='submit';
  const cancel=action('',draw,'Cancel');status.textContent='';
  form.append(status,submit,cancel);main.replaceChildren(form);name.focus();
  form.onsubmit=async ev=>{
   ev.preventDefault();if(submit.disabled||!name.value.trim())return;
   const data={type:'doweo-'+kind+'-v1',name:name.value.trim(),notes:notes.value.trim()};
   for(const [k,input] of Object.entries(fields))data[k]=projects?input.value:Number(input.value);
   const json=JSON.stringify(data),title=projects?data.name:data.name+' · #'+data.team+' vs #'+data.opponent;
   submit.disabled=cancel.disabled=true;status.textContent='Saving…';
   try{
    const oldDoc=item?.record;
    await store.save({...(oldDoc?{id:oldDoc.id,expected_updated_at:oldDoc.updated_at}:{}),title,
     data:{folder:oldDoc?.data.folder||folder,category:'engineering',notes:json},
     attachment:{name:kind+'.json',base64:btoa(String.fromCharCode(...new TextEncoder().encode(json)))}});
    if(d.open){tab='Matches';await load()}
   }catch(err){status.textContent=err.message;submit.disabled=cancel.disabled=false}
  };
 }
 async function load(){
  try{
   const records=await store.list();if(!d.open)return;
   items=[];
   for(const record of records){
    if(record.data?.file?.name!==kind+'.json')continue;
    try{
     const entry=JSON.parse(record.data.notes);
     if(entry?.type!=='doweo-'+kind+'-v1'||typeof entry.name!=='string'||typeof entry.notes!=='string')continue;
     if(projects?typeof entry.stage!=='string':!['team','opponent','auto','teleop','endgame','score','other'].every(k=>Number.isSafeInteger(entry[k])&&entry[k]>=0))continue;
     items.push({entry,record});
    }catch{}
   }
   draw();
  }catch(err){status.textContent=err.message;main.replaceChildren(status,action('fp-save',load,'Retry'))}
 }
 load();
}

if(robot)window.dwOpenRoboticsScouting=()=>teamTools(false);

function syncDashboard(route,force=false){
 if(robot){
  const source=$('#r-app main[data-page=overview] .r-wide-metrics');
  if(!source?.phoneFinance){clearDashboard();return}
  if(!force&&dashboard?.source===source)return;
  const data=source.phoneFinance();if(!data)return;
  clearDashboard();const host=node('div','fp-dashboard');teamSummary(host,data);
  source.before(host);dashboard={host,source};return;
 }
 const root=$('#dw-ref-home'),stats=root?.querySelector('.dw-ref-stats');
 const snapshot=window.dwSearchAccess?.snapshot?.();
 if(!stats||!snapshot?.userId||!root.phoneFinance){clearDashboard();return}
 if(route!=='workspace'||!$('#tracker-dashboard.sq-tab-overview'))return;
 if(dashboard?.owner!==snapshot.userId||dashboard?.source!==root){
  clearDashboard();
  const host=node('div','fp-dashboard'),flow=action('dw-ref-stat fp-flow',()=>click('#nav-cashflow'));
  flow.title='All-time personal cash flow';
  flow.append(node('span','dw-ref-stat-label','Cash flow'),node('strong','dw-ref-stat-amount','—'));
  stats.append(flow);stats.after(host);dashboard={host,flow,source:root,owner:snapshot.userId};
  root.refreshPhoneFinance?.();
 }
 const rows=root.phoneFinance(),count=snapshot.trackers?.length||0;
 if(dashboard.rows===rows&&dashboard.count===count)return;
 dashboard.rows=rows;dashboard.count=count;
 personalSummary(dashboard,rows,snapshot);
}
doc.addEventListener('doweo:wallet-ready',()=>{if(phone.matches&&body.classList.contains('dw-phone-ready'))syncDashboard(routePhone(),true)});

// Personal-only native overview: render the live outstanding balances in the
// existing balance card. Never synthesize balances or modify tracker records.
let nativeBalanceObserver,nativeBalanceSources=[],nativeCardRoot,nativeCardObserver;
let nativeOwner='',nativeKey='',nativeRequested=0,nativeRows=new Map(),nativeSeq=0;
function nativeTrackerBalances(root){
 const snapshot=window.dwSearchAccess?.snapshot?.(),owner=snapshot?.userId||'';
 if(owner!==nativeOwner){nativeOwner=owner;nativeKey='';nativeRows.clear();nativeSeq++;nativeRequested=0;}
 if(!owner)return;
 const tiles=[...root.querySelectorAll('#dw-ref-trackers [data-tracker-id]')];
 if(!tiles.length)return;
 const selected=String(snapshot.active?.id||window.sqLastOpenedTrackerDetail?.id||'');
 for(const tile of tiles){
  const id=tile.dataset.trackerId,copy=tile.querySelector('.dw-ref-tracker-copy');if(!copy)continue;
  let amount=copy.querySelector('.dw-native-tracker-balance,.dw-mc-tracker-balance');
  if(!amount){amount=node('span','dw-native-tracker-balance');copy.insertBefore(amount,copy.querySelector('small'));}
  let value=id===selected?$('#sq-clean-net')?.textContent?.trim():nativeRows.get(id);
  if(!value)value='—';
  if(amount.textContent!==value)amount.textContent=value;
  const tone=/^[-−]/.test(value)?'negative':/^\+/.test(value)?'positive':'neutral';if(amount.dataset.tone!==tone)amount.dataset.tone=tone;
 }
 const visibleIds=tiles.slice(0,6).map(t=>t.dataset.trackerId);
 const records=(snapshot.trackers||[]).filter(t=>visibleIds.includes(String(t.id))&&String(t.id)!==selected);
 const key=owner+'|'+records.map(t=>t.id).join('|');
 if(!records.length||typeof window.sqTrackerSnapshots!=='function'||(key===nativeKey&&Date.now()-nativeRequested<60000))return;
 nativeKey=key;nativeRequested=Date.now();const seq=++nativeSeq;
 window.sqTrackerSnapshots(records).then(details=>{
  if(seq!==nativeSeq||owner!==window.dwSearchAccess?.snapshot?.()?.userId||!Array.isArray(details))return;
  details.forEach((d,i)=>{
   if(!d||d.loadError||!Array.isArray(d.members)||!Array.isArray(d.entries))return;
   const me=d.members.find(m=>m.isYou);if(!me)return;let balance=0;
   for(const e of d.entries){
    if(e.paymentStatus&&e.paymentStatus!=='confirmed'||!['debt','payment'].includes(e.type))continue;
    const n=Number(e.amount);if(!Number.isFinite(n)||n<0)continue;
    const a=d.members.find(m=>(m.ledgerName||m.name)===e.from),b=d.members.find(m=>(m.ledgerName||m.name)===e.to);
    if(a&&b)balance+=Math.round(n*100)*((b.id===me.id?1:0)-(a.id===me.id?1:0))*(e.type==='payment'?-1:1);
   }
   try{nativeRows.set(String(records[i].id),(balance>0?'+':'')+format(d.currency)(balance))}catch(_){}
  });if(root.isConnected&&phone.matches)nativeTrackerBalances(root);
 }).catch(()=>{});
}

function syncNativePersonalOverview(active){
 const label=menuBtn?.querySelector('span');
 if(label){
  const title=label.firstChild,subtitle=label.querySelector('small');
  const next=active==='overview'?'Overview':'DoWeo',sub=active==='overview'?'DoWeo':'Personal';
  if(title?.nodeType===3&&title.textContent!==next)title.textContent=next;
  if(subtitle&&subtitle.textContent!==sub)subtitle.textContent=sub;
 }
 const root=$('#dw-ref-home'),net=root?.querySelector('#dw-ref-stat-net');
 if(!root||!net)return;
 const ordinary=!['trip','household'].includes(root.dataset.trackerOverview);
 root.classList.toggle('dw-native-app-overview',ordinary);
 if(!ordinary||active!=='overview')return;
 let breakdown=net.querySelector('.dw-native-balance-breakdown');
 if(!breakdown){
  breakdown=node('div','dw-native-balance-breakdown');
  for(const [type,title] of [['owe','You owe'],['owed','To receive']]){
   const item=node('div','dw-native-balance-part '+type);
   item.append(node('small','',title),node('strong','','—'));breakdown.append(item);
  }
  net.append(breakdown);
 }
 const sourceIds=['#sq-stat-owe','#sq-stat-owed'];
 const sources=sourceIds.map(s=>$(s)),paint=()=>{
  for(let i=0;i<sources.length;i++){
   const n=breakdown.children[i]?.querySelector('strong'),v=sources[i]?.textContent?.trim()||'—';
   if(n&&n.textContent!==v)n.textContent=v;
  }
  const selected=root.querySelector('#dw-ref-trackers [aria-current=true] .dw-mc-tracker-balance');
  const value=$('#sq-clean-net')?.textContent?.trim();
  if(selected&&value&&selected.textContent!==value)selected.textContent=value;
  if(phone.matches&&body.classList.contains('dw-phone-ready')&&body.dataset.phoneRoute==='workspace')nativeTrackerBalances(root);
 };
 if(nativeBalanceSources.some((n,i)=>n!==sources[i])||nativeBalanceSources.length!==sources.length||nativeCardRoot!==root){
  nativeBalanceObserver?.disconnect();nativeBalanceObserver=new MutationObserver(paint);
  for(const n of sources.filter(Boolean))nativeBalanceObserver.observe(n,{childList:true,subtree:true,characterData:true});
  nativeBalanceSources=sources;
 }
 if(nativeCardRoot!==root){
  nativeCardObserver?.disconnect();nativeCardRoot=root;
  nativeCardObserver=new MutationObserver(paint);
  nativeCardObserver.observe(root,{childList:true,subtree:true,characterData:true});
 }
 paint();
}

let frame=0;function queue(){if(!frame)frame=requestAnimationFrame(sync)}
function sync(){frame=0;
 if(robot){const sheet=$('dialog.fp-scouting[open]');if(sheet){const store=window.dwRobotPreferences?.phoneDocuments?.();if(!store||sheet.dataset.teamId!==store.teamId||sheet.dataset.ownerId!==store.ownerId)sheet.close()}}
 const ready=phone.matches&&!!side()&&(robot?!!$('#r-app .r-app-shell'):!body.matches('.sq-auth-loading,.sq-auth-guest')&&!doc.documentElement.matches('.sq-auth-loading,.sq-auth-guest')&&!$('#onboarding-page:not([hidden])'));if(ready)mount();body.classList.toggle('dw-phone-ready',ready);if(header){header.hidden=!ready;dock.hidden=!ready;if(!ready)closeDrawer()}flowChrome(ready);if(!ready){for(const el of doc.querySelectorAll('dialog.fp-sheet:not(.fp-scouting)[open],dialog.fp-dialog[open]'))el.close();clearDashboard();placePhoneSpace(false);placePhoneChat(false);delete body.dataset.phoneRoute;body.removeAttribute('data-phone-workspace-tabs');currentPhoneRoute='';return}ensureDrawerClose();const route=routePhone();updateHeader();queueMoney();
 const active=robot?(['overview','members','tasks'].includes(route)?route:
  ['budgets','allocations','purchases','approvals','reimbursements','dues','reports','reimbursement-approvals'].includes(route)?'primary':'more'):
  body.classList.contains('dw-phone-drawer-open')?'more':route==='trackers'?'trackers':route==='chat'?'chat':
  route==='workspace'&&$('#tracker-dashboard.sq-tab-overview')?'overview':'more';
 syncDashboard(route);if(!robot)syncNativePersonalOverview(active);
 for(const n of dock.querySelectorAll('[data-destination]'))if(n.dataset.destination===active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')
}
doc.addEventListener('change',event=>{if(robot&&body.classList.contains('dw-phone-drawer-open')&&event.target.matches('.r-team-switch select'))closeDrawer()});
doc.addEventListener('click',event=>{if(!body.classList.contains('dw-phone-drawer-open'))return;const n=event.target.closest('button,a');if(n&&(side()?.contains(n)||n.closest('.dw-desktop-side-flyout,#dw-trackers-flyout'))&&!n.matches('.r-group-toggle,.dw-nav-social-trigger,[aria-haspopup=true],[aria-haspopup=menu],[aria-controls][aria-expanded]')&&!n.closest('summary')){requestAnimationFrame(()=>closeDrawer())}},true);doc.addEventListener('keydown',event=>{if(event.key==='Escape'&&body.classList.contains('dw-phone-drawer-open')){event.preventDefault();closeDrawer(true)}if(event.key==='Tab'&&body.classList.contains('dw-phone-drawer-open')){const scope=!robot&&personalDrawer&&!personalDrawer.hidden?personalDrawer.shadowRoot:side();const items=[...scope.querySelectorAll('button:not([disabled]),a[href],summary,select:not([disabled])')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');if(!items.length)return;const first=items[0],last=items[items.length-1];const focused=scope.activeElement||doc.activeElement;if(event.shiftKey&&focused===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&focused===last){event.preventDefault();first.focus()}}});
new MutationObserver(queue).observe(body,{attributes:true,attributeFilter:['class'],childList:true});if(robot&&$('#r-app'))new MutationObserver(queue).observe($('#r-app'),{childList:true});new MutationObserver(queue).observe(doc.documentElement,{attributes:true,attributeFilter:['class']});phone.addEventListener('change',queue);doc.addEventListener('doweo:uiupdated',queue);doc.addEventListener('click',()=>{queue();requestAnimationFrame(queue)},true);window.addEventListener('squareup:tracker-detail',queue);doc.addEventListener('doweo:phone-profile-updated',queue);doc.addEventListener('load',event=>{if(event.target instanceof HTMLImageElement&&event.target.closest('.r-account-tool'))queue()},true);doc.fonts?.ready.then(queueMoney);function fitKeyboard(){if(!phone.matches)return;const vv=window.visualViewport;const height=Math.round(vv?.height||innerHeight),offset=Math.max(0,Math.round(vv?.offsetTop||0));doc.documentElement.style.setProperty('--dw-phone-visual-height',height+'px');doc.documentElement.style.setProperty('--dw-phone-visual-top',offset+'px');const typing=doc.documentElement.clientHeight-height-offset>100;body.classList.toggle('dw-phone-keyboard',typing);if(!robot&&body.dataset.phoneRoute==='chat')queue();if(robot&&typing)body.classList.remove('dw-phone-drawer-open')}window.visualViewport?.addEventListener('resize',fitKeyboard,{passive:true});window.visualViewport?.addEventListener('scroll',fitKeyboard,{passive:true});window.addEventListener('resize',fitKeyboard,{passive:true});fitKeyboard();queue();

// Desktop presentation. All values and actions belong to the active workspace.
function glassSettle(){
 const dialog=node('dialog','dg-sheet');
 const close=()=>dialog.close();
 dialog.append(action('dg-close',close,'Close'),node('h2','','Settle Up'));
 const rows=doc.querySelectorAll('#nets .net button[data-from][data-to]');
 if(!rows.length)dialog.append(node('p','',$('#nets')?.textContent.trim()||'Open a tracker to view balances.'));
 for(const control of rows){
  const net=control.closest('.net'),row=node('div','dg-row');
  row.append(node('span','',net.querySelector('.text').textContent),node('strong','',net.querySelector('.amount').textContent),
    action('dg-mark',()=>{close();if(control.isConnected&&!control.disabled)control.click()},'Mark as settled'));
  dialog.append(row);
 }
 dialog.onclose=()=>dialog.remove();body.append(dialog);dialog.showModal();
}
const desktopGlass=matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)');
let disposeGlass;
function startGlass(){
 const abort=new AbortController(),signal=abort.signal;
 const sheet=node('style');sheet.textContent=`
 @layer dwDirectoryDesktop;
 @layer dwGlass {
 body:not(.sq-auth-guest,.sq-auth-loading){
 --dg-a:var(--rp-link,var(--mc-link,var(--dw-surface-tint,#087b76)));--dg-p:var(--rp-panel,var(--dw-slate-panel,var(--mc-raised,#f3f8fc)));--dg-ink:var(--rp-ink,var(--dw-slate-ink,var(--mc-text,#102b40)));
 }
 .dg-light{position:fixed;inset:0;pointer-events:none;z-index:0;background:radial-gradient(ellipse at 30% 25%,color-mix(in srgb,var(--dg-a) 18%,transparent),transparent 46%),radial-gradient(ellipse at 80% 74%,color-mix(in srgb,var(--dw-surface-tint,#087b76) 19%,transparent),transparent 42%)}
 :is(.sq-auth-guest,.sq-auth-loading) .dg-light{display:none}
 body:not(.sq-auth-guest,.sq-auth-loading) :is(.sidebar,.r-sidebar,.r-side,#r-app main :is(.r-card,.r-wide-metric,.r-finance-metric,.r-fund-card,.r-roster-card,.r-sponsor-tile,.r-doc-folder-tile),.dw-ref-paper,.dw-ref-stat,.fp-box,.tracker-tile,.sq-ng-card,.dg-pane,.dg-sheet,#tracker-dashboard .card:not(details[open] details)){
 background:linear-gradient(145deg,#ffffff12,transparent 65%),color-mix(in srgb,var(--dg-p) 86%,transparent)!important;
 border:1px solid color-mix(in srgb,var(--dg-ink) 13%,transparent)!important;border-top-color:#ffffff75!important;border-radius:25px!important;
 box-shadow:inset 0 1px #ffffff26,0 10px 32px #0a1b2e10,0 2px 5px #0a1b2e08!important;
 -webkit-backdrop-filter:none!important;backdrop-filter:none!important;color:var(--dg-ink)!important
 }
 body :is(.sidebar,.r-sidebar,.r-side){-webkit-backdrop-filter:blur(10px)!important;backdrop-filter:blur(10px)!important}
 #r-app main :is(.r-card,.r-wide-metric,.r-finance-metric,.r-fund-card,.r-roster-card,.r-sponsor-tile,.r-doc-folder-tile){border-radius:19px!important}
 #r-app :is(.r-tabs,.r-subnav,[role=tablist]) button{border-radius:99px!important}
 body :is(.dw-ref-stat-amount,.dw-ref-stat-label,.dw-ref-paper h2,.dg-pane strong,.tracker-stat b){color:var(--dg-ink)!important}
 :is(.sq-workspace-tabs,#dw-all-top-tabs,#r-app,.dw-section-tabs) button,.dg-sheet button,.dg-pane button{border-radius:99px!important}
 .dg-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;min-width:0}
 .dg-pane{box-sizing:border-box;min-width:0;padding:clamp(16px,2vw,26px);color:var(--dg-ink)}
 .dg-pane small{display:block;font-size:13px;font-weight:500;color:var(--dw-slate-muted,var(--dg-ink))}
 .dg-pane strong{display:block;font-size:clamp(21px,2vw,34px);letter-spacing:-.045em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;margin-top:7px}
 #dw-ref-stat-net{background:radial-gradient(ellipse at 90% 20%,color-mix(in srgb,var(--dg-a) 27%,transparent),transparent 75%),color-mix(in srgb,var(--dg-p) 90%,transparent)!important}
 #dw-ref-stat-net .dw-ref-stat-amount{font-size:clamp(32px,3.6vw,58px)!important;letter-spacing:-.055em!important;line-height:1.1!important;overflow-wrap:anywhere}
 .dg-sheet{margin:auto;width:min(440px,92vw);max-height:80dvh;padding:24px;box-sizing:border-box}
 .dg-sheet::backdrop{background:#0a1b2e66;backdrop-filter:blur(6px)}
 .dg-sheet button,.dg-pane button{background:var(--dg-ink)!important;color:var(--dg-p)!important;padding:10px 16px;min-height:44px;border:none;cursor:pointer;font-weight:600}
 .dg-close{float:right}.dg-row{display:grid;grid-template-columns:1fr auto;gap:14px;padding:18px 0;border-top:1px solid var(--dw-slate-line,#abc6d7);overflow-wrap:anywhere}
 .dg-mark{grid-column:1/-1}.dg-pane button{margin-top:14px}
 .dg-chart{grid-column:1/-1;grid-row:3}.dg-chart svg{display:block;width:100%;height:92px;overflow:visible}
 .dg-chart footer{display:flex;justify-content:space-between;font-size:12px}
 :is(.dg-chart,.fp-spending) polyline{stroke:var(--dg-a)!important;filter:drop-shadow(0 3px 5px color-mix(in srgb,var(--dg-a) 55%,transparent))}
 .tracker-avatar{border-radius:50%!important;box-shadow:0 0 0 2px var(--dg-p)!important}
 @media(min-width:761px){
 #dw-ref-home>.dw-ref-stats:has(.dg-pair){display:grid!important;grid-template-columns:minmax(0,1.45fr) repeat(2,minmax(0,1fr))!important;grid-template-areas:none!important;grid-template-rows:auto auto!important;height:auto!important;gap:18px!important}
 .dw-ref-stats:has(.dg-pair)>#dw-ref-stat-net{grid-area:1/1/3/2!important;min-height:240px!important;height:auto!important;justify-content:center!important}
 .dw-ref-stats>.dg-pair{grid-area:1/2/2/4}
 .dw-ref-stats:has(.dg-pair)>:is(#dw-ref-stat-income,#dw-ref-stat-spend){grid-area:auto!important}
 }
 @media(prefers-reduced-motion:no-preference){
 @keyframes dwLocalEnter{from{opacity:.65;translate:0 7px}to{opacity:1;translate:0 0}}
 @keyframes dwLocalDrift{to{transform:translate(2%,1.5%)}}
 .dw-motion-local .dg-light{animation:dwLocalDrift 28s ease-in-out infinite alternate!important}
 .dw-motion-local :is(.dw-ref-stat,.dw-ref-paper,.dg-pane,.tracker-tile,.sq-ng-card,.r-wide-metric,.r-card,.r-finance-metric,.r-sponsor-tile,.r-roster-card,.sqev-event-card,.r-dialog[open],.dg-sheet[open],#tracker-dashboard .card){animation:dwLocalEnter .26s ease-out!important}
 [data-dg-amount]{position:relative!important;-webkit-text-fill-color:transparent!important}
 [data-dg-amount]::after{content:attr(data-dg-amount);position:absolute;inset:0;-webkit-text-fill-color:var(--dg-ink);pointer-events:none}
 :is(.dg-pane,.dw-ref-paper,.dw-ref-stat,.tracker-tile,.fp-box,.r-wide-metric,.r-sponsor-tile){transition:translate .2s,border-color .2s,box-shadow .2s}
 @media(hover:hover){:is(.dg-pane,.dw-ref-paper,.dw-ref-stat,.tracker-tile,.fp-box,.r-wide-metric,.r-sponsor-tile):hover{translate:0 -2px;border-color:var(--dg-a)!important}
 :is(#dw-ref-home,.dg-sheet,#r-app) button:hover{box-shadow:0 4px 18px color-mix(in srgb,var(--dg-a) 24%,transparent)!important}}
 :is(#dw-ref-home,.dg-sheet,#r-app) button:active{scale:.97}
 }

 @media(min-width:901px){
 body{
 --ds-panel:var(--reel-panel,var(--dg-p));--ds-text:var(--reel-ink,var(--dg-ink));
 --ds-soft:color-mix(in srgb,var(--ds-panel) 92%,var(--ds-text));
 --ds-sub:color-mix(in srgb,var(--ds-text) 78%,var(--ds-panel));
 --ds-edge:color-mix(in srgb,var(--ds-text) 18%,transparent);
 --ds-focus:var(--reel-accent,var(--dg-a));
 --ds-select:color-mix(in srgb,var(--ds-focus) 22%,var(--ds-panel));
 --ds-fill:var(--mc-accent,var(--rp-accent,#60f1ad));--ds-on:var(--mc-on,var(--rp-on,#102b40));
 }
 body.dw-robotics{--ds-panel:var(--rp-panel,var(--dg-p));--ds-text:var(--rp-ink,var(--dg-ink));--ds-focus:var(--rp-link,var(--dg-a))}
 /* Keep the real account controls and their menus in the same corner. */
 body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-all-topbar{
 display:flex!important;position:fixed!important;visibility:visible!important;opacity:1!important;pointer-events:auto!important;top:10px!important;right:12px!important;height:48px!important;align-items:center!important;z-index:2147482250!important}
 body:not(.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-all-top-tools{
 display:flex!important;align-items:center!important;justify-content:flex-end!important;position:absolute!important;inset:0 10px 0 auto!important;gap:6px!important;width:max-content!important;visibility:visible!important;pointer-events:auto!important;opacity:1!important}
 #dw-all-top-tools button.dw-all-tool{display:grid!important;place-items:center!important;width:36px!important;height:36px!important;min-width:36px!important;padding:0!important;visibility:visible!important;pointer-events:auto!important}
 body[data-reel-route]:not([data-reel-route=home],[data-reel-route=tracker],[data-reel-route=bills],.dw-robotics,.sq-auth-guest,.sq-auth-loading) #dw-all-topbar{
 left:auto!important;width:146px!important;max-width:146px!important;min-width:0!important;padding:0!important;background:color-mix(in srgb,var(--ds-panel) 95%,transparent)!important;border:1px solid var(--ds-edge)!important;border-radius:18px!important}
 body[data-reel-route]:not([data-reel-route=home],[data-reel-route=tracker],[data-reel-route=bills]) #dw-all-top-tabs{display:none!important}
 body:not(.dw-robotics) [data-reel-page-active]:not(#tracker-dashboard):not([hidden]){top:68px!important;max-height:calc(100dvh - 78px)!important}
 body.dw-chats-open:not(.dw-robotics) section#dw-chats#dw-chats:not([hidden]){top:68px!important;bottom:10px!important;height:auto!important;max-height:calc(100dvh - 78px)!important}
 body.dw-chats-open:not(.dw-robotics) :is(#dw-chat-details-v4 .dw-detail-top,#dw-chat-thread>header){padding-block-start:10px!important;min-height:48px!important;height:auto!important}
 body.dw-chats-open:not(.dw-robotics) #dw-chat-thread .dw-chat-info-toggle{margin-inline-end:0!important}
 body.dw-chats-open:not(.dw-robotics) #dw-all-topbar #dw-all-top-tabs{display:none!important}
 body[data-reel-route=standalone]>.wrap{padding-top:68px!important}
 #r-app .r-app-shell>.r-content>.r-top{
 display:flex!important;align-items:center!important;justify-content:space-between!important;position:sticky!important;top:0!important;inset-inline:auto!important;width:100%!important;box-sizing:border-box!important;flex:0 0 50px!important;min-height:50px!important;height:50px!important;padding:5px 12px!important;margin:0!important;z-index:60!important;background:transparent!important;border:0!important;box-shadow:none!important;border-radius:16px!important;visibility:visible!important;pointer-events:auto!important}
 #r-app .r-top>:is(.r-approved-brand,.r-mobile-only){display:none!important}
 #r-app .r-top>.r-top-tools{display:flex!important;align-items:center!important;gap:6px!important;margin-left:auto!important;flex-shrink:0!important;background:color-mix(in srgb,var(--ds-panel) 92%,transparent)!important;border:1px solid var(--ds-edge)!important;border-radius:18px!important;padding:4px 8px!important}
 #r-app .r-top-tools :is(.r-header-search,.r-reel-notifications,.r-account-tool){display:grid!important;place-items:center!important;position:relative!important;inset:auto!important;width:36px!important;height:36px!important;padding:0!important;border-radius:50%!important}
 #r-app .r-top-tools .r-account-tool img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}
 :is(#r-app .r-top-tools,#dw-all-top-tools) button:hover{background:var(--ds-soft)!important}
 /* Events */
 #sqev-view :is(.sqev-feed,.sqev-calendar-panel,.dw-event-week,.dw-event-summary,.sqev-event-card,.sqev-box){background:color-mix(in srgb,var(--ds-panel) 94%,transparent)!important;color:var(--ds-text)!important;border:1px solid var(--ds-edge)!important;border-radius:18px!important;box-shadow:0 6px 20px #0a1b2e0c!important}
 #sqev-view .sqev-feed{padding:clamp(14px,1.5vw,24px)!important}
 #sqev-view :is(.dw-event-week,.dw-event-summary,.sqev-event-card){background:var(--ds-soft)!important}
 #sqev-view .dw-event-week{padding:16px!important}
 #sqev-view :is(.dw-event-week,.sqev-card-copy,.dw-event-summary,.sqev-feed) :is(h2,h3,strong,small,.dw-event-weekday,.sqev-muted,.sqev-headrow){color:var(--ds-text)!important;-webkit-text-fill-color:currentColor!important}
 #sqev-view .sqev-subtitle{color:inherit!important;opacity:.88!important}
 #sqev-view .sqev-filters{display:flex!important;gap:6px!important;flex-wrap:wrap!important;border:0!important;margin:16px 0 12px!important;padding:0!important}
 #sqev-view .sqev-searchrow{display:grid!important;grid-template-columns:minmax(175px,1fr) minmax(145px,.52fr) 142px 158px!important;gap:10px!important;align-items:center!important;margin:0 0 18px!important}
 #sqev-view .sqev-searchrow>:is(input,select){box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:none!important;height:44px!important;font-size:14px!important;padding:0 12px!important}
 #sqev-view .sqev-events-grid{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,395px),1fr))!important;gap:16px!important}
 #sqev-view .sqev-event-card{overflow:hidden!important;grid-template-columns:clamp(104px,10vw,156px) minmax(0,1fr)!important}
 #sqev-view .sqev-cover{background:var(--ds-select)!important;color:var(--ds-text)!important}
 #sqev-view .sqev-card-copy{padding:18px!important;min-width:0!important;overflow-wrap:anywhere}
 #sqev-view .sqev-date-tile{background:var(--ds-panel)!important;border-radius:12px!important;padding:6px!important;min-width:48px!important;height:auto!important}
 #sqev-view .sqev-date-tile :is(small,strong){color:var(--ds-text)!important;-webkit-text-fill-color:currentColor!important;line-height:1.2!important}
 @media(max-width:1100px){#sqev-view .sqev-searchrow{grid-template-columns:repeat(2,minmax(0,1fr))!important}}

 #sqev-view #dw-event-days button{background:transparent!important;color:var(--ds-text)!important;border:1px solid transparent!important;border-radius:14px!important}
 #sqev-view #dw-event-days button:is(:hover,[aria-pressed=true]){background:var(--ds-select)!important;border-color:var(--ds-focus)!important}
 #sqev-view #dw-event-days button span{color:var(--ds-focus)!important}
 #sqev-view :is(.dw-event-week-head button,.sqev-open-card,.sqev-calendar-toggle){background:var(--ds-panel)!important;color:var(--ds-text)!important;border:1px solid var(--ds-edge)!important;border-radius:12px!important}
 #sqev-view .sqev-card-copy :is(p,small),#sqev-view .dw-event-weekday{color:var(--ds-sub)!important}
 #r-app .r-side :is([aria-label="Send feedback"],[data-action=feedback]),#dw-beta-launch{color:var(--ds-text)!important;background:var(--ds-select)!important;border:1px solid var(--ds-edge)!important;border-radius:12px!important}
 #r-app .r-side [aria-label="Send feedback"]:hover{background:var(--ds-soft)!important}
 #dw-beta-modal :is(.dw-submit,.dw-types button){min-height:42px!important}
 #dw-beta-modal .dw-submit{width:100%!important;border:0!important}
 #dw-beta-modal :is(label,.dw-top p){font-size:14px!important;line-height:1.45!important}
 #sq-global-search .sq-search-hit .sq-search-hit-icon{background:var(--ds-soft)!important;color:var(--ds-text)!important;border-radius:12px!important}
 #sq-global-search .sq-search-head .dw-search-magnifier{position:static!important;transform:none!important;flex:none!important}
 :is(.r-workspace-search-dialog,.r-robotics-feedback) input{box-sizing:border-box!important;min-height:44px!important}
 
 :is(#dw-beta-modal:not([hidden]),#sq-global-search.open,#sq-instagram-invite:not([hidden])){position:fixed!important;inset:0!important;z-index:2147483646!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:20px!important;box-sizing:border-box!important;background:rgb(10 27 46 / .58)!important}
 :is(#dw-beta-modal .dw-panel,#sq-global-search .sq-search-panel,.r-workspace-search-dialog,.r-robotics-feedback,#sq-instagram-invite .sq-ig-card,.ds-invite){
 background:var(--ds-panel)!important;color:var(--ds-text)!important;border:1px solid var(--ds-edge)!important;border-radius:24px!important;box-shadow:0 24px 76px #0a1b2e42!important;box-sizing:border-box!important;max-height:calc(100dvh - 64px)!important;overflow:auto!important}
 :is(#dw-beta-modal .dw-panel,.r-robotics-feedback){width:min(510px,90vw)!important;padding:24px!important}
 #dw-beta-modal .dw-top{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important;margin-bottom:18px!important}
 #dw-beta-modal #dw-beta-form{display:grid!important;gap:14px!important}
 #dw-beta-modal :is(.dw-close,.dw-submit){border-radius:14px!important}
 #dw-beta-modal #dw-beta-details{min-height:108px!important;resize:vertical!important}
 #dw-beta-message:empty{display:none!important}
 :is(#sq-global-search .sq-search-panel,.r-workspace-search-dialog){width:min(680px,90vw)!important;padding:20px!important;margin:auto!important}
 #sq-global-search .sq-search-panel{display:flex!important;flex-direction:column!important;gap:12px!important;overflow:hidden!important}
 :is(#sq-global-search,#dw-beta-modal,.r-workspace-search-dialog,.r-robotics-feedback) :is(form,.sq-search-results,.r-global-hits,.dw-search-filters,.r-global-filters,.dw-types,.dw-top){background:transparent!important;color:var(--ds-text)!important;border:0!important;box-shadow:none!important}
 :is(#sq-global-search,#dw-beta-modal,.r-workspace-search-dialog,.r-robotics-feedback) :is(h2,h3,label,.sq-search-group,.sq-search-hit-copy,.r-global-copy,.r-global-group,strong){color:var(--ds-text)!important;-webkit-text-fill-color:currentColor!important}
 :is(#sq-global-search,#dw-beta-modal,.r-workspace-search-dialog,.r-robotics-feedback) :is(small,.sq-search-empty,.r-note,.dw-top p,.dw-message:empty){color:var(--ds-sub)!important}
 :is(input[type=search],input[placeholder*="Search" i],#sqev-view .sqev-searchrow select,#dw-beta-form input,#dw-beta-form textarea,.r-robotics-feedback :is(input,textarea,select),#sq-global-search .sq-search-head){
 background:var(--ds-soft)!important;color:var(--ds-text)!important;-webkit-text-fill-color:currentColor!important;border:1px solid var(--ds-edge)!important;border-radius:13px!important;box-shadow:none!important;font-family:inherit!important}
 :is(input[type=search],input[placeholder*="Search" i],#dw-beta-form input,#dw-beta-form textarea,.r-workspace-search-dialog input)::placeholder{color:var(--ds-sub)!important;opacity:1!important}
 :is(input[type=search],input[placeholder*="Search" i],#dw-beta-form input,#dw-beta-form textarea):focus,#sq-global-search .sq-search-head:focus-within{outline:2px solid var(--ds-focus)!important;outline-offset:2px!important}
 #sq-global-search .sq-search-head{display:flex!important;align-items:center!important;padding:0 8px!important;gap:6px!important;flex-shrink:0!important}
 #sq-global-search #sq-global-query{flex:1!important;width:auto!important;min-width:0!important;min-height:48px!important;background:transparent!important;border:none!important;outline:0!important;box-shadow:none!important;padding:0 6px!important;font-size:16px!important}
 :is(#sq-search-close,#dw-beta-modal .dw-close){background:transparent!important;color:var(--ds-text)!important;border:0!important;width:34px!important;height:34px!important;flex-shrink:0!important}
 :is(.dw-search-filters,.r-global-filters,.dw-types){display:flex!important;flex-wrap:wrap!important;gap:6px!important;padding:2px!important;overflow:visible!important}
 :is(.dw-search-filters,.r-global-filters,.dw-types,#sqev-view .sqev-filters) button{
 background:var(--ds-soft)!important;color:var(--ds-text)!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;flex-direction:row!important;gap:6px!important;padding:8px 13px!important;min-height:36px!important;height:auto!important;border-radius:999px!important;border:1px solid transparent!important;font:600 13px/1.3 Inter,system-ui,sans-serif!important;box-shadow:none!important;white-space:nowrap!important}
 :is(.dw-search-filters,.dw-types) button{flex:1!important}
 :is(.dw-search-filters,.r-global-filters,.dw-types,#sqev-view .sqev-filters) button[aria-pressed=true],:is(#dw-beta-modal .dw-submit,#sqev-view #sqev-create-toggle,.ds-invite a){background:var(--ds-fill)!important;color:var(--ds-on)!important;-webkit-text-fill-color:currentColor!important;border-color:transparent!important;font-weight:650!important}
 :is(.sq-search-results,.r-global-hits){overflow-y:auto!important;min-height:0!important;max-height:52dvh!important;padding:4px!important}
 :is(#sq-global-search .sq-search-hit,.r-global-hits .r-global-hit){color:var(--ds-text)!important;background:transparent!important;border:1px solid transparent!important;border-radius:13px!important;padding:12px!important;box-shadow:none!important}
 :is(#sq-global-search .sq-search-hit,.r-global-hits .r-global-hit):is(:hover,:focus-visible){background:var(--ds-select)!important;border-color:var(--ds-focus)!important;outline:none!important}
 .ds-invite{padding:26px!important;width:min(390px,90vw);text-align:center}
 .ds-invite::backdrop{background:#0a1b2e88}
 .ds-invite :is(a,button),.ds-follow-link{display:inline-block;padding:10px 14px;border:0;border-radius:14px;font:600 14px Inter,system-ui,sans-serif;text-decoration:none;background:var(--ds-soft);color:var(--ds-text);cursor:pointer}
 .ds-invite a{display:block;margin:18px 0 10px}
 }
 }`;
 doc.head.prepend(sheet);
 const light=node('div','dg-light');light.setAttribute('aria-hidden','true');body.prepend(light);
 const pair=node('div','dg-pair'),chart=node('section','dg-pane dg-chart');
 for(const [id,label] of [['owe','You owe'],['owed',"You're owed"]]){
  const pane=node('section','dg-pane');pane.append(node('small','',label),node('strong','dg-'+id,'—'));
  if(id==='owe')pane.append(action('',glassSettle,'Settle Up'));
  pair.append(pane);
 }
 let lastRows,chartOwner;
 function refreshGlass(){
  if(robot)return;
  const home=$('#dw-ref-home'),stats=home?.querySelector('.dw-ref-stats');
  if(!stats)return;
  if(pair.parentNode!==stats)stats.append(pair);
  for(const id of ['owe','owed']){
   const amount=pair.querySelector('.dg-'+id),value=$('#sq-stat-'+id)?.textContent||'—';
   if(amount.textContent!==value)amount.textContent=value;
  }
  const rows=home.phoneFinance?.();
  if(rows===lastRows&&chartOwner===home&&(!Array.isArray(rows)||chart.isConnected))return;
  lastRows=rows;chartOwner=home;chart.remove();
  if(!Array.isArray(rows))return;
  const months=monthRange(6),values=months.map(m=>weeklySpending(rows,monthKey(m)).reduce((a,b)=>a+b,0));
  const labels=months.map(m=>m.toLocaleString(undefined,{month:'short'})),max=Math.max(1,...values);
  chart.replaceChildren(node('small','','Spending · Last six months'));
  const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 400 100');svg.setAttribute('preserveAspectRatio','none');
  svg.setAttribute('role','img');svg.setAttribute('aria-label',labels.map((l,i)=>l+' '+format()(values[i])).join(', '));
  svg.innerHTML='<polyline fill="none" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="'+values.map((v,i)=>[i*80,90-v/max*78].join(',')).join(' ')+'"/>';
  const foot=node('footer');labels.forEach(l=>foot.append(node('span','',l)));
  chart.append(svg,foot);stats.append(chart);
 }


 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const panels=robot?'.r-wide-metric,.r-card,.r-finance-metric,.r-roster-card,.r-fund-card,.r-sponsor-tile,.r-doc-folder-tile,.r-task-card,.r-kanban-tile,.r-dialog,dialog,#r-app main > section'
 :'.dw-ref-stat,.dw-ref-paper,.dg-pane,.tracker-tile,.sq-ng-card,#tracker-dashboard .card,.dg-sheet,dialog,.dw-ref-tracker-tile,.sq-friend-card,.sq-bill-card,.dw-chat-thread';
 const figures=robot?'.r-wide-metric .r-value,.r-finance-metric .r-value':'.dw-ref-stat-amount,.dg-pair strong';
 const lines='.dg-chart polyline,.r-chart polyline,.r-chart path[fill="none"]';
 const targets=panels+','+figures+','+lines;
 const navigation='.sidebar button,.sq-workspace-tabs button,#dw-all-top-tabs button,.dw-section-tabs button,.r-sidebar button,.r-side button,#r-app [data-page-link],#r-app [data-route],[role=tab]';
 const seen=new WeakSet(),counted=new WeakSet(),visible=new Set(),active=new Set();
 let gs,Flip,frame=0,prior,expiry,drift,io,mo,loading=false;
 function track(t){
  active.add(t);const done=()=>active.delete(t);
  for(const key of ['onComplete','onInterrupt']){const prev=t.eventCallback(key);t.eventCallback(key,function(){done();prev?.call(this)})}return t;
 }
 function count(el){
    const final=el.textContent,m=final.match(/^([^0-9]*)([0-9,]+(?:\.\d{2})?)([^0-9]*)$/);
    if(counted.has(el)||!m||!/^\d{1,3}(,\d{3})*(\.\d{2})?$|^\d+(\.\d{2})?$/.test(m[2]))return;
    counted.add(el);if(!Number(m[2].replaceAll(",","")))return;
    const obj={v:0},end=Number(m[2].replaceAll(',','')),digits=m[2].includes('.')?2:0;
    let last=final;
    const restore=()=>{delete el.dataset.dgAmount};
    track(gs.to(obj,{v:end,duration:.42,ease:'power2.out',onUpdate(){
     if(el.textContent!==final){this.kill();return}
     last=m[1]+obj.v.toFixed(digits)+m[3];el.dataset.dgAmount=last;
    },onComplete:restore,onInterrupt:restore}));

 }
 function enter(entries){
  if(signal.aborted||reduce.matches)return;
  const fresh=[];
  for(const entry of entries){
   const el=entry.target;
   if(!entry.isIntersecting||!el.isConnected||!entry.boundingClientRect.width){visible.delete(el);continue}
   if(el.matches(figures)){count(el);continue}
   if(el.matches(lines)){
    if(!seen.has(el)){
     seen.add(el);const length=el.getTotalLength();
     if(length)track(gs.fromTo(el,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.5,clearProps:'strokeDasharray,strokeDashoffset'}));
    }
    continue;
   }
   if(el.parentElement?.closest(panels))continue;
   visible.add(el);
   if(!seen.has(el)){seen.add(el);fresh.push(el)}
  }
  if(prior){
   const next=Array.from(visible).filter(n=>n.isConnected).slice(0,6);
   if(next.length&&next.some((n,i)=>prior.nodes[i]!==n)){
    const state=prior.state;prior=null;
    next.forEach((n,i)=>n.dataset.flipId='dwPane'+i);
    track(Flip.from(state,{targets:next,scale:true,simple:true,duration:.32,stagger:.016,ease:'power3.out',prune:true,overwrite:'auto'}));
    return;
   }
  }
  if(fresh.length&&!document.hidden)track(gs.from(fresh.slice(0,10),{opacity:.55,y:9,duration:.26,stagger:.018,ease:'power2.out',clearProps:'opacity,transform',overwrite:'auto'}));
 }
 function scan(root){
  if(root.nodeType!==1)return;
  if(root.matches(targets))io.observe(root);
  for(const n of root.querySelectorAll(targets))io.observe(n);
 }
 function sync(){
  frame=0;refreshGlass();
  
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(sync)}
 function stop(){
  body.classList.remove('dw-motion-local');
  io?.disconnect();mo?.disconnect();io=mo=null;
  visible.clear();prior=null;clearTimeout(expiry);
  for(const t of active)t.revert();active.clear();drift?.revert();drift=null;
 }
 function motion(){
  if(signal.aborted)return;
  if(reduce.matches){stop();return}
  if(!window.gsap||!window.Flip){
   if(loading)return;loading=true;
   const load=name=>new Promise((resolve,reject)=>{
    if(window[name])return resolve();
    const script=doc.createElement('script');script.src='https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/'+name+'.min.js';
    script.onload=resolve;script.onerror=reject;doc.head.append(script);
   });
   const fallback=()=>{
    if(signal.aborted||reduce.matches||io)return;
    body.classList.add('dw-motion-local');
   };
   const wait=setTimeout(fallback,1800);
   load('gsap').then(()=>load('Flip')).then(()=>{
    clearTimeout(wait);
    if(!window.gsap||!window.Flip){fallback();return}
    if(signal.aborted)return;
    body.classList.remove('dw-motion-local');motion();
   }).catch(()=>{clearTimeout(wait);loading=false;fallback()});
   return;
  }
  if(io)return;
  gs=window.gsap;Flip=window.Flip;gs.registerPlugin(Flip);
  io=new IntersectionObserver(enter,{threshold:0});
  scan(body);
  mo=new MutationObserver(records=>{
   for(const r of records){
    if(r.target.nodeType===1&&r.target.matches(figures)&&!counted.has(r.target))count(r.target);
    for(const n of r.addedNodes)if(n.nodeType===1)scan(n);
    for(const n of r.removedNodes)if(n.nodeType===1){
     io.unobserve(n);visible.delete(n);
     if(n.isConnected){scan(n);continue}for(const c of n.querySelectorAll(targets)){io.unobserve(c);visible.delete(c)}
    }
   }
  });
  mo.observe(body,{childList:true,subtree:true});
  drift=gs.to(light,{xPercent:2,yPercent:1.5,duration:28,ease:'sine.inOut',repeat:-1,yoyo:true});
 }
 doc.addEventListener('click',e=>{
  if(!io||!e.target.closest(navigation))return;
  const nodes=Array.from(visible).filter(n=>n.isConnected).slice(0,6);
  if(!nodes.length)return;
  clearTimeout(expiry);prior=null;
  nodes.forEach((n,i)=>n.dataset.flipId='dwPane'+i);
  prior={nodes,state:Flip.getState(nodes,{simple:true})};
  expiry=setTimeout(()=>{prior=null},360);
 },{capture:true,signal});
 for(const event of ['doweo:uiupdated','doweo:wallet-ready','doweo:finance-saved'])doc.addEventListener(event,schedule,{signal});
 window.addEventListener('squareup:tracker-detail',schedule,{signal});
 reduce.addEventListener('change',motion,{signal});
 const watch=new MutationObserver(schedule);
 if(!robot)for(const selector of ['#sq-stat-owe','#sq-stat-owed']){const el=$(selector);if(el)watch.observe(el,{childList:true,subtree:true,characterData:true})}

 // Use the same desktop preferences in either workspace.
 const large=matchMedia('(min-width:901px)');
 const sessionKey='squareup_instagram_invite_shown_session_v2',optKey='doweo_instagram_invite_opt_out_v1';
 const invite=$('#sq-instagram-invite');
 let promo,elapsed=0,railStyle,follow,clock;
 function openInvite(){
  if(!large.matches||doc.querySelector('dialog[open],#dw-beta-modal:not([hidden]),#sq-global-search.open'))return;
  if(invite){
   invite.hidden=false;
   invite.querySelector('.sq-ig-x')?.focus({preventScroll:true});
  }else{
   if(!promo){
    promo=node('dialog','ds-invite');promo.setAttribute('aria-label','Follow DoWeo on Instagram');
    const logo=node('img');logo.src='/images/instagram-app-icon.svg';logo.alt='';logo.width=52;
    const link=node('a','','Follow on Instagram ↗');link.href='https://www.instagram.com/doweo.app/';link.target='_blank';link.rel='noopener noreferrer';
    const dismiss=()=>{try{localStorage.setItem(optKey,'yes')}catch{}promo.close()};
    link.addEventListener('click',dismiss);
    promo.append(logo,node('h2','','Follow DoWeo on Instagram'),node('p','','Find product updates and team features at @doweo.app.'),link,action('',()=>promo.close(),'Later'),action('',dismiss,'No thanks'));
    body.append(promo);
   }
   promo.showModal();
  }
  try{sessionStorage.setItem(sessionKey,'yes')}catch{}
 }
 function railTheme(){
  const root=$('#dw-clean-personal-rail')?.shadowRoot;
  if(!root||root.querySelector('#ds-rail-theme'))return;
  railStyle=node('style');railStyle.id='ds-rail-theme';railStyle.media='(min-width:901px)';
  railStyle.textContent=`
   #dw-reel-quick-tools{display:none!important}
   .rail .utility button.row[data-destination=dw-beta-launch]{background:var(--ds-select)!important;color:var(--ds-text)!important;border:1px solid var(--ds-edge)!important;border-radius:12px!important}
   .rail .utility button.row[data-destination=dw-beta-launch]:hover{background:var(--ds-soft)!important}
  `;
  root.append(railStyle);
  const feedback=root.querySelector('[data-destination=dw-beta-launch]');
  if(feedback){
   follow=action('row',openInvite);follow.title='Instagram';follow.setAttribute('aria-label','Instagram');
   follow.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/></svg><span class="label">Instagram</span>';
   feedback.after(follow);
  }
 }
 function syncDesktopTools(){
  if(follow)follow.hidden=!large.matches;
  if(!large.matches){promo?.close();return}
  if(!robot)railTheme();
 }
 large.addEventListener('change',syncDesktopTools,{signal});
 doc.addEventListener('doweo:uiupdated',syncDesktopTools,{signal});syncDesktopTools();
 // Personal has its own repeating timer. Only fill in a missed first invitation.
 clock=setInterval(()=>{
  if(doc.hidden||!large.matches||body.matches('.sq-auth-guest,.sq-auth-loading')||!$('.r-app-shell .r-top-tools,#dw-clean-personal-rail:not([hidden])'))return;
  if(!robot&&!railStyle)railTheme();
  try{if(localStorage.getItem(optKey)==='yes'||sessionStorage.getItem(sessionKey)==='yes'){clearInterval(clock);return}}catch{return}
  if((!robot&&!window.dwSearchAccess?.snapshot?.()?.userId)||doc.querySelector('dialog[open],#dw-beta-modal:not([hidden]),#sq-global-search.open,#sq-instagram-invite:not([hidden]),#onboarding-page:not([hidden]),#sq-startup-overlay:not([hidden])')||doc.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return;
  if([...doc.querySelectorAll('[role=dialog][aria-modal=true]')].some(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'))return;
  if(++elapsed>=25){openInvite();clearInterval(clock)}
 },1000);
 signal.addEventListener('abort',()=>{clearInterval(clock);promo?.remove();railStyle?.remove();follow?.remove()});

 refreshGlass();motion();
 return ()=>{abort.abort();watch.disconnect();cancelAnimationFrame(frame);stop();pair.remove();chart.remove();light.remove();sheet.remove();$('.dg-sheet')?.close()};
}
function reconcileDesktop(){
 if(desktopGlass.matches){if(!disposeGlass)disposeGlass=startGlass()}
 else if(disposeGlass){disposeGlass();disposeGlass=null}
}
desktopGlass.addEventListener('change',reconcileDesktop);
reconcileDesktop();
})();
