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
function mount(){if(header)return;header=doc.createElement('header');header.id='dw-phone-header';menuBtn=button('menu','Open menu',toggleDrawer);menuBtn.setAttribute('aria-expanded','false');const brand=doc.createElement('div');brand.className='dw-phone-brand';brand.innerHTML='<img alt="" src="/images/logo.png"><span>DoWeo'+(robot?' Robotics':'')+'</span>';
 const searchButton=button('search','Search',()=>{closeDrawer();search()}),bellButton=button('bell','Notifications',()=>{closeDrawer();robot?robotRoute('notifications'):click('#notifications-toggle')}),accountButton=button('account','Account',()=>{closeDrawer();if(robot&&typeof window.dwRobotPreferences?.openPhoneAccount==='function')window.dwRobotPreferences.openPhoneAccount(accountButton);else if(!robot&&!$('#dw-profile-popover'))click('#nav-profile');else if(robot)robotRoute('settings')});searchButton.dataset.phoneAction='search';bellButton.dataset.phoneAction='notifications';accountButton.dataset.phoneAction='account';accountButton.setAttribute('aria-haspopup','dialog');accountButton.setAttribute('aria-expanded','false');const dot=doc.createElement('span');dot.className='dw-phone-notification-dot';dot.hidden=true;dot.setAttribute('aria-hidden','true');bellButton.append(dot);header.append(menuBtn,brand,searchButton,bellButton,accountButton);
 dock=doc.createElement('nav');dock.id='dw-phone-dock';dock.setAttribute('aria-label','Mobile navigation');const home=button('home','Overview',()=>{closeDrawer();robot?robotRoute('overview'):click('#nav-home')},true),primary=button('stack',robot?'Finance':'Trackers',()=>{closeDrawer();robot?robotRoute('budgets'):click('#nav-trackers')},true),add=button('plus','Create actions',openCreate);add.className='dw-phone-create';const chat=button('chat','Chat',()=>{closeDrawer();robot?robotRoute('chat'):click('#nav-chat')},true),more=button('more','More',toggleDrawer,true);home.dataset.destination='overview';primary.dataset.destination='primary';chat.dataset.destination='chat';more.dataset.destination='more';dock.append(home,primary,add,chat,more);scrim=doc.createElement('button');scrim.type='button';scrim.id='dw-phone-drawer-scrim';scrim.hidden=true;scrim.setAttribute('aria-label','Close menu');scrim.addEventListener('click',()=>closeDrawer(true));body.append(header,dock,scrim)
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
 if(bell){const source=robot?$('#r-app .r-reel-notifications'):$('#notifications-count');const count=robot?source?.querySelector('.r-notification-count,.r-notification-dot,.r-bell-count,[data-count]'):source;bell.hidden=!(count&&!count.hidden&&((Number(count.textContent?.trim())>0)||count.classList.contains('r-notification-dot')||Number(count.dataset.count)>0))}
}
function fitMoney(){
 moneyFrame=0;if(robot||!phone.matches||!body.classList.contains('dw-phone-ready'))return;
 const root=$('#dw-ref-home .dw-ref-stats');if(!root)return;
 if(amountsObserved!==root){moneyObserver?.disconnect();amountsObserved=root;moneyObserver=new ResizeObserver(queueMoney);moneyObserver.observe(root);for(const n of root.querySelectorAll('.dw-ref-stat'))moneyObserver.observe(n);new MutationObserver(queueMoney).observe(root,{childList:true,subtree:true,characterData:true})}
 const ctx=doc.createElement('canvas').getContext('2d');if(!ctx)return;
 for(const n of root.querySelectorAll('.dw-ref-stat-amount')){const w=n.getBoundingClientRect().width;if(w<10)continue;const font=getComputedStyle(n),max=n.closest('#dw-ref-stat-net')?30:25;ctx.font='650 '+max+'px '+font.fontFamily;const measured=ctx.measureText(n.textContent.trim()).width;const size=Math.max(10,Math.min(max,Math.floor(max*(w-2)/Math.max(1,measured))));const value=size+'px';if(n.style.getPropertyValue('--dw-money-font')!==value)n.style.setProperty('--dw-money-font',value)}
}
function queueMoney(){if(!moneyFrame)moneyFrame=requestAnimationFrame(fitMoney)}

