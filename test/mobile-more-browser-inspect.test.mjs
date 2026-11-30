import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
test('mobile More destinations are isolated full pages with intact navigation',{timeout:120000},async()=>{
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
      .replace('</body>','<script defer src="/doweo-mobile-more-pages.js"></script></body>');
    res.end(html);
  }else res.end(bytes);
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
  assert.equal(await page.locator('#sq-mobile-more-sheet [data-sq-destination="sq-finance-nav"]').count(),0,
    'retired Financial Hub is not a More destination');
  // The legacy grid now backs the tabbed launcher. Verify the visible categories and tiles below.
  const legacyDestinations=await page.locator('#sq-mobile-more-sheet .sq-balanced-more-grid > button').evaluateAll(buttons=>buttons.map(button=>button.querySelector('strong')?.textContent.trim()));
  for(const label of ['Trips','Households','Settings','Events','Analytics','Privacy and Terms'])assert.ok(legacyDestinations.includes(label),'routing control retained: '+label);
  assert.equal(await page.locator('#sq-mobile-more-sheet [data-sq-destination="sq-mobile-notifications"]').count(),0,
    'Notifications is no longer duplicated in More');
  assert.equal(await page.locator('#sq-mobile-notifications').count(),1,
    'the top notification bell still exists');
  const more=page.locator('#sq-mobile-more');
  // Test the actual running app: the prior mocked HTML test missed the absent button.
  await more.click();
  await page.locator('#dw-launch-tab-support').click();
  const installButton=page.locator('#dw-more-tabbed-launcher [data-launch-destination="dw-mobile-home-screen-install-native"]');
  assert.equal(await installButton.count(),1,'mobile More must contain the static install button');
  assert.ok(await installButton.isVisible(),'install button must be visible in the real mobile More menu');
  assert.ok(await page.locator('#dw-launch-panel').isVisible(),'support category is displayed');
  await installButton.click();
  assert.equal(await page.locator('#dw-mobile-home-screen-help').evaluate(el=>el.open),true,'Safari installation dialog opens');
  await page.locator('#dw-mobile-home-screen-help form button').click();
  assert.equal(await page.locator('#dw-mobile-home-screen-help').evaluate(el=>el.open),false,'dialog closes');
  await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
  const visit=async(id)=>{
    await page.evaluate(()=>document.getElementById('nav-home')?.click());
    if(id==='sq-mobile-notifications'){
      // Notifications remains accessible from the header bell, not More.
      await page.locator('#sq-mobile-notifications').evaluate(el=>el.click());
    }else{
      await more.click();
      await page.locator('#sq-mobile-more-sheet [data-sq-destination="'+id+'"]').evaluate(el=>el.click());
    }
    await page.waitForTimeout(180);
  };
  for(const [id,section] of [
    ['nav-profile','#settings-page'],
    ['nav-about','#about-page'],
    ['nav-analytics','#analytics-page'],
    ['sq-mobile-notifications','#notifications-page'],
    ['sqev-nav','#sqev-view']
  ]){
    await visit(id);
    assert.equal(await page.locator('#tracker-dashboard').isVisible(),false,id+' must not show Home above the page');
    assert.ok(await page.locator(section).isVisible(),id+' destination is visible');
    const top=await page.locator(section).evaluate(el=>el.getBoundingClientRect().top);
    assert.ok(top>=-2&&top<300,id+' starts as an actual page, not below Home: '+top);
    const footer=await page.locator('.sq-mobile-nav').evaluate(el=>el.getBoundingClientRect().bottom);
    assert.ok(Math.abs(footer-844)<2,'mobile bottom bar stays anchored');
  }
  await visit('nav-privacy-terms');
  assert.ok(await page.locator('#dw-mobile-legal-page').isVisible(),'Privacy and Terms has its own page');
  assert.equal(await page.locator('#tracker-dashboard').isVisible(),false,'Privacy and Terms replaces Home');
  assert.equal(await page.locator('#dw-legal-links-dialog').isVisible(),false,'old overlay is not used');
  assert.equal(await page.locator('#dw-mobile-legal-page a[href="/privacy/"]').count(),1);
  assert.equal(await page.locator('#dw-mobile-legal-page a[href="/terms/"]').count(),1);
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();
  assert.ok(await page.locator('#sq-mobile-more-sheet').isVisible(),'Back from Privacy and Terms returns to More');
  await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
  await page.evaluate(()=>document.getElementById('nav-home')?.click());
  await more.click();
  await page.locator('#sq-mobile-more-sheet [data-sq-social-open]').evaluate(el=>el.click());
  assert.ok(await page.locator('#dw-mobile-social-page').isVisible(),'Social gets a standalone page');
  assert.equal(await page.locator('#tracker-dashboard').isVisible(),false,'Social does not reveal Home');
  assert.ok(await page.locator('#dw-mobile-social-page button').count()>=3,'Social retains Friends and Chat');
  await page.locator('#dw-mobile-social-page .dw-mobile-more-back').click();
  assert.ok(await page.locator('#sq-mobile-more-sheet').isVisible(),'Back from Social returns to More');
  await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
  await page.evaluate(()=>document.getElementById('nav-home')?.click());
  assert.equal(await page.locator('#tracker-dashboard').isVisible(),true,'Home still works after leaving More');
  for(const [target,mode,title] of [
    ['dw-mobile-trips','trip','Trips'],
    ['dw-mobile-households','home','Households']
  ]){
    await more.click();
    await page.locator('#dw-launch-tab-tracker').click();
    await page.locator('#dw-launch-panel [data-launch-destination]').filter({hasText:title}).click();
    await page.waitForFunction(mode=>{
      const hub=document.getElementById('sq-nextgen');
      return hub&&!hub.hidden&&hub.dataset.dwMobileMoreWorkspace===mode&&
        !!hub.querySelector('.sq-ng-workspace-directory');
    },mode,{timeout:12000});
    assert.equal(await page.locator('#sq-ng-title').textContent(),title);
    assert.equal(await page.locator('#sq-ng-title').isVisible(),false,
      'duplicate top '+title+' heading should be hidden');
    assert.equal(await page.locator('#sq-ng-subtitle').isVisible(),false,
      'redundant introduction should be hidden on '+title);
    const directoryHeading=page.locator('#sq-ng-content .dw-visual-intro h2');
    assert.ok(await directoryHeading.isVisible(),
      'keep the original Your '+title.toLowerCase()+' heading');
    assert.match((await directoryHeading.textContent()).trim(),
      new RegExp('^'+title+');
    assert.ok(await page.locator('#sq-ng-back').isVisible(),
      'Back to More must stay visible on '+title);
    const verticalSpacing=await page.evaluate(()=>{
      const back=document.getElementById('sq-ng-back').getBoundingClientRect();
      const directory=document.querySelector('#sq-ng-content .sq-ng-workspace-directory-head').getBoundingClientRect();
      return Math.round(directory.top-back.bottom);
    });
    assert.ok(verticalSpacing>=0&&verticalSpacing<110,
      title+' should have a compact gap after Back, not another oversized header: '+verticalSpacing);
    assert.equal(await page.locator('#tracker-dashboard').isVisible(),false,
      title+' must open its own workspace above Home');
    assert.equal(await page.locator('#sq-nextgen .sq-ng-tabs').isVisible(),false,
      'do not show retired Finance Hub tabs on '+title);
    assert.equal(await page.locator('#sq-finance-mobile-tiles').isVisible(),false,
      'do not show retired Finance Hub navigation on '+title);
    assert.ok(await page.locator('#sq-ng-content .sq-ng-workspace-directory').isVisible(),
      title+' must display actual existing workspace content, not an empty mock page');
    const bottom=await page.locator('.sq-mobile-nav').evaluate(el=>el.getBoundingClientRect().bottom);
    assert.ok(Math.abs(bottom-844)<2,'bottom nav stays anchored on '+title);
    await page.locator('#sq-ng-back').click();
    assert.ok(await page.locator('#sq-mobile-more-sheet').isVisible(),
      'Back from '+title+' returns to More');
    assert.equal(await page.locator('#sq-nextgen').isVisible(),false,
      'old workspace must close after leaving '+title);
    await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
    assert.equal(await page.locator('#tracker-dashboard').isVisible(),true,
      'Home still works when '+title+' is closed');
  }

  // Language switching must update content created after the localizer starts.
  // Work offline: no translation-service mock returns translated strings.
  const setLanguage=code=>page.evaluate(code=>window.DoWeoI18n.set(window,code),code);
  await setLanguage('es');
  await more.click();
  const legalTile=page.locator('#sq-mobile-more-sheet [data-sq-destination="nav-privacy-terms"]');
  await page.waitForFunction(()=>{
    const tile=document.querySelector('#sq-mobile-more-sheet [data-sq-destination="nav-privacy-terms"]');
    return tile?.textContent?.trim()==='Privacidad y condiciones';
  },null,{timeout:10000});
  assert.equal(await page.locator('#sq-mobile-more-sheet [data-sq-destination="dw-mobile-trips"] strong').textContent(),'Viajes');
  assert.equal(await page.locator('#sq-mobile-more-sheet [data-sq-destination="dw-mobile-households"] strong').textContent(),'Hogares');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>{
    const p=document.querySelector('#dw-mobile-legal-page');
    return p?.querySelector('h1')?.textContent==='Privacidad y condiciones'&&
      p.querySelector('a[href="/privacy/"]')?.textContent==='Política de privacidad'&&
      p.querySelector('a[href="/terms/"]')?.textContent==='Términos del servicio';
  },null,{timeout:10000});
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();
  await page.locator('#sq-mobile-more-sheet [data-sq-destination="dw-mobile-households"]').evaluate(el=>el.click());
  await page.waitForFunction(()=>{
    const hub=document.querySelector('#sq-nextgen');
    const content=hub?.querySelector('#sq-ng-content');
    return hub?.dataset.dwMobileMoreWorkspace==='home' &&
      /^(Hogares|Tus hogares)$/.test(content?.querySelector('.dw-visual-intro h2')?.textContent||'') &&
      content?.querySelector('.sq-ng-workspace-empty h3')?.textContent==='Aún no hay hogares vinculados';
  },null,{timeout:12000});
  await page.locator('#sq-ng-back').click();

  await setLanguage('fr');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>
    document.querySelector('#dw-mobile-legal-page h1')?.textContent==='Confidentialité et conditions d’utilisation',
    null,{timeout:10000});
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();

  await setLanguage('he-script');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>
    document.querySelector('#dw-mobile-legal-page h1')?.textContent==='פרטיות ותנאי שימוש',
    null,{timeout:10000});
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();

  await setLanguage('en');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>
    document.querySelector('#dw-mobile-legal-page h1')?.textContent==='Privacy and Terms' &&
    document.querySelector('#dw-mobile-legal-page a[href="/privacy/"]')?.textContent==='Privacy Policy',
    null,{timeout:10000});

 }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
});
,'i'));
    assert.ok(await page.locator('#sq-ng-back').isVisible(),
      'Back to More must stay visible on '+title);
    const verticalSpacing=await page.evaluate(()=>{
      const back=document.getElementById('sq-ng-back').getBoundingClientRect();
      const directory=document.querySelector('#sq-ng-content .sq-ng-workspace-directory-head').getBoundingClientRect();
      return Math.round(directory.top-back.bottom);
    });
    assert.ok(verticalSpacing>=0&&verticalSpacing<110,
      title+' should have a compact gap after Back, not another oversized header: '+verticalSpacing);
    assert.equal(await page.locator('#tracker-dashboard').isVisible(),false,
      title+' must open its own workspace above Home');
    assert.equal(await page.locator('#sq-nextgen .sq-ng-tabs').isVisible(),false,
      'do not show retired Finance Hub tabs on '+title);
    assert.equal(await page.locator('#sq-finance-mobile-tiles').isVisible(),false,
      'do not show retired Finance Hub navigation on '+title);
    assert.ok(await page.locator('#sq-ng-content .sq-ng-workspace-directory').isVisible(),
      title+' must display actual existing workspace content, not an empty mock page');
    const bottom=await page.locator('.sq-mobile-nav').evaluate(el=>el.getBoundingClientRect().bottom);
    assert.ok(Math.abs(bottom-844)<2,'bottom nav stays anchored on '+title);
    await page.locator('#sq-ng-back').click();
    assert.ok(await page.locator('#sq-mobile-more-sheet').isVisible(),
      'Back from '+title+' returns to More');
    assert.equal(await page.locator('#sq-nextgen').isVisible(),false,
      'old workspace must close after leaving '+title);
    await page.locator('#sq-mobile-more-sheet [data-sq-close]').first().click();
    assert.equal(await page.locator('#tracker-dashboard').isVisible(),true,
      'Home still works when '+title+' is closed');
  }

  // Language switching must update content created after the localizer starts.
  // Work offline: no translation-service mock returns translated strings.
  const setLanguage=code=>page.evaluate(code=>window.DoWeoI18n.set(window,code),code);
  await setLanguage('es');
  await more.click();
  const legalTile=page.locator('#sq-mobile-more-sheet [data-sq-destination="nav-privacy-terms"]');
  await page.waitForFunction(()=>{
    const tile=document.querySelector('#sq-mobile-more-sheet [data-sq-destination="nav-privacy-terms"]');
    return tile?.textContent?.trim()==='Privacidad y condiciones';
  },null,{timeout:10000});
  assert.equal(await page.locator('#sq-mobile-more-sheet [data-sq-destination="dw-mobile-trips"] strong').textContent(),'Viajes');
  assert.equal(await page.locator('#sq-mobile-more-sheet [data-sq-destination="dw-mobile-households"] strong').textContent(),'Hogares');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>{
    const p=document.querySelector('#dw-mobile-legal-page');
    return p?.querySelector('h1')?.textContent==='Privacidad y condiciones'&&
      p.querySelector('a[href="/privacy/"]')?.textContent==='Política de privacidad'&&
      p.querySelector('a[href="/terms/"]')?.textContent==='Términos del servicio';
  },null,{timeout:10000});
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();
  await page.locator('#sq-mobile-more-sheet [data-sq-destination="dw-mobile-households"]').evaluate(el=>el.click());
  await page.waitForFunction(()=>{
    const hub=document.querySelector('#sq-nextgen');
    const content=hub?.querySelector('#sq-ng-content');
    return hub?.dataset.dwMobileMoreWorkspace==='home' &&
      content?.querySelector('.sq-ng-workspace-directory-head h2')?.textContent==='Tus hogares' &&
      content?.querySelector('.sq-ng-workspace-empty h3')?.textContent==='Aún no hay hogares vinculados';
  },null,{timeout:12000});
  await page.locator('#sq-ng-back').click();

  await setLanguage('fr');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>
    document.querySelector('#dw-mobile-legal-page h1')?.textContent==='Confidentialité et conditions d’utilisation',
    null,{timeout:10000});
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();

  await setLanguage('he-script');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>
    document.querySelector('#dw-mobile-legal-page h1')?.textContent==='פרטיות ותנאי שימוש',
    null,{timeout:10000});
  await page.locator('#dw-mobile-legal-page .dw-mobile-more-back').click();

  await setLanguage('en');
  await legalTile.evaluate(el=>el.click());
  await page.waitForFunction(()=>
    document.querySelector('#dw-mobile-legal-page h1')?.textContent==='Privacy and Terms' &&
    document.querySelector('#dw-mobile-legal-page a[href="/privacy/"]')?.textContent==='Privacy Policy',
    null,{timeout:10000});

 }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
});
