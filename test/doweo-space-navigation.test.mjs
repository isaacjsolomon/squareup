import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('Trips and Households have compact mobile layouts, working dialogs and safe routes',{timeout:120000},async()=>{
 const root=resolve(new URL('..',import.meta.url).pathname);
 const server=createServer((req,res)=>{
  const path=resolve(root,'.'+new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html'));
  if(!path.startsWith(root+'/')||!existsSync(path)){res.writeHead(404);res.end();return}
  const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png'};
  res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');
  const bytes=readFileSync(path);
  res.end(bytes);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true});
 const uid='22222222-2222-4222-8222-222222222222',tid='11111111-1111-4111-8111-111111111111';
 const tracker={id:tid,name:'Test expenses',role:'owner',memberCount:2,members:[{id:uid,name:'Alex',isYou:true},{id:'33333333-3333-4333-8333-333333333333',name:'Jordan'}],entries:[],currency:'USD'};
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844}});
  await ctx.addInitScript(()=>sessionStorage.setItem('squareup_instagram_invite_shown_session_v2','yes'));
  await ctx.route('https://esm.sh/**',route=>route.fulfill({contentType:'text/javascript',body:'export function createClient(){const user={id:"'+uid+'",email:"alex@example.test",email_confirmed_at:"2025-01-01",created_at:"2025-01-01",user_metadata:{full_name:"Alex"},app_metadata:{provider:"email"}};return {auth:{getUser:async()=>({data:{user}}),getSession:async()=>({data:{session:{user,access_token:"test"}}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}})},rpc:async()=>({data:[]})}}'}));
  await ctx.route(origin+'/api/**',async route=>{
   let path=new URL(route.request().url()).pathname.slice(5),data=[];
   if(path==='trackers')data=[tracker];
   else if(path==='trackers/'+tid)data=tracker;
   else if(path==='profile')data={id:uid,username:'alex_test',displayName:'Alex'};
   await route.fulfill({json:data});
  });
  await ctx.route('https://**',route=>{
    const url=new URL(route.request().url());
    return url.origin===origin||url.hostname==='esm.sh'?route.fallback():route.abort();
  });
  const page=await ctx.newPage();
  await page.goto(origin,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.squareUpApi==='function');
  await page.locator('#auth-modal.open').waitFor({state:'hidden',timeout:30000});
  await page.waitForFunction(()=>Boolean(document.getElementById('dw-mobile-legal-page')));
  for(const [mode,label] of [['trip','Trips'],['home','Households']]){
   await page.locator('#sq-mobile-more').click();
   await page.getByRole('tab',{name:'Tracker',exact:true}).click();
   assert.deepEqual(await page.locator('#dw-more-tabbed-launcher .dw-launch-tiles button strong').allTextContents(),['Trackers','Trips','Households','Members']);
   assert.equal(await page.locator('.sq-mobile-nav [data-target="nav-home"]').isVisible(),true,'Home remains available in the dock');
   await page.locator('#dw-more-tabbed-launcher').getByRole('button',{name:label,exact:true}).click();
   const hub=page.locator('#sq-nextgen');
   await page.evaluate(()=>document.documentElement.style.setProperty('--dw-selected-tracker-wallpaper','url("/icons/icon-192.png")'));
   await hub.locator('.dw-visual-intro h2').waitFor({state:'visible'});
   assert.equal(await hub.locator('.dw-visual-intro h2').textContent(),label);
   assert.equal(await hub.getAttribute('data-dw-space-route'),mode);
   assert.match(await hub.evaluate(e=>getComputedStyle(e).backgroundImage),/icon-192\.png/,'selected tracker wallpaper remains visible');
   const layout=await page.evaluate(()=>{
    const hub=document.getElementById('sq-nextgen'),heading=hub.querySelector('.dw-visual-intro h2'),back=hub.querySelector('#sq-ng-back');
    return {top:heading.getBoundingClientRect().top,back:back.getBoundingClientRect().top,overflow:hub.scrollWidth>hub.clientWidth+1,
     footer:document.querySelector('.sq-mobile-nav').getBoundingClientRect().bottom,rootParent:hub.parentElement.tagName};
   });
   assert.ok(layout.top>=0&&layout.top<180,'directory heading must start near the top: '+layout.top);
   assert.ok(layout.back>=0&&layout.back<100,'Back control remains reachable');
   assert.equal(layout.overflow,false,'workspace must not overflow horizontally');
   assert.equal(layout.rootParent,'BODY','workspace must not be clipped by a transformed ancestor');
   assert.ok(Math.abs(layout.footer-844)<3,'bottom navigation remains anchored');
   await hub.locator('#sq-ng-workspace-new').click();
   const create=hub.locator(mode==='trip'?'#dw-trip-create-dialog':'#dw-household-create-dialog');
   assert.equal(await create.evaluate(e=>e.open),true);
   if(mode==='home'){
    assert.equal(await create.locator('#dw-trip-create-title').textContent(),'Create New Household');
    assert.equal(await create.locator('input[required],select[required],textarea[required]').count(),1);
    assert.equal(await create.locator('.dw-trip-modal-head').count(),1);
    assert.equal(await create.locator('.dw-trip-modal-body').count(),1);
    assert.equal(await create.locator('.dw-trip-modal-foot').count(),1);
    assert.equal(await create.locator('input[type=file]').count(),2);
    await create.locator('[name=name]').fill('Test household');
    for(const fields of [['budget','rent','utilities','groceries','split'],['billing_day','make_bills'],['city','lease_end'],['responsibilities','notes']]){
     await create.locator('#dw-household-next').click();
     for(const name of fields)assert.ok(await create.locator('[name='+name+']').isVisible(),name+' field visible');
    }
    assert.equal(await create.locator('.dw-trip-modal-body').evaluate(e=>getComputedStyle(e).overflowY),'auto');
   }
   await create.locator('#sq-ng-workspace-cancel').click();
   assert.equal(await create.evaluate(e=>e.open),false);
   await hub.locator('#sq-ng-workspace-link').click();
   const link=hub.locator('#dw-workspace-link-dialog');
   assert.equal(await link.evaluate(e=>e.open),true);
   assert.equal(await link.locator('select option').count(),2);
   await link.locator('#sq-ng-workspace-link-cancel').click();
   assert.equal(await link.evaluate(e=>e.open),false);
   await hub.locator('#sq-ng-back').click();
   assert.equal(await hub.isVisible(),false,'back closes the workspace');
   const more=page.locator('#sq-mobile-more-sheet');if(await more.isVisible())await more.locator('[data-sq-close]').evaluate(e=>e.click());
  }
  await page.evaluate(()=>{window.squareUpOpenFinanceHub('trip');window.squareUpOpenFinanceHub('home');});
  await page.locator('#sq-nextgen .dw-visual-intro h2').waitFor({state:'visible'});
  assert.equal(await page.locator('#sq-nextgen .dw-visual-intro h2').textContent(),'Households');
  await page.evaluate(()=>{
    const original=window.squareUpApi,fixture={id:'44444444-4444-4444-8444-444444444444',name:'Shared home',currency:'EUR',role:'owner',memberCount:1},saved=[],bills=[],links=[];let created=false;
    window.householdSetupTest={saved,bills,links};
    window.squareUpApi=async(path,method='GET',body)=>{
      if(path==='trackers'&&method==='POST'){created=true;fixture.name=body.name;fixture.currency=body.currency;return fixture}
      if(path==='trackers'&&created)return [fixture];
      if(path==='finance/workspace'&&method==='POST'){const record={...body,id:'item-'+saved.length,completed:false};saved.push(record);return record}
      if(path==='finance/workspace?type=household')return saved;
      if(path==='finance/workspace-links'&&method==='POST'){links.push(body);return {ok:true}}
      if(path==='finance/workspace-links?type=household')return links;
      if(path.endsWith('/bills')&&method==='POST'){bills.push(body);return body}
      return original(path,method,body);
    };
    window.squareUpOpenFinanceHub('home');
  });
  await page.locator('#sq-ng-workspace-new').click();
  const home=page.locator('#dw-household-create-dialog');
  await home.locator('[name=name]').fill('Shared home');
  await home.locator('[name=household_type]').selectOption('Roommates');
  await home.locator('[name=household_size]').fill('3');
  await home.locator('[name=currency]').selectOption('EUR');
  await home.locator('#dw-household-next').click();
  await home.locator('[name=budget]').fill('900');
  await home.locator('[name=rent]').fill('500');
  await home.locator('[name=utilities]').fill('80');
  await home.locator('#dw-household-next').click();
  await home.locator('[name=billing_day]').selectOption('15');
  await home.locator('[name=make_bills]').selectOption('yes');
  await home.locator('#dw-household-next').click();
  await home.locator('#dw-household-next').click();
  await home.locator('[type=submit]').click();
  await page.getByRole('heading',{name:'Household details',exact:true}).waitFor({state:'visible'});
  const saved=await page.evaluate(()=>window.householdSetupTest);
  assert.equal(JSON.parse(saved.saved.find(x=>x.title==='Household profile').notes).household_size,3);
  assert.equal(saved.saved.find(x=>x.item_type==='Household budget').amount,900);
  assert.deepEqual(saved.bills.map(x=>[x.name,x.amount,x.recurring_enabled]),[['Rent',500,false],['Utilities',80,false]]);
  assert.equal(saved.links.length,1);
  await page.evaluate(()=>{const original=window.squareUpApi;window.squareUpApi=(path,...args)=>path.startsWith('finance/workspace?')?Promise.reject(Error('Test connection failure')):original(path,...args);window.squareUpOpenFinanceHub('trip');});
  await page.locator('#sq-nextgen .dw-space-load-error button').waitFor({state:'visible'});
  assert.equal(await page.locator('#sq-nextgen .dw-space-load-error button').textContent(),'Try again');
  await ctx.close();
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
});