let currentPhoneRoute='',memberWatcher=null,memberContainer=null;
let chromeAnchors=null,wallpaperObserver=null;
function syncWallpaper(){
 if(robot||!phone.matches)return;
 const art=$('#backdrop');if(!art)return;
 const image=art.style.backgroundImage;
 const fallback=body.matches('.dw-personal-light,[data-personal-theme=light]')||doc.documentElement.classList.contains('dw-personal-light')?'none':'linear-gradient(155deg,#142c40,#0b1e2d)';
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
 .avatar{width:34px!important;height:34px!important;flex:0 0 34px!important}.name{font-size:14px!important}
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
 .brand{display:flex;align-items:center;gap:9px;min-height:44px;flex:none;padding:0 4px;font-size:20px;font-weight:720;letter-spacing:-.025em}.brand img{width:30px;height:30px;object-fit:contain}.brand-close{margin-left:auto;width:44px;height:44px;display:grid;place-items:center;color:var(--drawer-muted);border-radius:8px}
 .tracker{display:grid;grid-template-columns:24px minmax(0,1fr) 18px;align-items:center;gap:9px;position:relative;min-height:56px;padding:7px 11px;border:1px solid var(--drawer-line);border-radius:10px;background:var(--drawer-panel);flex:none}.tracker>svg:first-child{color:var(--drawer-accent);width:23px;height:23px}.tracker>svg:last-child{width:17px;height:17px}.tracker-copy{display:grid;gap:2px;min-width:0}.tracker-name{font-size:15px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tracker small,.account small{color:var(--drawer-muted);font-size:12px;font-weight:450}.tracker select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.tracker:focus-within{outline:2px solid var(--drawer-accent)}
 .add{display:flex;justify-content:center;align-items:center;gap:6px;min-height:44px;flex:none;width:100%;background:var(--drawer-action);color:var(--drawer-on);border-radius:10px;font-size:15px;font-weight:700}.add svg{width:19px;height:19px}
 .groups{display:grid;gap:7px;flex:none}.group{display:grid;gap:1px}.section-title{display:flex;align-items:center;gap:9px;margin:4px 3px 4px;color:var(--drawer-muted);font-size:11px;font-weight:650;text-transform:uppercase;letter-spacing:.045em;min-height:19px}.section-title svg{width:17px;height:17px}.section-title:after{content:"";height:1px;flex:1;background:var(--drawer-line);opacity:.72}
 .row{position:relative;display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:8px 12px;border-radius:8px;font-size:14px;font-weight:550;line-height:1.2;flex:none}.row svg{width:19px;height:19px}.row .label{flex:1;min-width:0;overflow-wrap:anywhere}.row .chev{width:16px;height:16px;color:var(--drawer-muted)}.row[aria-current=page]{background:var(--drawer-selected);font-weight:650;color:var(--drawer-text)}.row[aria-current=page]>svg:first-child{color:var(--drawer-accent)}.row[aria-current=page]:after{content:"";position:absolute;right:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:var(--drawer-accent)}.row:active,.brand-close:active{background:var(--drawer-selected)}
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

function ensureDrawerClose(){const sidebar=side();if(!sidebar)return;if(!robot){mountPersonalDrawer();if(body.classList.contains('dw-phone-drawer-open'))refreshPersonalDrawer();return;}if(sidebar.querySelector('.dw-phone-drawer-close'))return;const close=doc.createElement('button');close.type='button';close.className='dw-phone-drawer-close';close.setAttribute('aria-label','Close navigation menu');close.innerHTML='<span>Menu</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';close.addEventListener('click',()=>closeDrawer(true));sidebar.prepend(close);if(!robot){const tools=doc.createElement('div');tools.className='dw-phone-drawer-tools';const label=doc.createElement('label');label.textContent='Current tracker';const select=doc.createElement('select');select.id='dw-phone-current-tracker';select.setAttribute('aria-label','Current tracker');select.addEventListener('change',()=>{const original=$('#tracker-select');if(!original||!select.value)return;const value=select.value;closeDrawer();click('#nav-home');original.value=value;original.dispatchEvent(new Event('change',{bubbles:true}));});label.append(select);const add=button('plus','Add',openCreate,true);tools.append(label,add);close.after(tools);syncDrawerTracker();}}
function syncDrawerTracker(){if(robot)return;const select=$('#dw-phone-current-tracker'),source=$('#tracker-select');if(!select)return;const options=Array.from(source?.options||[]);select.replaceChildren(...options.map(o=>new Option(o.textContent,o.value,o.defaultSelected,o.selected)));select.disabled=!options.length;if(source)select.value=source.value;}
let chatPlacement=null;
function placePhoneChat(active){if(robot)return;const pane=$('#dw-chats'),legal=$('.sq-legal-footer');if(active&&pane&&header){if(!chatPlacement){const nodes=[pane,legal].filter(Boolean);chatPlacement=nodes.map(node=>{const mark=doc.createComment('phone-chat-origin');node.before(mark);return [node,mark]});header.after(pane);if(legal)pane.after(legal);}}else if(chatPlacement){for(const [node,mark] of chatPlacement){if(mark.parentNode)mark.after(node);mark.remove()}chatPlacement=null;}}
function routePhone(){
 if(robot){const page=$('#r-app main[data-page]')?.dataset.page||'overview';if(currentPhoneRoute&&currentPhoneRoute!==page)window.scrollTo(0,0);currentPhoneRoute=page;return page}
 const route=body.matches('.dw-chats-open,.chat-view')?'chat':body.classList.contains('sq-finance-open')?'finance':body.classList.contains('sq-bills-open')?'bills':body.classList.contains('trackers-view')?'trackers':body.matches('.settings-view,.analytics-view,.notifications-view,.friends-view,.about-view,.sqev-page-open,.dw-polls-open,.split-view,.sq-help-view')?'other':'workspace';
 const tab=$('#tracker-dashboard')?.className.match(/sq-tab-(overview|expenses|members)/)?.[1]||'overview';
 const key=route==='workspace'?route+':'+tab:route==='finance'?route+':'+($('#sq-nextgen')?.dataset.section||''):route==='other'?route+':'+[...body.classList].filter(c=>/^(settings-view|analytics-view|notifications-view|friends-view|about-view|sqev-page-open|dw-polls-open|split-view|sq-help-view)$/.test(c)).join(','):route;
 if(body.dataset.phoneRoute!==route)body.dataset.phoneRoute=route;
 body.toggleAttribute('data-phone-workspace-tabs',route==='workspace'||route==='bills');
 if(currentPhoneRoute&&currentPhoneRoute!==key){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))}currentPhoneRoute=key;
 if(route==='finance'){const n=$('#sq-nextgen');if(n&&!n.hidden){for(const prop of ['position','inset','height','z-index','transform'])if(n.style.getPropertyPriority(prop)==='important')n.style.removeProperty(prop);if(body.style.overflow==='hidden')body.style.removeProperty('overflow')}}
 placePhoneSpace(route==='finance');placePhoneChat(route==='chat');
 if(route==='workspace'&&tab==='members')layoutMembers();
 return route;
}
let frame=0;function queue(){if(!frame)frame=requestAnimationFrame(sync)}
function sync(){frame=0;const ready=phone.matches&&!!side()&&(robot?!!$('#r-app .r-app-shell'):!body.matches('.sq-auth-loading,.sq-auth-guest')&&!doc.documentElement.matches('.sq-auth-loading,.sq-auth-guest')&&!$('#onboarding-page:not([hidden])'));if(ready)mount();body.classList.toggle('dw-phone-ready',ready);if(header){header.hidden=!ready;dock.hidden=!ready;if(!ready)closeDrawer()}flowChrome(ready);if(!ready){placePhoneSpace(false);placePhoneChat(false);delete body.dataset.phoneRoute;body.removeAttribute('data-phone-workspace-tabs');currentPhoneRoute='';return}ensureDrawerClose();const route=routePhone();updateHeader();queueMoney();
 const page=robot?$('#r-app main[data-page]')?.dataset.page:body.matches('.dw-chats-open,.chat-view')?'chat':(route==='trackers'||route==='finance'&&['trip','home'].includes($('#sq-nextgen')?.dataset.section))?'primary':body.matches('.dw-all-secondary-view,.sq-bills-open,.sq-finance-open,.settings-view,.notifications-view,.analytics-view,.friends-view,.about-view,.sqev-page-open,.dw-polls-open,.split-view,.sq-help-view')?'more':'overview';const active=!robot&&(route==='workspace'||route==='bills')?'overview':page==='chat'?'chat':robot&&['budgets','allocations','purchases','approvals','reimbursements','dues','reports','reimbursement-approvals'].includes(page)?'primary':page==='primary'?'primary':page==='overview'?'overview':'more';for(const n of dock.querySelectorAll('[data-destination]'))if(n.dataset.destination===active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')
}
doc.addEventListener('click',event=>{if(!body.classList.contains('dw-phone-drawer-open'))return;const n=event.target.closest('button,a');if(n&&(side()?.contains(n)||n.closest('.dw-desktop-side-flyout,#dw-trackers-flyout'))&&!n.matches('.r-group-toggle,.dw-nav-social-trigger,[aria-haspopup=true],[aria-haspopup=menu],[aria-controls][aria-expanded]')&&!n.closest('summary')){requestAnimationFrame(()=>closeDrawer())}},true);doc.addEventListener('keydown',event=>{if(event.key==='Escape'&&body.classList.contains('dw-phone-drawer-open')){event.preventDefault();closeDrawer(true)}if(event.key==='Tab'&&body.classList.contains('dw-phone-drawer-open')){const scope=!robot&&personalDrawer&&!personalDrawer.hidden?personalDrawer.shadowRoot:side();const items=[...scope.querySelectorAll('button:not([disabled]),a[href],summary,select:not([disabled])')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');if(!items.length)return;const first=items[0],last=items[items.length-1];const focused=scope.activeElement||doc.activeElement;if(event.shiftKey&&focused===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&focused===last){event.preventDefault();first.focus()}}});
new MutationObserver(queue).observe(body,{attributes:true,attributeFilter:['class'],childList:true});if(robot&&$('#r-app'))new MutationObserver(queue).observe($('#r-app'),{childList:true});new MutationObserver(queue).observe(doc.documentElement,{attributes:true,attributeFilter:['class']});phone.addEventListener('change',queue);doc.addEventListener('doweo:uiupdated',queue);doc.addEventListener('click',()=>{queue();requestAnimationFrame(queue)},true);window.addEventListener('squareup:tracker-detail',queue);doc.addEventListener('doweo:phone-profile-updated',queue);doc.addEventListener('load',event=>{if(event.target instanceof HTMLImageElement&&event.target.closest('.r-account-tool'))queue()},true);doc.fonts?.ready.then(queueMoney);function fitKeyboard(){if(!phone.matches)return;const vv=window.visualViewport;const height=Math.round(vv?.height||innerHeight),offset=Math.max(0,Math.round(vv?.offsetTop||0));doc.documentElement.style.setProperty('--dw-phone-visual-height',height+'px');doc.documentElement.style.setProperty('--dw-phone-visual-top',offset+'px');const typing=doc.documentElement.clientHeight-height-offset>100;body.classList.toggle('dw-phone-keyboard',typing);if(robot&&typing)body.classList.remove('dw-phone-drawer-open')}window.visualViewport?.addEventListener('resize',fitKeyboard,{passive:true});window.visualViewport?.addEventListener('scroll',fitKeyboard,{passive:true});window.addEventListener('resize',fitKeyboard,{passive:true});fitKeyboard();queue();
})();
