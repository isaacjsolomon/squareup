/* Presentation only. The drawer contains the real desktop navigation. */
(()=>{'use strict';
const doc=document,body=doc.body,phone=matchMedia('(max-width:760px)'),robot=location.pathname.startsWith('/robotics/'),embedded=new URL(location.href).searchParams.get('roboticsEmbed')==='1';
if(embedded)return;
const $=s=>doc.querySelector(s),icons={menu:'M4 6h16M4 12h16M4 18h16',home:'M3 10l9-7 9 7v10h-6v-7H9v7H3z',stack:'M3 7l9-4 9 4-9 4zM3 12l9 4 9-4M3 17l9 4 9-4',plus:'M12 5v14M5 12h14',chat:'M21 11a8 8 0 0 1-8 8H9l-5 2 1.5-5A8 8 0 1 1 21 11z',search:'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',account:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',more:'M5 12h.01M12 12h.01M19 12h.01'};
const glyph=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const click=s=>{const el=$(s);if(el&&!el.disabled){el.click();return true}return false};
const robotRoute=key=>{const route=window.dwRobotPreferences?.pages?.().find(x=>x[0]===key);if(route){route[2]();return true}return false};
const search=()=>robot?click('#r-app .r-header-search'):typeof window.dwOpenGlobalSearch==='function'?(window.dwOpenGlobalSearch(),true):click('#sq-mobile-search');
const robotNav=label=>{const el=[...doc.querySelectorAll('#r-app .r-side .r-nav-item')].find(n=>[n.querySelector('span')?.textContent,n.textContent,n.getAttribute('aria-label')].some(t=>t?.trim().toLowerCase()===label.toLowerCase()));if(el){el.click();return true}return false};
const side=()=>$(robot?'#r-app .r-side':'body>aside.sidebar');let header,dock,scrim,menuBtn,createDialog;
function closeDrawer(restore=false){const wasOpen=body.classList.contains('dw-phone-drawer-open');body.classList.remove('dw-phone-drawer-open');if(scrim)scrim.hidden=true;for(const panel of doc.querySelectorAll('.dw-desktop-side-flyout:not([hidden]),#dw-trackers-flyout:not([hidden])'))panel.hidden=true;menuBtn?.setAttribute('aria-expanded','false');if(wasOpen&&restore)menuBtn?.focus({preventScroll:true})}
function toggleDrawer(){if(body.classList.contains('dw-phone-drawer-open')){closeDrawer();return}if(robot){const shell=$('#r-app .r-app-shell');if(shell?.classList.contains('r-sidebar-collapsed'))shell.querySelector('.r-sidebar-collapse')?.click()}else if(body.classList.contains('side-collapsed'))click('#side-toggle');body.classList.add('dw-phone-drawer-open');syncDrawerTracker();scrim.hidden=false;menuBtn.setAttribute('aria-expanded','true');requestAnimationFrame(()=>{const first=side()?.querySelector('button:not([disabled]),a[href],summary');first?.focus({preventScroll:true})})}
function button(icon,label,handler,caption=false){const b=doc.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.innerHTML=glyph(icon)+(caption?'<span>'+label+'</span>':'');b.addEventListener('click',handler);return b}
function openCreate(){
 closeDrawer();if(robot){click('#r-app .r-parity-add');return}
 if(!createDialog){createDialog=doc.createElement('dialog');createDialog.id='dw-phone-create-dialog';createDialog.setAttribute('aria-label','Create');body.append(createDialog)}
 createDialog.replaceChildren();const title=doc.createElement('h2');title.textContent='Create';createDialog.append(title);
 for(const [label,target,icon] of [['Create tracker','#tb-new','stack'],['Add expense','#quick-expense','plus'],['Log payment','#quick-payment','stack'],['Pay now','#quick-pay-now','stack'],['Quick split calculator','#sq-quick-calc-launch','stack'],['Scan receipt','#quick-receipt','stack'],['Split a bill','#quick-split','stack']]){
  const node=$(target);if(!node)continue;const item=button(icon,label,()=>{createDialog.close();if(target!=='#tb-new'&&body.matches('.dw-chats-open,.settings-view,.trackers-view,.analytics-view,.notifications-view,.friends-view,.about-view,.sq-finance-open,.sq-bills-open,.sqev-page-open,.dw-polls-open'))click('#nav-home');if(['#quick-receipt','#quick-split','#quick-expense','#quick-payment','#quick-pay-now'].includes(target)&&typeof window.dwOpenExpenseTool==='function')window.dwOpenExpenseTool(target.slice(1));else click(target)},true);item.disabled=!!node.disabled;createDialog.append(item)
 }
 const close=button('more','Close',()=>createDialog.close(),true);createDialog.append(close);if(!createDialog.open)createDialog.showModal()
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
function ensureDrawerClose(){const sidebar=side();if(!sidebar||sidebar.querySelector('.dw-phone-drawer-close'))return;const close=doc.createElement('button');close.type='button';close.className='dw-phone-drawer-close';close.setAttribute('aria-label','Close navigation menu');close.innerHTML='<span>Menu</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';close.addEventListener('click',()=>closeDrawer(true));sidebar.prepend(close);if(!robot){const tools=doc.createElement('div');tools.className='dw-phone-drawer-tools';const label=doc.createElement('label');label.textContent='Current tracker';const select=doc.createElement('select');select.id='dw-phone-current-tracker';select.setAttribute('aria-label','Current tracker');select.addEventListener('change',()=>{const original=$('#tracker-select');if(!original||!select.value)return;const value=select.value;closeDrawer();click('#nav-home');original.value=value;original.dispatchEvent(new Event('change',{bubbles:true}));});label.append(select);const add=button('plus','Add',openCreate,true);tools.append(label,add);close.after(tools);syncDrawerTracker();}}
function syncDrawerTracker(){if(robot)return;const select=$('#dw-phone-current-tracker'),source=$('#tracker-select');if(!select)return;const options=Array.from(source?.options||[]);select.replaceChildren(...options.map(o=>new Option(o.textContent,o.value,o.defaultSelected,o.selected)));select.disabled=!options.length;if(source)select.value=source.value;}
function routePhone(){
 if(robot){const page=$('#r-app main[data-page]')?.dataset.page||'overview';if(currentPhoneRoute&&currentPhoneRoute!==page)window.scrollTo(0,0);currentPhoneRoute=page;return page}
 const route=body.matches('.dw-chats-open,.chat-view')?'chat':body.classList.contains('sq-finance-open')?'finance':body.classList.contains('sq-bills-open')?'bills':body.classList.contains('trackers-view')?'trackers':body.matches('.settings-view,.analytics-view,.notifications-view,.friends-view,.about-view,.sqev-page-open,.dw-polls-open,.split-view,.sq-help-view')?'other':'workspace';
 const tab=$('#tracker-dashboard')?.className.match(/sq-tab-(overview|expenses|members)/)?.[1]||'overview';
 const key=route==='workspace'?route+':'+tab:route==='finance'?route+':'+($('#sq-nextgen')?.dataset.section||''):route==='other'?route+':'+[...body.classList].filter(c=>/^(settings-view|analytics-view|notifications-view|friends-view|about-view|sqev-page-open|dw-polls-open|split-view|sq-help-view)$/.test(c)).join(','):route;
 if(body.dataset.phoneRoute!==route)body.dataset.phoneRoute=route;
 body.toggleAttribute('data-phone-workspace-tabs',route==='workspace'||route==='bills');
 if(currentPhoneRoute&&currentPhoneRoute!==key){window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))}currentPhoneRoute=key;
 if(route==='finance'){const n=$('#sq-nextgen');if(n&&!n.hidden){for(const prop of ['position','inset','height','z-index','transform'])if(n.style.getPropertyPriority(prop)==='important')n.style.removeProperty(prop);if(body.style.overflow==='hidden')body.style.removeProperty('overflow')}}
 placePhoneSpace(route==='finance');
 if(route==='workspace'&&tab==='members')layoutMembers();
 return route;
}
let frame=0;function queue(){if(!frame)frame=requestAnimationFrame(sync)}
function sync(){frame=0;const ready=phone.matches&&!!side()&&(robot?!!$('#r-app .r-app-shell'):!body.matches('.sq-auth-loading,.sq-auth-guest')&&!doc.documentElement.matches('.sq-auth-loading,.sq-auth-guest')&&!$('#onboarding-page:not([hidden])'));if(ready)mount();body.classList.toggle('dw-phone-ready',ready);if(header){header.hidden=!ready;dock.hidden=!ready;if(!ready)closeDrawer()}flowChrome(ready);if(!ready){placePhoneSpace(false);delete body.dataset.phoneRoute;body.removeAttribute('data-phone-workspace-tabs');currentPhoneRoute='';return}ensureDrawerClose();const route=routePhone();updateHeader();queueMoney();
 const page=robot?$('#r-app main[data-page]')?.dataset.page:body.matches('.dw-chats-open,.chat-view')?'chat':(route==='trackers'||route==='finance'&&['trip','home'].includes($('#sq-nextgen')?.dataset.section))?'primary':body.matches('.dw-all-secondary-view,.sq-bills-open,.sq-finance-open,.settings-view,.notifications-view,.analytics-view,.friends-view,.about-view,.sqev-page-open,.dw-polls-open,.split-view,.sq-help-view')?'more':'overview';const active=!robot&&(route==='workspace'||route==='bills')?'overview':page==='chat'?'chat':robot&&['budgets','allocations','purchases','approvals','reimbursements','dues','reports','reimbursement-approvals'].includes(page)?'primary':page==='primary'?'primary':page==='overview'?'overview':'more';for(const n of dock.querySelectorAll('[data-destination]'))if(n.dataset.destination===active)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')
}
doc.addEventListener('click',event=>{if(!body.classList.contains('dw-phone-drawer-open'))return;const n=event.target.closest('button,a');if(n&&(side()?.contains(n)||n.closest('.dw-desktop-side-flyout,#dw-trackers-flyout'))&&!n.matches('.r-group-toggle,.dw-nav-social-trigger,[aria-haspopup=true],[aria-haspopup=menu],[aria-controls][aria-expanded]')&&!n.closest('summary')){requestAnimationFrame(()=>closeDrawer())}},true);doc.addEventListener('keydown',event=>{if(event.key==='Escape'&&body.classList.contains('dw-phone-drawer-open')){event.preventDefault();closeDrawer(true)}if(event.key==='Tab'&&body.classList.contains('dw-phone-drawer-open')){const items=[...side().querySelectorAll('button:not([disabled]),a[href],summary,select')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden');if(!items.length)return;const first=items[0],last=items[items.length-1];if(event.shiftKey&&doc.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&doc.activeElement===last){event.preventDefault();first.focus()}}});
new MutationObserver(queue).observe(body,{attributes:true,attributeFilter:['class'],childList:true});if(robot&&$('#r-app'))new MutationObserver(queue).observe($('#r-app'),{childList:true});new MutationObserver(queue).observe(doc.documentElement,{attributes:true,attributeFilter:['class']});phone.addEventListener('change',queue);doc.addEventListener('doweo:uiupdated',queue);doc.addEventListener('click',()=>{queue();requestAnimationFrame(queue)},true);window.addEventListener('squareup:tracker-detail',queue);doc.addEventListener('doweo:phone-profile-updated',queue);doc.addEventListener('load',event=>{if(event.target instanceof HTMLImageElement&&event.target.closest('.r-account-tool'))queue()},true);doc.fonts?.ready.then(queueMoney);function fitKeyboard(){if(!phone.matches)return;const vv=window.visualViewport;const height=Math.round(vv?.height||innerHeight),offset=Math.max(0,Math.round(vv?.offsetTop||0));doc.documentElement.style.setProperty('--dw-phone-visual-height',height+'px');const typing=doc.documentElement.clientHeight-height-offset>100;body.classList.toggle('dw-phone-keyboard',typing);if(robot&&typing)body.classList.remove('dw-phone-drawer-open')}window.visualViewport?.addEventListener('resize',fitKeyboard,{passive:true});window.visualViewport?.addEventListener('scroll',fitKeyboard,{passive:true});window.addEventListener('resize',fitKeyboard,{passive:true});fitKeyboard();queue();
})();
