import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import {navigateRelease} from './release-browser-navigation.mjs';
import {assertInputMargins} from './input-margin-geometry.mjs';
test('Robotics desktop components adapt to real phone widths',{timeout:600000},async()=>{
 const root=resolve(process.env.DOWEO_BUILD_ROOT||new URL('..',import.meta.url).pathname);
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
  for(const theme of ['light','dark'])for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
   const tracker={id,name:'FTC #1234 · Test Team · 2026–27',currency:'USD',budget:3000,role:'owner',members:[{id:uid,name:'Test',role:'owner'}],memberCount:1};
   const records=[{id:'department-mechanics',tracker_id:id,kind:'department',title:'Mechanics',amount:0,status:'recorded',member_ids:[],date:'2026-12-01'}];let empty=false,multi=true;const events=[],taskRows=[],taskColumns=[],documentRows=[{id:'fixture-folder',title:'Purchase Receipts',data:{folder:'Purchase Receipts',is_folder:true}},{id:'fixture-file',title:'Example receipt.pdf',data:{folder:'Purchase Receipts',file:{name:'Example receipt.pdf',size:1024}},updated_at:'2026-12-14T12:00:00Z'}],duesData={fees:[{id:'season',name:'Season participation fee',cents:55000}],payments:[],waivers:[]};let duesRevision=0;const joinRequests=[{id:'request-one',direction:'incoming',status:'pending',team_name:tracker.name,applicant_name:'Example applicant',unread:true},{id:'request-other',direction:'incoming',status:'pending',team_name:'FTC #5678 · Second Team · 2026–27',applicant_name:'Other applicant',unread:true}];const second={...tracker,id:'33333333-3333-4333-8333-333333333333',name:'FTC #5678 · Second Team · 2026–27',budget:2000};
   if(viewport.width<761)records.push({id:'mobile-sponsor',tracker_id:id,kind:'funding',title:'Example Sponsorship',vendor:'Example Sponsor',amount:500,status:'pledged',date:'2026-12-14',funding_meta:{type:'sponsor'}});
   const ctx=await browser.newContext({viewport,locale:'en-US',serviceWorkers:'block',isMobile:viewport.width<761,hasTouch:viewport.width<761,deviceScaleFactor:1,...(live&&viewport.width<761?{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}:{})});
   await ctx.addInitScript(({uid,theme})=>{sessionStorage.setItem('squareup_instagram_invite_shown_session_v2','yes');localStorage.setItem('doweo-theme:'+uid,theme);localStorage.setItem('doweo-theme-device',theme);if(!sessionStorage.getItem('dw-test-wallpaper-seeded')){sessionStorage.setItem('dw-test-wallpaper-seeded','1');localStorage.setItem('doweo-robotics-bg:'+uid,'forestCanopy');localStorage.setItem('doweo-lab:'+uid+':robotics:greeting-banner',JSON.stringify({kind:'solid',value:'#173653'}))}},{uid,theme});
   let releaseStartup;const startupGate=new Promise(resolve=>{releaseStartup=resolve});let firstTrackers=true;
   await ctx.route('https://esm.sh/**',r=>r.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"test@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{doweo_experience:"both",full_name:"Test"}};let token="expired-test",signedOut=false;return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:signedOut?null:{user,access_token:token}}}),refreshSession:async()=>{if(sessionStorage.getItem("dw-test-invalid-session"))return {data:{session:null},error:{status:400,code:"session_not_found"}};token="test";return {data:{session:{user,access_token:token}}}},onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),signOut:async()=>{signedOut=true;return {error:null}}},rpc:async()=>({data:[]})}}'}));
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
    else if(path==='robotics-operations'){const kind=new URL(r.request().url()).searchParams.get('kind'),items=kind==='resource'?documentRows:kind==='task_column'?taskColumns:taskRows;if(method==='GET')data=items;else{const body=r.request().postDataJSON();if(method==='POST'){data={id:kind==='task_column'?'44444444-4444-4444-8444-444444444444':'55555555-5555-4555-8555-555555555555',title:body.title,data:body.data||{},updated_at:'2026-12-04T12:00:00Z'};items.push(data)}else if(method==='PATCH'){data=items.find(x=>x.id===body.id);data.data={...data.data,...body.data};if(body.title)data.title=body.title;}else data={ok:true}}}
    else if(path==='notification-preferences')data={expenses:true,payments:true,messages:true,mentions:true,reminders:true,...(method==='PATCH'?r.request().postDataJSON():{})};
    else if(path==='trackers'){if(firstTrackers){firstTrackers=false;await startupGate}if(r.request().headers().authorization==='Bearer expired-test'){await r.fulfill({status:401,json:{error:'Session expired. Please log in.',code:'AUTH_SESSION_INVALID'}});return}assert.equal(r.request().headers().authorization,'Bearer test');data=empty?[]:multi?[tracker,second]:[tracker];}
    else if(path==='trackers/'+id&&method==='PATCH'){Object.assign(tracker,r.request().postDataJSON());data=tracker}
    else if(path==='trackers/'+id&&method==='DELETE'){empty=true;data={ok:true}}
    else if(path==='trackers/'+id)data=tracker;
    else if(path==='trackers/'+second.id)data=second;
    else if(path==='trackers/'+second.id+'/permissions')data={members:[{id:uid,role:'owner',permissions:{}}]};
    else if(path==='trackers/'+second.id+'/robotics')data=records.filter(x=>x.funding_team_ids?.includes(second.id));
    else if(path==='trackers/'+id+'/invite'&&method==='POST'){tracker.inviteToken='test-robotics-invite-token';data={token:tracker.inviteToken};}
    else if(path==='trackers/'+id+'/permissions')data={members:[{id:uid,role:'owner',permissions:{}}]};
    else if(path==='trackers/'+id+'/robotics'&&method==='POST'){await new Promise(resolve=>setTimeout(resolve,650));const body=r.request().postDataJSON();data={...body,tracker_id:id,id:String(records.length+1),status:body.kind==='request'?'pending':body.kind==='funding'?body.status:'recorded'};records.unshift(data)}
    else if(path==='trackers/'+id+'/robotics')data=records;
    else if(path.startsWith('trackers/'+id+'/robotics/')&&method==='PATCH'){data=records.find(x=>x.id===path.split('/').at(-1));Object.assign(data,r.request().postDataJSON())}
    await r.fulfill({json:data});
   });

   await ctx.route('**/*',route=>{const url=new URL(route.request().url());return url.origin===origin||url.hostname==='esm.sh'?route.fallback():route.abort()});
   const page=await ctx.newPage();
   const errors=[];page.on('pageerror',err=>errors.push(err.message));
   releaseStartup();
   await navigateRelease(page,origin+'/robotics/?team='+id+'#overview',live);
   const tour=page.locator('#dw-welcome-tour-host #dw-welcome-tour');
   await tour.waitFor({state:'visible',timeout:30000});
   assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo Robotics');
   assert.ok(await tour.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}),'Robotics tour fits the visible screen');
   await tour.getByRole('button',{name:'Next',exact:true}).click();
   assert.equal(await tour.locator('h2').textContent(),'My teams and directory');
   await tour.getByRole('button',{name:'Back',exact:true}).click();
   if(theme==='dark'&&viewport.width===390){for(let i=0;i<10;i++)await tour.getByRole('button',{name:'Next',exact:true}).click();await tour.getByRole('button',{name:'Get started',exact:true}).click()}else await tour.getByRole('button',{name:'Skip tour',exact:true}).click();
   await tour.waitFor({state:'hidden'});
   assert.equal(await page.evaluate(uid=>localStorage.getItem('doweo-lab:'+uid+':robotics:welcome-tour-v1'),uid),'done');
   // Verify the team tracker directory can actually load a different team,
   // and switch back through the native team picker on both layouts.
   await page.evaluate(()=>{location.hash='teams'});
   await page.locator('main[data-page=teams] .r-manage-team-list').waitFor({state:'visible'});
   if(viewport.width>=901){
    const controls=page.locator('.r-top-tools :is(.r-header-search,.r-reel-notifications,.r-account-tool)');
    assert.equal(await controls.count(),3);
    assert.ok(await controls.evaluateAll(nodes=>nodes.every(n=>{
     const r=n.getBoundingClientRect();
     return r.width>=32&&r.height>=32&&r.right<=innerWidth&&r.top>=0&&r.bottom<100&&n.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
    })),'team management keeps search, notifications and profile clickable at the top');
    await page.locator('.r-top-tools .r-header-search').click();
    const search=page.locator('.r-workspace-search-dialog[open]');
    await search.waitFor({state:'visible',timeout:8000});
    assert.ok(await search.locator('.r-global-filters').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'search filters fit');
    await page.keyboard.press('Escape');
    await search.waitFor({state:'hidden',timeout:8000});
   }
   await page.locator('main[data-page=teams] .r-team-record').filter({hasText:'Second Team'}).locator('button.r-card').click();
   await page.waitForFunction(({id,uid})=>document.querySelector('main[data-page=overview]')&&document.querySelector('.r-team-switch select')?.value===id&&localStorage.getItem('doweo-robotics-team:'+uid)===id,{id:second.id,uid});
   if(viewport.width<761)await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
   await page.locator('.r-team-switch select').selectOption(id);
   await page.waitForFunction(({id,uid})=>document.querySelector('main[data-page=overview]')&&document.querySelector('.r-team-switch select')?.value===id&&localStorage.getItem('doweo-robotics-team:'+uid)===id,{id,uid});
   if(viewport.width<761){
     await page.waitForFunction(()=>!document.body.classList.contains('dw-phone-drawer-open'));
   }
   // Use the same stored match on desktop and mobile and test its analytics.
   const match={id:'fixture-match',title:'Qualification 24',data:{folder:'Scouting',file:{name:'match.json'},notes:JSON.stringify({type:'doweo-match-v1',name:'Qualification 24',notes:'Fixture match',team:1234,opponent:5678,score:142,other:118,auto:42,teleop:86,endgame:14})}};
   documentRows.push(match);
   if(viewport.width<761)await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
   await page.locator('#r-app .r-side').getByRole('button',{name:'Scouting',exact:true}).click();
   const scouting=page.locator('dialog.fp-scouting[open]');
   await scouting.getByText('Qualification 24',{exact:true}).waitFor({state:'visible'});
   await scouting.getByRole('button',{name:'Analytics',exact:true}).click();
   await scouting.getByText('Average score 142.0',{exact:true}).waitFor({state:'visible'});
   assert.ok(await scouting.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1}),'Scouting dialog fits viewport');
   await scouting.getByRole('button',{name:'Close',exact:true}).click();
   await scouting.waitFor({state:'hidden'});
   documentRows.splice(documentRows.indexOf(match),1);


   if(viewport.width<761){
    const dock=page.locator('#dw-phone-dock');await dock.waitFor({state:'visible',timeout:30000});
    await page.locator('.r-editorial-desktop .r-wide-metric').first().waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.classList.contains('r-bg-selected')&&getComputedStyle(document.querySelector('#r-app .r-content')).backgroundImage.includes('url('));
    const wallpaper=()=>page.evaluate(()=>({image:getComputedStyle(document.querySelector('#r-app .r-content')).backgroundImage,stored:document.body.style.getPropertyValue('--r-workspace-bg'),main:getComputedStyle(document.querySelector('main[data-page=overview]')).backgroundColor}));
    const originalWallpaper=await wallpaper();
    assert.match(originalWallpaper.image,/1441974231531-c6227db76b6e/,'selected workspace photo takes priority over a saved Home color');
    const accentKey='doweo-lab:'+uid+':robotics:accent';
    const originalHeader=await page.locator('#dw-phone-header').evaluate(el=>getComputedStyle(el).backgroundColor);
    await page.evaluate(key=>{localStorage.setItem(key,JSON.stringify('navy'));window.dispatchEvent(new Event('resize'))},accentKey);
    await page.waitForFunction(()=>document.body.style.getPropertyValue('--dw-surface-tint').trim()==='#173653');
    assert.notEqual(await page.locator('#dw-phone-header').evaluate(el=>getComputedStyle(el).backgroundColor),originalHeader,'Robotics header responds to Navy');
    assert.deepEqual(await wallpaper(),originalWallpaper,'Robotics Navy leaves saved photo and page background intact');
    await page.evaluate(key=>{localStorage.removeItem(key);window.dispatchEvent(new Event('resize'))},accentKey);
    await page.waitForFunction(()=>!document.body.hasAttribute('data-dw-tinted-surfaces'));

    assert.equal(await page.evaluate(()=>innerWidth),viewport.width,'real phone viewport');
    assert.equal(await page.locator('.r-mobile-nav').isVisible(),false);
    assert.equal(await page.locator('#dw-global-back').isVisible(),false,'no floating back on Robotics mobile');
    assert.equal(await page.locator('.r-approved-phone-balance').isVisible(),false,'use the current desktop overview');
    assert.deepEqual(await dock.locator('button span').allTextContents(),['Home','Finance','Tasks','Team','More']);
    const overview=page.locator('main[data-page=overview] .fp-dashboard');
    await overview.waitFor({state:'visible'});
    assert.equal(await overview.locator('.fp-team .fp-metric').count(),7);
    assert.match(await overview.locator('.fp-team .fp-metric').nth(5).textContent(),/500/);
    assert.ok(await overview.evaluate(n=>[n,...n.querySelectorAll('.fp-box')].every(el=>el.scrollWidth<=el.clientWidth+2)),'finance cards fit the team overview');
    await overview.locator('select').selectOption('3');
    assert.equal(await overview.locator('.fp-labels span').count(),3);
    await overview.locator('select').selectOption('6');
    assert.ok(await page.locator('.r-wide-metrics').evaluate(el=>{const r=el.getBoundingClientRect(),a=el.querySelector('.r-wide-remaining').getBoundingClientRect(),b=el.querySelector('.r-wide-budget').getBoundingClientRect(),c=el.querySelector('.r-wide-spent').getBoundingClientRect();return Math.abs(a.width-r.width)<2&&Math.abs(b.width-c.width)<2&&Math.abs(b.left-r.left)<2&&Math.abs(c.right-r.right)<2&&Math.abs(b.top-c.top)<2}),'robotics overview metrics span the full width');
    assert.equal(await page.locator('main[data-page=overview] .r-approved-quick').count(),0,'Quick Actions removed from overview');
    await page.waitForFunction(()=>{const h=document.getElementById('dw-phone-header'),g=document.querySelector('.r-overview-greeting'),c=document.querySelector('#r-app .r-content');if(!h||!g||!c)return false;const a=h.getBoundingClientRect(),b=g.getBoundingClientRect(),r=c.getBoundingClientRect(),title=g.querySelector('.r-greeting-title').getBoundingClientRect(),date=g.querySelector('.r-greeting-date').getBoundingClientRect();return a.top>=0&&b.top>=a.bottom&&b.top-a.bottom<40&&r.top<=a.top+1&&title.top>=b.top-1&&date.bottom<=b.bottom+1},null,{timeout:15000});
    assert.ok(await page.locator('.r-wide-home-grid').isVisible(),'overview content follows budget metrics without a shortcut section');
    assert.ok(await page.locator('main[data-page=overview]').evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1}));
    mkdirSync('mobile-preview-screenshots',{recursive:true});
    await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-overview.png'});
    await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
    await page.locator('#r-app .r-side').waitFor({state:'visible'});
    assert.equal(await page.locator('#r-app .r-side').getByRole('button',{name:'Robot projects',exact:true}).count(),0,'Robot Projects is removed from the feature menu');
    assert.equal(await page.locator('#r-app .r-side').getByRole('button',{name:'Scouting',exact:true}).count(),1,'Scouting remains available');
    await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-menu.png'});
    await page.locator('#dw-phone-drawer-scrim').click({position:{x:viewport.width-8,y:150}});
    await page.locator('#dw-phone-header [data-phone-action=search]').click();
    await page.locator('dialog.r-workspace-search-dialog[open]').waitFor({state:'visible'});
      await assertInputMargins(page,"dialog.r-workspace-search-dialog[open]","Robotics search");
    await page.locator('dialog.r-workspace-search-dialog').evaluate(el=>el.close());
    await page.locator('#dw-phone-header [data-phone-action=account]').click();
    await page.locator('#r-corner-account-popup').waitFor({state:'visible'});
    await page.keyboard.press('Escape');
    await page.locator('#dw-phone-header [data-phone-action=notifications]').click();
    await page.locator('main[data-page=notifications]').waitFor({state:'visible'});
    await dock.locator('[data-destination=overview]').click();
    await page.locator('main[data-page=overview]').waitFor({state:'visible'});
    assert.equal(await page.locator('#r-app .r-reel-top-tabs').isVisible(),false,'no duplicate workspace tabs on phones');
    const greeting=page.locator('.r-overview-greeting');
    await page.waitForFunction(()=>{const el=document.querySelector('.r-overview-greeting');if(!el)return false;const s=getComputedStyle(el);return s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.backgroundImage==='none'});
    assert.ok(await greeting.evaluate(el=>[...el.querySelectorAll('.dw-home-band-art')].every(n=>getComputedStyle(n).display==='none')),'greeting has no separate wallpaper layer');
    await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
    await page.locator('#r-app .r-side').getByRole('button',{name:'Tasks',exact:true}).click();await page.locator('main[data-page=tasks]').waitFor({state:'visible'});
    await page.waitForFunction(()=>!document.body.classList.contains('dw-phone-drawer-open'));
    await page.locator('#dw-phone-header [aria-label="Open menu"]').click();
    await page.locator('#r-app .r-side').getByRole('button',{name:'Directory',exact:true}).click();await page.locator('dialog[open]').waitFor({state:'visible'});await page.locator('dialog[open]').getByRole('button',{name:'Close',exact:true}).click();
    await page.waitForFunction(()=>!document.body.classList.contains('dw-phone-drawer-open'));
    await dock.locator('[data-destination=overview]').click();await page.locator('main[data-page=overview]').waitFor({state:'visible'});
    await page.locator('#dw-phone-header .dw-phone-create').click();
    const dialog=page.locator('dialog[open]');await dialog.waitFor({state:'visible'});
    await dialog.getByRole('button',{name:'Create task',exact:true}).click();
    await page.locator('main[data-page=tasks]').waitFor({state:'visible'});
    await page.locator('dialog[open]').waitFor({state:'visible'});
    await page.locator('dialog[open]').evaluate(el=>el.close());
    await page.locator('#dw-phone-header .dw-phone-create').click();
    await page.locator('dialog[open]').getByRole('button',{name:'New document',exact:true}).click();
    await page.locator('main[data-page=resources]').waitFor({state:'visible'});
    await page.locator('dialog[open]').waitFor({state:'visible'});
    await page.locator('dialog[open]').evaluate(el=>el.close());
    for(const key of ['tasks','members']){
      await dock.locator('[data-destination='+key+']').click();
      await page.locator('main[data-page='+key+']').waitFor({state:'visible'});
    }
    await dock.locator('[data-destination=primary]').click();
    await page.locator('main[data-page=budgets]').waitFor({state:'visible'});
    for(const key of ['budgets','sponsors','tasks','resources','events','members','settings','teams','purchases','approvals','reimbursements','dues','allocations','reports']){
      await page.evaluate(k=>{location.hash=k},key);
      const main=page.locator('main[data-page="'+key+'"]');await main.waitFor({state:'visible'});
      await assertInputMargins(page,'main[data-page="'+key+'"]','Robotics '+key);
      assert.ok(await main.evaluate(el=>{const b=el.getBoundingClientRect();return b.left>=0&&b.right<=innerWidth+1}),key+' fits the phone');
      assert.ok(await main.evaluate(el=>getComputedStyle(el.parentElement).backgroundImage.includes('url(')&&getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'&&getComputedStyle(el).backgroundImage==='none'),key+' reveals selected workspace wallpaper');
      if(key==='sponsors'){
        const rail=main.locator('.r-fund-tabs');
        await rail.waitFor({state:'visible'});
        assert.deepEqual(await rail.locator('button').allTextContents(),['Summary','Board','Directory','Campaigns']);
        assert.ok(await rail.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.left>=0&&r.right<=innerWidth+1&&el.scrollWidth>el.clientWidth&&s.overflowX==='auto'&&s.flexWrap==='nowrap'&&[...el.children].every(b=>b.getBoundingClientRect().height>=40)}),'Sponsorships tabs use a bounded, swipeable rail');
        await rail.evaluate(el=>{el.scrollLeft=el.scrollWidth});
        assert.ok(await rail.evaluate(el=>el.scrollLeft>0),'rail scrolls horizontally');
        await rail.locator('[data-sponsor-tab=campaigns]').click();
        await page.waitForFunction(()=>{const rail=document.querySelector('.r-fund-tabs'),active=rail?.querySelector('[data-sponsor-tab=campaigns][aria-current=page]');if(!active)return false;const a=active.getBoundingClientRect(),r=rail.getBoundingClientRect();return a.right<=r.right+1&&a.left>=r.left-1});
        await rail.locator('[data-sponsor-tab=summary]').click();
        await rail.locator('[data-sponsor-tab=summary][aria-current=page]').waitFor({state:'visible'});
        const recent=main.locator('.r-recent-sponsor-row').first();await recent.waitFor({state:'visible'});assert.match(await recent.textContent(),/Example Sponsor/);assert.ok(await recent.evaluate(el=>{const r=el.getBoundingClientRect(),status=el.querySelector('.r-tag');return r.right<=innerWidth+1&&el.scrollWidth<=el.clientWidth+2&&status&&getComputedStyle(status).whiteSpace==='nowrap'}),'recent sponsor names, amounts and statuses fit without horizontal table scrolling');
        await recent.click();const sponsorEditor=page.locator('dialog.r-sponsor-phone-editor[open]');await sponsorEditor.waitFor({state:'visible'});
      await assertInputMargins(page,"dialog.r-sponsor-phone-editor[open]","sponsorship editor");
        await page.waitForFunction(()=>{const d=document.querySelector('dialog.r-sponsor-phone-editor[open]');return d&&d.getBoundingClientRect().width>=innerWidth-1&&d.getBoundingClientRect().height>=innerHeight-1});
        const sponsorGeometry=await sponsorEditor.evaluate(d=>{const r=d.getBoundingClientRect(),list=d.querySelector('.r-sponsor-v2-layout'),footer=d.querySelector('.r-actions');return {width:r.width,height:r.height,viewportWidth:innerWidth,viewportHeight:innerHeight,overflowY:getComputedStyle(list).overflowY,footerBottom:footer.getBoundingClientRect().bottom,scrollHeight:list.scrollHeight,clientHeight:list.clientHeight,scrollWidth:d.scrollWidth,clientWidth:d.clientWidth}});assert.ok(sponsorGeometry.width>=sponsorGeometry.viewportWidth-1&&sponsorGeometry.height>=sponsorGeometry.viewportHeight-1&&sponsorGeometry.overflowY==='auto'&&sponsorGeometry.footerBottom<=sponsorGeometry.viewportHeight+1&&sponsorGeometry.scrollHeight>sponsorGeometry.clientHeight&&sponsorGeometry.scrollWidth<=sponsorGeometry.clientWidth+2,'mobile sponsor editor occupies viewport with one scroll area and reachable actions: '+JSON.stringify(sponsorGeometry));
        await sponsorEditor.locator('[name=vendor]').fill('Updated Sponsor');
        await sponsorEditor.locator('[name=amount]').fill('625');
        await sponsorEditor.getByLabel('Quick status').selectOption('contacted');
        assert.equal(await sponsorEditor.locator('[name=status]').inputValue(),'contacted');
        await sponsorEditor.getByRole('button',{name:'Card color: purple'}).click();
        await sponsorEditor.getByRole('button',{name:'Card style: solid'}).click();
        await sponsorEditor.locator('.r-sponsor-v2-quick-notes textarea').fill('Mobile editor notes');
        await sponsorEditor.locator('.r-sponsor-phone-disclosure').filter({hasText:'Contacts'}).locator('summary').first().click();
        await sponsorEditor.getByRole('button',{name:'+ Add contact',exact:true}).click();
        await sponsorEditor.locator('[name=contact-name]').fill('Test contact');
        await sponsorEditor.getByRole('button',{name:'Save changes',exact:true}).click();
        await sponsorEditor.waitFor({state:'detached'});
        const edited=records.find(x=>x.id==='mobile-sponsor');assert.equal(edited.vendor,'Updated Sponsor');assert.equal(edited.amount,625);assert.equal(edited.status,'contacted');assert.equal(edited.notes,'Mobile editor notes');assert.equal(edited.funding_meta.contacts[0].name,'Test contact');assert.deepEqual(edited.funding_meta.appearance,{color:'purple',style:'solid'});
        await main.locator('.r-recent-sponsor-row').first().click();await sponsorEditor.waitFor({state:'visible'});assert.equal(await sponsorEditor.locator('[data-swatch=purple]').getAttribute('aria-pressed'),'true');
        await sponsorEditor.getByRole('button',{name:'Add to Closed',exact:true}).click();assert.equal(await sponsorEditor.locator('[name=status]').inputValue(),'rejected');assert.ok(await sponsorEditor.locator('[name=closure-reason]').isVisible());
        await sponsorEditor.getByRole('button',{name:'Close',exact:true}).click();await sponsorEditor.waitFor({state:'detached'});

      }
      if(key==='members'){assert.equal(await main.locator('.r-roster-line .r-roster-role-cell select').count(),0,'mobile roles are read-only outside the menu');assert.ok(await main.locator('.r-member-row-menu').first().isVisible(),'member options remain accessible');const metrics=main.locator('.r-team-dashboard-metrics');await metrics.waitFor({state:'visible'});assert.ok(await metrics.evaluate(el=>{const b=el.getBoundingClientRect();return [...el.querySelectorAll('.r-team-dashboard-stat')].every(n=>{const r=n.getBoundingClientRect(),copy=n.querySelector('.r-team-stat-copy');return r.left>=b.left-1&&r.right<=b.right+1&&copy.scrollWidth<=copy.clientWidth+2&&copy.getBoundingClientRect().right<=r.right+1})}),'member metrics stay within their cards')}
      if(key==='allocations'){const legend=main.locator('.r-finance-allocation-legend');await legend.waitFor({state:'visible'});assert.ok(await legend.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.children].every(n=>{const b=n.getBoundingClientRect(),label=n.querySelector('span');return b.width>=r.width-2&&label.getBoundingClientRect().width>=40&&n.scrollWidth<=n.clientWidth+2})}),'allocation legend uses readable full-width rows')}
      if(key==='reports'){assert.ok(await main.locator('.r-finance-overview').evaluate(el=>{const b=el.getBoundingClientRect();return [...el.children].every(n=>n.getBoundingClientRect().width>=b.width-2)}),'report panels stack at phone widths')}
      if(key==='resources'){
        const panel=main.locator('.r-doc-phone'),filters=main.locator('.r-doc-mobile-filters'),folder=panel.locator('.r-doc-folder').first();
        await folder.waitFor({state:'visible'});
        assert.equal(await panel.locator('.r-doc-views [data-view=grid]').getAttribute('aria-pressed'),'true','mobile defaults to approved grid');
        assert.ok(await panel.evaluate(n=>{const selectors=['.r-doc-search','.r-doc-quick','.r-doc-create-row','.r-doc-mobile-tools','.r-doc-crumb','.r-doc-folders','.r-doc-files'];return selectors.every((s,i)=>i===0||n.querySelector(selectors[i-1]).getBoundingClientRect().bottom<=n.querySelector(s).getBoundingClientRect().top+1)}),'Documents controls match approved order');
        assert.ok(await folder.evaluate(n=>{const b=n.getBoundingClientRect(),t=n.querySelector('strong').getBoundingClientRect(),grid=n.closest('.r-doc-folder-grid');return b.width>110&&t.width>90&&t.height<52&&b.height<165&&getComputedStyle(grid).gridTemplateColumns.split(' ').length===2}),'grid folder title has real horizontal width');
        assert.match(await folder.textContent(),/Purchase Receipts1 file/);
        await panel.locator('.r-doc-views [data-view=list]').click();
        assert.ok(await folder.evaluate(n=>{const b=n.getBoundingClientRect(),t=n.querySelector('strong').getBoundingClientRect();return t.width>140&&t.height<35&&b.height<90}),'list folder also has readable width');
        await folder.click();
        await panel.locator('.r-doc-file-identity').first().waitFor({state:'visible'});
        assert.match(await panel.locator('.r-doc-file-identity').first().textContent(),/Example receipt/);
        await panel.locator('.r-doc-crumb-link').first().click();
        await panel.locator('.r-doc-views [data-view=grid]').click();
        await folder.waitFor({state:'visible'});
        assert.ok(await main.locator('.r-doc-quick').evaluate(el=>getComputedStyle(el).flexWrap==='nowrap'),'Drive-style filters stay in one row');
        await filters.locator('summary').click();assert.ok(await filters.locator('select').first().isVisible(),'department and sort controls remain available');await filters.locator('summary').click();
      }
      if(key==='tasks'){assert.ok(await main.locator('.r-task-hero').evaluate(el=>{const a=el.getBoundingClientRect(),b=document.querySelector('.r-task-tabs').getBoundingClientRect();return a.height<120&&b.top-a.bottom<40}),'task tabs follow compact heading');const board=main.locator('.r-task-board');await board.locator('.r-task-column').first().waitFor({state:'visible'});assert.ok(await board.evaluate(el=>el.scrollWidth>el.clientWidth),'board remains swipeable')}
      await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-'+key+'.png'});
    }
    // Pick a new workspace design in Settings and verify it is rendered on
    // the actual page, survives navigation, and is not replaced by Home art.
    await page.evaluate(()=>{location.hash='settings'});
    await page.locator('main[data-page=settings]').getByRole('tab',{name:'Customization',exact:true}).click();
    const backgroundFold=page.locator('.r-customization-background > details.dw-compact-fold');
    await backgroundFold.locator('summary').click();
    await page.locator('.r-customization-background-actions button').first().click();
    await page.locator('dialog.r-bg-dialog[open] [data-preset=oceanGradient]').click();
    await page.locator('dialog.r-bg-dialog[open]').getByRole('button',{name:'Apply',exact:true}).click();
    await page.waitForFunction(uid=>localStorage.getItem('doweo-robotics-bg:'+uid)==='oceanGradient',uid);
    await page.evaluate(()=>{location.hash='overview'});
    await page.waitForFunction(()=>{const c=document.querySelector('.r-content');return c?.classList.contains('dw-robotics-overview-artwork')&&getComputedStyle(c).backgroundImage.includes('radial-gradient')&&!getComputedStyle(c).backgroundImage.includes('url(')});
    await page.evaluate(()=>{location.hash='budgets'});
    await page.locator('main[data-page=budgets]').waitFor({state:'visible'});
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-content')).backgroundImage.includes('radial-gradient'));
    // A signed-in user without an active team uses the same phone chrome and canvas.
    empty=true;
    await navigateRelease(page,origin+'/robotics/#overview',live);
    const noTeam=page.locator('main.r-overview-no-team[data-page=overview]');
    await noTeam.waitFor({state:'visible'});
    await page.waitForFunction(()=>document.body.classList.contains('dw-phone-ready'));
    assert.match(await noTeam.evaluate(el=>getComputedStyle(el.parentElement).backgroundImage),/radial-gradient/,'picked design survives a full navigation');
    assert.ok(await noTeam.locator('.r-editorial-banner').isVisible(),'empty overview uses the same banner');
    assert.ok(await noTeam.evaluate(el=>{
      const hero=el.querySelector('.r-wide-hero'),copy=hero.querySelector('.r-home-copy'),actions=hero.querySelector('.r-actions'),rail=el.querySelector('.r-team-rail'),greeting=el.querySelector('.r-overview-greeting');
      const h=hero.getBoundingClientRect(),c=copy.getBoundingClientRect(),a=actions.getBoundingClientRect(),r=rail.getBoundingClientRect(),g=getComputedStyle(greeting);
      return c.width>=h.width-2&&a.top>=c.bottom&&a.right<=h.right+1&&g.backgroundColor==='rgba(0, 0, 0, 0)'&&g.backgroundImage==='none'&&[...rail.children].every(n=>{const b=n.getBoundingClientRect();return b.width>=r.width-2&&b.right<=r.right+1&&n.scrollWidth<=n.clientWidth+2});
    }),'empty overview copy, actions and team rows fit the phone without overlap');
    await page.screenshot({path:'mobile-preview-screenshots/robotics-'+theme+'-'+viewport.width+'-no-team.png'});
    // A revoked refresh token must show sign-in, not the empty team dashboard.
    await page.evaluate(()=>sessionStorage.setItem('dw-test-invalid-session','1'));
    await navigateRelease(page,origin+'/robotics/?session-test=expired#overview',live);
    await page.locator('.ra26-form').waitFor({state:'visible'});
    assert.equal(await page.locator('.r-app-shell').count(),0,'rejected session removes stale workspace');
    assert.match(await page.locator('#r-status').textContent(),/session expired/i);
    assert.deepEqual(errors,[],'no unhandled Robotics browser errors');
    await ctx.close();continue;
   }
   const desktop=await page.evaluate(()=>matchMedia('(min-width:901px)').matches);
   assert.ok(desktop,'desktop breakpoint must be active on desktop and phones');
   assert.ok(await page.evaluate(()=>innerWidth>=901),'desktop layout viewport is required');
   const card='.r-wide-metric';
   await page.locator('.r-side').waitFor({state:'visible'});
   assert.equal(await page.locator('.r-approved-phone-balance').isVisible(),false,'dedicated mobile overview is retired');
   await page.locator(card).first().waitFor({state:'visible'});
   assert.equal(await page.locator('main[data-page=overview] .r-approved-quick').count(),0,'Quick Actions also removed from desktop overview');
   await page.waitForFunction(()=>document.querySelector('.r-content')?.classList.contains('dw-robotics-overview-artwork'));
   const read=()=>page.evaluate(({card,desktop})=>{
    const main=document.querySelector('main[data-page=overview]'),content=main.parentElement,sidebar=document.querySelector('.r-side'),style=getComputedStyle(main.querySelector(card)),banner=main.querySelector('.r-editorial-banner');
    return {image:getComputedStyle(content).backgroundImage,main:getComputedStyle(main).backgroundColor,inner:desktop?null:getComputedStyle(main.querySelector('.dw-ref-content')).backgroundColor,sidebar:getComputedStyle(sidebar).backgroundImage,gradient:style.backgroundImage,radius:parseFloat(style.borderRadius),banner:banner?getComputedStyle(banner).backgroundImage:null};
   },{card,desktop});
   if(!desktop){
    await page.locator('.r-content>.r-top .r-approved-brand').waitFor({state:'visible'});
    await page.locator('#r-loading').waitFor({state:'hidden'});
    const headerState=()=>page.evaluate(()=>{
     const header=document.querySelector('.r-content>.r-top'),r=header.getBoundingClientRect(),style=getComputedStyle(header);
     const controls=[...header.querySelectorAll('.r-approved-brand,.r-header-search,.r-reel-notifications,.r-account-tool')];
     return {top:r.top,bottom:r.bottom,position:style.position,scroll:window.scrollY,viewportHeight:innerHeight,controls:controls.map(el=>{
      const b=el.getBoundingClientRect(),hit=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);
      return b.width>0&&b.height>0&&b.top>=-1&&b.bottom<=innerHeight&&!!hit&&el.contains(hit);
     })};
    });
    const initial=await headerState();
    assert.equal(initial.position,'sticky');
    assert.ok(initial.top>=-1&&initial.bottom<initial.viewportHeight&&initial.controls.length===4&&initial.controls.every(Boolean),'header must be visible before scrolling');
    await page.evaluate(()=>window.scrollTo(0,Math.min(250,document.documentElement.scrollHeight-innerHeight)));
    await page.waitForFunction(()=>window.scrollY>0);
    const scrolled=await headerState();
    assert.ok(scrolled.top>=-1&&scrolled.bottom<scrolled.viewportHeight&&scrolled.controls.every(Boolean),'header must stay visible and tappable after scrolling');
    await page.evaluate(()=>window.scrollTo(0,0));
   }
   const v=await read();console.log(theme,viewport.width,JSON.stringify(v));
   assert.match(v.image,/url\(/,'selected photo is on the entire content column');
   assert.equal(v.main,'rgba(0, 0, 0, 0)','main must not obscure wallpaper');
   if(!desktop)assert.equal(v.inner,'rgba(0, 0, 0, 0)','mobile inner content must not obscure wallpaper');
   assert.doesNotMatch(v.sidebar,/url\(/,'sidebar stays solid');
   if(desktop){
    const header=await page.evaluate(()=>{
     const el=document.querySelector('.r-content>.r-top'),nav=el.querySelector('.r-reel-top-tabs'),style=getComputedStyle(el),navStyle=getComputedStyle(nav);
     return {background:style.backgroundColor,image:style.backgroundImage,border:style.borderBottomWidth,shadow:style.boxShadow,nav:navStyle.backgroundColor,controls:[...el.querySelectorAll('.r-reel-top-tabs>button,.r-header-search,.r-reel-notifications,.r-account-tool')].map(control=>{const r=control.getBoundingClientRect();return r.width>0&&r.height>0&&control.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})};
    });
    assert.equal(header.background,'rgba(0, 0, 0, 0)','desktop top bar exposes the continuous wallpaper');
    assert.equal(header.image,'none');assert.equal(header.border,'0px');assert.equal(header.shadow,'none');
    assert.equal(header.nav,'rgba(0, 0, 0, 0)','navigation is not a separate surface');
    assert.equal(header.controls.length,6);assert.ok(header.controls.every(Boolean),'desktop navigation remains visible and usable');
   }
   assert.match(v.image,/1441974231531-c6227db76b6e/,'workspace artwork takes precedence on desktop and phone');assert.match(v.gradient,/linear-gradient/,'cards retain their gradient');assert.equal(v.radius,desktop?16:17,'desktop cards use the shared finance card radius');
   if(desktop){assert.doesNotMatch(v.banner,/url\(/,'greeting shares continuous wallpaper');const geometry=await page.evaluate(()=>{const m=document.querySelector('main[data-page=overview]'),a=m.querySelector('.r-wide-upcoming').getBoundingClientRect(),b=m.querySelector('.r-wide-season-chart').getBoundingClientRect(),chart=m.querySelector('.r-wide-chart-svg').getBoundingClientRect();return {a:a.height,b:b.height,chart:chart.height,overflow:[...m.querySelectorAll('.r-wide-upcoming,.r-wide-season-chart')].map(e=>e.scrollHeight-e.clientHeight),wash:getComputedStyle(m.parentElement).getPropertyValue('--dw-overview-wash-top')}});console.log('Desktop overview geometry',JSON.stringify(geometry));assert.ok(Math.abs(geometry.a-geometry.b)<=2,'equal panel heights');assert.ok(geometry.a<=280,'overview panels stay compact');assert.ok(geometry.overflow.every(x=>x<=2),'panel content fits without clipping');assert.ok(geometry.chart<=116,'chart is compact');assert.match(geometry.wash,theme==='dark'?/18%/:/45%/,'wallpaper wash preserves the artwork');}
   assert.deepEqual(errors,[]);
   mkdirSync('mobile-preview-screenshots',{recursive:true});await page.screenshot({path:'mobile-preview-screenshots/overview-art-'+theme+'-'+viewport.width+'.png'});
   await page.evaluate(()=>{location.hash='budgets'});
   const financeCanvas=page.locator('main[data-page=budgets]');await financeCanvas.waitFor({state:'visible'});
      await assertInputMargins(page,"main[data-page=budgets]","Finance");
   assert.ok(await financeCanvas.evaluate(el=>getComputedStyle(el.parentElement).backgroundImage.includes('url(')&&getComputedStyle(el).backgroundColor==='rgba(0, 0, 0, 0)'),'desktop finance reveals selected workspace wallpaper');
   await page.evaluate(()=>{location.hash='overview'});await page.locator(card).first().waitFor({state:'visible'});
   // The independent Home background preference must also reach the content column.
   await page.evaluate(uid=>{localStorage.removeItem('doweo-robotics-bg:'+uid);localStorage.setItem('doweo-lab:'+uid+':robotics:greeting-banner',JSON.stringify({kind:'photo',value:'forestCanopy'}))},uid);
   await page.reload({waitUntil:'domcontentloaded'});await page.locator(card).first().waitFor();
   await page.waitForFunction(()=>getComputedStyle(document.querySelector('.r-content')).backgroundImage.includes('url('));
   assert.match((await read()).image,/url\(/,'Home photo also extends beyond the greeting');
   if(!desktop){
    await page.waitForFunction(()=>document.querySelector('.r-top .dw-home-band-art')?.style.backgroundImage.includes('url('));
    const readBand=()=>page.evaluate(()=>{
     const header=document.querySelector('.r-top'),greeting=document.querySelector('.r-overview-greeting');
     const parts=[header.querySelector('.dw-home-band-art'),greeting.querySelector('.dw-home-band-art'),document.querySelector('.dw-home-band-safe .dw-home-band-art')].map(el=>{const s=getComputedStyle(el);return {image:s.backgroundImage,top:parseFloat(s.top),width:parseFloat(s.width),height:parseFloat(s.height)}});
     return {parts,headerWidth:header.getBoundingClientRect().width,theme:document.querySelector('meta[name="theme-color"]').content,status:document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')?.content};
    });
    const band=await readBand();
    assert.equal(band.status,'black-translucent','standalone status bar allows artwork underneath');
    assert.equal(band.theme,'#23465E','Safari toolbar uses matching fallback color');
    assert.ok(band.parts.every(p=>p.image===band.parts[0].image&&p.width===band.parts[0].width&&p.height===band.parts[0].height),'status bar, header and greeting share one image canvas');
    assert.ok(Math.abs(band.parts[0].width-band.headerWidth)<=1,'art covers the full header width');
    assert.equal(band.parts[0].top,0,'art starts at the top of the header');
    await page.evaluate(()=>window.scrollTo(0,200));await page.waitForFunction(()=>window.scrollY>0);
    await page.evaluate(()=>window.dispatchEvent(new Event('resize')));await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.deepEqual((await readBand()).parts,band.parts,'scrolling and repainting do not move the shared image origin');
    await page.evaluate(()=>window.scrollTo(0,0));
   }
   await page.evaluate(()=>{location.hash='settings'});await page.locator('main[data-page=settings]').waitFor();
      await assertInputMargins(page,"main[data-page=settings]","Robotics settings");
   assert.equal(await tour.isVisible(),false,'completed Robotics tour stays closed across reloads and routes');
   await page.locator('#dw-replay-welcome-tour').click();
   await tour.waitFor({state:'visible'});
   assert.equal(await tour.locator('h2').textContent(),'Welcome to DoWeo Robotics');
   await tour.getByRole('button',{name:'Skip tour',exact:true}).click();
   await tour.waitFor({state:'hidden'});

   assert.equal(await page.locator('.dw-robotics-overview-canvas').count(),0,'overview art does not leak to other pages');
   if(!desktop){
    await page.evaluate(()=>{location.hash='tasks'});await page.locator('.r-task-board .r-task-column').first().waitFor({state:'visible'});
    const board=await page.locator('.r-task-board').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,lanes:[...el.querySelectorAll(':scope>.r-task-column')].map(x=>x.getBoundingClientRect().width)}));
    assert.ok(board.width>0&&board.scroll>board.width&&board.lanes.length>=3&&board.lanes.every(w=>w>=board.width*.75),'task columns retain swipeable width');
    await page.evaluate(()=>{location.hash='more'});const rail=page.locator('.r-more-tabs');await rail.waitFor({state:'visible'});
    const tabs=await rail.evaluate(el=>{const r=el.getBoundingClientRect();return [...el.querySelectorAll('[role=tab]')].map(b=>{const q=b.getBoundingClientRect();return q.width>45&&q.left>=r.left-1&&q.right<=r.right+1})});
    assert.equal(tabs.length,4);assert.ok(tabs.every(Boolean),'all menu categories fit before deployment');
    await rail.getByRole('tab',{name:'Finance',exact:true}).click();assert.ok(await page.locator('.r-more-tiles [data-more-destination=sponsors]').isVisible());
    await rail.getByRole('tab',{name:'Community',exact:true}).click();assert.ok(await page.locator('.r-more-tiles [data-more-destination=directory]').isVisible());
   }

   // Real embedded chat must not expose the Personal navigation behind its list.
   await page.evaluate(()=>{location.hash='chat'});
   const chatFrame=page.locator('iframe.r-shared-chat-frame');
   await chatFrame.waitFor({state:'visible'});
   const embedded=page.frameLocator('iframe.r-shared-chat-frame');
   await embedded.locator('#dw-chats:not([hidden])').waitFor({state:'visible',timeout:30000});
   assert.equal(await embedded.locator('body>aside.sidebar').isVisible(),false,'embedded Personal rail stays hidden');
   assert.equal(await embedded.locator('#dw-chats .dw-chat-site-nav').isVisible(),false,'no duplicate chat navigation');
   assert.ok(await embedded.locator('#dw-chat-list').evaluate(el=>{const s=getComputedStyle(el);return s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent'}),'chat list remains opaque over a custom background');
   if(viewport.width>760)assert.ok(await embedded.locator('#dw-chats').evaluate(el=>{const a=el.querySelector('#dw-chat-list').getBoundingClientRect(),b=el.querySelector('#dw-chat-thread').getBoundingClientRect();return b.width===0||a.right<=b.left+2}),'conversation list and thread do not overlap');
   await ctx.close();
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
