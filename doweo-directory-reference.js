/* Shared All Trackers / Trips / Households directory. The native controllers
   continue to own navigation, member counts, access, photos and mutations. */
(function(){
 'use strict';
 const body=document.body,doc=document;
 const paths={
  layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  plane:'<path d="M17 4c2-1.4 4.1-1.5 4.5-1s.3 2.6-1 4.4l-4.1 4.4 1.5 7.6-1.8 1.8-3.8-5.3-3.5 3.5.2 2.4-1.6 1.1-1.7-4-4-1.7 1.1-1.6 2.4.2 3.5-3.6-5.3-3.7 1.8-1.8 7.6 1.5z"/>',
  home:'<path d="m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  link:'<path d="m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0) scale(.92)"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  users:'<circle cx="9" cy="7" r="3"/><path d="M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2ZM16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 4 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.4l6.1-.9z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  filter:'<path d="M3 5h7m4 0h7M3 12h13m4 0h1M3 19h3m4 0h11"/><circle cx="12" cy="5" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="8" cy="19" r="2"/>'
 };
 function icon(kind){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(paths[kind]||paths.layers)+'</svg>'}
 const desktop=()=>window.innerWidth>=901;
 const button=(label,kind,action)=>{const b=doc.createElement('button');b.type='button';if(kind)b.innerHTML=icon(kind);b.append(doc.createTextNode(label));b.onclick=action;return b;};
 function setText(node,value){if(node&&node.textContent!==value)node.textContent=value;}
 function filterIcons(nav,map){if(!nav)return;for(const b of nav.querySelectorAll('button')){if(b.querySelector('svg'))continue;const type=map[b.dataset.tripFilter||b.dataset.directoryFilter];if(type)b.insertAdjacentHTML('afterbegin',icon(type));}}
 function decorateCard(card,kind,description,count){
  const cover=card.querySelector('.tracker-tile-banner,.dw-trip-list-cover,.sq-ng-workspace-cover');
  const content=card.querySelector('.tracker-tile-body,.dw-trip-list-body,.sq-ng-workspace-card-body');
  if(!cover||!content)return;
  if(!cover.querySelector('.dw-card-cover-icon')){
   const glyph=doc.createElement('span');glyph.className='dw-card-cover-icon';glyph.setAttribute('aria-hidden','true');glyph.innerHTML=icon(kind==='trip'?'plane':kind==='home'?'home':'layers');cover.append(glyph);
  }
  let meta=content.querySelector('.dw-directory-card-meta');
  if(!meta){
   meta=doc.createElement('span');meta.className='dw-directory-card-meta';
   const note=doc.createElement('span');note.innerHTML=icon(kind==='trip'?'calendar':kind==='home'?'home':'clock')+'<span></span>';
   const members=doc.createElement('span');members.className='dw-directory-count';members.innerHTML=icon('users')+'<span></span>';
   meta.append(note,members);
   const title=content.querySelector('.tracker-tile-head,h3,strong');title?.after(meta);if(!meta.isConnected)content.append(meta);
  }
  setText(meta.firstElementChild.lastElementChild,String(description||''));
  setText(meta.lastElementChild.lastElementChild,String(count??'—'));
  meta.lastElementChild.setAttribute('aria-label',String(count??'Unknown')+(kind==='trip'?' travelers or members':' members'));
  if(kind!=='trip'&&!card.dataset.dwDirectoryTapBound){
   card.dataset.dwDirectoryTapBound='true';
   const selector=kind==='home'?'.sq-ng-workspace-open':'.tile-open';
   const title=content.querySelector('h3')?.textContent||'';
   const original=card.querySelector(selector);if(original)original.setAttribute('aria-label','Open '+title);
   card.addEventListener('click',event=>{
    if(!desktop()||event.target.closest('button,summary,details,a,input,select,[role=dialog],.tracker-tile-menu-panel'))return;
    card.querySelector(selector)?.click();
   });
  }
 }
 function addCreateTile(grid,kind,onClick){
  if(!grid||grid.querySelector(':scope>.dw-directory-create-tile'))return;
  const tile=doc.createElement('div');tile.className='dw-directory-create-tile';
  const add=button('Create '+kind,null,onClick);const plus=doc.createElement('span');plus.className='dw-directory-plus';plus.textContent='+';plus.setAttribute('aria-hidden','true');add.prepend(plus);tile.append(add);grid.append(tile);
 }
 function filterButtons(nav,buttons,onFilter){
  for(const [id,label,kind] of buttons){
   const b=button(label,kind,()=>{for(const item of nav.querySelectorAll('button'))item.setAttribute('aria-pressed',String(item===b));onFilter(id)});b.dataset.directoryFilter=id;b.setAttribute('aria-pressed',String(id==='all'));nav.append(b);
  }
 }
 function searchField(placeholder){
  const field=doc.createElement('label');field.className='dw-directory-search-field';field.innerHTML=icon('search');const input=doc.createElement('input');input.type='search';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder.replace(/…$/,''));field.append(input);return {field,input};
 }
 function householdDirectory(directory,listPanel,list){
  if(directory.querySelector('.dw-directory-house-controls'))return;
  const guidance=list.matches('.sq-ng-workspace-empty')?list.querySelector('p'):null;
  if(guidance?.textContent.includes('Link existing tracker above'))guidance.textContent='Create a household or link an existing tracker to get started.';
  const controls=doc.createElement('div');controls.className='dw-directory-house-controls';
  const nav=doc.createElement('nav');nav.setAttribute('aria-label','Household filters');
  const {field,input}=searchField('Search households…');
  controls.append(nav,field);listPanel.before(controls);
  const grid=list.matches('.sq-ng-workspace-directory-grid')?list:doc.createElement('div');
  if(grid!==list){grid.className='sq-ng-workspace-directory-grid';list.after(grid)}
  let selected='all';
  const empty=doc.createElement('p');empty.className='dw-directory-empty';empty.textContent='No households match these filters.';empty.hidden=true;grid.append(empty);
  function filter(){
   const q=input.value.trim().toLowerCase();let visible=0,rows=0;
   for(const row of grid.querySelectorAll('.dw-household-swipe-row')){
    rows++;const card=row.querySelector('.sq-ng-workspace-directory-card');
    const match=(!q||card?.textContent.toLowerCase().includes(q))&&(selected==='all'||(selected==='mine'?row.dataset.dwDirectoryRole==='owner':row.dataset.dwDirectoryRole!=='owner'));
    if(row.hidden===match)row.hidden=!match;if(match)visible++;
   }
   empty.hidden=!rows||visible>0;
  }
  filterButtons(nav,[['all','All Households','grid'],['mine','My Households','home'],['shared','Shared','users']],id=>{selected=id;filter()});
  input.addEventListener('input',filter);
  addCreateTile(grid,'Household',()=>directory.querySelector('#sq-ng-workspace-new')?.click());
 }
 window.dwDirectoryReference={icon,decorateCard,addCreateTile,householdDirectory};

 // The native tracker gallery owns its real cards. This desktop presentation
 // adds search/favorites/ownership without changing how it fetches or opens them.
 let activeFilter='all';
 function trackerDirectory(){
  const page=doc.getElementById('trackers-page'),gallery=doc.getElementById('trackers-gallery'),toolbar=doc.getElementById('dw-trackers-toolbar');
  if(!page||!gallery||!toolbar)return;
  if(!desktop()){
   for(const card of gallery.querySelectorAll('.dw-directory-filtered'))card.classList.remove('dw-directory-filtered');
   return;
  }
  const titleRow=toolbar.querySelector('.dw-trackers-title');
  if(titleRow&&!titleRow.querySelector('.dw-directory-title-copy')){
   const heading=titleRow.querySelector('h2'),copy=doc.createElement('div');copy.className='dw-directory-title-copy';
   const mark=doc.createElement('span');mark.className='dw-directory-icon';mark.innerHTML=icon('layers');
   const subtitle=doc.createElement('p');subtitle.textContent='Track and split expenses across your groups.';
   heading.before(copy);copy.append(mark,heading,subtitle);heading.textContent='All Trackers';
   setText(titleRow.querySelector('#dw-trackers-new'),'+ Create Tracker');
  }
  const search=toolbar.querySelector('#dw-trackers-search');
  if(search&&!search.dataset.dwDirectoryBound){search.dataset.dwDirectoryBound='true';search.addEventListener('input',queue);}
  if(!toolbar.querySelector('.dw-directory-tracker-filters')){
   const box=doc.createElement('div');box.className='dw-trackers-collection-heading dw-directory-tracker-filters';const nav=doc.createElement('div');nav.setAttribute('role','group');nav.setAttribute('aria-label','Filter trackers');box.append(nav);toolbar.append(box);
   filterButtons(nav,[['all','All Trackers','grid'],['mine','My Trackers','layers'],['shared','Shared','users'],['favorites','Favorites','star']],id=>{activeFilter=id;trackerDirectory();queue()});
  }
  const searchText=search?.value.trim().toLowerCase()||'';let shown=0,total=0;
  for(const card of gallery.querySelectorAll('.tracker-tile')){
   const heading=card.querySelector('.tracker-tile-head h3');
   const description=card.querySelector('.sq-tile-last')?.textContent?.replace(/^Last activity\s*·\s*/,'')||'No activity yet';
   const count=card.querySelector('.sq-gallery-member-count')?.textContent?.match(/^\d+/)?.[0]||'—';
   decorateCard(card,'tracker',description,count);
   if(card.parentElement!==gallery)continue;
   total++;
   const type=card.dataset.dwDirectoryRole;
   const match=(!searchText||heading?.textContent.toLowerCase().includes(searchText))&&(activeFilter==='all'||(activeFilter==='mine'?type==='owner':activeFilter==='shared'?type!=='owner':card.classList.contains('sq-is-favorite')));
   if(card.classList.contains('dw-directory-filtered')===match)card.classList.toggle('dw-directory-filtered',!match);
   if(match)shown++;
  }
  let noMatch=gallery.querySelector(':scope>.dw-directory-tracker-empty');
  if(!noMatch){noMatch=doc.createElement('p');noMatch.className='dw-directory-empty dw-directory-tracker-empty';noMatch.textContent='No trackers match these filters.';noMatch.hidden=true;gallery.append(noMatch)}
  const hideEmpty=!total||shown>0;if(noMatch.hidden!==hideEmpty)noMatch.hidden=hideEmpty;
  const create=gallery.querySelector('#tracker-gallery-new');
  if(create&&!create.querySelector('.dw-directory-plus')){
   create.replaceChildren();const plus=doc.createElement('span');plus.className='dw-directory-plus';plus.textContent='+';plus.setAttribute('aria-hidden','true');create.append(plus,doc.createTextNode('Create Tracker'));
  }
 }
 const shadowStyle=`
 :host(:not([data-dw-directory-reference])) .rail{overflow-y:auto!important;scrollbar-width:thin!important}
 :host(:not([data-dw-directory-reference])) .brand .label{display:flex;align-items:center;gap:8px}
 :host(:not([data-dw-directory-reference]):not([data-collapsed])) .brand .label:before{content:"";display:block;width:28px;height:28px;flex:none;border-radius:7px;background:url("/icons/icon-192.png") center/cover}
 :host(:not([data-dw-directory-reference])[data-collapsed]) .brand .label{display:none!important}
 @media(max-height:850px){:host(:not([data-dw-directory-reference])) .rail{gap:3px!important;padding:10px!important}:host(:not([data-dw-directory-reference])) .row{height:32px!important}:host(:not([data-dw-directory-reference])) .context{min-height:44px!important;margin:4px 0!important}:host(:not([data-dw-directory-reference])) .account{min-height:45px!important;margin-top:5px!important;padding-top:6px!important}}
 :host([data-dw-directory-reference]){background:var(--dir-rail-solid,#1a3548)!important;border-radius:29px!important;overflow:hidden!important;color:var(--dir-ink)!important;z-index:100!important}
 :host([data-dw-directory-reference]) .rail{padding:12px!important;gap:4px!important;overflow-y:auto!important;scrollbar-width:thin!important}
 :host([data-dw-directory-reference]) .brand{height:42px!important;font-size:22px!important;gap:8px!important;justify-content:flex-start!important;padding:0 4px!important}
 :host([data-dw-directory-reference]) .brand .label{display:flex!important;align-items:center;gap:8px;font-weight:750!important;letter-spacing:-.03em!important}
 :host([data-dw-directory-reference]) .brand .label:before{content:"";display:block;width:31px;height:31px;flex:none;border-radius:8px;background:url('/icons/icon-192.png') center/cover}
 :host([data-dw-directory-reference]) .brand button{margin-left:auto}
 :host([data-dw-directory-reference]) .context{height:46px!important;min-height:44px!important;background:rgba(76,110,139,.12)!important;border:1px solid var(--dir-line)!important;border-radius:16px!important;margin:8px 0 6px!important}
 :host([data-dw-directory-reference]) .context .copy small{display:none!important}
 :host([data-dw-directory-reference]) .context .copy strong{font-size:15px!important}
 :host([data-dw-directory-reference]) .add{height:42px!important;background:var(--dir-accent)!important;border-radius:14px!important;color:var(--dir-on)!important;font-size:15px!important}
 :host([data-dw-directory-reference]) .caption{font-size:12px!important;color:var(--dir-muted)!important}
 :host([data-dw-directory-reference]) .row{height:34px!important;border-radius:12px!important;font-size:14px!important;gap:11px!important;font-weight:600!important;color:var(--dir-ink)!important}
 :host([data-dw-directory-reference]) .row svg{width:21px!important;height:21px!important}
 :host([data-dw-directory-reference]) .row:not([data-directory-current]).active{background:transparent!important;color:var(--dir-ink)!important}
 :host([data-dw-directory-reference]) .row:is([data-directory-current]){background:rgba(157,126,178,.42)!important;box-shadow:inset 0 0 0 1px var(--dir-line)!important;color:var(--dir-ink)!important}
 :host([data-dw-directory-reference]) #dw-reel-quick-tools{display:none!important}
 :host([data-dw-directory-reference]) .utility{border-color:var(--dir-line)!important}
 :host([data-dw-directory-reference]) .account{border-color:var(--dir-line)!important;color:var(--dir-ink)!important}
 :host([data-dw-directory-reference]) .account .copy small{color:var(--dir-muted)!important}
 :host([data-dw-directory-reference]) .switch{border:1px solid var(--dir-accent)!important}
 :host([data-dw-directory-reference][data-collapsed]) .rail{padding:8px!important}
 :host([data-dw-directory-reference][data-collapsed]) .brand .label{display:none!important}
 :host([data-dw-directory-reference][data-collapsed]) .row{justify-content:center!important;padding:0!important}
 @media(max-height:800px){:host([data-dw-directory-reference]) .rail{padding:12px!important;gap:3px!important}:host([data-dw-directory-reference]) .row{height:32px!important;font-size:13px!important}:host([data-dw-directory-reference]) .context{margin:4px 0!important;height:44px!important;min-height:44px!important}:host([data-dw-directory-reference]) .add{height:37px!important;font-size:15px!important}:host([data-dw-directory-reference]) .brand{height:36px!important;font-size:20px!important}}
 `;
 function sidebar(enabled){
  const host=doc.getElementById('dw-clean-personal-rail'),root=host?.shadowRoot;if(!root)return;
  if(host.hasAttribute('data-dw-directory-reference')!==enabled)host.toggleAttribute('data-dw-directory-reference',enabled);
  if(!root.getElementById('dw-directory-rail-style')){const style=doc.createElement('style');style.id='dw-directory-rail-style';style.textContent=shadowStyle;root.append(style)}
  for(const row of root.querySelectorAll('.row')){const on=enabled&&(row.dataset.destination==='nav-trackers'||row.dataset.mcDestination==='nav-trackers');if(row.hasAttribute('data-directory-current')!==on)row.toggleAttribute('data-directory-current',on);}
 }
 function topTools(){
  let tools=doc.getElementById('dw-directory-tools');
  if(!tools){
   tools=doc.createElement('div');tools.id='dw-directory-tools';tools.setAttribute('aria-label','Workspace tools');tools.hidden=true;
   function tool(label,kind,fn){const b=doc.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.innerHTML=icon(kind);b.onclick=fn;return b}
   tools.append(tool('Search DoWeo','search',()=>{if(typeof window.dwOpenGlobalSearch==='function')window.dwOpenGlobalSearch();else doc.querySelector('#dw-all-top-tools [data-dw-all-tool=search]')?.click();}));
   tools.append(tool('Notifications','bell',()=>{const target=doc.querySelector('#dw-all-top-tools [data-dw-all-tool=notifications]')||doc.getElementById('sq-mobile-notifications')||doc.getElementById('notifications-toggle');target?.click();}));
   const profile=doc.createElement('button');profile.type='button';profile.setAttribute('aria-label','Account settings');profile.onclick=()=>doc.getElementById('nav-profile')?.click();const image=doc.createElement('img');image.alt='';image.src='/icons/icon-192.png';profile.append(image);tools.append(profile);body.append(tools);
  }
  const source=doc.querySelector('#me-avatar img,#settings-avatar img,#dw-all-top-tools img');const photo=tools.querySelector('img');if(source?.src&&photo.src!==source.src)photo.src=source.src;
  return tools;
 }
 let queued=false;
 function sync(){
  queued=false;
  const hub=doc.getElementById('sq-nextgen');
  const authenticated=!body.matches('.dw-robotics,.sq-auth-guest,.sq-auth-loading')&&!doc.documentElement.matches('.sq-auth-guest,.sq-auth-loading');
  let route='';
  if(authenticated&&desktop()&&!body.matches('.sq-bills-open,.dw-chats-open,.dw-standalone-active,.dw-workspace-clearance-active')){
   if(body.classList.contains('sq-finance-open')&&!hub?.hidden&&['trip','home'].includes(hub?.dataset.section)&&!hub.hasAttribute('data-dw-trip-detail'))route=hub.dataset.section;
   else if(body.classList.contains('trackers-view')&&!body.classList.contains('sq-finance-open'))route='trackers';
  }
  const enabled=!!route;
  if(body.classList.contains('dw-directory-reference')!==enabled)body.classList.toggle('dw-directory-reference',enabled);
  if(enabled&&body.dataset.dwDirectory!==route)body.dataset.dwDirectory=route;else if(!enabled&&body.hasAttribute('data-dw-directory'))body.removeAttribute('data-dw-directory');
  const tools=topTools();if(tools.hidden===enabled)tools.hidden=!enabled;sidebar(enabled);
  if(enabled){
   const rail=doc.querySelector('body>aside.sidebar');const rect=rail?.getBoundingClientRect();
   const left=Math.ceil(rect?.right||230)+12,top=Math.max(60,Math.ceil(tools.getBoundingClientRect().bottom)+(window.innerHeight>=800?24:10));
   for(const [key,value] of [['--dw-directory-left',left+'px'],['--dw-directory-top',top+'px']])if(body.style.getPropertyValue(key)!==value)body.style.setProperty(key,value);
  }
  if(authenticated&&(route==='trackers'||!desktop()))trackerDirectory();
  if(hub?.hasAttribute('data-dw-visual-directory')){
   filterIcons(hub.querySelector('.dw-trip-controls nav'),{all:'grid',mine:'users',going:'plane',past:'clock'});
  }
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 new MutationObserver(queue).observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','data-section','data-dw-trip-detail','data-dw-visual-directory','src']});
 new MutationObserver(queue).observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('resize',queue,{passive:true});window.addEventListener('pageshow',queue);doc.addEventListener('DOMContentLoaded',queue);queue();
})();

