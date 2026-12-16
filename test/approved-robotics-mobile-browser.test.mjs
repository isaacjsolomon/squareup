import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('Approved Robotics mobile routes render with correct light and dark theme',{timeout:240000},async()=>{
 const root=resolve(new URL('..',import.meta.url).pathname);
 const server=createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const path=resolve(root,'.'+pathname.replace(/\/$/,'/index.html'));
  if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'}[extname(path)]||'application/octet-stream');
  res.end(readFileSync(path));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.DOWEO_LIVE_ORIGIN||'http://127.0.0.1:'+server.address().port;
 const live=Boolean(process.env.DOWEO_LIVE_ORIGIN);
 const browser=await chromium.launch({headless:true});
 const uid='22222222-2222-4222-8222-222222222222',id='11111111-1111-4111-8111-111111111111';
 try{
  for(const theme of ['light','dark'])for(const viewport of [{width:375,height:667},{width:390,height:844},{width:430,height:932}]){
   const tracker={id,name:'FTC #1234 · Test Team · 2026–27',currency:'USD',budget:3000,role:'owner',members:[{id:uid,name:'Test',role:'owner'}],memberCount:1};
   const records=[{id:'department-mechanics',tracker_id:id,kind:'department',title:'Mechanics',amount:0,status:'recorded',member_ids:[],date:'2026-12-01'}];let empty=false,multi=false;const events=[],taskRows=[],taskColumns=[],duesData={fees:[{id:'season',name:'Season participation fee',cents:55000}],payments:[],waivers:[]};let duesRevision=0;const joinRequests=[{id:'request-one',direction:'incoming',status:'pending',team_name:tracker.name,applicant_name:'Example applicant',unread:true},{id:'request-other',direction:'incoming',status:'pending',team_name:'FTC #5678 · Second Team · 2026–27',applicant_name:'Other applicant',unread:true}];const second={...tracker,id:'33333333-3333-4333-8333-333333333333',name:'FTC #5678 · Second Team · 2026–27',budget:2000};
   const ctx=await browser.newContext({viewport,locale:'en-US',serviceWorkers:'block',isMobile:true,hasTouch:true,deviceScaleFactor:1,...(live?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
   await ctx.addInitScript(({uid,theme})=>{localStorage.setItem('doweo-theme:'+uid,theme);localStorage.setItem('doweo-theme-device',theme)},{uid,theme});
   let releaseStartup;const startupGate=new Promise(resolve=>{releaseStartup=resolve});let firstTrackers=true;
   await ctx.route('https://esm.sh/**',r=>r.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"test@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{doweo_experience:"both",full_name:"Test"}};return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:{user,access_token:"test"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>({})},rpc:async()=>({data:[]})}}'}));
   await ctx.route('https://photon.komoot.io/api/**',r=>r.fulfill({json:{features:[{properties:{name:'Example High School',housenumber:'100',street:'Example Avenue',city:'Brooklyn',state:'New York',postcode:'11223',country:'United States'}}]}}));
   await ctx.route(origin+'/api/**',async r=>{
    const path=new URL(r.request().url()).pathname.slice(5),method=r.request().method();let data=[];
    if(path==='ftc-directory'){const q=new URL(r.request().url()).searchParams;if(q.get('mode')==='events')data={season:2026,total:1,page:1,countries:['United States'],regions:['USNY'],types:['Qualifier'],events:[{code:'TESTQUAL',name:'Example FTC Qualifier',type:'Qualifier',region:'USNY',country:'United States',city:'New York',state:'New York',venue:'Example Venue',start:'2099-05-01',end:'2099-05-01'}]};else if(q.get('mode')==='roster')data={season:2026,page:1,pageTotal:1,teams:[{team_number:1234,name:'Test Team'}]};else data={teams:[]};}
    else if(path==='events/import-ftc'&&method==='POST'){const body=r.request().postDataJSON();assert.equal(body.tracker_id,id);assert.equal(body.season,2026);assert.equal(body.code,'TESTQUAL');const existing=events.find(x=>x.robotics_options?.ftc_key==='2026:TESTQUAL');const event=existing||{id:'event-ftc',tracker_id:id,created_by:uid,title:'Example FTC Qualifier',location:'Example Venue, New York',starts_at:'2099-05-01T00:00:00Z',ends_at:'2099-05-02T00:00:00Z',robotics_options:{category:'competition',all_day:true,ftc_key:'2026:TESTQUAL',ftc_code:'TESTQUAL',ftc_season:2026,ftc_start:'2099-05-01',ftc_end:'2099-05-01'}};if(!existing)events.push(event);data={event,already_added:!!existing}}
    else if(path==='events'&&method==='GET')data=events;
    else if(path==='events'&&method==='POST'){data={...r.request().postDataJSON(),id:'event-'+(events.length+1),created_by:uid};events.push(data)}
    else if(path==='beta-feedback'){if(method==='GET')data={ready:true};else{const payload=r.request().postDataJSON();assert.equal(payload.category,'rating');assert.equal(payload.rating,5);assert.equal(payload.title,'Useful team tool');assert.equal(payload.details,'Our team likes the planner.');assert.match(payload.page_path,/^\/robotics\/#(?:overview|more)$/);assert.equal(r.request().headers().authorization,'Bearer test');data={ok:true,email_sent:true,notice:'Your feedback was saved.'}}}
    else if(path==='profile')data={displayName:'Test Profile',username:'test_profile',bio:'Team member'};
    else if(path==='robotics-join-requests'&&method==='GET')data={requests:joinRequests};
    else if(path==='robotics-join-requests/request-one/approve'&&method==='POST'){joinRequests[0].status='approved';data={ok:true};}
    else if(path==='robotics-operations'&&new URL(r.request().url()).searchParams.get('kind')==='workspace'){data={tasks:[{id:'personal-test',title:'Review design',data:{assignee:uid,status:'todo',department:'Mechanics',due:'2099-05-01'}}],announcements:[],events:[],departments:['Mechanics'],alerts:[]};}
    else if(path==='robotics-operations'&&new URL(r.request().url()).searchParams.get('kind')==='dues'){
     if(method==='POST'){const body=r.request().postDataJSON();assert.equal(body.revision,duesRevision);if(body.action==='payment'){assert.equal(body.member,uid);assert.equal(body.fee,'season');duesData.payments.push({id:'dues-payment-one',fee:body.fee,member:body.member,cents:body.cents,date:body.date,method:body.method,receipt:body.receipt,notes:body.notes});}else throw Error('Unexpected dues action');duesRevision++}
     const collected=duesData.payments.reduce((n,p)=>n+p.cents,0);data={season:'2026–27',revision:duesRevision,data:duesData,roster:[uid],summary:{expected:55000,collected,outstanding:55000-collected,fullyPaid:collected===55000?1:0,waived:0,members:1,monthly:{},seasonFee:55000}};
    }
    else if(path==='robotics-operations'){const kind=new URL(r.request().url()).searchParams.get('kind'),items=kind==='task_column'?taskColumns:taskRows;if(method==='GET')data=items;else{const body=r.request().postDataJSON();if(method==='POST'){data={id:kind==='task_column'?'44444444-4444-4444-8444-444444444444':'55555555-5555-4555-8555-555555555555',title:body.title,data:body.data||{},updated_at:'2026-12-04T12:00:00Z'};items.push(data)}else if(method==='PATCH'){data=items.find(x=>x.id===body.id);data.data={...data.data,...body.data};if(body.title)data.title=body.title;}else data={ok:true}}}
    else if(path==='notification-preferences')data={expenses:true,payments:true,messages:true,mentions:true,reminders:true,...(method==='PATCH'?r.request().postDataJSON():{})};
    else if(path==='trackers'){if(firstTrackers){firstTrackers=false;await startupGate}data=empty?[]:multi?[tracker,second]:[tracker];}
    else if(path==='trackers/'+id&&method==='PATCH'){Object.assign(tracker,r.request().postDataJSON());data=tracker}
    else if(path==='trackers/'+id&&method==='DELETE'){empty=true;data={ok:true}}
    else if(path==='trackers/'+id)data=tracker;
    else if(path==='trackers/'+second.id)data=second;
    else if(path==='trackers/'+second.id+'/robotics')data=records.filter(x=>x.funding_team_ids?.includes(second.id));
    else if(path==='trackers/'+id+'/invite'&&method==='POST'){tracker.inviteToken='test-robotics-invite-token';data={token:tracker.inviteToken};}
    else if(path==='trackers/'+id+'/permissions')data={members:[{id:uid,role:'owner',permissions:{}}]};
    else if(path==='trackers/'+id+'/robotics'&&method==='POST'){await new Promise(resolve=>setTimeout(resolve,650));const body=r.request().postDataJSON();data={...body,tracker_id:id,id:String(records.length+1),status:body.kind==='request'?'pending':body.kind==='funding'?body.status:'recorded'};records.unshift(data)}
    else if(path==='trackers/'+id+'/robotics')data=records;
    else if(path.startsWith('trackers/'+id+'/robotics/')&&method==='PATCH'){data=records.find(x=>x.id===path.split('/').at(-1));Object.assign(data,r.request().postDataJSON())}
    await r.fulfill({json:data});
   });
   if(live){
    // All authentication and data requests are intercepted. No test records reach production.
    await ctx.route('**/*',route=>{const url=new URL(route.request().url());return url.origin===origin||url.hostname==='esm.sh'?route.fallback():route.abort()});
    if(viewport.width===430)await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>true,configurable:true}));
   }
   const page=await ctx.newPage();
   const runtimeErrors=[];page.on('pageerror',err=>runtimeErrors.push(err.message));
   // Hold the first API response until the live startup loader has been observed.
   try{const request=page.waitForRequest(r=>new URL(r.url()).pathname==='/api/trackers');
    await page.goto(origin+'/robotics/',{waitUntil:'commit'});await Promise.race([request,new Promise((_,reject)=>page.once('pageerror',err=>reject(new Error('Robotics startup crashed: '+err.message))))]);
    await page.locator('#r-loading').waitFor({state:'visible'});
    await page.waitForFunction(()=>document.querySelector('#r-loading img')?.naturalWidth>0);
   }finally{releaseStartup()}
   await page.locator('.r-greeting-title').filter({hasText:'Test Team'}).waitFor({state:'visible'});
   await page.locator('#r-loading').waitFor({state:'hidden'});
   assert.deepEqual(runtimeErrors,[],'Robotics startup must not throw');

   const expected=theme==='light'?'rgb(245, 247, 250)':'rgb(10, 27, 46)';
   const visual=async(key,header)=>{
     const main=page.locator('main[data-page="'+key+'"]');await main.waitFor({state:'visible'});
     // Profile and notifications re-render asynchronously. Wait for the current, connected page, not a detached main.
     await page.waitForFunction(({key,expected})=>{const el=document.querySelector('main[data-page="'+key+'"]');return !!el&&el.isConnected&&el.getBoundingClientRect().width>0&&getComputedStyle(el).backgroundColor===expected},{key,expected},{timeout:15000});
     if(header){const h=main.locator(header).first();await h.waitFor({state:'visible'});const height=await h.evaluate(el=>(el.querySelector('.r-approved-heading-line')||el).getBoundingClientRect().height);if(height>=155){mkdirSync('mobile-preview-screenshots',{recursive:true});await page.screenshot({path:'mobile-preview-screenshots/failure-'+theme+'-'+viewport.width+'-'+key+'.png'})}if(key==='overview'){await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-overview-greeting')).backgroundColor==='rgb(35, 70, 94)');assert.equal(await h.evaluate(el=>getComputedStyle(el).backgroundImage),'none','default greeting is solid slate blue')}else if(key==='settings'){assert.equal(await h.evaluate(el=>getComputedStyle(el).backgroundImage),'none','settings header has no gradient')}else assert.equal(await h.evaluate(el=>getComputedStyle(el.querySelector('.r-approved-heading-line')||el).backgroundImage),'none',key+' uses a flat page header');assert.ok(height<155,key+' compact header, measured '+height);}
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),key+' no horizontal page overflow');
     mkdirSync('mobile-preview-screenshots',{recursive:true});await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-'+key+'.png'});
   };
   await page.locator('.r-approved-phone-home .r-approved-phone-balance').waitFor({state:'visible'});assert.equal(await page.locator('.r-approved-phone-tile').count(),3);assert.equal(await page.locator('.r-approved-phone-home > .dw-ref-content > .dw-ref-balance').count(),1);const balance=page.locator('.r-approved-phone-balance');assert.ok(await balance.evaluate(el=>el.getBoundingClientRect().height<125),'approved balance stays compact');assert.ok(await balance.locator('svg').evaluate(el=>el.getBoundingClientRect().width<=32),'balance icon never inherits giant SVG size');assert.ok(['left','start'].includes(await page.locator('.r-approved-phone-tile strong').first().evaluate(el=>getComputedStyle(el).textAlign)),'shortcut labels aligned');await visual('overview','.r-overview-greeting');
   await page.locator('.dw-robotics-overview-canvas').waitFor();
   const surface=await balance.evaluate(el=>({image:getComputedStyle(el).backgroundImage,radius:parseFloat(getComputedStyle(el).borderRadius)}));
   assert.match(surface.image,/linear-gradient/,'rounded balance surface has a subtle gradient');assert.ok(surface.radius>=15);

  const bandHeader=page.locator('.r-content>.r-top');await bandHeader.locator('.dw-home-band-art').waitFor({state:'attached'});
  assert.equal(await bandHeader.locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(35, 70, 94)','header shares default greeting color');
  assert.equal(await page.locator('.r-overview-greeting').locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).height),await bandHeader.locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).height),'same virtual canvas height');assert.ok(await page.locator('.r-approved-brand strong').isVisible(),'brand wordmark visible');
   for(const [key,header] of [['budgets','.r-approved-page-heading'],['sponsors','.r-approved-page-heading'],['tasks','.r-task-hero'],['resources','.r-approved-page-heading'],['events','.r-approved-page-heading'],['more','.r-more-launcher-header'],['members',null],['allocations','.r-approved-page-heading'],['purchases','.r-approved-page-heading'],['approvals','.r-approved-page-heading'],['settings','.r-as-heading'],['notifications',null],['teams',null],['dues',null],['reimbursements',null],['reimbursement-approvals',null],['reports',null],['public-profile',null],['announcements',null],['setup',null]]){
     const u=new URL(page.url());u.hash=key;await page.goto(u.href,{waitUntil:'domcontentloaded'});
     await visual(key,header);
     if(['resources','tasks','more','members','events','notifications'].includes(key)){
      const bounds=await page.locator('main[data-page="'+key+'"]').evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {left:r.left,right:innerWidth-r.right,padLeft:parseFloat(s.paddingLeft),padRight:parseFloat(s.paddingRight)}});
      assert.ok(Math.abs(bounds.left-bounds.right)<=2&&Math.abs(bounds.padLeft-bounds.padRight)<=2,'balanced mobile page gutters');
     }
     if(key==='resources'){
      const docs=mainFor(page,key);
      function mainFor(p,k){return p.locator('main[data-page="'+k+'"]')}
      const upload=docs.locator('.dw-ref-upload');await upload.waitFor({state:'visible'});
      assert.ok(await docs.locator('.r-doc-browser').evaluate(el=>el.querySelector('.dw-ref-upload').compareDocumentPosition(el.querySelector('.r-doc-files'))&Node.DOCUMENT_POSITION_FOLLOWING),'upload precedes files');
     }
     if(key==='tasks'){
      await page.locator('.r-task-board .r-task-column').first().waitFor({state:'visible'});
      assert.ok(await page.locator('.r-task-board').evaluate(el=>el.getBoundingClientRect().height<350),'empty task board does not reserve viewport height');
      const board=await page.locator('.r-task-board').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,lanes:[...el.querySelectorAll(':scope>.r-task-column')].map(x=>x.getBoundingClientRect().width)}));
      assert.ok(board.lanes.length>=3&&board.scroll>board.width&&board.lanes.every(w=>w>=board.width*.75),'wide independently scrolling task lanes');

     }
     if(key==='more'){
      const rail=page.locator('.r-more-tabs');const tabs=await rail.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('[role=tab]')].map(b=>{const q=b.getBoundingClientRect();return q.width>45&&q.left>=r.left-1&&q.right<=r.right+1})});
      assert.equal(tabs.length,4);assert.ok(tabs.every(Boolean),'all four categories are visible simultaneously');
      const routes={Workspace:['overview','tasks','members','resources','events'],Finance:['budgets','sponsors'],Community:['directory','chat'],Support:['privacy','terms']};
      for(const [name,keys] of Object.entries(routes)){await rail.getByRole('tab',{name,exact:true}).click();for(const dest of keys)assert.ok(await page.locator('.r-more-tiles [data-more-destination="'+dest+'"]').isVisible(),name+' contains '+dest);}
     }
     if(key==='members'){
      await page.locator('.r-roster-line').first().waitFor({state:'visible'});
      assert.equal(await page.locator('.r-roster-line .r-roster-role-cell select').count(),0,'mobile role management uses the overflow menu');
      assert.ok(await page.locator('.r-roster-line').evaluateAll(rows=>rows.every(row=>{const a=row.querySelector('.r-roster-head').getBoundingClientRect(),b=row.querySelector('.r-roster-row-actions').getBoundingClientRect();return a.right<=b.left+1})),'member names never overlap actions');
     }
     if(key==='settings'&&viewport.width===390){

      const rail=page.locator('.dw-settings-scroll-rail');
      await rail.waitFor({state:'visible'});
      const railInfo=await rail.evaluate(el=>({overflow:el.scrollWidth>el.clientWidth,scrollbar:getComputedStyle(el).scrollbarWidth,buttons:[...el.querySelectorAll('button[role=tab]')].map(b=>({height:b.getBoundingClientRect().height,background:getComputedStyle(b).backgroundColor,wrap:getComputedStyle(b).whiteSpace}))}));
      assert.ok(railInfo.overflow,'full-size tab labels can scroll on mobile');assert.equal(railInfo.scrollbar,'none');
      assert.ok(railInfo.buttons.every(b=>b.height>=44&&b.background==='rgba(0, 0, 0, 0)'&&b.wrap==='nowrap'),'flat, readable touch targets');
      await rail.evaluate(el=>el.scrollLeft=el.scrollWidth);
      await page.waitForFunction(()=>{const el=document.querySelector('.dw-settings-scroll-rail');return el.scrollLeft>0});
      await rail.getByRole('tab',{name:'Account',exact:true}).click();
      await page.waitForFunction(()=>{const el=document.querySelector('.dw-settings-scroll-rail'),b=el?.querySelector('[aria-selected=true]');return b?.textContent.trim()==='Account'&&b.getBoundingClientRect().right<=el.getBoundingClientRect().right+1});
      await page.locator('#r-settings-tab-customization').click();
      await page.waitForFunction(()=>{const el=document.querySelector('.dw-settings-scroll-rail'),b=el?.querySelector('[aria-selected=true]');return b?.textContent.trim()==='Customization'&&b.getBoundingClientRect().left>=el.getBoundingClientRect().left-1&&b.getBoundingClientRect().right<=el.getBoundingClientRect().right+1});
      const settings=page.locator('.dw-greeting-settings');await settings.waitFor({state:'visible'});
      const prefGroup=page.locator('.dw-compact-customization');
      await prefGroup.locator('.dw-pref-icon').first().waitFor({state:'visible'});
      assert.equal(await prefGroup.locator('.dw-pref-icon').count(),4,'four consistent appearance rows');
      const prefGeometry=await prefGroup.evaluate(el=>{const rows=[...el.children].filter(x=>x.matches('.dw-compact-theme,.dw-greeting-settings,.dw-compact-collapsed'));const boxes=rows.map(x=>x.getBoundingClientRect());return {count:rows.length,height:el.getBoundingClientRect().height,overflow:el.scrollWidth>el.clientWidth+2,themeFirst:el.querySelector('.dw-compact-theme').getBoundingClientRect().top===Math.min(...boxes.map(x=>x.top))}});
      assert.equal(prefGeometry.count,4);assert.ok(prefGeometry.height<340,'closed preferences fit in a compact group');assert.ok(!prefGeometry.overflow,'no horizontal overflow');assert.ok(prefGeometry.themeFirst,'appearance first');
      await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-customization.png'});
      assert.equal(await settings.locator('details').getAttribute('open'),null);
      await settings.locator('summary').click();await settings.locator('[data-greeting-value="#246A69"]').click();await settings.getByRole('button',{name:'Done',exact:true}).click();
      await page.evaluate(()=>{location.hash='overview'});await page.locator('.r-overview-greeting').waitFor({state:'visible'});
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-overview-greeting')).backgroundColor==='rgb(36, 106, 105)');
      await page.evaluate(()=>{location.hash='settings'});await page.locator('#r-settings-tab-customization').waitFor({state:'visible'});await page.locator('#r-settings-tab-customization').click();
      await settings.waitFor({state:'visible'});if(await settings.locator('details').getAttribute('open')===null)await settings.locator('summary').click();
      await settings.getByRole('button',{name:'Photos',exact:true}).click();await settings.locator('[data-greeting-value=forestCanopy]').click();await settings.getByRole('button',{name:'Done',exact:true}).click();
      await page.evaluate(()=>{location.hash='overview'});await page.locator('.r-overview-greeting').waitFor({state:'visible'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-overview-greeting')).backgroundImage.includes('images.unsplash.com'));await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-content>.r-top .dw-home-band-art')).backgroundImage.includes('images.unsplash.com'));assert.equal(await bandHeader.locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).backgroundImage),await page.locator('.r-overview-greeting').locator('.dw-home-band-art').evaluate(el=>getComputedStyle(el).backgroundImage),'header and greeting share photo');
      await page.evaluate(()=>{location.hash='settings'});await page.locator('#r-settings-tab-customization').waitFor({state:'visible'});await page.locator('#r-settings-tab-customization').click();
      await settings.waitFor({state:'visible'});if(await settings.locator('details').getAttribute('open')===null)await settings.locator('summary').click();await settings.getByRole('button',{name:'Reset to default',exact:true}).click();await settings.getByRole('button',{name:'Done',exact:true}).click();
      await page.evaluate(()=>{location.hash='overview'});await page.locator('.r-overview-greeting').waitFor({state:'visible'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-overview-greeting')).backgroundColor==='rgb(35, 70, 94)'&&getComputedStyle(document.querySelector('.r-overview-greeting')).backgroundImage==='none');
     }
     if(['budgets','sponsors'].includes(key)){for(const node of await page.locator('main .dw-ref-primary>svg,main .dw-ref-balance>svg').all())assert.ok(await node.evaluate(el=>el.getBoundingClientRect().width<=32),'reference icons stay compact');}
   }
   const u=new URL(page.url());u.hash='chat';await page.goto(u.href,{waitUntil:'domcontentloaded'});await page.locator('main[data-page=chat] iframe').waitFor({state:'visible'});const frame=page.frameLocator('main[data-page=chat] iframe');await frame.locator('#dw-chats').waitFor({state:'visible',timeout:30000});const thread=frame.locator('#dw-chat-thread');if(!(await thread.isVisible()))await frame.locator('#dw-chat-rows button').filter({hasText:'Test Team'}).first().click();await thread.waitFor({state:'visible',timeout:15000});const composer=frame.locator('#tracker-chat-input');await composer.waitFor({state:'visible',timeout:15000});await page.locator('#r-loading').waitFor({state:'hidden',timeout:30000});await frame.locator('#sq-startup-overlay').waitFor({state:'hidden',timeout:30000});await composer.click({timeout:15000});await composer.fill('Fixture message');await frame.locator('#sq-chat-plus-button').click();await frame.locator('#sq-chat-plus-menu [data-connect=attachment]').waitFor({state:'visible'});await frame.locator('#sq-chat-plus-button').click();assert.ok(await composer.evaluate(el=>{const r=el.getBoundingClientRect();return r.bottom<=innerHeight+2&&r.top>=0}),'Robotics composer visible');await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-chat.png'});await ctx.close();
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
