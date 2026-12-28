import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import {navigateRelease} from './release-browser-navigation.mjs';
import {assertInputMargins} from './input-margin-geometry.mjs';

async function assertDesktopDirectoryFit(page,section,fieldSelector){
 const geometry=await page.evaluate(({section,fieldSelector})=>{
  const panel=document.querySelector(section),field=panel?.querySelector(fieldSelector),input=field?.querySelector('input'),glyph=field?.querySelector('svg'),tools=document.querySelector('#dw-directory-tools'),legacy=document.querySelector('#dw-all-topbar');
  if(!panel||!field||!input||!glyph||!tools)return {missing:true};
  const p=panel.getBoundingClientRect(),f=field.getBoundingClientRect(),i=input.getBoundingClientRect(),g=glyph.getBoundingClientRect(),t=tools.getBoundingClientRect();
  const visible=el=>el&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden'&&el.getBoundingClientRect().width>0;
  const within=(r,o)=>r.left>=o.left-1&&r.right<=o.right+1&&r.top>=o.top-1&&r.bottom<=o.bottom+1;
  const cards=[...panel.querySelectorAll('.tracker-tile,.dw-trip-list-card,.sq-ng-workspace-directory-card')].filter(visible);
  return {legacyVisible:!!visible(legacy),toolsVisible:!!visible(tools),toolbarFits:t.bottom<=p.top+1,searchFits:within(f,p)&&within(i,f)&&within(g,f),searchInline:Math.abs((i.top+i.bottom-g.top-g.bottom)/2)<6&&g.right<=i.left+1,inputBg:getComputedStyle(input).backgroundColor,cardsFit:cards.every(c=>{const r=c.getBoundingClientRect();return r.left>=p.left-1&&r.right<=p.right+1}),panelWidth:p.width,fieldHeight:f.height,gridColumns:getComputedStyle(panel.querySelector('#trackers-gallery,.dw-trip-results,.sq-ng-workspace-directory-grid')).gridTemplateColumns,cardBottom:Math.max(...cards.map(c=>c.getBoundingClientRect().bottom)),panelBottom:p.bottom,viewport:[innerWidth,innerHeight],headerGap:panel.querySelector('#dw-trackers-toolbar,.sq-ng-workspace-directory-head').getBoundingClientRect().top-panel.querySelector('nav.dw-section-tabs').getBoundingClientRect().bottom,statusVisible:!!visible(panel.querySelector('#sq-ng-status:empty')),cardHeights:cards.map(c=>Math.round(c.getBoundingClientRect().height))};
 },{section,fieldSelector});
 assert.ok(!geometry.missing&&geometry.toolsVisible&&!geometry.legacyVisible&&geometry.toolbarFits&&geometry.searchFits&&geometry.searchInline&&geometry.cardsFit&&geometry.fieldHeight<=52&&!geometry.statusVisible&&geometry.headerGap<=26&&geometry.inputBg==='rgba(0, 0, 0, 0)',JSON.stringify(geometry));
 if(section==='#trackers-page'){
  assert.ok(Math.abs(geometry.cardHeights[0]-geometry.cardHeights[1])<=1,JSON.stringify(geometry));
  assert.equal(geometry.gridColumns.split(' ').length,geometry.viewport[1]>=800?3:4,JSON.stringify(geometry));
  assert.ok(geometry.cardBottom<=geometry.panelBottom+1,'Five cards fit inside the laptop viewport: '+JSON.stringify(geometry));
 }
}

