import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('Personal uses desktop data and components at real phone widths',{timeout:240000},async()=>{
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
 try{
  for(const theme of ['light','dark'])for(const viewport of [{width:1440,height:900},{width:375,height:812},{width:390,height:844},{width:430,height:932}]){const ctx=await browser.newContext({viewport,serviceWorkers:'block',isMobile:viewport.width<901,hasTouch:viewport.width<901,deviceScaleFactor:1,...(viewport.width<901?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
  await ctx.addInitScript(({uid,theme})=>{localStorage.setItem('doweo-theme:'+uid,theme);localStorage.setItem('doweo-theme-device',theme)},{uid,theme});
  await ctx.addInitScript(()=>sessionStorage.setItem('squareup_instagram_invite_shown_session_v2','yes'));
  await ctx.route('https://esm.sh/**',route=>route.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"alex@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{full_name:"Alex"},app_metadata:{provider:"email"}};return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:{user,access_token:"test"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:[]})}}'}));
  await ctx.route(origin+'/api/**',async route=>{
   let path=new URL(route.request().url()).pathname.slice(5),data=[];
   if(path==='trackers')data=[tracker,{...tracker,id:'44444444-4444-4444-8444-444444444444',name:'FTC #18657 · Example Robotics Team · 2026–27'},{...tracker,id:'55555555-5555-4555-8555-555555555555',name:'An exceptionally long shared workspace title for layout verification'}];
   else if(path==='trackers/'+tid)data=tracker;
   else if(path==='profile')data={id:uid,username:'alex_test',displayName:'Alex'};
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
   const page=await ctx.newPage();
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  if(live)assert.ok(await page.locator('meta[name=doweo-release]').getAttribute('content'),'published release marker missing');
  await page.waitForFunction(()=>typeof window.squareUpApi==='function');
  await page.locator('#auth-modal.open').waitFor({state:'hidden',timeout:30000});
  await page.evaluate(()=>document.getElementById('nav-home')?.click());
  await page.locator('#dw-ref-home').waitFor({state:'visible',timeout:30000});
  if(viewport.width>=901){
    await page.locator('body > aside.sidebar').waitFor({state:'visible',timeout:30000});
    assert.equal(await page.locator('#dw-phone-dock').isVisible(),false,'desktop keeps its existing navigation');
  }else{
    const dock=page.locator('#dw-phone-dock');await dock.waitFor({state:'visible',timeout:30000});
    assert.equal(await page.evaluate(()=>innerWidth),viewport.width,'real phone viewport');
    assert.equal(await page.locator('.sq-mobile-nav').isVisible(),false);
    assert.equal(await page.locator('#dw-mobile-home-layered').isVisible(),false);
    assert.ok(await page.locator('#dw-ref-home').evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1}),'desktop overview fits phone');
    assert.ok(await dock.locator('button').evaluateAll(nodes=>nodes.every(n=>{const s=n.querySelector('span');return !s||s.scrollWidth<=n.clientWidth+1})),'dock labels fit their buttons');
    await page.waitForFunction(()=>document.querySelector('#dw-ref-stat-income .dw-ref-stat-amount')?.textContent.includes('427.71')&&document.querySelector('#dw-ref-stat-spend .dw-ref-stat-amount')?.textContent.includes('421.31'));
    await page.waitForFunction(()=>{const a=document.querySelector('#dw-ref-stat-income .dw-ref-stat-amount');return a&&a.style.getPropertyValue('--dw-money-font')});
    const stats=page.locator('#dw-ref-home .dw-ref-stats');const cardGeometry=await stats.evaluate(el=>[...el.querySelectorAll('.dw-ref-stat')].filter(n=>n.getClientRects().length).map(n=>({id:n.id,width:n.getBoundingClientRect().width,scroll:n.scrollWidth,client:n.clientWidth})));console.log('phone card geometry',theme,viewport.width,JSON.stringify(cardGeometry));assert.ok(cardGeometry.length>=3&&cardGeometry.every(n=>n.width>100&&n.scroll<=n.client+2),'finance cards have readable width');
    const layout=await stats.evaluate(el=>{const r=el.getBoundingClientRect(),net=el.querySelector('#dw-ref-stat-net').getBoundingClientRect(),inc=el.querySelector('#dw-ref-stat-income').getBoundingClientRect(),spend=el.querySelector('#dw-ref-stat-spend').getBoundingClientRect();const amounts=[...el.querySelectorAll('.dw-ref-stat-amount')].map(n=>{const range=document.createRange();range.selectNodeContents(n);const text=range.getBoundingClientRect(),box=n.getBoundingClientRect();return {fits:text.width<=box.width+2,oneLine:text.height<=parseFloat(getComputedStyle(n).lineHeight)+3}});return {width:r.width,net:net.width,income:inc.width,spend:spend.width,alignment:Math.abs(inc.left-r.left)<2&&Math.abs(spend.right-r.right)<2&&Math.abs(inc.top-spend.top)<2&&Math.abs(inc.height-spend.height)<2,amounts,details:[...el.querySelectorAll('.dw-ref-stat-detail')].every(n=>!n.getClientRects().length)}});
    console.log('Phone finance layout',theme,viewport.width,JSON.stringify(layout));assert.ok(layout.alignment&&Math.abs(layout.net-layout.width)<2&&Math.abs(layout.income-layout.spend)<2&&layout.income>layout.width*.44&&layout.details&&layout.amounts.every(n=>n.fits&&n.oneLine),'full-width balance and equal, single-line income/spending cards without subtitles');
    assert.ok(await page.locator('#dw-phone-header').evaluate(el=>parseFloat(getComputedStyle(el).borderRadius)>=10),'rounded mobile header');
    assert.ok(await page.locator('#dw-phone-dock').evaluate(el=>parseFloat(getComputedStyle(el).borderRadius)>=10),'rounded mobile dock');
    assert.equal(await page.locator('.dw-lab-personal-customize').isVisible(),false,'no mobile customize button');
    const trackers=page.locator('#dw-ref-trackers');await trackers.locator('.dw-ref-tracker-tile[data-tracker-id]').first().waitFor({state:'visible'});
    assert.ok(await trackers.evaluate(el=>{const rail=el.querySelector('.dw-ref-trackers-rail'),stats=document.querySelector('.dw-ref-stats'),activity=document.querySelector('.dw-ref-activity');const r=el.getBoundingClientRect(),s=stats.getBoundingClientRect(),a=activity.getBoundingClientRect();return Math.abs(s.left-r.left)<2&&Math.abs(s.right-r.right)<2&&r.top>=s.bottom-1&&r.bottom<=a.top+1&&rail.scrollWidth>rail.clientWidth+10&&getComputedStyle(rail).flexDirection==='row'}),'full-width tracker carousel above recent activity');
    assert.ok(await page.locator('#dw-ref-home .dw-ref-status-flip').evaluate(el=>{const r=el.getBoundingClientRect(),copy=document.querySelector('.dw-ref-greeting-copy').getBoundingClientRect();return Math.abs(r.left-copy.left)<3&&r.top>=copy.bottom-2&&r.height<=40}),'status pill aligned beneath greeting');
    await page.locator('#sq-return-activity .sq-return-row').first().waitFor({state:'visible'});
    const flow=await page.locator('#dw-ref-home').evaluate(el=>{const names=['.dw-ref-intro','.dw-ref-stats','#dw-ref-trackers','.dw-ref-activity','.dw-ref-upcoming-bills','.dw-ref-settle'];const boxes=names.map(s=>{const n=el.querySelector(s);if(!n||!n.getClientRects().length)return null;const r=n.getBoundingClientRect();return {name:s,top:r.top,bottom:r.bottom}}).filter(Boolean);const a=el.querySelector('.dw-ref-activity').getBoundingClientRect();const rows=[...el.querySelectorAll('#sq-return-activity .sq-return-row')].map(n=>n.getBoundingClientRect());return {boxes,ordered:boxes.every((b,i)=>i===0||b.top>=boxes[i-1].bottom-1),contained:rows.every(r=>r.top>=a.top&&r.bottom<=a.bottom+1)}});console.log('Populated overview flow',JSON.stringify(flow));assert.ok(flow.ordered&&flow.contained,'populated overview sections do not overlap');
    assert.equal(await page.locator('#dw-global-back').isVisible(),false);
    assert.ok(await page.locator('#dw-phone-header').evaluate(n=>!['fixed','sticky'].includes(getComputedStyle(n).position)),'header scrolls with page');
    assert.ok(await page.locator('#dw-all-topbar').evaluate(n=>!['fixed','sticky'].includes(getComputedStyle(n).position)),'workspace tabs scroll with page');
    assert.equal(await dock.evaluate(n=>getComputedStyle(n).position),'fixed','only bottom navigation pinned');
    await page.evaluate(()=>window.scrollTo(0,400));
    await page.waitForFunction(()=>window.scrollY>50&&document.getElementById('dw-phone-header').getBoundingClientRect().top<0);
    await page.evaluate(()=>window.scrollTo(0,0));
    mkdirSync('mobile-preview-screenshots',{recursive:true});
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-overview.png'});
    await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
    await page.locator('body > aside.sidebar').waitFor({state:'visible'});
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-menu.png'});
    await page.locator('#dw-phone-drawer-scrim').click({position:{x:viewport.width-8,y:150}});
    await page.locator('#dw-phone-header [data-phone-action=search]').click();
    await page.locator('#sq-global-search[aria-hidden=false]').waitFor({state:'visible'});
    await page.locator('#sq-search-close').click();
    await page.locator('#dw-phone-header [data-phone-action=account]').click();
    await page.locator('#dw-profile-popover').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
    await page.locator('#dw-phone-header [data-phone-action=notifications]').click();
    await page.locator('body.notifications-view').waitFor({state:'attached'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-ref-home').waitFor({state:'visible'});
    const tab=key=>page.locator('#dw-all-top-tabs:visible [data-dw-all-tab="'+key+'"],#tracker-dashboard>.sq-workspace-tabs:visible [data-sq-tab="'+key+'"]').first();
    await tab('expenses').click();await page.locator('#tracker-dashboard.sq-tab-expenses').waitFor({state:'visible'});
    await tab('members').click();await page.locator('#tracker-dashboard.sq-tab-members #sq-tracker-profiles-card').waitFor({state:'visible'});
    await page.waitForFunction(()=>{const r=document.querySelector('dw-desktop-members')?.shadowRoot;return !!r?.getElementById('dw-phone-member-layout')||!!document.querySelector('dw-member-surface')});
    assert.ok(await page.locator('#sq-tracker-profiles').evaluate(n=>{const r=n.querySelector('dw-desktop-members')?.shadowRoot;if(!r)return true;const table=r.querySelector('.table').getBoundingClientRect();return [...r.querySelectorAll('.controls button,.row:not(.labels) .role,.row:not(.labels) .more')].every(n=>{const b=n.getBoundingClientRect();return b.right<=table.right+2&&b.left>=table.left-2})}),'member controls fit viewport');
    await tab('bills').click();await page.locator('#sq-bills-page').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.dataset.phoneRoute==='bills');
    assert.equal(await page.locator('#trackers-gallery').isVisible(),false,'tracker gallery stays off bills');
    await tab('overview').click();await page.locator('#dw-ref-home').waitFor({state:'visible'});
    await dock.locator('.dw-phone-create').click();
    await page.locator('#dw-phone-create-dialog[open]').waitFor({state:'visible'});
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Create tracker',exact:true}).click();
    await page.locator('#tracker-start-choice[open]').waitFor({state:'visible'});
    await page.locator('#tracker-start-choice').evaluate(el=>el.close());
    await dock.locator('.dw-phone-create').click();
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Add expense',exact:true}).click();
    await page.locator('#sq-expense-dialog:not([hidden])').waitFor({state:'visible'});
    await page.locator('#sq-entry-x').click();
    await page.locator('#sq-expense-dialog').waitFor({state:'hidden'});
    await dock.locator('.dw-phone-create').click();
    await page.locator('#dw-phone-create-dialog').getByRole('button',{name:'Quick split calculator',exact:true}).click();
    await page.locator('#sq-quick-calculator:not([hidden])').waitFor({state:'visible'});
    await page.locator('#sq-calc-total').fill('24');await page.locator('#sq-calc-people').fill('3');await page.waitForFunction(()=>document.getElementById('sq-calc-result').textContent.includes('$8.00'));
    await page.locator('#sq-calc-close').click();
    await dock.locator('[data-destination=chat]').click();
    await page.locator('#dw-chats:not([hidden]) #dw-chat-list').waitFor({state:'visible'});
    assert.equal(await page.locator('#dw-all-topbar').isVisible(),false,'workspace tabs do not cover chat');
    await page.locator('#dw-chat-compose').waitFor({state:'visible'});
    assert.ok(await page.locator('#dw-chat-compose').evaluate(n=>{const r=n.getBoundingClientRect(),h=document.getElementById('dw-phone-header').getBoundingClientRect();return r.top>=h.bottom-1&&r.right<=innerWidth+1}),'compose button below header');
    assert.equal(await page.locator('#dw-global-back').isVisible(),false);
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-chat.png'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-chats').waitFor({state:'hidden'});
    await dock.locator('[data-destination=primary]').click();
    await page.locator('#trackers-page').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.dataset.phoneRoute==='trackers');
    assert.equal(await page.locator('#dw-all-topbar').isVisible(),false,'no workspace toolbar on trackers');
    await page.waitForFunction(()=>{const el=document.getElementById('trackers-page'),b=el.getBoundingClientRect();return b.left>=-1&&b.left<20&&b.right<=innerWidth+1&&b.width>=innerWidth-30});
    await page.waitForFunction(()=>{const el=document.querySelector('#trackers-gallery .tracker-tile');if(!el)return false;const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1&&b.width>innerWidth*.65});
    const tile=page.locator('#trackers-gallery .tracker-tile').first();assert.ok(await tile.evaluate(n=>{const b=n.getBoundingClientRect(),banner=n.querySelector('.tracker-tile-banner').getBoundingClientRect(),open=n.querySelector('.tile-open').getBoundingClientRect();return b.height<450&&banner.height<=66&&open.bottom<=b.bottom+2&&open.width>100}),'compact tracker card retains open action');
    await page.screenshot({path:'mobile-preview-screenshots/personal-'+theme+'-'+viewport.width+'-trackers.png'});
    await page.locator('#trackers-page .dw-section-tabs [data-dw-section=trip]').click();
    await page.locator('#sq-nextgen[data-section=trip]').waitFor({state:'visible'});
    await page.locator('#sq-nextgen .dw-section-tabs [data-dw-section=home]').click();
    await page.locator('#sq-nextgen[data-section=home]').waitFor({state:'visible'});
    assert.equal(await page.locator('#trackers-gallery').isVisible(),false,'no gallery on household route');
    await page.locator('#sq-nextgen .dw-section-tabs [data-dw-section=trackers]').click();
    await page.locator('#trackers-gallery').waitFor({state:'visible'});
    await dock.locator('[data-destination=more]').click();
    const moreTrigger=page.locator('#dw-clean-personal-rail [data-destination=more]:visible,aside.sidebar details[data-dw-nav-group=more]>summary:visible').first();
    await moreTrigger.click();
    await page.locator('#dw-more-flyout').waitFor({state:'visible'});
    await page.locator('#dw-more-flyout #nav-about').click();
    await page.locator('#about-page').waitFor({state:'visible'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('#dw-ref-home').waitFor({state:'visible'});
  }
  await page.evaluate(()=>document.getElementById('nav-profile')?.click());
  await page.locator('#settings-page').waitFor({state:'visible'});
  mkdirSync('mobile-preview-screenshots',{recursive:true});
  await page.screenshot({path:'mobile-preview-screenshots/personal-responsive-'+theme+'-'+viewport.width+'.png'});
  await ctx.close();}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
