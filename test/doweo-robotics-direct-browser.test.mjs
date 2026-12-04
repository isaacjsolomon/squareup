import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('Robotics opens directly, preserves team data, and manages purchase approvals on mobile and desktop',{timeout:90000},async()=>{
 const root=resolve(new URL('..',import.meta.url).pathname);
 const server=createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const path=resolve(root,'.'+pathname.replace(/\/$/,'/index.html'));
  if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'}[extname(path)]||'application/octet-stream');
  res.end(readFileSync(path));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});
 const uid='22222222-2222-4222-8222-222222222222',id='11111111-1111-4111-8111-111111111111';
 try{
  for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
   const tracker={id,name:'FTC #1234 · Test Team · 2026–27',currency:'USD',budget:3000,role:'owner',members:[{id:uid,name:'Test',role:'owner'}],memberCount:1};
   const records=[];let empty=false,multi=false;const events=[];const second={...tracker,id:'33333333-3333-4333-8333-333333333333',name:'FTC #5678 · Second Team · 2026–27',budget:2000};
   const ctx=await browser.newContext({viewport,locale:'en-US'});
   await ctx.route('https://esm.sh/**',r=>r.fulfill({contentType:'text/javascript',body:'export function createClient(){return {auth:{getSession:async()=>({data:{session:{user:{id:"'+uid+'",email:"test@example.test",user_metadata:{doweo_experience:"'+(viewport.width<760?'both':'robotics')+'"}},access_token:"test"}}}),onAuthStateChange:()=>({}),signOut:async()=>({})}}}'}));
   await ctx.route('https://photon.komoot.io/api/**',r=>r.fulfill({json:{features:[{properties:{name:'Example High School',housenumber:'100',street:'Example Avenue',city:'Brooklyn',state:'New York',postcode:'11223',country:'United States'}}]}}));
   await ctx.route(origin+'/api/**',async r=>{
    const path=new URL(r.request().url()).pathname.slice(5),method=r.request().method();let data=[];
    if(path==='events'&&method==='GET')data=events;
    else if(path==='events'&&method==='POST'){data={...r.request().postDataJSON(),id:'event-1',created_by:uid};events.push(data)}
    else if(path==='trackers'){await new Promise(resolve=>setTimeout(resolve,650));data=empty?[]:multi?[tracker,second]:[tracker];}
    else if(path==='trackers/'+id&&method==='PATCH'){Object.assign(tracker,r.request().postDataJSON());data=tracker}
    else if(path==='trackers/'+id&&method==='DELETE'){empty=true;data={ok:true}}
    else if(path==='trackers/'+id)data=tracker;
    else if(path==='trackers/'+second.id)data=second;
    else if(path==='trackers/'+second.id+'/robotics')data=records.filter(x=>x.funding_team_ids?.includes(second.id));
    else if(path==='trackers/'+id+'/permissions')data={members:[{id:uid,role:'owner',permissions:{}}]};
    else if(path==='trackers/'+id+'/robotics'&&method==='POST'){await new Promise(resolve=>setTimeout(resolve,650));const body=r.request().postDataJSON();data={...body,tracker_id:id,id:String(records.length+1),status:body.kind==='request'?'pending':body.kind==='funding'?body.status:'recorded'};records.unshift(data)}
    else if(path==='trackers/'+id+'/robotics')data=records;
    else if(path.startsWith('trackers/'+id+'/robotics/')&&method==='PATCH'){data=records.find(x=>x.id===path.split('/').at(-1));Object.assign(data,r.request().postDataJSON())}
    await r.fulfill({json:data});
   });
   const page=await ctx.newPage();await page.goto(origin+'/robotics/',{waitUntil:'domcontentloaded'});
   await page.locator('#r-loading').waitFor({state:'visible'});
   await page.waitForFunction(()=>document.querySelector('#r-loading img')?.naturalWidth>0);
   await page.getByRole('heading',{name:'Test Team',exact:true}).waitFor();
   await page.locator('#r-loading').waitFor({state:'hidden'});
   assert.equal(await page.locator('.r-reference-metrics').count(),1);
   assert.equal(await page.locator('.r-wide-metrics > button').count(),4);
   assert.equal(await page.locator('.r-wide-home-grid > section').count(),4);
   const geometry=await page.locator('[data-page=overview]').evaluate(el=>({width:el.getBoundingClientRect().width,parent:el.parentElement.getBoundingClientRect().width,scroll:el.scrollWidth}));
   assert.ok(geometry.width>=geometry.parent-3,'overview must fill available workspace');
   assert.ok(geometry.scroll<=geometry.width+3,'overview should not overflow horizontally');
   assert.equal(await page.locator('.r-wide-chart-svg').count(),1);
   assert.equal(new URL(page.url()).pathname,'/robotics/');
   assert.equal(await page.locator('.r-side-bottom .r-dual-switch').count(),viewport.width<760?1:0);
   if(viewport.width<760){await page.locator('.r-mobile-nav').getByRole('button',{name:'More',exact:true}).click();await page.locator('.r-page .r-dual-switch').waitFor();await page.locator('.r-mobile-nav').getByRole('button',{name:'Overview',exact:true}).click();await page.getByRole('heading',{name:'Test Team',exact:true}).waitFor();}
   assert.equal(await page.locator('.r-hero-metric').textContent(),'$3,000.00');
   await page.locator('.r-home-actions').getByRole('button',{name:'Log purchase',exact:true}).click();
   await page.getByRole('dialog').waitFor({ state: 'visible' });
   await page.locator('dialog input[name=title]').fill('Motor');
   await page.locator('dialog input[name=amount]').fill('250');
   await page.locator('dialog select[name=department]').selectOption('Mechanics');
   await page.locator('dialog').getByRole('button',{name:'Save',exact:true}).click();
   await page.locator('dialog #r-loading').waitFor({state:'visible'});
   await page.getByText('Motor',{exact:true}).waitFor();
   await page.locator('#r-loading').waitFor({state:'hidden'});
   await page.locator('.r-home-activity').filter({hasText:'Motor'}).click();
   await page.getByRole('heading',{name:'Purchases',exact:true}).waitFor();
   await page.goBack();await page.getByRole('heading',{name:'Test Team',exact:true}).waitFor();
   assert.equal(await page.locator('.r-hero-metric').textContent(),'$2,750.00');
   await page.locator('.r-home-actions').getByRole('button',{name:'Request approval',exact:true}).click();
   await page.getByRole('dialog').waitFor({ state: 'visible' });
   await page.locator('dialog input[name=title]').fill('Parts request');
   await page.locator('dialog input[name=amount]').fill('100');
   await page.locator('dialog').getByRole('button',{name:'Save',exact:true}).click();
   await page.locator('.r-home-activity').filter({hasText:'Parts request'}).click();
   await page.getByRole('button',{name:'Approve',exact:true}).click();
   await page.locator('tr').filter({hasText:'Parts request'}).locator('[data-state="approved"]').waitFor();
   await page.getByRole('button',{name:'Complete',exact:true}).waitFor();
   await page.getByRole('button',{name:'Complete',exact:true}).click();
   await page.locator('tr').filter({hasText:'Parts request'}).locator('[data-state="completed"]').waitFor();
   await page.goBack();await page.getByRole('heading',{name:'Test Team',exact:true}).waitFor();
   await page.waitForFunction(()=>document.querySelector('.r-hero-metric')?.textContent==='$2,650.00');
   assert.equal(await page.locator('.r-hero-metric').textContent(),'$2,650.00');
   assert.equal(await page.locator('.r-mobile-nav').isVisible(),viewport.width<760);
   assert.equal(await page.locator('.r-top-tabs').count(),0);
   assert.equal(await page.locator('.r-team-switch select').isVisible(),true);
   assert.equal(await page.locator('.r-top').isVisible(),viewport.width<760);
   assert.equal(await page.locator('.r-side-picker .r-team-switch').count(),viewport.width>760?1:0);
   assert.equal(await page.locator('.r-team-switch svg').evaluate(el=>el.getBoundingClientRect().width)<=20,true);
   assert.equal(await page.locator('.r-budget-mini > button').count(),3);
   assert.equal(await page.locator('.r-attention-row').count(),3);
   if(viewport.width<760)await page.locator('.r-mobile-nav').getByRole('button',{name:'Events',exact:true}).click();else await page.locator('.r-sidebar-nav').getByRole('button',{name:'Events',exact:true}).click();
   await page.getByRole('heading',{name:'Events',exact:true}).waitFor();
   await page.getByRole('button',{name:'Create Event',exact:true}).click();
   await page.locator('dialog input[name=title]').fill('Build session');
   await page.locator('dialog input[name=starts_at]').fill('2099-05-01T08:00');
   await page.locator('dialog input[name=ends_at]').fill('2099-05-01T17:30');
   await page.locator('dialog input[name=location]').fill('Example High School');
   await page.locator('.r-venue-option').filter({hasText:'Example High School'}).click();
   assert.match(await page.locator('dialog input[name=location]').inputValue(),/100 Example Avenue/);
   await page.locator('dialog').getByRole('button',{name:'Save',exact:true}).click();
   await page.locator('.r-schedule-row').filter({hasText:'Build session'}).waitFor();
   assert.equal(Date.parse(events[0].ends_at)-Date.parse(events[0].starts_at),9.5*3600000);
   assert.equal(await page.locator('.r-sidebar-nav .r-finance-nav').count(),1);
   assert.equal(await page.locator('.r-sidebar-nav').getByRole('button',{name:'Purchases',exact:true}).count(),0);
   assert.equal(await page.locator('.r-sidebar-nav').getByRole('button',{name:'Outreach',exact:true}).count(),0);
   if(viewport.width<760)await page.locator('.r-mobile-nav').getByRole('button',{name:'Overview',exact:true}).click();else await page.locator('.r-sidebar-nav').getByRole('button',{name:'Overview',exact:true}).click();
   await page.getByRole('heading',{name:'Test Team',exact:true}).waitFor();
   await page.locator('.r-home-actions').getByRole('button',{name:'Add sponsorship',exact:true}).click();
   await page.locator('dialog input[name=title]').fill('Season grant');
   await page.locator('dialog input[name=vendor]').fill('Example Sponsor');
   await page.locator('dialog input[name=amount]').fill('500');
   await page.locator('dialog').getByRole('button',{name:'Save',exact:true}).click();
   await page.locator('.r-home-activity').filter({hasText:'Season grant'}).click();
   await page.getByRole('heading',{name:'Sponsorships',exact:true}).waitFor();
   await page.getByRole('button',{name:'Dashboard',exact:true}).click();
   await page.locator('.r-sponsor-record').filter({hasText:'Season grant'}).getByRole('button',{name:'Mark received'}).click();
   await page.locator('.r-sponsor-record').filter({hasText:'Season grant'}).locator('[data-state="received"]').waitFor();
   assert.equal(await page.locator('.r-sponsor-directory .r-sponsor-tile').count(),1);
   await page.getByRole('button',{name:'Kanban',exact:true}).click();
   await page.locator('.r-kanban-col[data-stage=received] .r-kanban-tile').waitFor();
   assert.equal(await page.locator('.r-kanban-col').count(),4);
   multi=true;
   // Force a document reload to load the newly available teams and reset the sponsorship view.
   await page.goto(origin+'/robotics/?team='+id+'#sponsors');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.getByRole('heading',{name:'Sponsorships',exact:true}).waitFor();
   await page.getByRole('button',{name:'Summary',exact:true}).click();
   await page.locator('.r-fund-metrics').waitFor();
   await page.locator('.r-fund-picker-toggle').click();
   await page.locator('.r-fund-picker-panel input[value="'+second.id+'"]').check();
   await page.locator('.r-fund-picker-panel').getByRole('button',{name:'Apply',exact:true}).click();
   await page.locator('.r-fund-metrics').waitFor();
   await page.locator('.r-titlebar').getByRole('button',{name:'Add sponsorship',exact:true}).click();
   await page.locator('dialog input[name=title]').fill('Shared award');
   await page.locator('dialog input[name=amount]').fill('1000');
   assert.equal(await page.locator('dialog input[name=funding-team]:checked').count(),2);
   await page.locator('dialog select[name=status]').selectOption('received');
   await page.locator('dialog').getByRole('button',{name:'Save',exact:true}).click();
   await page.locator('.r-fund-metrics .r-value').first().filter({hasText:'$1,500.00'}).waitFor();
   assert.equal(records.filter(x=>x.title==='Shared award').length,1);
   await page.getByRole('button',{name:'Kanban',exact:true}).click();
   assert.equal(await page.locator('.r-kanban-col[data-stage=received] .r-kanban-tile').count(),2);
   multi=false;
   await page.goto(origin+'/robotics/?team='+id+'#teams');
   await page.reload();
   await page.locator('.r-team-menu-toggle').click();
   await page.getByRole('button',{name:'Edit team',exact:true}).click();
   await page.locator('dialog input[name=name]').fill('Renamed team');
   await page.locator('dialog').getByRole('button',{name:'Save'}).click();
   await page.getByRole('heading',{name:'Renamed team'}).waitFor();
   await page.locator('.r-team-menu-toggle').click();
   await page.getByRole('button',{name:'Delete team',exact:true}).click();
   await page.locator('dialog input[name=confirmation]').fill('Renamed team');
   await page.locator('dialog').getByRole('button',{name:'Delete team'}).click();
   await page.locator('dialog').waitFor({state:'detached'});
   assert.equal(empty,true);
   empty=true;await page.goto(origin+'/robotics/');
   await page.locator('.r-home-hero h1').filter({hasText:'Overview'}).waitFor();
   assert.equal(await page.locator('.r-budget-focus .r-hero-metric').textContent(),'—');
   await page.locator('.r-team-create').click();
   await page.locator('dialog input[name=name]').waitFor();
   await ctx.close();
  }
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