test('Reference tracker directories keep real navigation, filters and create/link actions',{timeout:900000},async()=>{
 const root=resolve(process.env.DOWEO_BUILD_ROOT||new URL('..',import.meta.url).pathname);
 const server=createServer((req,res)=>{
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404);res.end();return}
  const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png'};
  res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');
  const bytes=readFileSync(path);
  if(path.endsWith('/index.html')&&!process.env.DOWEO_BUILD_ROOT){
    const html=bytes.toString('utf8')
      .replace('</head>','<link rel="stylesheet" href="/doweo-mobile-more-pages.css"></head>')
      .replace('</body>','<script defer src="/doweo-mobile-more-pages.js"></script><script defer src="/doweo-approved-mobile-home.js"></script></body>');
    res.end(html);
  }else res.end(bytes);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin=process.env.DOWEO_LIVE_ORIGIN||'http://127.0.0.1:'+server.address().port;
 const live=Boolean(process.env.DOWEO_LIVE_ORIGIN);
 const browser=await chromium.launch({headless:true});
 const uid='22222222-2222-4222-8222-222222222222',tid='11111111-1111-4111-8111-111111111111';
 const tracker={id:tid,name:'Test expenses',role:'owner',memberCount:2,members:[{id:uid,name:'Alex',isYou:true},{id:'33333333-3333-4333-8333-333333333333',name:'Jordan'}],entries:Array.from({length:6},(_,i)=>({id:'fixture-entry-'+i,type:'debt',from:'Jordan',to:'Alex',amount:17.25+i,note:'Example shared expense '+(i+1),date:'2026-12-'+String(10+i).padStart(2,'0')})),currency:'USD'};
 const other={...tracker,id:'55555555-5555-4555-8555-555555555555',name:'An exceptionally long shared workspace title for layout verification',entries:[]};
 try{
  for(const {theme,viewport} of [{theme:'dark',viewport:{width:1470,height:735}},{theme:'dark',viewport:{width:1363,height:936}},{theme:'light',viewport:{width:1554,height:1012}},{theme:'dark',viewport:{width:390,height:844}},{theme:'light',viewport:{width:390,height:844}}]){const ctx=await browser.newContext({viewport,serviceWorkers:'block',isMobile:viewport.width<901,hasTouch:viewport.width<901,deviceScaleFactor:1,...(viewport.width<901?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
  await ctx.addInitScript(({uid,theme})=>{localStorage.setItem('doweo-theme:'+uid,theme);localStorage.setItem('doweo-theme-device',theme)},{uid,theme});
  await ctx.addInitScript(uid=>localStorage.setItem('doweo-personal-background:'+uid,'grid'),uid);
  await ctx.addInitScript(()=>sessionStorage.setItem('squareup_instagram_invite_shown_session_v2','yes'));
  await ctx.route('https://esm.sh/**',route=>route.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"alex@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{full_name:"Alex"},app_metadata:{provider:"email"}};return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:{user,access_token:"test"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name)=>({data:name==="sq_list_friends"?[{user_id:"friend-fixture",display_name:"Example Friend With a Long Display Name",username:"example_friend",status:"accepted"},{user_id:"pending-fixture",display_name:"Pending Example Friend",username:"pending_example",status:"pending",direction:"received"}]:[]})}}'}));
  await ctx.route(origin+'/api/**',async route=>{
   let path=new URL(route.request().url()).pathname.slice(5),data=[];
   if(path==='trackers')data=[tracker,{...tracker,id:'44444444-4444-4444-8444-444444444444',name:'FTC #18657 · Example Robotics Team · 2026–27'},other,{...tracker,id:'66666666-6666-4666-8666-666666666666',name:'Travel group'},{...tracker,id:'77777777-7777-4777-8777-777777777777',name:'Shared apartment'}];
   else if(path==='trackers/'+tid)data=tracker;
   else if(path==='trackers/'+other.id)data=other;
   else if(path==='trackers/'+tid+'/bills')data=[
     {id:'layout-bill',name:'Gas bill with a longer description',amount:14,frequency:'monthly',due:'2027-01-14',kind:'bill',recurring_enabled:true,active:true},
     {id:'layout-bill-2',name:'Water bill',amount:48,frequency:'monthly',due:'2027-01-12',kind:'bill',recurring_enabled:true,active:true}
   ];
   else if(path==='events')data=[{id:'event-fixture-1',title:'Regional robotics competition',location:'Competition venue',tracker_id:tid,tracker_name:tracker.name,starts_at:new Date(Date.now()+86400000*20).toISOString(),ends_at:new Date(Date.now()+86400000*21).toISOString(),created_by:uid,going_count:2},{id:'event-fixture-2',title:'Team planning session',location:'Meeting room',tracker_id:tid,tracker_name:tracker.name,starts_at:new Date(Date.now()+86400000*22).toISOString(),ends_at:new Date(Date.now()+86400000*23).toISOString(),created_by:uid,going_count:1}];
   else if(path==='finance/workspace-links')data=[{tracker_id:tid}];
   else if(path==='finance/workspace'){
     const trip=new URL(route.request().url()).searchParams.get('type')==='trip';
     data=trip?[{id:'trip-profile-fixture',tracker_id:tid,item_type:'Trip details',title:'Trip profile',notes:JSON.stringify({city:'Tokyo',country:'Japan',start:'2027-01-29',end:'2027-02-12',travelers:2})},{id:'trip-budget-fixture',tracker_id:tid,item_type:'Trip budget',title:'Budget',amount:2000},{id:'trip-plan-fixture',tracker_id:tid,item_type:'Reservation',title:'Hotel',amount:480}]:[{id:'home-profile-fixture',tracker_id:tid,item_type:'Household details',title:'Household profile',notes:JSON.stringify({household_type:'Apartment',household_size:2})},{id:'home-budget-fixture',tracker_id:tid,item_type:'Household budget',title:'Budget',amount:1500}];
   }
   else if(path==='profile')data={id:uid,username:'alex_test',displayName:'Alex'};
   else if(path==='finance-plus/budgets')data={budgets:[{category:'Food',limit_amount:200,spent:80}]};
   else if(path==='finance/transactions')data=[{id:'income-fixture',kind:'income',amount:427.71,occurred_on:'2026-12-16'},{id:'spending-fixture',kind:'expense',amount:421.31,occurred_on:'2026-12-16'}];
   await route.fulfill({json:data});
  });
  await ctx.route('https://**',route=>{
    const url=new URL(route.request().url());
    return url.origin===origin||url.hostname==='esm.sh'?route.fallback():route.abort();
  });
  if(live){
    // All authentication and data requests are intercepted. No test records reach production.
    await ctx.route('**/*',route=>{const url=new URL(route.request().url());return url.origin===origin||url.hostname==='esm.sh'?route.fallback():route.abort()});
    if(viewport.width===430)await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true}));
   }
   // Exercise the layer order that the production-only interaction script
   // prepends, including when checking a build on localhost.
   if(!live&&viewport.width<761)await ctx.addInitScript(()=>{
    document.addEventListener('DOMContentLoaded',()=>{
      const style=document.createElement('style');
      style.textContent='@layer dwDirectoryDesktop, dwPhoneGeometry, dwDesktopResponsive;';
      document.head.prepend(style);
    },{once:true});
   });
   const page=await ctx.newPage();
  page.on('pageerror',error=>console.error('Directory browser error:',error.message));
  await navigateRelease(page,origin,live);
  if(live||process.env.DOWEO_BUILD_ROOT){
    const release=await page.locator('meta[name=doweo-release]').getAttribute('content');
    assert.match(release,/^[0-9a-f]{40}$/,'published release marker missing');
    const assetRefs=await page.evaluate(()=>[...document.querySelectorAll('link[href],script[src]')].map(el=>el.getAttribute('href')||el.getAttribute('src')));
    for(const name of ['doweo-trackers-tabs.'+release+'.css','doweo-directory-reference.'+release+'.js'])assert.ok(assetRefs.some(ref=>ref.endsWith('/'+name)),'missing immutable directory asset: '+name);
  }
  const shot=async name=>{mkdirSync('mobile-preview-screenshots',{recursive:true});await page.screenshot({path:'mobile-preview-screenshots/directory-'+(live?'live':'preflight')+'-'+name+'-'+theme+'-'+viewport.width+'x'+viewport.height+'.png'});};
  const assertPhoneDirectory=async section=>{
    if(viewport.width>=901)return;
    const geometry=await page.evaluate(sel=>{
      const panel=document.querySelector(sel),p=panel.getBoundingClientRect();
      const visible=e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
      const items=[...panel.querySelectorAll('.tracker-tile,.dw-trip-list-card,.sq-ng-workspace-directory-card,nav.dw-section-tabs')].filter(visible);
      return {width:innerWidth,panel:[p.left,p.right],scrollWidth:document.documentElement.scrollWidth,items:items.map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right]})};
    },section);
    assert.ok(geometry.panel[0]>=-1&&geometry.panel[1]<=geometry.width+1&&geometry.items.length>=2&&geometry.items.every(([l,r])=>l>=-1&&r<=geometry.width+1),JSON.stringify(geometry));
  };
  await page.waitForFunction(()=>typeof window.squareUpApi==='function');
  await page.locator('#auth-modal.open').waitFor({state:'hidden',timeout:30000});
  await page.evaluate(()=>document.getElementById('nav-home')?.click());
  await page.locator('#dw-ref-home').waitFor({state:'visible',timeout:30000});
  const tour=page.locator('#dw-welcome-tour-host #dw-welcome-tour');
  // The seasonal Yearly Wrapped invitation starts on Dec 25 and can
  // legitimately precede onboarding. Dismiss it through its actual UI.
  const annualInvite=page.locator('#dw-wrapped-invite[data-yearly][open]');
  await Promise.race([tour.waitFor({state:'visible',timeout:30000}),annualInvite.waitFor({state:'visible',timeout:30000})]);
  if(!await tour.isVisible()&&await annualInvite.isVisible())await annualInvite.getByRole('button',{name:'Dismiss Yearly Wrapped',exact:true}).click();
  try{await tour.waitFor({state:'visible',timeout:30000});}catch(error){
    console.error('Welcome tour diagnostic:',JSON.stringify(await page.evaluate(()=>{
      const ss=window.dwSearchAccess?.snapshot?.(),root=document.getElementById('dw-welcome-tour-host')?.shadowRoot,tour=root?.getElementById('dw-welcome-tour');
      return {body:document.body.className,html:document.documentElement.className,tourReady:ss?.tourReady,account:!!ss?.userId,visibility:document.visibilityState,tourExists:!!tour,tourOpen:!!tour?.open,readyState:document.readyState,blockers:[...document.querySelectorAll('dialog[open],#auth-modal.open,#onboarding-page:not([hidden]),#sq-startup-overlay:not([hidden]),#r-loading:not([hidden]),[role="dialog"][aria-modal="true"]')].filter(e=>!e.hidden&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').map(e=>({id:e.id,className:e.className,tag:e.tagName,display:getComputedStyle(e).display}))};
    })));throw error;
  }
  assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo');
  assert.ok(await tour.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}),'tour fits the visible screen');
  await tour.getByRole('button',{name:'Next',exact:true}).click();
  assert.equal(await tour.locator('h2').textContent(),'Trackers');
  await tour.getByRole('button',{name:'Back',exact:true}).click();
  assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo');
  if(theme==='dark'&&viewport.width===390){for(let i=0;i<10;i++)await tour.getByRole('button',{name:'Next',exact:true}).click();await tour.getByRole('button',{name:'Get started',exact:true}).click()}else await tour.getByRole('button',{name:'Skip tour',exact:true}).click();
  await tour.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(uid=>localStorage.getItem('doweo-lab:'+uid+':personal:welcome-tour-v1'),uid),'done');

  // The wallpaper paint source must be unchanged as these routes swap.
  const wallpaper=()=>page.evaluate(()=>{
    const phone=document.body.classList.contains('dw-phone-ready')&&innerWidth<=760;
    const backdrop=document.querySelector('#backdrop'),body=getComputedStyle(document.body);
    const source=phone?getComputedStyle(backdrop,'::after'):body;
    return {image:source.backgroundImage,color:source.backgroundColor,size:source.backgroundSize,position:source.backgroundPosition,oneVisibleLayer:phone?getComputedStyle(backdrop).visibility==='visible'&&Number(getComputedStyle(backdrop).opacity)>0&&body.backgroundImage==='none':getComputedStyle(backdrop).visibility==='hidden'||Number(getComputedStyle(backdrop).opacity)===0};
  });
  const selectedWallpaper=await wallpaper();
  assert.notEqual(selectedWallpaper.image,'none','Saved grid wallpaper remains visible');
  assert.ok(selectedWallpaper.oneVisibleLayer,'Exactly one wallpaper layer is visible');
  async function assertSharedWallpaper(selector){
    await page.waitForFunction(sel=>{
      const active=document.querySelector(sel);
      if(!active)return false;
      const style=getComputedStyle(active);
      return style.backgroundImage==='none'&&style.backgroundColor==='rgba(0, 0, 0, 0)';
    },selector);
    assert.deepEqual(await wallpaper(),selectedWallpaper,'Route must use the same selected account wallpaper');
  }
  await assertSharedWallpaper('#dw-ref-home');

  // All Trackers: select native gallery using existing navigation.
  await page.evaluate(()=>document.getElementById('nav-trackers')?.click());
  await page.locator('#trackers-page').waitFor({state:'visible'});
  await page.locator('#trackers-gallery [data-tracker-id="'+tid+'"]').waitFor({state:'visible'});
  await assertSharedWallpaper('#trackers-page');
  const trackers=page.locator('#trackers-page');
  const tabs=trackers.locator('nav.dw-section-tabs[aria-label="Tracker sections"]');
  await tabs.waitFor({state:'visible'});
  assert.equal(await tabs.locator('[aria-current=page]').textContent(),'All Trackers');
  if(viewport.width>=901){
    await page.locator('body.dw-directory-reference[data-dw-directory=trackers]').waitFor();
    await page.locator('#dw-trackers-search').fill('Test expenses');
    await page.waitForFunction(()=>document.querySelectorAll('#trackers-gallery>.tracker-tile:not(.dw-directory-filtered)').length===1);
    await page.locator('#dw-trackers-search').fill('');
    await page.waitForFunction(()=>document.querySelectorAll('#trackers-gallery>.tracker-tile:not(.dw-directory-filtered)').length===5);
    await page.locator('#dw-trackers-toolbar .dw-directory-tracker-filters [data-directory-filter=favorites]').click();
    await page.locator('.dw-directory-tracker-empty').waitFor({state:'visible'});
    await page.locator('#dw-trackers-toolbar .dw-directory-tracker-filters [data-directory-filter=all]').click();
    await assertDesktopDirectoryFit(page,'#trackers-page','.dw-trackers-search-field');
    await shot('trackers');
    await page.locator('#dw-trackers-new').click();
    await page.locator('#tracker-start-choice').waitFor({state:'visible'});
    await page.locator('#tracker-start-choice').evaluate(d=>d.close());
  }
  if(viewport.width<901){await assertPhoneDirectory('#trackers-page');await shot('trackers');}
  await tabs.getByRole('button',{name:'Trips'}).click();
  const hub=page.locator('#sq-nextgen');
  await hub.locator('[data-ng-workspace-open="'+tid+'"]').waitFor({state:'visible'});
  const spaceTabs=hub.locator('nav.dw-section-tabs[aria-label="Tracker sections"]');
  await spaceTabs.waitFor({state:'visible'});
  assert.equal(await spaceTabs.locator('[aria-current=page]').textContent(),'Trips');
  await assertSharedWallpaper('#sq-nextgen');
  if(viewport.width>=901){
   await page.locator('body.dw-directory-reference[data-dw-directory=trip]').waitFor();
   const card=hub.locator('.dw-trip-list-card').first(),cover=card.locator('.dw-trip-list-cover');
   const g=await card.evaluate(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,cover:e.querySelector('.dw-trip-list-cover').getBoundingClientRect().height,radius:getComputedStyle(e).borderTopLeftRadius}));
   assert.ok(g.width>200&&g.cover>=96&&g.cover<=(viewport.height>=800?190:155)&&parseFloat(g.radius)>=16,JSON.stringify(g));
   await hub.locator('.dw-trip-search input[type=search]').fill('does not exist');
   await hub.locator('.dw-trip-empty').waitFor({state:'visible'});
   await hub.locator('.dw-trip-search input[type=search]').fill('');
   await card.waitFor({state:'visible'});
   await hub.locator('.dw-directory-filter-button').click();
   await hub.locator('.dw-directory-filter-panel').waitFor({state:'visible'});
   await hub.locator('.dw-directory-clear-filters').click();
   assert.equal(await hub.locator('.dw-directory-filter-panel').isHidden(),true);
   await assertDesktopDirectoryFit(page,'#sq-nextgen','.dw-trip-search .dw-directory-search-field');
   await shot('trips');
   await hub.locator('.dw-directory-create-tile button').click();
   await hub.locator('#dw-trip-create-dialog').waitFor({state:'visible'});
   await hub.locator('#sq-ng-workspace-cancel').click();
   await hub.locator('#sq-ng-workspace-link').click();
   await hub.locator('#sq-ng-workspace-link-form').waitFor({state:'visible'});
   await hub.locator('#sq-ng-workspace-link-cancel').click();
  }
  if(viewport.width<901){await assertPhoneDirectory('#sq-nextgen');await shot('trips');}
  await spaceTabs.getByRole('button',{name:'Households'}).click();
  await hub.locator('.sq-ng-workspace-directory-card').first().waitFor({state:'visible'});
  assert.equal(await spaceTabs.locator('[aria-current=page]').textContent(),'Households');
  await assertSharedWallpaper('#sq-nextgen');
  if(viewport.width>=901){
   await hub.locator('.dw-directory-house-controls input').fill('nothing here');
   await hub.locator('.dw-directory-empty').waitFor({state:'visible'});
   await hub.locator('.dw-directory-house-controls input').fill('');
   await hub.locator('.sq-ng-workspace-directory-card').first().waitFor({state:'visible'});
   await assertDesktopDirectoryFit(page,'#sq-nextgen','.dw-directory-house-controls .dw-directory-search-field');
   await shot('households');
   await hub.locator('.dw-directory-create-tile button').click();
   await hub.locator('#dw-household-create-dialog').waitFor({state:'visible'});
   await hub.locator('#sq-ng-workspace-cancel').click();
  }
  if(viewport.width<901){await assertPhoneDirectory('#sq-nextgen');await shot('households');}
  await spaceTabs.getByRole('button',{name:'All Trackers'}).click();
  await trackers.waitFor({state:'visible'});
  await page.locator('#trackers-gallery [data-tracker-id="'+other.id+'"] .tile-open').click({timeout:15000});
  await page.waitForFunction(id=>window.sqLastOpenedTrackerDetail?.id===id,other.id);
  await ctx.close();
 }
 }finally{await browser.close();server.close()}
});

