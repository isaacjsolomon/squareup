import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('Approved Personal mobile home renders in light and dark themes',{timeout:240000},async()=>{
 const root=resolve(new URL('..',import.meta.url).pathname);
 const server=createServer((req,res)=>{
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404);res.end();return}
  const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png'};
  res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');
  const bytes=readFileSync(path);
  if(path.endsWith('/index.html')){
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
 const tracker={id:tid,name:'Test expenses',role:'owner',memberCount:2,members:[{id:uid,name:'Alex',isYou:true},{id:'33333333-3333-4333-8333-333333333333',name:'Jordan'}],entries:[],currency:'USD'};
 try{
  for(const theme of ['light','dark'])for(const viewport of [{width:375,height:667},{width:390,height:844},{width:430,height:932}]){const ctx=await browser.newContext({viewport,serviceWorkers:'block',isMobile:true,hasTouch:true,deviceScaleFactor:1,...(live?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
  await ctx.addInitScript(({uid,theme})=>{localStorage.setItem('doweo-theme:'+uid,theme);localStorage.setItem('doweo-theme-device',theme)},{uid,theme});
  await ctx.addInitScript(()=>sessionStorage.setItem('squareup_instagram_invite_shown_session_v2','yes'));
  await ctx.route('https://esm.sh/**',route=>route.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"alex@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{full_name:"Alex"},app_metadata:{provider:"email"}};return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:{user,access_token:"test"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:[]})}}'}));
  await ctx.route(origin+'/api/**',async route=>{
   let path=new URL(route.request().url()).pathname.slice(5),data=[];
   if(path==='trackers')data=[tracker,{...tracker,id:'44444444-4444-4444-8444-444444444444',name:'FTC #18657 · Example Robotics Team · 2026–27'},{...tracker,id:'55555555-5555-4555-8555-555555555555',name:'An exceptionally long shared workspace title for layout verification'}];
   else if(path==='trackers/'+tid)data=tracker;
   else if(path==='profile')data={id:uid,username:'alex_test',displayName:'Alex'};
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
   const page=await ctx.newPage();
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  if(live)assert.ok(await page.locator('meta[name=doweo-release]').getAttribute('content'),'published release marker missing');
  await page.waitForFunction(()=>typeof window.squareUpApi==='function');
  await page.locator('#auth-modal.open').waitFor({state:'hidden',timeout:30000});
  await page.waitForFunction(()=>Boolean(document.getElementById('dw-mobile-legal-page')));

  await page.evaluate(()=>document.getElementById('nav-home')?.click());
  const home=page.locator('#dw-mobile-home-layered');await home.waitFor({state:'visible',timeout:30000});
  const expected=theme==='light'?'rgb(245, 247, 250)':'rgb(10, 27, 46)';
  assert.equal(await home.evaluate(el=>getComputedStyle(el).backgroundColor),expected);
  const banner=home.locator('.dw-mh-intro');await page.waitForFunction(()=>getComputedStyle(document.querySelector('#dw-mobile-home-layered .dw-mh-intro')).backgroundColor==='rgb(35, 70, 94)');
  assert.equal(await banner.evaluate(el=>getComputedStyle(el).backgroundImage),'none','default is solid slate blue');
  const bandHeader=page.locator('.wrap>.sq-mobile-top');await bandHeader.locator('.dw-home-band-art').waitFor({state:'attached'});
  assert.equal(await bandHeader.locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(35, 70, 94)','header shares default greeting color');
  assert.equal(await home.locator('.dw-mh-intro').locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).height),await bandHeader.locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).height),'same virtual canvas height');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  assert.ok(await home.locator('.dw-approved-home-buttons').isVisible(),'real tracker actions must be present');assert.equal(await home.locator('.dw-mh-actions').isVisible(),false,'old payment grid must not compete with approved home');assert.ok(await page.locator('.sq-mobile-nav [data-dw-mobile-section=expenses]').isVisible());
  mkdirSync('mobile-preview-screenshots',{recursive:true});const shot=async(key)=>page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-'+key+'.png'});await home.locator('.dw-mh-tracker-tile').nth(2).waitFor({state:'visible'});assert.equal(await home.locator(':scope > .dw-ref-content > .dw-ref-balance').count(),1);
  const geometry=await page.evaluate(()=>{const r=e=>e.getBoundingClientRect();const header=r(document.querySelector('.sq-mobile-top')),banner=r(document.querySelector('.dw-mh-intro'));const cards=[...document.querySelectorAll('.dw-mh-tracker-tile:not(.dw-mh-tracker-empty)')].map(c=>{const x=r(c),m=r(c.querySelector('small')),i=r(c.querySelector('.dw-approved-tracker-icon'));return m.bottom<=x.bottom+1&&m.top>=x.top&&i.top>=x.top-1});return {header:Math.abs(header.left)<2&&Math.abs(header.right-innerWidth)<2,banner:Math.abs(banner.left)<2&&Math.abs(banner.right-innerWidth)<2,cards,activity:r(document.querySelector('.dw-mh-activity')).height}});
  assert.ok(geometry.header,'header spans viewport');assert.ok(geometry.banner,'greeting spans viewport');assert.ok(geometry.cards.every(Boolean),'long titles never clip metadata/icons');assert.ok(geometry.activity<160,'empty recent activity stays compact');const finish=await home.evaluate(el=>{const title=el.querySelector('.dw-mh-tracker-copy strong'),bill=el.querySelector('#dw-mh-upcoming-name'),style=getComputedStyle(el);return{align:getComputedStyle(title).textAlign,bill:getComputedStyle(bill).color,ink:style.getPropertyValue('--approved-ink').trim(),edge:getComputedStyle(el.querySelector('.dw-ref-tile')).borderTopColor}});assert.ok(['left','start'].includes(finish.align),'tracker names left aligned');assert.equal(finish.bill,theme==='light'?'rgb(16, 36, 59)':'rgb(243, 248, 252)','upcoming bill title has theme-correct contrast');await shot('overview');
  for(const [id,selector] of [['nav-trackers','#trackers-page'],['nav-analytics','#analytics-page'],['nav-profile','#settings-page']]){
    await page.evaluate(id=>document.getElementById(id)?.click(),id);
    const section=page.locator(selector);await section.waitFor({state:'visible',timeout:15000});
    assert.equal(await section.evaluate(el=>getComputedStyle(el).backgroundColor),expected);
    if(id==='nav-profile'&&viewport.width===390){

      const rail=page.locator('.dw-settings-scroll-rail');
      await rail.waitFor({state:'visible'});
      const railInfo=await rail.evaluate(el=>({overflow:el.scrollWidth>el.clientWidth,scrollbar:getComputedStyle(el).scrollbarWidth,buttons:[...el.querySelectorAll('button[role=tab]')].map(b=>({height:b.getBoundingClientRect().height,background:getComputedStyle(b).backgroundColor,wrap:getComputedStyle(b).whiteSpace}))}));
      assert.ok(railInfo.overflow,'full-size tab labels can scroll on mobile');assert.equal(railInfo.scrollbar,'none');
      assert.ok(railInfo.buttons.every(b=>b.height>=44&&b.background==='rgba(0, 0, 0, 0)'&&b.wrap==='nowrap'),'flat, readable touch targets');
      await rail.evaluate(el=>el.scrollLeft=el.scrollWidth);
      await page.waitForFunction(()=>{const el=document.querySelector('.dw-settings-scroll-rail');return el.scrollLeft>0});
      await rail.getByRole('tab',{name:'Account',exact:true}).click();
      await page.waitForFunction(()=>{const el=document.querySelector('.dw-settings-scroll-rail'),b=el?.querySelector('[aria-selected=true]');return b?.textContent.trim()==='Account'&&b.getBoundingClientRect().right<=el.getBoundingClientRect().right+1});
      await page.locator('#settings-tab-customization').click();
      await page.waitForFunction(()=>{const el=document.querySelector('.dw-settings-scroll-rail'),b=el?.querySelector('[aria-selected=true]');return b?.textContent.trim()==='Customization'&&b.getBoundingClientRect().left>=el.getBoundingClientRect().left-1&&b.getBoundingClientRect().right<=el.getBoundingClientRect().right+1});
      const settings=page.locator('.dw-greeting-settings');await settings.waitFor({state:'visible'});
      const prefGroup=page.locator('.dw-compact-customization');
      await prefGroup.locator('.dw-pref-icon').first().waitFor({state:'visible'});
      assert.equal(await prefGroup.locator('.dw-pref-icon').count(),4,'four consistent appearance rows');
      const prefGeometry=await prefGroup.evaluate(el=>{const rows=[...el.children].filter(x=>x.matches('.dw-compact-theme,.dw-greeting-settings,.dw-compact-collapsed'));const boxes=rows.map(x=>x.getBoundingClientRect());return {count:rows.length,height:el.getBoundingClientRect().height,overflow:el.scrollWidth>el.clientWidth+2,themeFirst:el.querySelector('.dw-compact-theme').getBoundingClientRect().top===Math.min(...boxes.map(x=>x.top))}});
      assert.equal(prefGeometry.count,4);assert.ok(prefGeometry.height<340,'closed preferences fit in a compact group');assert.ok(!prefGeometry.overflow,'no horizontal overflow');assert.ok(prefGeometry.themeFirst,'appearance first');

      const margins=await prefGroup.evaluate(el=>{const p=el.closest('#settings-page'),rect=n=>n.getBoundingClientRect(),g=rect(el),h=rect(p.querySelector('.settings-heading-area')),rail=rect(p.querySelector('.settings-tabs')),note=rect(p.querySelector('.dw-pref-note'));return {left:g.left,right:innerWidth-g.right,heading:h.left,rail:rail.left,note:note.left,railRight:innerWidth-rail.right,overflow:document.documentElement.scrollWidth>innerWidth+2}});
      console.log('Customization margins',theme,viewport.width,JSON.stringify(margins));
      assert.ok(margins.left>=12&&margins.right>=12,'panel has side gutters');
      assert.ok(Math.abs(margins.left-margins.right)<=2,'symmetric gutters');
      assert.ok([margins.heading,margins.rail,margins.note].every(x=>Math.abs(x-margins.left)<=2),'heading, tabs, card and note share the same edge');
      assert.ok(Math.abs(margins.railRight-margins.right)<=2&&!margins.overflow,'rail stays within viewport');
      await shot('customization');
      assert.equal(await settings.locator('details').getAttribute('open'),null,'greeting choices initially collapsed');
      await settings.locator('summary').click();
      await settings.locator('[data-greeting-kind=solid][data-greeting-value="#246A69"]').click();await settings.getByRole('button',{name:'Done',exact:true}).click();
      await page.evaluate(()=>document.getElementById('nav-home')?.click());
      await home.waitFor({state:'visible'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('#dw-mobile-home-layered .dw-mh-intro')).backgroundColor==='rgb(36, 106, 105)');
      await page.evaluate(()=>document.getElementById('nav-profile')?.click());await page.locator('#settings-tab-customization').click();
      if(await settings.locator('details').getAttribute('open')===null)await settings.locator('summary').click();
      await settings.getByRole('button',{name:'Photos',exact:true}).click();
      await settings.locator('[data-greeting-value=forestCanopy]').click();await settings.getByRole('button',{name:'Done',exact:true}).click();
      await page.evaluate(()=>document.getElementById('nav-home')?.click());await home.waitFor({state:'visible'});
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#dw-mobile-home-layered .dw-mh-intro')).backgroundImage.includes('images.unsplash.com'));await page.waitForFunction(()=>getComputedStyle(document.querySelector('.wrap>.sq-mobile-top .dw-home-band-art')).backgroundImage.includes('images.unsplash.com'));assert.equal(await bandHeader.locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).backgroundImage),await home.locator('.dw-mh-intro').locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).backgroundImage),'header and greeting share photo');
      await page.evaluate(()=>document.getElementById('nav-profile')?.click());await page.locator('#settings-tab-customization').click();
      if(await settings.locator('details').getAttribute('open')===null)await settings.locator('summary').click();
      await settings.getByRole('button',{name:'Reset to default',exact:true}).click();await settings.getByRole('button',{name:'Done',exact:true}).click();
      await page.evaluate(()=>document.getElementById('nav-home')?.click());await home.waitFor({state:'visible'});
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('#dw-mobile-home-layered .dw-mh-intro')).backgroundColor==='rgb(35, 70, 94)'&&getComputedStyle(document.querySelector('#dw-mobile-home-layered .dw-mh-intro')).backgroundImage==='none');
      await page.evaluate(()=>document.getElementById('nav-profile')?.click());await section.waitFor({state:'visible'});
    }
    await shot(id);
  }
  await page.locator('.sq-mobile-nav [data-dw-mobile-section=expenses]').click();await page.locator('#tracker-dashboard.sq-tab-expenses').waitFor({state:'visible'});await shot('expenses');
  await page.locator('.sq-mobile-nav [data-dw-mobile-section=bills]').click();await page.locator('#sq-bills-page').waitFor({state:'visible'});await shot('bills');
  await page.locator('#sq-mobile-more').click();await page.locator('#sq-mobile-more-sheet').waitFor({state:'visible'});await shot('more');await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
  for(const [id,selector,key] of [['nav-cashflow','#sq-nextgen','wallet'],['sqev-nav','#sqev-view','events'],['nav-friends','#friends-page','friends'],['nav-about','#about-page','about'],['nav-help-center','#sq-help-page','help']]){
    const target=page.locator('#'+id);await target.evaluate(el=>el.click());await page.locator(selector).waitFor({state:'visible',timeout:15000});await shot(key);
  }
  for(const [name,selector,key] of [['Trips','#sq-nextgen','trips'],['Households','#sq-nextgen','households']]){
    await page.evaluate(()=>document.getElementById('nav-home')?.click());await page.locator('#sq-mobile-more').click();await page.locator('#dw-more-tabbed-launcher .dw-launch-tile').filter({hasText:name}).click();await page.locator(selector).waitFor({state:'visible',timeout:15000});await shot(key);
  }
  await page.evaluate(()=>document.getElementById('nav-home')?.click());await page.locator('#sq-mobile-more').click();await page.locator('#dw-launch-tab-social').click();await page.locator('#dw-more-tabbed-launcher .dw-launch-tile').filter({hasText:'Polls'}).click();await page.locator('#dw-polls-page').waitFor({state:'visible',timeout:15000});await shot('polls');
  await page.evaluate(()=>document.getElementById('nav-home')?.click());await page.locator('#sq-mobile-more').click();await page.locator('#dw-launch-tab-social').click();await page.locator('#dw-more-tabbed-launcher .dw-launch-tile').filter({hasText:'Chat'}).click();await page.locator('#dw-chats').waitFor({state:'visible',timeout:15000});assert.equal(await page.locator('#sq-mobile-more-sheet').isVisible(),false,'Chat must close More');await page.locator('#dw-chat-rows button').filter({hasText:'Test expenses'}).first().click();await page.locator('#dw-chat-thread').waitFor({state:'visible',timeout:15000});const input=page.locator('#tracker-chat-input');await input.waitFor({state:'visible',timeout:15000});await page.locator('#sq-startup-overlay').waitFor({state:'hidden',timeout:30000});await input.click({timeout:15000});await input.fill('Fixture message');assert.equal(await page.locator('#dw-mobile-chat-attach').count(),0,'no duplicate mobile attachment button');await page.locator('#sq-chat-plus-button').click();await page.locator('#sq-chat-plus-menu [data-connect=attachment]').waitFor({state:'visible'});await page.locator('#sq-chat-plus-button').click();assert.ok(await input.evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight+2&&r.top>=0}),'composer visible');await shot('chat');
  await page.evaluate(()=>document.getElementById('nav-home')?.click());await page.locator('.sq-mobile-nav .sq-add').click();await page.locator('#sq-balanced-add-sheet').waitFor({state:'visible'});await shot('add');await page.locator('#sq-balanced-add-sheet [data-sq-action=quick-split]').click();await page.locator('#split-page').waitFor({state:'visible',timeout:15000});await shot('split-bill');
  await page.evaluate(()=>document.getElementById('nav-home')?.click());await page.locator('#sq-mobile-notifications').click();await page.locator('#notifications-page').waitFor({state:'visible',timeout:15000});await shot('notifications');
  await ctx.close();}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
