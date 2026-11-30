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
   await page.locator('#dw-launch-tab-tracker').click();
   await page.locator('#dw-launch-panel .dw-launch-tile').filter({hasText:label}).click();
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
   assert.ok(await page.locator('#sq-mobile-more-sheet').isVisible(),'Back returns to More');
   await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
  }
  await page.evaluate(()=>{window.squareUpOpenFinanceHub('trip');window.squareUpOpenFinanceHub('home');});
  await page.locator('#sq-nextgen .dw-visual-intro h2').waitFor({state:'visible'});
  assert.equal(await page.locator('#sq-nextgen .dw-visual-intro h2').textContent(),'Households');
  await page.evaluate(()=>{const original=window.squareUpApi;window.squareUpApi=(path,...args)=>path.startsWith('finance/workspace?')?Promise.reject(Error('Test connection failure')):original(path,...args);window.squareUpOpenFinanceHub('trip');});
  await page.locator('#sq-nextgen .dw-space-load-error button').waitFor({state:'visible'});
  assert.equal(await page.locator('#sq-nextgen .dw-space-load-error button').textContent(),'Try again');
  await ctx.close();
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
});
