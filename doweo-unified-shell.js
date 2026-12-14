/* Shared DoWeo desktop shell. No page is replaced: original screen instances,
   commands, active tracker, finance state and the mobile bottom navigation remain. */
(function(){
  'use strict';
  if(document.getElementById('dw-all-topbar'))return;
  const body=document.body;
  const dashboard=document.getElementById('tracker-dashboard');
  const sidebar=document.querySelector('body > aside.sidebar');
  const sidebarNav=sidebar?.querySelector('.squareup-nav');
  const existingTabs=dashboard?.querySelector(':scope > .sq-workspace-tabs');
  if(!body||!dashboard||!sidebarNav||!existingTabs)return;
  const desktop=window.matchMedia('(min-width:901px)');
  const pageStates=['trackers-view','analytics-view','settings-view','about-view',
    'friends-view','notifications-view','split-view','sq-help-view',
    'sq-finance-open','sq-bills-open','dw-polls-open','dw-chats-open'];
  const visible=id=>{const node=document.getElementById(id);return !!node&&!node.hidden&&!!node.getClientRects().length;};
  const bar=document.createElement('header');bar.id='dw-all-topbar';bar.setAttribute('aria-label','DoWeo navigation');
  const tabs=document.createElement('nav');tabs.id='dw-all-top-tabs';tabs.setAttribute('aria-label','Tracker sections');
  const items=[['overview','Overview'],['expenses','Expenses'],['bills','Bills'],['members','Members']];
  for(const [key,label] of items){
    const button=document.createElement('button');button.type='button';
    button.dataset.dwAllTab=key;button.dataset.dwShellKey=key;
    button.textContent=label;button.setAttribute('aria-current','false');
    tabs.append(button);
  }
  const tools=document.createElement('div');tools.id='dw-all-top-tools';tools.setAttribute('aria-label','Account shortcuts');
  const svg=(paths)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths+'</svg>';
  const icons={
    search:'<circle cx="10.7" cy="10.7" r="7"/><path d="m16 16 5 5"/>',
    notifications:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
    home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    trackers:'<path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    analytics:'<path d="M4 20V4m5 16v-6m5 6V8m5 12V5"/>',
    cashflow:'<path d="M3 3v18h18"/><path d="m6 15 4-4 3 2 5-7"/><path d="M16 6h2v2"/>',
    events:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
    social:'<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M19 8v8m-4-4h8"/>',
    more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    chat:'<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z"/>',
    account:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    about:'<circle cx="12" cy="12" r="10"/><path d="M12 11v6"/><circle cx="12" cy="7.5" r="1" fill="currentColor" stroke="none"/>',
    privacy:'<path d="M5 3h11l3 3v15H5zM16 3v4h3M8 11h8M8 15h8M8 19h5"/>',
    polls:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8m-8 4h8m-8 4h5"/>',
    default:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8"/>'
  };
  const toolLabels=[['search','Search DoWeo'],['notifications','Notifications'],['account','Open account']];
  for(const [key,label] of toolLabels){
    const button=document.createElement('button');button.type='button';
    button.dataset.dwAllTool=key;button.className='dw-all-tool';button.setAttribute('aria-label',label);
    button.dataset.dwShellKey=key==='account'?'openAccount':key==='search'?'search':'notifications';
    button.title=label;
    if(key==='account')button.innerHTML='<span class="dw-all-avatar-text">ME</span>';
    else button.innerHTML=svg(icons[key])+(key==='notifications'?'<span class="dw-all-notification-dot" hidden></span>':'');
    if(key==='search'){const label=document.createElement('span');label.className='dw-visible-search-label';label.textContent='Search anything…';button.append(label);const hint=document.createElement('kbd');hint.textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';hint.className='dw-visible-search-hint';button.append(hint);}
    tools.append(button);
  }
  bar.append(tabs,tools);
  const searchStyle=document.createElement('style');
  searchStyle.textContent='@media(min-width:901px){html body:not(.dw-robotics) #dw-all-topbar #dw-all-top-tools button.dw-all-tool[data-dw-all-tool="search"]{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:9px!important;width:clamp(160px,19vw,260px)!important;flex-basis:auto!important;height:34px!important;padding:0 10px!important;border:1px solid var(--mc-line,#363746)!important;background:var(--mc-panel,#20212d)!important;color:var(--mc-muted,#b8bacb)!important;border-radius:8px!important;font:500 13px Inter,system-ui,sans-serif!important;text-align:left!important} #dw-all-top-tools .dw-visible-search-label{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} #dw-all-top-tools .dw-visible-search-hint{font:500 11px Inter,system-ui,sans-serif;white-space:nowrap;opacity:.8} #dw-all-top-tools [data-dw-all-tool="search"] svg{flex:none}}';
  document.head.append(searchStyle);
  // Outside the dashboard, which is display:none on other routes.
  // Keep the shared fixed header outside transformed/positioned page containers.
  // This anchors the tabs to the viewport on every desktop route.
  document.body.appendChild(bar);

  function originalTab(name){return existingTabs.querySelector('[data-sq-tab="'+name+'"]');}
  tabs.addEventListener('click',event=>{
    const button=event.target.closest('[data-dw-all-tab]');
    if(!button)return;
    const section=button.dataset.dwAllTab;
    const home=document.getElementById('nav-home');
    home?.click(); // Normal router clears Analytics, Bills, More, Settings, etc.
    if(section!=='overview'){
      requestAnimationFrame(()=>originalTab(section)?.click());
    }
    requestAnimationFrame(sync);
    setTimeout(sync,120);
  });
  tools.addEventListener('click',event=>{
    const button=event.target.closest('[data-dw-all-tool]');if(!button)return;
    const key=button.dataset.dwAllTool;
    if(key==='search'&&typeof window.dwOpenGlobalSearch==='function'){window.dwOpenGlobalSearch();return;}
    const homeButton=document.querySelector('#dw-ref-toolbar [data-ref-tool="'+key+'"]');
    if(homeButton){homeButton.click();return;}
    if(key==='search')document.querySelector('.sq-search-launch')?.click();
    else if(key==='notifications')document.getElementById('notifications-toggle')?.click();
    else document.getElementById('nav-profile')?.click();
  });
  function syncProfile(){
    const a=document.querySelector('#dw-ref-toolbar [data-ref-tool="account"]');
    const dst=tools.querySelector('[data-dw-all-tool="account"]');
    if(!dst)return;
    const profile=document.getElementById('me-avatar');
    const from=a?.querySelector('.dw-ref-avatar-label')?.textContent?.trim();
    const who=document.getElementById('who')?.textContent?.trim()||'';
    dst.querySelector('.dw-all-avatar-text').textContent=from||who.split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0]?.toUpperCase()).join('')||'ME';
    const bg=profile?getComputedStyle(profile).backgroundImage:'none';
    if(bg&&bg!=='none'){dst.style.backgroundImage=bg;dst.classList.add('dw-all-has-photo');}
    else{dst.style.backgroundImage='';dst.classList.remove('dw-all-has-photo');}
    const count=document.getElementById('notifications-count');
    const dot=tools.querySelector('.dw-all-notification-dot');
    if(dot)dot.hidden=!(count&&!count.hidden&&count.textContent?.trim());
  }

  const nameFor=el=>{
    const raw=(el.id||'').toLowerCase();
    if(raw.includes('cashflow'))return 'cashflow';
    if(raw.includes('notification'))return 'notifications';
    if(raw.includes('analytic'))return 'analytics';
    if(raw.includes('tracker'))return 'trackers';
    if(raw.includes('poll'))return 'polls';
    if(raw.includes('event')||raw.includes('sqev'))return 'events';
    if(raw.includes('chat'))return 'chat';
    if(raw.includes('friend')||raw.includes('social'))return 'social';
    if(raw.includes('home'))return 'home';
    if(raw.includes('profile')||raw.includes('setting'))return 'account';
    if(raw.includes('privacy')||raw.includes('terms'))return 'privacy';
    if(raw.includes('about'))return 'about';
    if(raw.includes('more'))return 'more';
    const name=(el.querySelector('.dw-nav-group-name,.dw-social-label,.sq-nav-label')?.textContent||
      el.getAttribute('aria-label')||el.textContent||'').trim().toLowerCase();
    for(const key of ['cash flow','notification','analytic','tracker','event','poll','chat','friend','social','home','account','setting','more','about','privacy']){
      if(name.includes(key))return ({'cash flow':'cashflow',notification:'notifications',analytic:'analytics',tracker:'trackers',
        event:'events',friend:'social',setting:'account'}[key]||key);
    }
    return 'default';
  };
  // UI_RELEASE: doweo-wallet-bills-20261128-v1
  // The desktop flyout adds a shortcut, not a second Bills screen.
  function syncWalletBills(){
    const panel=document.getElementById('dw-my-wallet-flyout');
    if(!panel)return;
    let button=panel.querySelector('#dw-wallet-bills');
    if(!desktop.matches){button?.remove();return;}
    const original=document.getElementById('sq-bills-open');
    if(!original)return;
    if(!button){
      button=document.createElement('button');
      button.type='button';button.id='dw-wallet-bills';button.className='sq-nav-link';
      // The legacy flyout only allowed its original three children.
      button.style.setProperty('display','flex','important');
      const icon=document.createElement('span');icon.className='sq-nav-icon';
      icon.setAttribute('aria-hidden','true');icon.innerHTML=svg(icons.events);
      const label=document.createElement('span');label.className='sq-nav-label';
      label.dataset.dwShellKey='bills';label.textContent='Bills';
      button.append(icon,label);
      button.addEventListener('click',event=>{
        event.preventDefault();event.stopPropagation();
        // Dispatch the real Bills action so tracker selection, routing and data
        // all remain shared with the existing sidebar entry.
        const native=document.getElementById('dw-rail-bills')||document.getElementById('sq-bills-open');
        native?.click();
        schedule();
      });
      panel.append(button);
    }
    const source=original.querySelector('.sq-nav-label');
    const label=button.querySelector('.sq-nav-label');
    if(source?.textContent?.trim()&&label.textContent!==source.textContent)label.textContent=source.textContent;
    const active=body.classList.contains('sq-bills-open');
    button.classList.toggle('active',active);
    if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  }
  const originalSidebarStyles=new Map();
  function repairSidebar(){
    if(!desktop.matches){
      sidebarNav.querySelector("#dw-sidebar-chat")?.remove();
      // Exact original inline styles return when the site switches to mobile.
      // The main phone navigation, sheets and More grid never use these icons.
      for(const [element,previous] of originalSidebarStyles){
        if(!element.isConnected)continue;
        if(previous===null)element.removeAttribute('style');
        else element.setAttribute('style',previous);
      }
      originalSidebarStyles.clear();
      return;
    }
    const social=sidebarNav.querySelector(':scope > .dw-nav-social-trigger');
    const originalChat=document.querySelector('#dw-social-flyout #nav-chat');
    if(social&&originalChat&&!sidebarNav.querySelector('#dw-sidebar-chat')){
      const shortcut=document.createElement('button');
      shortcut.type='button';
      shortcut.id='dw-sidebar-chat';
      shortcut.className='sq-nav-link';
      shortcut.dataset.sqDestination='nav-chat';
      const icon=originalChat.querySelector('.sq-nav-icon').cloneNode(true);
      icon.className='dw-all-nav-icon';
      icon.setAttribute('aria-hidden','true');
      shortcut.append(icon,originalChat.querySelector('.sq-nav-label').cloneNode(true));
      shortcut.style.setProperty('order',getComputedStyle(social).order,'important');
      social.before(shortcut);
    }
    // Anchor Cash Flow to the real desktop nav immediately ahead of Analytics.
    // This fixes older flex ordering and avoids proxy links or duplicate buttons.
    const cashflow=sidebarNav.querySelector(':scope > #nav-cashflow');
    const analytics=sidebarNav.querySelector(':scope > #nav-analytics');
    if(cashflow&&analytics&&cashflow.nextElementSibling!==analytics)
      sidebarNav.insertBefore(cashflow,analytics);
    // Every direct navigation surface, including independently implemented
    // Social/More controls, gets the exact same icon box and text metrics.
    const entries=[
      ...sidebarNav.querySelectorAll(':scope > button.sq-nav-link'),
      ...sidebarNav.querySelectorAll(':scope > .dw-nav-social-trigger'),
      ...sidebarNav.querySelectorAll(':scope > .dw-nav-group > summary'),
      ...sidebarNav.querySelectorAll(':scope > details > summary')
    ];
    for(const entry of new Set(entries)){
      if(!entry.isConnected||entry.hidden||getComputedStyle(entry).display==='none')continue;
      // My Wallet provides its own approved outlined snap-wallet SVG.
      // Keep that original icon and never inject a generic second symbol.
      const isMyWallet=entry.id==='dw-personal-finance';
      let mark=entry.querySelector(':scope > .dw-all-nav-icon');
      if(isMyWallet){
        mark?.remove();
        entry.querySelector(':scope > .dw-ref-static-icon')?.remove();
        mark=entry.querySelector(':scope > .dw-my-wallet-icon');
      }
      if(!mark&&!isMyWallet){
        mark=document.createElement('span');mark.className='dw-all-nav-icon';
        mark.setAttribute('aria-hidden','true');
        mark.innerHTML=svg(icons[nameFor(entry)]||icons.default);
        entry.prepend(mark);
      }
      if(!mark)continue;
      // Historical DoWeo styles include higher-specificity !important icon
      // hiding rules. Important inline presentation wins without replacing the
      // real buttons, click handlers, flyouts, accessible names or labels.
      const force=(el,key,value)=>{
        if(!originalSidebarStyles.has(el))originalSidebarStyles.set(el,el.getAttribute('style'));
        el.style.setProperty(key,value,'important');
      };
      for(const [key,value] of Object.entries({
        display:'inline-flex',visibility:'visible',opacity:'1',width:'27px',height:'27px',
        'min-width':'27px','min-height':'27px',flex:'0 0 27px',
        'align-items':'center','justify-content':'center',
        margin:'0 13px 0 0',padding:'0',position:'static',transform:'none',
        'clip-path':'none',color:'#F3F8FC'
      }))force(mark,key,value);
      const glyph=mark.querySelector('svg');
      if(glyph){
        for(const [key,value] of Object.entries({
          display:'block',visibility:'visible',opacity:'1',width:'25px',height:'25px',
          stroke:'#F3F8FC',fill:'none'
        }))force(glyph,key,value);
      }
      const isActive=entry.classList.contains('active')||entry.getAttribute('aria-current')==='page';
      for(const [key,value] of Object.entries({
        height:'53px','min-height':'53px','max-height':'53px',
        'font-family':'inherit','font-size':'16px','font-weight':'625',
        'line-height':'1.2','text-align':'start','align-items':'center',
        'justify-content':'flex-start','border-radius':'15px',
        background:isActive?'#355E72':'transparent',
        border:isActive?'1px solid color-mix(in srgb, #ABC6D7 17%, transparent)':'1px solid transparent',
        'box-shadow':'none',transform:'none',color:'#F3F8FC'
      }))force(entry,key,value);
      const label=entry.querySelector('.sq-nav-label,.dw-social-label,.dw-nav-group-name');
      if(label){
        for(const [key,value] of Object.entries({
          display:'inline-block',visibility:'visible',opacity:'1',
          'font-family':'inherit','font-size':'16px','font-weight':'625',
          'line-height':'1.2','letter-spacing':'normal','text-transform':'none'
        }))force(label,key,value);
      }
    }
  }
  let sideScheduled=false;
  if(sidebarNav){
    new MutationObserver(()=>{
      if(sideScheduled)return;
      sideScheduled=true;
      requestAnimationFrame(()=>{sideScheduled=false;repairSidebar();});
    }).observe(sidebarNav,{childList:true,subtree:true});
  }

  // The new header appears on *all* non-Overview signed-in destinations.
  const trackerGallery=document.getElementById('trackers-page');
  const galleryOriginalDisplay=trackerGallery?.style.getPropertyValue('display')||'';
  const galleryOriginalPriority=trackerGallery?.style.getPropertyPriority('display')||'';
  function isolateStandaloneViews(){
    if(!desktop.matches||!trackerGallery)return;
    // Old tracker-gallery rules can override the normal router and keep an
    // unrelated page in the document flow (seen in the About screenshot).
    const standalone=['about-view','analytics-view','settings-view','friends-view','notifications-view'];
    const hide=standalone.some(state=>body.classList.contains(state));
    if(hide)trackerGallery.style.setProperty('display','none','important');
    else if(trackerGallery.style.getPropertyValue('display')==='none'&&
            trackerGallery.style.getPropertyPriority('display')==='important'){
      if(galleryOriginalDisplay)trackerGallery.style.setProperty('display',galleryOriginalDisplay,galleryOriginalPriority);
      else trackerGallery.style.removeProperty('display');
    }
  }
  // The CSS shared header now owns its geometry on every desktop route.
  // Remove the previous page-dependent fixed positioning rather than copying
  // a hidden or stale tab row into the next page.
  function sync(){
    syncWalletBills();
    isolateStandaloneViews();
    const legacyView=pageStates.some(key=>body.classList.contains(key));
    const isOverview=!legacyView && !body.classList.contains('dw-workspace-clearance-active') && dashboard.classList.contains('sq-tab-overview') &&
      !dashboard.classList.contains('dw-template-original')&&visible('tracker-dashboard');
    const secondary=desktop.matches&&!isOverview;
    const guest=body.classList.contains('sq-auth-guest')||body.classList.contains('sq-auth-loading');
    body.classList.toggle('dw-all-secondary-view',secondary&&!guest);
    if(desktop.matches){
      const active=body.classList.contains('sq-bills-open')?'bills':legacyView?'':([...existingTabs.querySelectorAll('[data-sq-tab]')].find(b=>b.getAttribute('aria-selected')==='true')?.dataset.sqTab||'');
      for(const b of tabs.querySelectorAll('button[data-dw-all-tab]')){
        const selected=active===b.dataset.dwAllTab;
        const current=selected?'page':'false',pressed=String(selected);
        if(b.getAttribute('aria-current')!==current)b.setAttribute('aria-current',current);
        if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
      }
      syncProfile();
      repairSidebar();
    }
  }
  let queued=false;
  function schedule(){
    if(queued)return;queued=true;
    requestAnimationFrame(()=>{queued=false;sync();});
  }
  new MutationObserver(schedule).observe(body,{attributes:true,attributeFilter:['class']});
  new MutationObserver(schedule).observe(dashboard,{attributes:true,attributeFilter:['class','hidden']});
  new MutationObserver(schedule).observe(document.querySelector('.wrap')||body,
    {attributes:true,subtree:false,attributeFilter:['class','hidden']});
  for(const b of existingTabs.querySelectorAll('[data-sq-tab]'))b.addEventListener('click',schedule);
  sidebarNav.addEventListener('click',()=>{schedule();setTimeout(schedule,120);});
  document.addEventListener('click',event=>{
    if(event.target.closest('button[data-dw-all-tab],#dw-all-topbar'))return;
    schedule();
    setTimeout(schedule,120);
  },true);
  window.addEventListener('squareup:tracker-detail',schedule);
  window.addEventListener('pageshow',schedule);
  desktop.addEventListener('change',schedule);
  document.addEventListener('doweo:languagechange',schedule);
  window.dwUnifiedShell={sync,repairSidebar,topbar:bar};
  schedule();
})();

