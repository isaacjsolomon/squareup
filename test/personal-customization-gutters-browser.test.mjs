import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('Personal mobile customization has aligned, symmetric margins',{timeout:240000},async()=>{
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


  await page.evaluate(()=>document.getElementById('nav-profile')?.click());
  await page.locator('#settings-page').waitFor({state:'visible'});
  await page.locator('#settings-tab-customization').click();
  const prefGroup=page.locator('.dw-compact-customization');await prefGroup.locator('.dw-pref-icon').nth(3).waitFor({state:'visible'});

      await page.waitForFunction(()=>document.querySelector('#settings-signed-in')?.dataset.dwMobileGutter==='true');
      const margins=await prefGroup.evaluate(el=>{const p=el.closest('#settings-page'),rect=n=>n.getBoundingClientRect(),g=rect(el),h=rect(p.querySelector('.settings-heading-area')),rail=rect(p.querySelector('.settings-tabs')),note=rect(p.querySelector('.dw-pref-note'));return {left:g.left,right:innerWidth-g.right,heading:h.left,rail:rail.left,note:note.left,railRight:innerWidth-rail.right,overflow:document.documentElement.scrollWidth>innerWidth+2}});
      console.log('Customization margins',theme,viewport.width,JSON.stringify(margins));
      assert.ok(margins.left>=12&&margins.right>=12,'panel has side gutters');
      assert.ok(Math.abs(margins.left-margins.right)<=2,'symmetric gutters');
      assert.ok([margins.heading,margins.rail,margins.note].every(x=>Math.abs(x-margins.left)<=2),'heading, tabs, card and note share the same edge');
      assert.ok(Math.abs(margins.railRight-margins.right)<=2&&!margins.overflow,'rail stays within viewport');

  mkdirSync('mobile-preview-screenshots',{recursive:true});await page.screenshot({path:'mobile-preview-screenshots/customization-gutters-'+theme+'-'+viewport.width+'.png'});
  await ctx.close();}
 }finally{await browser.close();await new Promise(r=>server.close(r))}
});
