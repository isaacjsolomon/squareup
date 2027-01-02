import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import {navigateRelease} from './release-browser-navigation.mjs';
import {assertInputMargins} from './input-margin-geometry.mjs';
test('Personal uses desktop data and components at real phone widths',{timeout:600000},async()=>{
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
  for(const theme of ['light','dark'])for(const viewport of [{width:1440,height:900},{width:375,height:812},{width:390,height:844},{width:430,height:932}]){const ctx=await browser.newContext({viewport,serviceWorkers:'block',isMobile:viewport.width<901,hasTouch:viewport.width<901,deviceScaleFactor:1,...(viewport.width<901?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
  await ctx.addInitScript(({uid,theme})=>{localStorage.setItem('doweo-theme:'+uid,theme);localStorage.setItem('doweo-theme-device',theme)},{uid,theme});
  await ctx.addInitScript(uid=>localStorage.setItem('doweo-personal-background:'+uid,'grid'),uid);
  await ctx.addInitScript(()=>sessionStorage.setItem('squareup_instagram_invite_shown_session_v2','yes'));
  await ctx.route('https://esm.sh/**',route=>route.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"alex@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{full_name:"Alex"},app_metadata:{provider:"email"}};return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:{user,access_token:"test"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async(name)=>({data:name==="sq_list_friends"?[{user_id:"friend-fixture",display_name:"Example Friend With a Long Display Name",username:"example_friend",status:"accepted"},{user_id:"pending-fixture",display_name:"Pending Example Friend",username:"pending_example",status:"pending",direction:"received"}]:[]})}}'}));
  await ctx.route(origin+'/api/**',async route=>{
   let path=new URL(route.request().url()).pathname.slice(5),data=[];
   if(path==='trackers')data=[tracker,{...tracker,id:'44444444-4444-4444-8444-444444444444',name:'FTC #18657 · Example Robotics Team · 2026–27'},other];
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
  await navigateRelease(page,origin,live);
  if(live)assert.ok(await page.locator('meta[name=doweo-release]').getAttribute('content'),'published release marker missing');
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
  await tour.waitFor({state:'visible',timeout:30000});
  assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo');
  assert.ok(await tour.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}),'tour fits the visible screen');
  await tour.getByRole('button',{name:'Next',exact:true}).click();
  assert.equal(await tour.locator('h2').textContent(),'Trackers');
  await tour.getByRole('button',{name:'Back',exact:true}).click();
  assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo');
  if(theme==='dark'&&viewport.width===390){for(let i=0;i<10;i++)await tour.getByRole('button',{name:'Next',exact:true}).click();await tour.getByRole('button',{name:'Get started',exact:true}).click()}else await tour.getByRole('button',{name:'Skip tour',exact:true}).click();
  await tour.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(uid=>localStorage.getItem('doweo-lab:'+uid+':personal:welcome-tour-v1'),uid),'done');
  // Open a different saved tracker from the gallery, then switch back.
  await page.evaluate(()=>document.getElementById('nav-trackers')?.click());
  await page.locator('#trackers-page').waitFor({state:'visible'});
  await page.locator('#trackers-gallery [data-tracker-id="'+other.id+'"] .tile-open').click();
  await page.waitForFunction(id=>window.sqLastOpenedTrackerDetail?.id===id&&document.getElementById('tracker-select')?.value===id,other.id);
  await page.locator('#dw-ref-home').waitFor({state:'visible'});
  if(viewport.width<761){
    await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
    const menu=page.locator('#dw-phone-personal-drawer');
    await menu.waitFor({state:'visible'});
    assert.equal(await menu.locator('[data-route=tasks]').count(),0,'Personal mobile Tasks is removed');
    await menu.getByLabel('Current tracker',{exact:true}).selectOption(tid);
  }else{
    await page.evaluate(()=>document.getElementById('nav-trackers')?.click());
    await page.locator('#trackers-gallery [data-tracker-id="'+tid+'"] .tile-open').click();
  }
  await page.waitForFunction(id=>window.sqLastOpenedTrackerDetail?.id===id&&document.getElementById('tracker-select')?.value===id,tid);
  await page.locator('#dw-ref-home').waitFor({state:'visible'});


  if(viewport.width<761)assert.equal(await page.locator('.dg-pair,.dg-light,.dg-chart').count(),0,'desktop glass stays off phones');
  if(viewport.width>=901){
    await page.locator('body > aside.sidebar').waitFor({state:'visible',timeout:30000});
    assert.equal(await page.locator('#dw-phone-dock').isVisible(),false,'desktop keeps its existing navigation');
    await page.locator('#dw-all-topbar').waitFor({state:'visible'});
    assert.ok(await page.locator('#dw-all-topbar').evaluate(el=>{const outer=getComputedStyle(el),tabs=getComputedStyle(el.querySelector('#dw-all-top-tabs'));return ['borderTopLeftRadius','borderTopRightRadius','borderBottomLeftRadius','borderBottomRightRadius'].every(k=>parseFloat(outer[k])>=12)&&tabs.backgroundColor==='rgba(0, 0, 0, 0)'&&tabs.backgroundImage==='none'}),'desktop top bar has rounded corners and no rectangular tab background');
    await page.locator('#dw-ref-home .dg-pair').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelectorAll('#dw-ref-home .dg-pair .dg-pane').length===2);
    const classic=await page.locator('#dw-ref-home').evaluate(el=>{
      const rect=s=>el.querySelector(s).getBoundingClientRect();
      const cards=['#dw-ref-stat-net','#dw-ref-stat-income','#dw-ref-stat-spend','.dg-owe','.dg-owed'].map(rect);
      const activity=rect('.dw-ref-activity'),trackers=rect('#dw-ref-trackers'),bills=rect('.dw-ref-upcoming-bills'),settle=rect('.dw-ref-settle');
      return {cards:cards.map(c=>({x:c.x,y:c.y,width:c.width})),activity:{x:activity.x,y:activity.y,right:activity.right,bottom:activity.bottom},trackers:{x:trackers.x,y:trackers.y,bottom:trackers.bottom},bills:{x:bills.x,y:bills.y},settle:{x:settle.x,y:settle.y}};
    });
    console.log('Classic desktop geometry',theme,JSON.stringify(classic));
    const [hero,income,spend,owe,owed]=classic.cards;
    assert.ok(hero.width>income.width && hero.x+hero.width<=income.x+2 && hero.y<income.y,'desktop balance spans the left side');
    assert.ok(Math.abs(income.y-spend.y)<3 && income.x+income.width<=spend.x+2 && Math.abs(income.width-spend.width)<3,'income and spending share one row');
    assert.ok(owe.y<income.y && owed.y<spend.y && owe.x+owe.width<=owed.x+2 && owe.x>hero.x+hero.width,'outstanding balances are above the supporting cards');
    assert.ok(classic.activity.right<=classic.trackers.x+2&&Math.abs(classic.activity.y-classic.trackers.y)<3&&Math.abs(classic.activity.bottom-classic.trackers.bottom)<3,'recent activity left and my trackers right in a shared row');
    assert.ok(classic.bills.y>=classic.activity.bottom-2&&Math.abs(classic.bills.y-classic.settle.y)<3,'bills and settlement are on the next row');
    mkdirSync('mobile-preview-screenshots',{recursive:true});
    await page.screenshot({path:'mobile-preview-screenshots/classic-desktop-'+theme+'.png'});
    await page.waitForFunction(()=>document.body.dataset.dwWallpaper==='grid');
    const desktopWallpaper=await page.evaluate(()=>{
      const body=document.body,actual=getComputedStyle(body),probe=document.createElement('div');
      probe.style.backgroundImage=body.style.getPropertyValue('--dw-wall-art');
      probe.style.backgroundSize=body.style.getPropertyValue('--dw-wall-size');
      probe.hidden=true;body.append(probe);
      const expected=getComputedStyle(probe),result={actualImage:actual.backgroundImage,expectedImage:expected.backgroundImage,actualSize:actual.backgroundSize,expectedSize:expected.backgroundSize};
      probe.remove();return result;
    });
    assert.match(desktopWallpaper.expectedImage,/linear-gradient/,'saved grid has its actual image');
    assert.ok(desktopWallpaper.expectedSize.split(',').every(layer=>layer.trim()==='32px 32px'),'saved grid repeats at the configured spacing');
    assert.equal(desktopWallpaper.actualImage,desktopWallpaper.expectedImage,'desktop displays the exact selected wallpaper instead of the default scene');
    assert.equal(desktopWallpaper.actualSize,desktopWallpaper.expectedSize,'desktop preserves the size of every wallpaper layer');
    // Navigate using the same desktop toolbar, including the nested Bills workspace.
    const sharedBar=page.locator('#dw-all-topbar');
    const desktopTabs=sharedBar.locator('#dw-all-top-tabs button[data-dw-all-tab]');
    const railRows=page.locator('#dw-clean-personal-rail .row:visible');
    const originalRows=await railRows.evaluateAll(rows=>rows.map(el=>el.offsetHeight));
    for(const [section,selector] of [['expenses','#tracker-dashboard.sq-tab-expenses'],['bills','#sq-bills-page'],['members','#tracker-dashboard.sq-tab-members'],['overview','#dw-ref-home']]){
      await sharedBar.locator('[data-dw-all-tab="'+section+'"]').click({timeout:8000});
      await page.locator(selector).waitFor({state:'visible',timeout:12000});
      await sharedBar.locator('[data-dw-all-tab="'+section+'"][aria-current="page"]').waitFor({state:'visible',timeout:8000});
      assert.equal(await desktopTabs.count(),4);
      assert.ok(await desktopTabs.evaluateAll(nodes=>nodes.every(n=>{
        const b=n.getBoundingClientRect();
        return b.width>0&&b.height>0&&n.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
      })),section+' retains four accessible top bar buttons');
      if(live){
        assert.deepEqual(await railRows.evaluateAll(rows=>rows.map(el=>el.offsetHeight)),originalRows,'sidebar buttons retain their heights on '+section);
        assert.ok(await page.locator('#dw-clean-personal-rail .row[aria-current="page"]').count()<=1);
        if(section==='bills')assert.ok((await page.locator(selector).boundingBox()).y>=await sharedBar.evaluate(el=>el.getBoundingClientRect().bottom),'Bills clears the toolbar');
      }
    }
    if(await page.evaluate(()=>document.documentElement.classList.contains('dw-desktop-responsive'))){
      await page.evaluate(()=>document.getElementById('nav-chat')?.click());
      const inbox=page.locator('#dw-chats:not([hidden])');
      await inbox.waitFor({state:'visible'});
      await inbox.locator('#dw-chat-list').waitFor({state:'visible'});
      await inbox.locator('#dw-chat-rows').getByText(tracker.name,{exact:true}).click({timeout:30000});
      const detailsPanel=inbox.locator('#dw-chat-details-v4');
      const detailsToggle=inbox.locator('.dw-chat-info-toggle');
      await detailsToggle.waitFor({state:'visible'});
      if(await detailsPanel.isHidden())await detailsToggle.click();
      await detailsPanel.waitFor({state:'visible'});
      await page.waitForFunction(()=>{
        const pane=document.getElementById('dw-chats'),brand=pane.querySelector('.dw-chat-brand'),list=pane.querySelector('#dw-chat-list'),thread=pane.querySelector('#dw-chat-thread'),empty=pane.querySelector('.dw-chat-empty');
        const conversation=thread.hidden?empty:thread;
        const a=pane.getBoundingClientRect(),b=brand.getBoundingClientRect(),c=list.getBoundingClientRect(),d=conversation.getBoundingClientRect(),s=getComputedStyle(pane);
        const details=pane.querySelector('#dw-chat-details-v4'),detailsOpen=details&&!details.hidden;
        const e=detailsOpen?details.getBoundingClientRect():null;
        const docked=detailsOpen&&innerWidth>1250;
        const detailsFit=!detailsOpen||(e.width>=Math.min(239,d.width)&&e.width<=291&&Math.abs(e.right-a.right)<=2&&Math.abs(e.top-a.top)<=2&&Math.abs(e.bottom-a.bottom)<=2&&(!docked||Math.abs(e.left-d.right)<=2));
        return detailsFit&&parseFloat(s.paddingTop)===0&&parseFloat(s.paddingLeft)===0&&parseFloat(s.columnGap)===0&&parseFloat(s.rowGap)===0&&parseFloat(s.borderRadius)>=16
          &&Math.abs(b.left-a.left)<=2&&Math.abs(b.top-a.top)<=2&&Math.abs(c.top-b.bottom)<=2&&Math.abs(c.bottom-a.bottom)<=2
          &&Math.abs(d.left-c.right)<=2&&Math.abs(d.top-a.top)<=2&&Math.abs(d.right-(docked?e.left:a.right))<=2&&Math.abs(d.bottom-a.bottom)<=2
          &&getComputedStyle(brand).backgroundColor===getComputedStyle(list).backgroundColor;
      },{},{timeout:15000});
      assert.equal(await inbox.locator('#dw-chat-compose').isVisible(),true,'desktop composer action remains visible');
      const chatLook=await inbox.evaluate(pane=>{
        const list=pane.querySelector('#dw-chat-list'),thread=pane.querySelector('#dw-chat-thread'),empty=pane.querySelector('.dw-chat-empty'),canvas=thread.hidden?empty:thread;
        return {surface:getComputedStyle(list).backgroundColor,frame:getComputedStyle(pane).backgroundColor,canvas:getComputedStyle(canvas).backgroundColor,compose:getComputedStyle(pane.querySelector('#dw-chat-compose')).backgroundColor,listWidth:list.getBoundingClientRect().width};
      });
      assert.equal(chatLook.surface,theme==='dark'?'rgb(16, 30, 45)':'rgb(252, 250, 246)','Personal inbox matches Robotics theme');
      assert.equal(chatLook.compose,theme==='dark'?'rgb(96, 230, 175)':'rgb(93, 231, 172)','Robotics mint compose button');
      assert.equal(chatLook.frame,'rgba(0, 0, 0, 0)','selected workspace wallpaper visible through chat frame');
      assert.equal(chatLook.canvas,'rgba(0, 0, 0, 0)','default conversation reveals selected workspace wallpaper');
      assert.ok(chatLook.listWidth>=219&&chatLook.listWidth<=291,'Robotics conversation list width');
      await page.screenshot({path:'mobile-preview-screenshots/classic-desktop-chat-'+theme+'.png'});
      await detailsPanel.locator('.dw-detail-top button').click();
      await detailsPanel.waitFor({state:'hidden'});
      await page.waitForFunction(()=>{
        const pane=document.getElementById('dw-chats'),thread=document.getElementById('dw-chat-thread');
        return Math.abs(thread.getBoundingClientRect().right-pane.getBoundingClientRect().right)<=2;
      });
      console.log("Inbox layout",await detailsToggle.evaluate(el=>JSON.stringify([el,el.parentElement,el.parentElement.parentElement,document.querySelector('#dw-chats'),document.querySelector('#dw-all-topbar')].map(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return [n.tagName,n.id,n.className,r.x,r.y,r.width,r.height,s.marginRight,s.position,s.paddingTop,n.getAttribute('style')]}))));
      await detailsToggle.click();
      await detailsPanel.waitFor({state:'visible'});
      assert.ok(await detailsPanel.evaluate(el=>el.getBoundingClientRect().width>=239),'reopened conversation details retain a readable width');
      await page.evaluate(()=>document.getElementById('nav-home')?.click());
      await page.locator('#dw-chats').waitFor({state:'hidden'});
    }
    await page.evaluate(()=>document.getElementById('nav-analytics')?.click());
    const analyticsPage=page.locator('#analytics-page');
    await analyticsPage.locator('#analytics-stats>.analytics-stat').first().waitFor({state:'visible',timeout:30000});
    await assertInputMargins(page,"#analytics-page","desktop Analytics");
    await analyticsPage.locator('#analytics-range').selectOption('all');
    await page.waitForFunction(()=>document.querySelector('#analytics-stats>.analytics-stat:first-child strong')?.textContent.includes('118.50'));
    const desktopAnalytics=await analyticsPage.evaluate(el=>{
      const rect=s=>el.querySelector(s).getBoundingClientRect();
      const cards=[...el.querySelectorAll('#analytics-stats>.analytics-stat')].map(n=>({x:n.getBoundingClientRect().x,y:n.getBoundingClientRect().y,width:n.clientWidth,overflow:n.scrollWidth-n.clientWidth}));
      const a=rect('#analytics-stats'),b=rect('.sq-analytics-charts'),c=rect('.dw-analytics-insights');
      return {cards,stats:{left:a.left,right:a.right},charts:{left:b.left,right:b.right},insights:{left:c.left,right:c.right},columns:getComputedStyle(el.querySelector('#analytics-stats')).gridTemplateColumns};
    });
    console.log('Desktop Analytics layout',theme,JSON.stringify(desktopAnalytics));
    assert.ok(desktopAnalytics.cards.length===4&&desktopAnalytics.cards.every(c=>c.width>120&&c.overflow<3&&Math.abs(c.y-desktopAnalytics.cards[0].y)<3),'desktop analytics uses four readable cards on a single row');
    assert.ok(Math.abs(desktopAnalytics.stats.left-desktopAnalytics.charts.left)<3&&Math.abs(desktopAnalytics.stats.right-desktopAnalytics.charts.right)<3&&Math.abs(desktopAnalytics.stats.right-desktopAnalytics.insights.right)<3,'analytics panels align to the same outer grid');
    await analyticsPage.locator('[data-analytics-grain="week"]').click();
    assert.match(await analyticsPage.locator('#dw-analytics-trend-caption').innerText(),/Weekly/);
    await analyticsPage.locator('[data-analytics-grain="month"]').click();
    await analyticsPage.locator('#sq-recap-month').fill('2026-12');
    assert.match(await analyticsPage.locator('#sq-recap-summary .sq-recap-stat:first-child strong').innerText(),/118\.50/);
    await page.screenshot({path:'mobile-preview-screenshots/personal-analytics-desktop-'+theme+'.png',fullPage:false});
    await page.evaluate(()=>document.getElementById('nav-home')?.click());
    await page.locator('#dw-ref-home').waitFor({state:'visible'});

  }else{
    const dock=page.locator('#dw-phone-dock');await dock.waitFor({state:'visible',timeout:30000});
    assert.equal(await page.evaluate(()=>innerWidth),viewport.width,'real phone viewport');
    assert.equal(await page.locator('.sq-mobile-nav').isVisible(),false);
    assert.equal(await page.locator('#dw-mobile-home-layered').isVisible(),false);
    assert.ok(await page.locator('#dw-ref-home').evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1}),'desktop overview fits phone');
    assert.ok(await dock.locator('button').evaluateAll(nodes=>nodes.every(n=>{const s=n.querySelector('span');return !s||s.scrollWidth<=n.clientWidth+1})),'dock labels fit their buttons');
    await page.waitForFunction(()=>document.querySelector('#dw-ref-stat-income .dw-ref-stat-amount')?.textContent.includes('427.71')&&document.querySelector('#dw-ref-stat-spend .dw-ref-stat-amount')?.textContent.includes('421.31'));
    await page.waitForFunction(()=>{const a=document.querySelector('#dw-ref-stat-income .dw-ref-stat-amount');return a&&a.style.getPropertyValue('--dw-money-font')});
    assert.deepEqual(await dock.locator('button').evaluateAll(nodes=>nodes.map(n=>n.dataset.destination)),['overview','trackers','create','chat','more']);
    assert.deepEqual(await dock.locator('button span').allTextContents(),['Overview','Trackers','Chat','More']);
    const goMore=async key=>{
      await dock.locator('[data-destination=more]').click();
      const menu=page.locator('#dw-phone-personal-drawer');await menu.waitFor({state:'visible'});
      if(key==='friends'&&!(await menu.locator('[data-route=friends]').isVisible()))await menu.locator('[data-route=social]').click();
      await menu.locator('[data-route="'+key+'"]').click();
    };
    await page.locator('.fp-dashboard .fp-row').first().waitFor({state:'visible'});
    assert.equal(await page.locator('.fp-flow strong').innerText(),'$6.40');
    mkdirSync('mobile-preview-screenshots',{recursive:true});
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-first.png'});
    await page.waitForFunction(()=>document.querySelector('.fp-dashboard progress')?.position===0.4);
    assert.equal(await page.locator('.fp-dashboard progress + small').innerText(),'40% used');
    await page.locator('.fp-personal .fp-metric').first().click();
    const planning=page.locator('dialog.fp-dialog[open]');
    await planning.locator('#dw-plan-budget-list').getByText('Food',{exact:true}).waitFor({state:'visible'});
    await planning.locator('#dw-plan-goals-tab').click();
    assert.equal(await planning.locator('#dw-plan-tracker').inputValue(),tid);
    await planning.locator('#dw-plan-close').click();
    await planning.waitFor({state:'detached'});
    await page.locator('.fp-spending select').selectOption('1');
    assert.equal(await page.locator('.fp-spending select').inputValue(),'1');
    await page.locator('.fp-spending select').selectOption('0');
    const stats=page.locator('#dw-ref-home .dw-ref-stats');const cardGeometry=await stats.evaluate(el=>[...el.querySelectorAll('.dw-ref-stat')].filter(n=>n.getClientRects().length).map(n=>({id:n.id,width:n.getBoundingClientRect().width,scroll:n.scrollWidth,client:n.clientWidth})));console.log('phone card geometry',theme,viewport.width,JSON.stringify(cardGeometry));assert.ok(cardGeometry.length===4&&cardGeometry.every(n=>n.width>=100&&n.scroll<=n.client+2),'finance cards have readable width');
    const layout=await stats.evaluate(el=>{const net=el.querySelector('#dw-ref-stat-net'),r=net.getBoundingClientRect(),inc=el.querySelector('#dw-ref-stat-income').getBoundingClientRect(),spend=el.querySelector('#dw-ref-stat-spend').getBoundingClientRect(),cash=el.querySelector('.fp-flow').getBoundingClientRect(),owed=net.querySelector('.dw-native-balance-breakdown .owed strong'),owe=net.querySelector('.dw-native-balance-breakdown .owe strong'),parts=net.querySelector('.dw-native-balance-breakdown').getBoundingClientRect(),bills=document.querySelector('.dw-ref-upcoming-bills').getBoundingClientRect();return {full:Math.abs(r.width-document.querySelector('#dw-ref-home').getBoundingClientRect().width)<2,parts:parts.left>=r.left&&parts.right<=r.right&&parts.bottom<=r.bottom,accurate:owe.textContent===document.querySelector('#sq-stat-owe').textContent.trim()&&owed.textContent===document.querySelector('#sq-stat-owed').textContent.trim(),support:inc.top>=bills.bottom&&Math.abs(inc.top-spend.top)<2&&Math.abs(cash.top-inc.top)<2&&Math.abs(inc.width-spend.width)<2}});assert.ok(layout.full&&layout.parts&&layout.accurate&&layout.support,'real balance breakdown and supporting metrics below bills');
    assert.ok(await page.locator('#dw-phone-dock .dw-phone-create').evaluate(el=>parseFloat(getComputedStyle(el).borderRadius)>=12),'rounded central create control');
    assert.equal(await page.locator('.dw-lab-personal-customize').isVisible(),false,'no mobile customize button');
    const trackers=page.locator('#dw-ref-trackers');await trackers.locator('.dw-ref-tracker-tile[data-tracker-id]').first().waitFor({state:'visible'});
    assert.ok(await trackers.evaluate(el=>{const rail=el.querySelector('.dw-ref-trackers-rail'),stats=document.querySelector('#dw-ref-stat-net'),activity=document.querySelector('.dw-ref-activity');const r=el.getBoundingClientRect(),s=stats.getBoundingClientRect(),a=activity.getBoundingClientRect();return Math.abs(s.left-r.left)<2&&Math.abs(s.right-r.right)<2&&r.top>=s.bottom-1&&r.bottom<=a.top+1&&rail.scrollWidth>rail.clientWidth+10&&getComputedStyle(rail).flexDirection==='row'}),'full-width tracker carousel above recent activity');
    assert.equal(await page.locator('#dw-ref-home .dw-ref-status-flip').isVisible(),false,'overview no longer displays the On track badge');
    const colors=await page.evaluate(()=>({nav:getComputedStyle(document.getElementById('dw-phone-header')).backgroundColor,dock:getComputedStyle(document.getElementById('dw-phone-dock')).backgroundColor,panel:getComputedStyle(document.body).getPropertyValue('--dw-phone-panel').trim(),token:getComputedStyle(document.body).getPropertyValue('--dw-slate-panel').trim()}));
    assert.equal(colors.nav,theme==='dark'?'rgb(9, 29, 43)':'rgb(245, 247, 250)','navigation uses shared phone palette');
    assert.equal(colors.dock,colors.nav,'top and bottom bars share the same color');
    assert.equal(colors.panel,colors.token,'phone panels use the shared palette');
    const surfaceColors=()=>page.evaluate(()=>{const color=id=>getComputedStyle(document.getElementById(id)).backgroundColor;return {header:color('dw-phone-header'),dock:color('dw-phone-dock'),card:color('dw-ref-stat-net'),tabs:color('dw-all-topbar')}});
    const originalSurfaces=await surfaceColors();
    await page.waitForFunction(()=>document.body.dataset.dwWallpaper==='grid');
    const readWallpaper=()=>page.evaluate(()=>{const el=document.getElementById('backdrop'),style=getComputedStyle(el,'::after'),rect=el.getBoundingClientRect();return {key:document.body.dataset.dwWallpaper,art:style.backgroundImage,size:style.backgroundSize,color:style.backgroundColor,visible:style.display!=='none'&&style.visibility==='visible'&&Number(style.opacity)===1&&rect.width>=innerWidth-1,tracker:el.style.backgroundImage}});
    const originalWallpaper=await readWallpaper();
    assert.match(originalWallpaper.art,/linear-gradient/,'saved grid wallpaper is rendered');
    assert.ok(originalWallpaper.visible,'saved wallpaper covers the mobile workspace');

    const accentKey='doweo-lab:'+uid+':personal:accent';
    await page.evaluate(key=>{localStorage.setItem(key,JSON.stringify('purple'));window.dispatchEvent(new Event('resize'))},accentKey);
    await page.waitForFunction(()=>document.body.hasAttribute('data-dw-tinted-surfaces')&&document.body.style.getPropertyValue('--dw-surface-tint').trim()==='#7844b6');
    const purpleSurfaces=await surfaceColors();
    assert.equal(purpleSurfaces.header,purpleSurfaces.dock,'accent-tinted navigation remains consistent');
    for(const part of ['header','dock','card','tabs'])assert.notEqual(purpleSurfaces[part],originalSurfaces[part],part+' responds to saved accent');
    assert.deepEqual(await readWallpaper(),originalWallpaper,'purple accent leaves saved wallpaper intact');
    await page.evaluate(key=>{localStorage.setItem(key,JSON.stringify('navy'));window.dispatchEvent(new Event('resize'))},accentKey);
    await page.waitForFunction(()=>document.body.style.getPropertyValue('--dw-surface-tint').trim()==='#173653');
    const navySurfaces=await surfaceColors();
    for(const part of ['header','dock','card','tabs'])assert.notEqual(navySurfaces[part],purpleSurfaces[part],part+' responds to Navy');
    assert.deepEqual(await readWallpaper(),originalWallpaper,'Navy accent leaves saved wallpaper intact');
    await page.evaluate(key=>{localStorage.removeItem(key);window.dispatchEvent(new Event('resize'))},accentKey);
    await page.waitForFunction(()=>!document.body.hasAttribute('data-dw-tinted-surfaces'));
    assert.deepEqual(await surfaceColors(),originalSurfaces,'default restores phone surfaces');

    await page.locator('#sq-return-activity .sq-return-row').first().waitFor({state:'visible'});
    const flow=await page.locator('#dw-ref-home').evaluate(el=>{const names=['#dw-ref-stat-net','#dw-ref-trackers','.dw-ref-activity','.dw-ref-upcoming-bills','.dw-ref-settle','.fp-dashboard'];const boxes=names.map(s=>{const n=el.querySelector(s);if(!n||!n.getClientRects().length)return null;const r=n.getBoundingClientRect();return {name:s,top:r.top,bottom:r.bottom}}).filter(Boolean);const a=el.querySelector('.dw-ref-activity').getBoundingClientRect();const rows=[...el.querySelectorAll('#sq-return-activity .sq-return-row')].map(n=>n.getBoundingClientRect());return {boxes,ordered:boxes.every((b,i)=>i===0||b.top>=boxes[i-1].bottom-1),contained:rows.every(r=>r.top>=a.top&&r.bottom<=a.bottom+1)}});console.log('Populated overview flow',JSON.stringify(flow));assert.ok(flow.ordered&&flow.contained,'populated overview sections do not overlap');
    assert.equal(await page.locator('#dw-global-back').isVisible(),false);
    assert.equal(await page.locator('#dw-phone-header').evaluate(n=>getComputedStyle(n).position),'relative','overview header scrolls with content');
    assert.equal(await page.locator('#dw-all-topbar').isVisible(),false,'overview uses the dock without duplicate navigation');
    assert.equal(await page.locator('#dw-ref-greeting').isVisible(),false,'overview title replaces the large repeated greeting');
    assert.equal(await dock.evaluate(n=>getComputedStyle(n).position),'fixed','bottom navigation stays pinned');
    // Planning controls below the fold can leave the page scrolled after dialog focus returns.
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    const pinnedTop=await page.locator('#dw-phone-header').evaluate(n=>n.getBoundingClientRect().top);
    await page.evaluate(()=>window.scrollTo(0,400));
    await page.waitForFunction(top=>window.scrollY>50&&document.getElementById('dw-phone-header').getBoundingClientRect().top<top-40,pinnedTop);
    await page.evaluate(()=>window.scrollTo(0,0));
    mkdirSync('mobile-preview-screenshots',{recursive:true});
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-overview.png'});
    await goMore('friends');
    await page.locator('body.friends-view').waitFor({state:'attached'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-ref-home').waitFor({state:'visible'});
    await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
    await page.locator('body > aside.sidebar').waitFor({state:'visible'});
    const drawer=page.locator('#dw-phone-personal-drawer');
    await drawer.waitFor({state:'visible'});
    // Check the actual preference contract used by Settings, including live
    // propagation through the shadow root and preservation of wallpaper on open.
    const appearance=await drawer.evaluate(n=>{
      const body=document.body,root=n.shadowRoot,art=document.getElementById('backdrop');
      const props=['--mc-accent','--mc-link','--mc-on','--dw-wall-art','--dw-wall-base','--dw-wall-size'];
      const saved=props.map(p=>[p,body.style.getPropertyValue(p),body.style.getPropertyPriority(p)]);
      const previous=body.getAttribute('data-dw-wallpaper'),originalArt=art.style.backgroundImage;
      try{
        for(const [p,v] of [['--mc-accent','#7844b6'],['--mc-link','#c8a5f6'],['--mc-on','#ffffff'],['--dw-wall-art','linear-gradient(90deg,#123456,#abcdef)'],['--dw-wall-base','#123456'],['--dw-wall-size','32px 32px']])body.style.setProperty(p,v,'important');
        body.dataset.dwWallpaper='grid';
        const add=getComputedStyle(root.querySelector('.add')),active=getComputedStyle(root.querySelector('[aria-current=page]'),'::after'),wall=getComputedStyle(art,'::after');
        return {fill:add.backgroundColor,on:add.color,indicator:active.backgroundColor,wall:wall.backgroundImage,size:wall.backgroundSize,trackerUntouched:art.style.backgroundImage===originalArt};
      }finally{
        for(const [p,v,priority] of saved){if(v)body.style.setProperty(p,v,priority);else body.style.removeProperty(p);}
        if(previous===null)body.removeAttribute('data-dw-wallpaper');else body.setAttribute('data-dw-wallpaper',previous);
      }
    });
    assert.equal(appearance.fill,'rgb(120, 68, 182)','drawer Add uses the selected accent action color');
    assert.equal(appearance.on,'rgb(255, 255, 255)','drawer uses matching contrast text');
    assert.equal(appearance.indicator,'rgb(200, 165, 246)','active indicator updates with accent');
    assert.ok(appearance.wall.includes('rgb(18, 52, 86)')&&appearance.size==='32px 32px'&&appearance.trackerUntouched,'workspace wallpaper remains visible without altering tracker artwork');

    assert.deepEqual(await drawer.locator('.section-title span').allTextContents(),['Workspace','Utilities','Account'],'approved navigation grouping');
    assert.equal(await drawer.locator('[data-route=overview]').getAttribute('aria-current'),'page','active workspace route');
    assert.ok(await drawer.evaluate(n=>{const r=n.getBoundingClientRect(),p=n.shadowRoot.querySelector('.drawer'),b=p.getBoundingClientRect();return r.left>=-1&&r.right<innerWidth-20&&b.width<=r.width+1&&p.scrollWidth<=p.clientWidth+1}),'drawer fits phone and leaves a dismissible backdrop');
    // The preceding Friends navigation can leave Social expanded. Start the toggle check closed.
    if(await drawer.locator("[data-route=friends]").isVisible())await drawer.locator("[data-route=social]").click();
    await drawer.locator('[data-route=social]').click();
    await drawer.locator('[data-route=friends]').waitFor({state:'visible'});
    await drawer.locator('[data-route=social]').click();
    await drawer.locator('[data-route=friends]').waitFor({state:'hidden'});
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-menu.png'});
    await page.locator('#dw-phone-drawer-scrim').click({position:{x:viewport.width-8,y:150}});
    await page.locator('#dw-phone-header [data-phone-action=search]').click();
    await page.locator('#sq-global-search[aria-hidden=false]').waitFor({state:'visible'});
    await assertInputMargins(page,"#sq-global-search","global search");
    await page.locator('#sq-search-close').click();
    await page.locator('#dw-phone-header [data-phone-action=account]').click();
    await page.locator('#dw-profile-popover').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
    await page.locator('#dw-phone-header [data-phone-action=notifications]').click();
    await page.locator('body.notifications-view').waitFor({state:'attached'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-ref-home').waitFor({state:'visible'});
    const tab=key=>page.locator('#dw-all-top-tabs:visible [data-dw-all-tab="'+key+'"],#tracker-dashboard>.sq-workspace-tabs:visible [data-sq-tab="'+key+'"]').first();
    await goMore('expenses');await page.locator('#tracker-dashboard.sq-tab-expenses').waitFor({state:'visible'});
    await assertInputMargins(page,"#tracker-dashboard","expenses");
    await page.locator('#dw-all-topbar').waitFor({state:'visible'});
    assert.equal(await page.locator('#dw-all-topbar').evaluate(n=>getComputedStyle(n).position),'fixed','workspace tabs stay directly under header');
    await tab('members').click();await page.locator('#tracker-dashboard.sq-tab-members #sq-tracker-profiles-card').waitFor({state:'visible'});
    await page.waitForFunction(()=>{const r=document.querySelector('dw-desktop-members')?.shadowRoot;return !!r?.getElementById('dw-phone-member-layout')||!!document.querySelector('dw-member-surface')});
    assert.ok(await page.locator('#sq-tracker-profiles').evaluate(n=>{const r=n.querySelector('dw-desktop-members')?.shadowRoot;if(!r)return true;const table=r.querySelector('.table').getBoundingClientRect();return [...r.querySelectorAll('.controls button,.row:not(.labels) .role,.row:not(.labels) .more')].every(n=>{const b=n.getBoundingClientRect();return b.right<=table.right+2&&b.left>=table.left-2})}),'member controls fit viewport');
    await goMore('bills');await page.locator('#sq-bills-page').waitFor({state:'visible'});
    await assertInputMargins(page,"#sq-bills-page","bills");
    await page.waitForFunction(()=>document.body.dataset.phoneRoute==='bills');
    assert.equal(await page.locator('#trackers-gallery').isVisible(),false,'tracker gallery stays off bills');
    const billGeometry=await page.locator('#sq-bills-page').evaluate(n=>{const h=n.querySelector('.sq-bills-title h2').getBoundingClientRect(),s=n.querySelector('#sq-bills-tracker').getBoundingClientRect(),m=n.querySelector('.dw-bills-stats').getBoundingClientRect();return {title:h.top,selector:s.top,gap:s.top-h.bottom,metricTop:m.top,metricGap:m.top-s.bottom}});console.log('Bills flow',JSON.stringify(billGeometry));assert.ok(billGeometry.gap>=-2&&billGeometry.gap<90&&billGeometry.metricGap<120&&billGeometry.title>=0,'billing selector and summary follow title without blank screen');
    const billRow=page.locator('#sq-bills-bill-list [data-dw-bill-id=layout-bill]');
    await billRow.waitFor({state:'attached'});
    if(!await billRow.isVisible()){
      const recurring=page.locator('#dw-bills-recurring-toggle');
      if(await recurring.isVisible()&&await recurring.getAttribute('aria-expanded')==='false')await recurring.click();
      const filter=page.locator('.dw-bills-filter').getByRole('button',{name:/^Bills/});
      if(await filter.isVisible())await filter.click();
    }
    await billRow.waitFor({state:'visible'});
    if(!await billRow.getByRole('button',{name:'Details',exact:true}).isVisible())await billRow.getByRole('button',{name:'Show bill actions'}).click();
    assert.ok(await billRow.evaluate(row=>{
      const r=row.getBoundingClientRect(),cs=getComputedStyle(row),left=r.left+parseFloat(cs.paddingLeft),right=r.right-parseFloat(cs.paddingRight);
      const buttons=[...row.querySelectorAll('.sq-premium-actions>button')].map(b=>b.getBoundingClientRect());
      const info=row.querySelector('.sq-bill-info').getBoundingClientRect();
      return buttons.length===3&&buttons.every(b=>b.left>=left-2&&b.right<=right+2&&b.height>=43&&Math.abs(b.width-buttons[0].width)<=2&&Math.abs(b.top-buttons[0].top)<=2)&&buttons[0].top>=info.bottom-1&&row.scrollWidth<=row.clientWidth+1;
    }),'populated bill has three equal, contained action buttons');
    await billRow.getByRole('button',{name:'Details',exact:true}).click();
    await page.locator('.sq-premium-modal .sq-premium-dialog').waitFor({state:'visible'});
    await page.locator('.sq-premium-modal').getByRole('button',{name:'Close',exact:true}).click();
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-bills.png'});
    await goMore('friends');
    await page.locator('#friends-page').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.dataset.phoneRoute==='other'&&document.querySelector('#dw-phone-dock [data-destination=more]')?.getAttribute('aria-current')==='page');
    assert.equal(await page.locator('#dw-all-topbar').isVisible(),false,'friends never inherits Bills tabs');
    assert.equal(await page.locator('#sq-bills-page').isVisible(),false,'leaving Bills hides its content');
    await assertInputMargins(page,"#friends-page","Friends after Bills");
    const friend=page.locator('#sq-friends-results .sq-friend-row').first();
    await friend.getByRole('button',{name:'View profile',exact:true}).waitFor({state:'visible'});
    assert.ok(await friend.evaluate(row=>{
      const r=row.getBoundingClientRect(),remove=row.querySelector('.sq-friend-actions button').getBoundingClientRect(),profile=row.querySelector('.sq-friend-profile-toggle').getBoundingClientRect();
      const card=row.closest('.card').getBoundingClientRect(),social=document.getElementById('sq-social-launch').getBoundingClientRect();
      return Math.abs(remove.top-profile.top)<=2&&Math.abs(remove.width-profile.width)<=2&&remove.height>=43&&profile.height>=43&&remove.left>=r.left&&profile.right<=r.right+1&&Math.abs(social.left-card.left)<=2&&Math.abs(social.right-card.right)<=2;
    }),'friend profile and remove actions align, and Social matches the card margins');
    await friend.getByRole('button',{name:'View profile',exact:true}).click();
    await friend.locator('.sq-friend-profile-details').waitFor({state:'visible'});
    await friend.getByRole('button',{name:'Hide profile',exact:true}).click();
    await friend.locator('.sq-friend-profile-details').waitFor({state:'hidden'});
    await page.locator('#friends-page [data-friends-tab=pending]').click();
    const pending=page.locator('#sq-friends-results .sq-friend-row').first();
    await pending.getByRole('button',{name:'Accept',exact:true}).waitFor({state:'visible'});
    assert.ok(await pending.evaluate(row=>{const r=row.getBoundingClientRect(),a=[...row.querySelectorAll('.sq-friend-actions button')].map(b=>b.getBoundingClientRect());return a.length===2&&a.every(b=>b.left>=r.left&&b.right<=r.right+1&&b.height>=43)&&Math.abs(a[0].width-a[1].width)<=2}),'pending request actions fit the card');
    await page.locator('#friends-page [data-friends-tab=friends]').click();
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-friends.png'});
    await goMore('bills');
    await page.locator('#sq-bills-page').waitFor({state:'visible'});
    await tab('overview').click();await page.locator('#dw-ref-home').waitFor({state:'visible'});
    await dock.locator('[data-destination=create]').click();
    await page.locator('#dw-phone-create-dialog[open]').waitFor({state:'visible'});
    const createRows=page.locator('#dw-phone-create-dialog .dw-create-row');
    assert.deepEqual(await createRows.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('aria-label'))),['Create tracker','Add expense','Log payment','Pay now','Quick split calculator','Scan receipt','Split a bill']);
    assert.equal(await createRows.evaluateAll(nodes=>new Set(nodes.map(n=>n.querySelector('svg path').getAttribute('d'))).size),7,'seven unique action icons');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-create.png'});
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Create tracker',exact:true}).click();
    await page.locator('#tracker-start-choice[open]').waitFor({state:'visible'});
    await page.locator('#tracker-start-choice').evaluate(el=>el.close());
    await dock.locator('[data-destination=create]').click();
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Add expense',exact:true}).click();
    await page.locator('#sq-expense-dialog:not([hidden])').waitFor({state:'visible'});
    await assertInputMargins(page,"#sq-expense-dialog","expense editor");
    assert.ok(await page.locator('#form').evaluate(n=>{const a=n.querySelector('#person1').getBoundingClientRect(),b=n.querySelector('#person2').getBoundingClientRect(),c=n.querySelector('#note').getBoundingClientRect();return a.width>200&&b.top>=a.bottom&&c.width>200}),'expense fields use readable full-width rows');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-add-expense.png'});
    await page.locator('#sq-entry-x').click();
    await page.locator('#sq-expense-dialog').waitFor({state:'hidden'});
    await dock.locator('[data-destination=create]').click();
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Log payment',exact:true}).click();
    await page.locator('#sq-expense-dialog:not([hidden])').waitFor({state:'visible'});
    assert.equal(await page.locator('#mode-payment').getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#person1').getAttribute('aria-label'),'Paid by');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-log-payment.png'});
    await page.locator('#sq-entry-x').click();
    await page.locator('#sq-expense-dialog').waitFor({state:'hidden'});
    await dock.locator('[data-destination=create]').click();
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Quick split calculator',exact:true}).click();
    await page.locator('#sq-quick-calculator:not([hidden])').waitFor({state:'visible'});
    await assertInputMargins(page,"#sq-quick-calculator","split calculator");
    await page.locator('#sq-calc-total').fill('24');await page.locator('#sq-calc-people').fill('3');await page.waitForFunction(()=>document.getElementById('sq-calc-result').textContent.includes('$8.00'));
    assert.ok(await page.locator('#sq-quick-calculator .dw-calc-sheet').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.width>=innerWidth*.75}),'calculator sheet fits phone instead of rendering as a side column');
    await page.locator('#sq-calc-tip').fill('18');await page.waitForFunction(()=>document.getElementById('sq-calc-explanation').textContent.includes('$28.32'));
    assert.equal(await page.locator('#dw-calc-add').isEnabled(),true);
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-quick-split.png'});
    await page.locator('#sq-calc-close').click();
    await dock.locator('[data-destination=more]').click();
    await drawer.locator('[data-route=chat]').click();
    await page.locator('#dw-chats:not([hidden]) #dw-chat-list').waitFor({state:'visible'});
    assert.equal(await page.locator('#dw-all-topbar').isVisible(),false,'workspace tabs do not cover chat');
    await page.locator('#dw-chat-compose').waitFor({state:'visible'});
    await assertInputMargins(page,"#dw-chats","chat");
    assert.ok(await page.locator('#dw-chat-list').evaluate(el=>{const s=getComputedStyle(el);return s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'&&el.scrollWidth<=el.clientWidth+2}),'Personal chat list remains solid and fits the phone');
    await page.waitForFunction(()=>{const pane=document.getElementById('dw-chats'),legal=document.querySelector('.sq-legal-footer'),header=document.getElementById('dw-phone-header');if(!pane||!legal||!header)return false;const r=pane.getBoundingClientRect(),h=header.getBoundingClientRect();return !!(pane.compareDocumentPosition(legal)&Node.DOCUMENT_POSITION_FOLLOWING)&&r.top>=h.bottom-1&&r.top-h.bottom<40});

    assert.ok(await page.locator('#dw-chat-compose').evaluate(n=>{const r=n.getBoundingClientRect(),h=document.getElementById('dw-phone-header').getBoundingClientRect();return r.top>=h.bottom-1&&r.right<=innerWidth+1}),'compose button below header');
    assert.equal(await page.locator('#dw-global-back').isVisible(),false);
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-chat.png'});
    await page.locator('#dw-chat-rows').getByText(tracker.name,{exact:true}).click({timeout:30000});
    await page.locator('#tracker-chat-form').waitFor({state:'visible'});
    await page.waitForFunction(()=>{
      const form=document.getElementById('tracker-chat-form'),dock=document.getElementById('dw-phone-dock'),messages=document.getElementById('tracker-chat-messages');
      const r=form.getBoundingClientRect(),d=dock.getBoundingClientRect(),m=messages.getBoundingClientRect();
      return r.bottom<=d.top+1&&r.right<=innerWidth+1&&m.bottom<=r.top+2&&m.height>50;
    });
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-conversation.png'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-chats').waitFor({state:'hidden'});
    await dock.locator('[data-destination=more]').click();
    await drawer.locator('[data-route=trackers]').click();
    await page.locator('#trackers-page').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.dataset.phoneRoute==='trackers');
    assert.equal(await page.locator('#dw-all-topbar').isVisible(),false,'no workspace toolbar on trackers');
    await page.waitForFunction(()=>{const el=document.getElementById('trackers-page'),b=el.getBoundingClientRect();return b.left>=10&&b.right<=innerWidth-10&&b.width>=innerWidth-40});
    await page.waitForFunction(()=>{const el=document.querySelector('#trackers-gallery .tracker-tile');if(!el)return false;const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1&&b.width>innerWidth*.65});
    const tile=page.locator('#trackers-gallery .tracker-tile').first();assert.ok(await tile.evaluate(n=>{const b=n.getBoundingClientRect(),banner=n.querySelector('.tracker-tile-banner').getBoundingClientRect(),open=n.querySelector('.tile-open').getBoundingClientRect();return b.height<450&&banner.height<=66&&open.bottom<=b.bottom+2&&open.width>100}),'compact tracker card retains open action');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-trackers.png'});
    await page.locator('#trackers-page .dw-section-tabs [data-dw-section=trip]').click();
    await page.locator('#sq-nextgen[data-section=trip]').waitFor({state:'visible'});
    await page.locator('#sq-nextgen .sq-ng-workspace-directory-head').waitFor({state:'visible'});
    const tripActions=await page.locator('#sq-nextgen .sq-ng-workspace-directory-actions').evaluate(n=>[...n.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {top:r.top,left:r.left,right:r.right,width:r.width}}));assert.ok(tripActions.length===2&&Math.abs(tripActions[0].top-tripActions[1].top)<2&&tripActions.every(b=>b.left>=10&&b.right<=viewport.width-10&&b.width>100),'trip actions fit side by side');
    const tripCard=page.locator('#sq-nextgen .dw-trip-list-card').first();await tripCard.waitFor({state:'visible'});
    assert.ok(await tripCard.locator('.dw-space-budget progress').evaluate(n=>n.max===2000&&n.value===480),'real planned costs populate trip progress');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-trips.png'});
    await tripCard.click();await page.locator('#sq-nextgen .dw-space-detail-summary').waitFor({state:'visible'});
    await assertInputMargins(page,"#sq-nextgen","trip workspace");
    assert.ok(await page.locator('.dw-space-detail-summary').evaluate(n=>n.children.length===3&&[...n.children].every(x=>x.scrollWidth<=x.clientWidth+2)),'trip summary cards fit');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-trip-detail.png'});
    await page.locator('#sq-ng-workspace-back').click();await page.locator('#sq-nextgen .dw-trip-list-card').first().waitFor({state:'visible'});
    await page.locator('#sq-nextgen .dw-section-tabs [data-dw-section=home]').click();
    await page.locator('#sq-nextgen[data-section=home]').waitFor({state:'visible'});
    await page.locator('#sq-nextgen .sq-ng-workspace-directory-head').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.dataset.phoneRoute==='finance');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-spaces.png'});
    const spaceGeometry=await page.locator('#sq-nextgen').evaluate(n=>{const h=document.getElementById('dw-phone-header').getBoundingClientRect(),t=n.querySelector('.dw-section-tabs').getBoundingClientRect(),d=n.querySelector('.sq-ng-workspace-directory-head').getBoundingClientRect();return {firstGap:t.top-h.bottom,secondGap:d.top-t.bottom,route:document.body.dataset.phoneRoute,geometry:[document.getElementById('dw-phone-header'),document.getElementById('dw-all-topbar'),n,n.querySelector('.dw-approved-hub-brand'),n.querySelector('.sq-ng-shell'),n.querySelector('.dw-section-tabs')].filter(Boolean).map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {node:e.id||e.className,top:r.top,bottom:r.bottom,display:c.display,position:c.position,paddingTop:c.paddingTop,marginTop:c.marginTop}})}});console.log('Spaces flow',JSON.stringify(spaceGeometry));assert.ok(spaceGeometry.firstGap>=-2&&spaceGeometry.firstGap<65&&spaceGeometry.secondGap>=-2&&spaceGeometry.secondGap<65,'spaces content begins directly below navigation');
    const householdCard=page.locator('#sq-nextgen .sq-ng-workspace-directory-card').first();await householdCard.waitFor({state:'visible'});
    assert.ok(await householdCard.evaluate(n=>{const c=n.getBoundingClientRect(),p=n.querySelector('.sq-ng-workspace-cover').getBoundingClientRect(),body=n.querySelector('.sq-ng-workspace-card-body').getBoundingClientRect();return p.right<=body.left&&c.left>=10&&c.right<=innerWidth-10&&body.right<=c.right}),'household thumbnail and content fit in a horizontal card');
    assert.equal(await page.locator('#trackers-gallery').isVisible(),false,'no gallery on household route');
    await page.locator('#sq-nextgen .dw-section-tabs [data-dw-section=trackers]').click();
    await page.locator('#trackers-gallery').waitFor({state:'visible'});
    await dock.locator('[data-destination=more]').click();
    const moreTrigger=page.locator('#dw-phone-personal-drawer [data-route=more]');
    await moreTrigger.click();
    assert.equal(await moreTrigger.getAttribute('aria-expanded'),'true','More opens its mobile submenu');
    const aboutLink=page.locator('#dw-phone-personal-drawer [data-route=about]');
    await aboutLink.waitFor({state:'visible'});
    await aboutLink.click();
    await page.locator('#dw-phone-personal-drawer').waitFor({state:'hidden'});
    await page.locator('#about-page').waitFor({state:'visible'});
    await page.evaluate(()=>document.getElementById('nav-analytics')?.click());
    await page.locator('#analytics-stats .analytics-stat').first().waitFor({state:'visible'});
    await assertInputMargins(page,"#analytics-page","mobile Analytics");
    const analytics=await page.locator('#analytics-page').evaluate(n=>['#analytics-stats','#sq-recap-summary'].map(sel=>{const r=n.querySelector(sel),c=[...r.children].filter(x=>x.matches('.analytics-stat,.sq-recap-stat'));return {sel,columns:getComputedStyle(r).gridTemplateColumns,items:c.map(x=>({w:x.clientWidth,overflow:x.scrollWidth-x.clientWidth,top:x.getBoundingClientRect().top}))}}));console.log('Analytics card geometry',JSON.stringify(analytics));assert.ok(analytics.every(g=>g.items.length>=4&&g.items[0].w>100&&g.items[0].top===g.items[1].top&&g.items[2].top>g.items[1].top&&g.items.every(x=>x.overflow<=2)),'analytics and recap use two readable columns');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-analytics.png'});
    await page.evaluate(()=>document.getElementById('sqev-nav')?.click());
    await page.locator('#sqev-view:not([hidden])').waitFor({state:'visible'});
    await assertInputMargins(page,"#sqev-view","events");
    await page.locator('#sqev-list .sqev-event-card').first().waitFor({state:'visible'});
    const eventLayout=await page.locator('#sqev-view').evaluate(n=>{const rows=[...n.querySelectorAll('#sqev-list .sqev-event-card')];return {cards:rows.map(x=>({width:x.getBoundingClientRect().width,top:x.getBoundingClientRect().top,copy:x.querySelector('.sqev-card-copy').clientWidth})),filters:[...n.querySelectorAll('.sqev-searchrow input,.sqev-searchrow select')].map(x=>x.clientWidth)}});console.log('Events layout',JSON.stringify(eventLayout));assert.ok(eventLayout.cards.length>=2&&eventLayout.cards.every(x=>x.width>220&&x.copy>130)&&eventLayout.cards[1].top>eventLayout.cards[0].top&&eventLayout.filters.every(x=>x>100),'events use full-width readable cards and filters');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-events.png'});
    await page.evaluate(()=>window.dwOpenPollsPage?.());
    await page.locator('#dw-polls-page:not([hidden])').waitFor({state:'visible'});
    await page.waitForFunction(()=>{
      const p=document.getElementById('dw-polls-page'),g=p.querySelector('.dw-poll-dashboard-grid'),toolbar=p.querySelector('.dw-poll-toolbar');
      return g&&toolbar&&g.getBoundingClientRect().right<=innerWidth+1&&toolbar.getBoundingClientRect().right<=innerWidth+1&&getComputedStyle(g).gridTemplateColumns.split(' ').length===1;
    });
    await page.locator('[data-poll-dashboard-action=remind]').click();
    await page.waitForFunction(()=>document.getElementById('dw-poll-feedback')?.textContent.includes('No open polls'));
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-polls.png'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-ref-home').waitFor({state:'visible'});
    await goMore('expenses');
    await tab('members').click();
    await page.locator('#tracker-dashboard.sq-tab-members #sq-tracker-profiles-card').waitFor({state:'visible'});
    await page.evaluate(()=>document.getElementById('nav-profile')?.click());
    await page.locator('#settings-page').waitFor({state:'visible'});
    assert.equal(await page.locator('#tracker-dashboard').isVisible(),false,'Members cannot overlap Account Settings');
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-ref-home').waitFor({state:'visible'});
  }
  await page.evaluate(()=>document.getElementById('nav-profile')?.click());
  await page.locator('#settings-page').waitFor({state:'visible'});
    await assertInputMargins(page,"#settings-page","account settings");
  assert.equal(await tour.isVisible(),false,'completed tour stays closed when navigating');
  await page.locator('#dw-replay-welcome-tour').click();
  await tour.waitFor({state:'visible'});
  assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo');
  await tour.getByRole('button',{name:'Skip tour',exact:true}).click();
  await tour.waitFor({state:'hidden'});

  assert.equal(await page.locator('#settings-page').evaluate(n=>getComputedStyle(n).backgroundImage),'none','settings canvas does not cover the saved wallpaper');
  assert.equal(await page.evaluate(()=>document.body.dataset.dwWallpaper),'grid','account wallpaper survives route navigation');
  mkdirSync('mobile-preview-screenshots',{recursive:true});
  await page.screenshot({path:'mobile-preview-screenshots/personal-responsive-'+theme+'-'+viewport.width+'.png'});
  await ctx.close();}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