/* Desktop navigation clean-up and chronological notification groups.
   Original notification buttons retain their delegated handlers. */
(function(){
 'use strict';
 const desktop=window.matchMedia('(min-width:901px)');
 const list=document.getElementById('notifications-list');
 const friends=document.getElementById('friends-page');
 const nativeFriends=document.getElementById('nav-friends');
 function restoreFriends(){
   if(!desktop.matches||!document.body.classList.contains('friends-view')||!friends)return;
   if(friends.hidden)friends.hidden=false;if(friends.hasAttribute('aria-hidden'))friends.removeAttribute('aria-hidden');
   // Route CSS owns display. Never pin an inline !important here: it made
   // Friends remain visible after navigating to About or Analytics.
   if(friends.style.getPropertyValue('display')==='block')
     friends.style.removeProperty('display');
   const root=friends.closest('.wrap');
   if(root){root.style.setProperty('height','auto');root.style.setProperty('min-height','0');}
   if(typeof window.squareUpLoadFriends==='function')window.squareUpLoadFriends().catch(console.warn);
 }
 // Social flyout entries must open the actual page, not the tracker Home overview.
 document.addEventListener('click',function(event){
   const link=event.target.closest('[data-sq-destination="nav-friends"]');
   if(!link||!desktop.matches)return;
   event.preventDefault();event.stopImmediatePropagation();
   nativeFriends?.click();
   requestAnimationFrame(restoreFriends);
 },true);
 if(friends){
   new MutationObserver(()=>{if(desktop.matches&&document.body.classList.contains('friends-view'))requestAnimationFrame(restoreFriends);})
     .observe(friends,{attributes:true,attributeFilter:['hidden','aria-hidden']});
 }
 let grouping=false;
 function dayOf(entry){
   const note=entry.querySelector('.note')?.textContent||'';
   const match=note.match(/\b(\d{1,2}\/\d{1,2}\/\d{4})\b/)||
     note.match(/\b(\d{4}-\d{2}-\d{2})\b/);
   if(!match)return null;
   const date=new Date(match[1].includes('/')?match[1]:match[1]+'T12:00:00');
   if(Number.isNaN(date.getTime()))return null;
   return {key:date.toISOString().slice(0,10),label:new Intl.DateTimeFormat(document.documentElement.lang||'en',{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(date)};
 }
 function regroup(){
   if(!list||grouping||!desktop.matches)return;
   const items=Array.from(list.children).filter(el=>el.classList.contains('entry'));
   if(!items.length)return;
   grouping=true;
   try{
     const groups=new Map();
     for(const entry of items){
       const d=dayOf(entry)||{key:'undated',label:'Other notifications'};
       if(!groups.has(d.key))groups.set(d.key,{label:d.label,items:[]});
       groups.get(d.key).items.push(entry);
     }
     const fragment=document.createDocumentFragment();
     [...groups.entries()].sort((a,b)=>b[0].localeCompare(a[0])).forEach(([key,group])=>{
       const section=document.createElement('section');section.className='dw-inbox-group';section.dataset.date=key;
       const heading=document.createElement('h3');heading.className='dw-inbox-date';heading.textContent=group.label;
       const grid=document.createElement('div');grid.className='dw-inbox-items';
       group.items.forEach(entry=>grid.append(entry));
       section.append(heading,grid);fragment.append(section);
     });
     const extras=Array.from(list.children).filter(el=>!el.classList.contains('entry')&&!el.classList.contains('dw-inbox-group'));
     list.replaceChildren(fragment,...extras);
   }finally{queueMicrotask(()=>{grouping=false});}
 }
 if(list){
   const observer=new MutationObserver(()=>{
     if(grouping||!desktop.matches)return;
     if(list.querySelector(':scope > .entry'))requestAnimationFrame(regroup);
   });
   observer.observe(list,{childList:true});
   regroup();
   desktop.addEventListener('change',()=>{
     if(desktop.matches){regroup();return;}
     // Return notifications to the original flat list for the unchanged mobile layout.
     const all=[...list.querySelectorAll('.dw-inbox-group .entry')];
     if(all.length)list.replaceChildren(...all);
   });
 }
 document.addEventListener('click',event=>{
   if(!desktop.matches)return;
   if(event.target.closest('#nav-friends'))requestAnimationFrame(restoreFriends);
 });
 window.addEventListener('hashchange',()=>{if(location.hash==='#friends')requestAnimationFrame(restoreFriends)});
 if(location.hash==='#friends')requestAnimationFrame(restoreFriends);
})();

/* Tester: one account popover for Personal desktop and mobile headers. */
(function(){
 'use strict';
 const selector='button[data-dw-all-tool="account"],button[data-ref-tool="account"],#dw-mc-mobile-account',media=matchMedia('(min-width:901px)');
 const allowed=trigger=>!!trigger&&(media.matches?trigger.id!=='dw-mc-mobile-account':trigger.id==='dw-mc-mobile-account')&&!document.body.matches('.dw-robotics,.sq-auth-guest,.sq-auth-loading');
 if(document.body.classList.contains('dw-robotics')||document.getElementById('dw-profile-popover'))return;
 const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;};
 const icons={person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2Z"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="m9 3-1 3-3 1v3l-2 2 2 2v3l3 1 1 3h6l1-3 3-1v-3l2-2-2-2V7l-3-1-1-3Z"/>',moon:'<path d="M20 15a9 9 0 0 1-11-11A9 9 0 1 0 20 15Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',logout:'<path d="M10 4H4v16h6m4-12 4 4-4 4m-6-4h13"/>',chevron:'<path d="m9 5 7 7-7 7"/>'};
 const icon=k=>{const n=make('span','dw-pp-icon');n.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';return n;};
 const panel=make('section','dw-profile-popover');panel.id='dw-profile-popover';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Account shortcuts');
 const button=(label,cls,fn)=>{const b=make('button',cls,label);b.type='button';b.addEventListener('click',fn);return b;};
 let anchor=null,serial=0;
 const close=(focus=false)=>{serial++;panel.hidden=true;if(anchor){anchor.setAttribute('aria-expanded','false');if(focus&&anchor.isConnected)anchor.focus();}anchor=null;};
 const openSettings=(target,language=false)=>{close();document.getElementById('nav-profile')?.click();if(target){document.getElementById('settings-tab-profile')?.click();requestAnimationFrame(()=>{const el=document.getElementById(target);el?.scrollIntoView({block:'center',behavior:'auto'});if(language){const toggle=el?.querySelector('.dw-language-picker-toggle');if(toggle&&toggle.getAttribute('aria-expanded')!=='true')toggle.click();else if(!toggle)el?.querySelector('select')?.focus();}});}};
 const identity=button('','dw-pp-identity',()=>openSettings('settings-profile-form')),avatar=make('span','dw-pp-avatar'),copy=make('span','dw-pp-identity-copy'),name=make('strong','','Your profile'),handle=make('small','','');copy.append(name,handle);identity.append(avatar,copy,icon('chevron'));panel.append(identity,make('hr'));
 const row=(label,key,fn,chevron=false)=>{const b=button('','dw-pp-row',fn);b.append(icon(key),make('span','dw-pp-label',label));if(chevron)b.append(icon('chevron'));panel.append(b);return b;};
 row('My account','person',()=>openSettings('settings-profile-form'));row('Settings','settings',()=>openSettings());
 const appearance=make('div','dw-pp-row dw-pp-appearance');appearance.append(icon('moon'),make('span','dw-pp-label','Appearance'));
 const switcher=make('div','dw-pp-switch');switcher.setAttribute('role','group');switcher.setAttribute('aria-label','Appearance');
 const themeButtons={};for(const mode of ['light','dark']){const b=button('','dw-pp-theme',()=>{document.querySelector('#settings-personal-theme [data-personal-theme="'+mode+'"]')?.click();syncTheme();});b.setAttribute('aria-label',mode==='light'?'Light theme':'Dark theme');b.title=b.getAttribute('aria-label');b.append(icon(mode==='light'?'sun':'moon'));themeButtons[mode]=b;switcher.append(b);}appearance.append(switcher);panel.append(appearance);
 function syncTheme(){const mode=document.body.classList.contains('dw-personal-light')?'light':'dark';for(const key of Object.keys(themeButtons))themeButtons[key].setAttribute('aria-pressed',String(mode===key));}
 row('Language','globe',()=>openSettings('settings-language-panel',true),true);panel.append(make('hr'));row('Log out','logout',()=>{close();document.getElementById('btn-logout')?.click();}).classList.add('dw-pp-logout');
 document.body.append(panel);
 const style=make('style');style.textContent=`
 html body #dw-profile-popover[hidden]{display:none!important}
 html body #dw-profile-popover{position:fixed!important;inset:auto!important;z-index:2147483000!important;width:288px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:12px;background:#132735;color:#f3f8fc;border:1px solid #36515f;border-radius:13px;box-shadow:0 12px 32px #0005;font:500 13px/1.35 Manrope,Inter,system-ui,sans-serif;--pp-muted:#a6bdca;--pp-line:#35505e;--pp-hover:#203c4b;--pp-accent:#83dfc1;--pp-arrow:calc(100% - 28px)}
 html body.dw-personal-light #dw-profile-popover{background:#fff;color:#142a38;border-color:#d2dee2;box-shadow:0 12px 32px #142a3822;--pp-muted:#526976;--pp-line:#d2dee2;--pp-hover:#edf3f5;--pp-accent:#60eab1}
 html body #dw-profile-popover:before{content:"";position:absolute;top:-6px;left:var(--pp-arrow);width:10px;height:10px;transform:translateX(-50%) rotate(45deg);background:inherit;border-top:1px solid var(--pp-line);border-left:1px solid var(--pp-line);pointer-events:none}
 html body #dw-profile-popover button{font:inherit;color:inherit;background:transparent;border:0;box-shadow:none;min-height:0;min-width:0;cursor:pointer;text-align:left;margin:0;letter-spacing:normal}
 html body #dw-profile-popover :is(.dw-pp-identity,.dw-pp-row){display:flex;align-items:center;gap:11px;width:100%;padding:9px 8px;border-radius:7px;box-sizing:border-box}
 html body #dw-profile-popover button:is(.dw-pp-identity,.dw-pp-row):hover{background:var(--pp-hover)}
 html body #dw-profile-popover button:focus-visible{outline:2px solid var(--pp-accent);outline-offset:1px}
 html body #dw-profile-popover .dw-pp-avatar{display:grid;place-items:center;background-color:var(--pp-hover);background-position:center;background-size:cover;width:42px;height:42px;border-radius:50%;flex:none;font-size:15px;font-weight:700}
 html body #dw-profile-popover .dw-pp-avatar.has-photo{color:transparent}
 html body #dw-profile-popover .dw-pp-identity-copy{min-width:0;flex:1;display:grid;gap:3px}
 html body #dw-profile-popover .dw-pp-identity-copy strong{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:inherit}
 html body #dw-profile-popover .dw-pp-identity-copy small{font-size:12px;color:var(--pp-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 html body #dw-profile-popover .dw-pp-icon{display:grid;place-items:center;width:19px;height:19px;flex:none;color:var(--pp-muted)}
 html body #dw-profile-popover .dw-pp-icon svg{width:19px;height:19px}
 html body #dw-profile-popover .dw-pp-label{flex:1;text-align:left}
 html body #dw-profile-popover hr{border:0;border-top:1px solid var(--pp-line);margin:6px 3px}
 html body #dw-profile-popover .dw-pp-switch{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--pp-hover)}
 html body #dw-profile-popover button.dw-pp-theme{display:grid;place-items:center;width:30px;height:25px;padding:0;border-radius:999px}
 html body #dw-profile-popover .dw-pp-theme[aria-pressed=true]{background:var(--pp-accent)}
 html body #dw-profile-popover .dw-pp-theme[aria-pressed=true] .dw-pp-icon{color:#102b39}
 html body #dw-profile-popover .dw-pp-logout{color:var(--pp-muted)}
 html body :is([data-dw-all-tool="account"],[data-ref-tool="account"])[aria-expanded=true]{outline:1px solid #355e72!important;outline-offset:2px}
 @media(max-width:900px){
 html body:not(.dw-robotics) #dw-profile-popover{width:304px;max-width:calc(100vw - 24px);padding:10px;background:var(--mc-panel,#1c1e2a);color:var(--mc-ink,#f2f2f8);border:1px solid var(--mc-line,#333645);border-radius:14px;font:500 14px/1.35 Inter,system-ui,sans-serif;--pp-muted:var(--mc-muted,#b8bacb);--pp-line:var(--mc-line,#333645);--pp-hover:var(--mc-raised,#262837);--pp-accent:var(--mc-accent,#7777f0);max-height:calc(100dvh - 100px);overflow:visible;z-index:2147483002!important}
 html body:not(.dw-robotics) #dw-profile-popover :is(.dw-pp-identity,.dw-pp-row){min-height:44px;padding:10px 8px;gap:12px}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-identity{min-height:62px}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-avatar{width:42px;height:42px;color:var(--mc-ink)}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-avatar.has-photo{color:transparent}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-identity-copy strong{font-size:15px;font-weight:700}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-row{font-size:14px;font-weight:550}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-switch{padding:3px;background:var(--pp-hover)}
 html body:not(.dw-robotics) #dw-profile-popover button.dw-pp-theme{width:40px;height:34px}
 html body:not(.dw-robotics) #dw-profile-popover .dw-pp-theme[aria-pressed=true] .dw-pp-icon{color:#fff}
 html body:not(.dw-robotics) #dw-mc-mobile-account[aria-expanded=true]{outline:2px solid var(--mc-link,#aaaaff)!important;outline-offset:2px!important}
 }
 @media(max-width:900px) and (max-height:480px){html body:not(.dw-robotics) #dw-profile-popover{overflow-y:auto;max-height:calc(100dvh - 24px)}html body:not(.dw-robotics) #dw-profile-popover:before{display:none}}
 `;document.head.append(style);
 function position(){if(!anchor||panel.hidden)return;if(!anchor.getClientRects().length){close();return;}const rect=anchor.getBoundingClientRect(),w=panel.offsetWidth,left=Math.min(innerWidth-w-12,Math.max(12,rect.right-w+4));panel.style.setProperty('left',left+'px','important');panel.style.setProperty('top',Math.min(rect.bottom+10,Math.max(8,innerHeight-panel.offsetHeight-12))+'px','important');panel.style.setProperty('--pp-arrow',Math.max(12,Math.min(w-12,rect.left+rect.width/2-left))+'px');}
 function paintIdentity(display,user){name.textContent=display||'Your profile';handle.textContent=user?'@'+String(user).replace(/^@/,''):'';handle.hidden=!user;avatar.textContent=(display||'').split(/\s+/).filter(Boolean).slice(0,2).map(x=>x[0].toUpperCase()).join('')||'ME';}
 function open(trigger){if(anchor===trigger&&!panel.hidden){close(true);return;}close();anchor=trigger;trigger.setAttribute('aria-expanded','true');trigger.setAttribute('aria-controls',panel.id);trigger.setAttribute('aria-haspopup','dialog');const who=document.getElementById('who')?.textContent||'';const profileName=document.getElementById('dw-as-name')?.textContent?.trim();const fallback=profileName&&profileName!=='Your profile'?profileName:who.replace(/^Hi,?\s*/i,'').trim();paintIdentity(fallback.includes('@')?'Your profile':fallback,'');const original=document.getElementById('me-avatar');const img=trigger.querySelector('img')||original?.querySelector('img');const bg=original?getComputedStyle(original).backgroundImage:'none';avatar.style.backgroundImage='';if(img?.getAttribute('src')){const url=img.src;avatar.style.backgroundImage='url('+JSON.stringify(url)+')';}else if(bg&&bg!=='none')avatar.style.backgroundImage=bg;avatar.classList.toggle('has-photo',!!avatar.style.backgroundImage);syncTheme();panel.hidden=false;position();identity.focus({preventScroll:true});const ticket=++serial;if(typeof window.squareUpApi==='function')Promise.resolve(window.squareUpApi('profile')).then(p=>{if(ticket!==serial||panel.hidden||document.body.classList.contains('sq-auth-guest'))return;paintIdentity(p?.displayName||name.textContent,p?.username);position();}).catch(()=>{});}
 document.addEventListener('click',ev=>{const trigger=ev.target.closest(selector);if(allowed(trigger)){ev.preventDefault();ev.stopImmediatePropagation();open(trigger);return;}if(!panel.hidden&&!panel.contains(ev.target))close();},true);
 document.addEventListener('keydown',ev=>{if(!panel.hidden&&ev.key==='Escape'){ev.preventDefault();close(true);}});
 document.addEventListener('focusin',ev=>{if(!panel.hidden&&!panel.contains(ev.target)&&ev.target!==anchor)close();});
 window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});media.addEventListener('change',()=>{if(anchor&&!allowed(anchor))close();});window.visualViewport?.addEventListener('resize',position);
 new MutationObserver(()=>{if(document.body.matches('.dw-robotics,.sq-auth-guest,.sq-auth-loading'))close();else if(!panel.hidden){syncTheme();position();}}).observe(document.body,{attributes:true,attributeFilter:['class']});
 function mark(){for(const el of document.querySelectorAll(selector)){el.setAttribute('aria-haspopup','dialog');el.setAttribute('aria-controls',panel.id);if(el!==anchor)el.setAttribute('aria-expanded','false');}}mark();
})();
