import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const source=html.match(/<script id="sq-nextgen-script">([\s\S]*?)<\/script>/)[1];
const start=source.indexOf('function drawTripWorkspace(');
const end=source.indexOf('window.squareUpOpenFinanceHub=open;',start);
assert.ok(start>=0&&end>start);
const renderer=source.slice(start,end);
test('Trip workspace shows title first, no cover box, one progress visual, dark budget and independent plans',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:800}});
   await page.setContent('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body class="sq-finance-open"><section id="sq-nextgen" data-section="trip"><div class="sq-ng-shell"><header class="sq-ng-header">Legacy heading</header><p id="sq-ng-status"></p><div id="sq-ng-content"></div></div></section></body>');
   await page.addStyleTag({content:css});
   await page.evaluate(renderer=>{
    const root=document.getElementById('sq-nextgen'),content=document.getElementById('sq-ng-content'),status=document.getElementById('sq-ng-status');
    const money=(v,c='USD')=>new Intl.NumberFormat('en-US',{style:'currency',currency:c}).format(v);
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const api=async(path,method,data)=>{window.lastSave={path,method,data}};
    const render=async()=>{},close=()=>{},openTracker=async()=>{},openedWorkspaces={};
    const draw=eval('('+renderer+')');
    draw({activeId:'trip1',activeTracker:{name:'Australia 2027',currency:'USD',memberCount:4},visibleItems:[{id:'budget1',title:'Trip budget',item_type:'Trip budget',amount:5500},{id:'plan1',title:'Hotel booking',item_type:'Reservation',amount:750,completed:true}],metadata:{city:'Sydney',country:'Australia',travelers:4},photo:'data:image/jpeg;base64,abc',tripDate:d=>d||'',trackers:[{id:'trip1'},{id:'other'}],type:'trip',types:['Itinerary','Reservation','Trip note','Trip budget']});
   },renderer);
   const title=page.locator('.dw-trip-detail-title h1');
   assert.equal(await title.textContent(),'Australia 2027');
   assert.equal(await page.locator('.dw-trip-detail-cover,.sq-ng-trip-hero,.sq-ng-trip-breakdown').count(),0);
   assert.equal(await page.locator('.dw-trip-progress-panel').count(),1);
   assert.match(await page.locator('.dw-trip-progress-ring').textContent(),/1\/1/);
   assert.match(await page.locator('.dw-trip-cost-panel').textContent(),/\$5,500\.00/);
   assert.equal(await page.locator('.dw-trip-cost-panel').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(23, 55, 80)');
   assert.equal(await page.locator('.dw-trip-plans-section').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(0, 0, 0, 0)');
   if(width<901){assert.ok((await title.boundingBox()).y<100);assert.equal(await page.locator('.sq-ng-header').isVisible(),false)}
   assert.equal(await page.locator('.dw-trip-detail-view').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
   await page.locator('[data-ng-trip-action="budget"]').click();
   assert.equal(await page.locator('#sq-ng-workform [name=amount]').inputValue(),'5500');
   await page.locator('#sq-ng-workform [name=amount]').fill('5600');
   await page.locator('.dw-trip-save').click();
   assert.equal(await page.evaluate(()=>window.lastSave.method),'PATCH');
   assert.equal(await page.evaluate(()=>window.lastSave.data.amount),5600);
   await page.close();
  }
 }finally{await browser.close()}
});

test('mobile trip swipe exposes settings and delete without opening the trip',async()=>{
 const helperStart=source.indexOf('function bindTripSwipe('),helperEnd=source.indexOf('async function drawWorkspace(',helperStart);
 assert.ok(helperStart>=0&&helperEnd>helperStart);
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:800},hasTouch:true});
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><section id="sq-nextgen"><div id="fixture" style="width:360px"></div></section>');
  await page.addStyleTag({content:css});
  await page.evaluate(helper=>{
   const bind=eval('('+helper+')'),card=document.createElement('button');card.type='button';card.className='dw-trip-list-card';card.style.cssText='width:100%;height:120px';card.textContent='Australia 2027';
   window.actions=[];card.addEventListener('click',()=>window.actions.push('open'));
   document.getElementById('fixture').append(bind(card,()=>window.actions.push('settings'),()=>window.actions.push('delete')));
  },source.slice(helperStart,helperEnd));
  const card=page.locator('.dw-trip-list-card'),box=await card.boundingBox();
  await page.mouse.move(box.x+box.width-30,box.y+40);await page.mouse.down();await page.mouse.move(box.x+30,box.y+40,{steps:8});await page.mouse.up();
  await page.waitForTimeout(250);
  assert.equal(await page.locator('.dw-trip-swipe-row').evaluate(e=>e.classList.contains('dw-trip-swipe-open')),true);
  assert.deepEqual(await page.evaluate(()=>window.actions),[]);
  await page.getByRole('button',{name:'Settings'}).click();assert.deepEqual(await page.evaluate(()=>window.actions),['settings']);
  await card.focus();await card.press('ArrowLeft');await page.waitForTimeout(250);
  await page.getByRole('button',{name:'Delete'}).click();assert.deepEqual(await page.evaluate(()=>window.actions),['settings','delete']);
  assert.match(source,/item_type:'Trip directory state'/);assert.match(source,/!hiddenTripIds\.has\(t\.id\)/);assert.match(source,/Your shared tracker, expenses and trip plans will stay/);
 }finally{await browser.close()}
});

test('mobile chats reuse swipe actions without deleting shared messages or tracker membership',async()=>{
 assert.match(html,/window\.dwBindChatSwipe=\(card,onSettings,onDelete,onPin,pinned\)=>bindTripSwipe\(card,onSettings,onDelete,'chat',onPin,pinned\)/);
 assert.match(html,/window\.dwBindChatSwipe\(b,\(\)=>showActions\(x,b\),\(\)=>deleteChat\(x\),\(\)=>toggleChatPin\(x\),pinIds\(\).includes\(pinKey\(x\)\)\)/);
 assert.match(html,/doweo\.chat\.hidden\./);
 assert.match(html,/Existing messages and shared trackers will not be deleted/);
 const helperStart=source.indexOf('function bindTripSwipe('),helperEnd=source.indexOf('async function drawWorkspace(',helperStart);
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:800},hasTouch:true});
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body class="dw-chats-open"><section id="dw-chats"><div id="dw-chat-rows" style="width:360px"></div></section></body>');
  await page.addStyleTag({content:css});
  await page.evaluate(helper=>{
   const bind=eval('('+helper+')'),card=document.createElement('button');card.className='dw-chat-swipe-card';card.textContent='Example chat';window.chatActions=[];card.onclick=()=>window.chatActions.push('open');
   const row=bind(card,()=>window.chatActions.push('settings'),()=>window.chatActions.push('delete'),'chat',()=>window.chatActions.push('pin'),false);row.classList.add('dw-chat-swipe-row');document.getElementById('dw-chat-rows').append(row);
  },source.slice(helperStart,helperEnd));
  const card=page.locator('.dw-chat-swipe-card'),box=await card.boundingBox();
  await page.mouse.move(box.x+box.width-25,box.y+30);await page.mouse.down();await page.mouse.move(box.x+25,box.y+30,{steps:8});await page.mouse.up();
  await page.waitForTimeout(250);assert.equal(await page.locator('.dw-chat-swipe-row').evaluate(e=>e.classList.contains('dw-trip-swipe-open')),true);
  assert.deepEqual(await page.evaluate(()=>window.chatActions),[]);
  await page.getByRole('button',{name:'Pin',exact:true}).click();assert.deepEqual(await page.evaluate(()=>window.chatActions),['pin']);
  await card.focus();await card.press('ArrowLeft');await page.waitForTimeout(250);
  await page.getByRole('button',{name:'Settings'}).click();assert.deepEqual(await page.evaluate(()=>window.chatActions),['pin','settings']);
  await card.focus();await card.press('ArrowLeft');await page.waitForTimeout(250);
  await page.getByRole('button',{name:'Delete'}).click();assert.deepEqual(await page.evaluate(()=>window.chatActions),['pin','settings','delete']);
 }finally{await browser.close()}
});

 test('household swipe keeps linked tracker data and shares the gesture handler',async()=>{
 assert.match(source,/bindTripSwipe\(card,\(\)=>householdSettings\(t\),\(\)=>deleteHousehold\(t\),'household'\)/);
 assert.match(source,/item_type:'Household directory state'/);
 assert.match(source,/The shared tracker, expenses and household plans will stay/);
 const helperStart=source.indexOf('function bindTripSwipe('),helperEnd=source.indexOf('async function drawWorkspace(',helperStart);
 const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:390,height:800},hasTouch:true});
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><section id="sq-nextgen"><div id="fixture" style="width:360px"></div></section>');await page.addStyleTag({content:css});
 await page.evaluate(helper=>{const bind=eval('('+helper+')'),card=document.createElement('article');card.className='sq-ng-workspace-directory-card';card.style.cssText='width:100%;height:100px;background:#102B40';const b=document.createElement('button');b.textContent='Open household';card.append(b);window.houseActions=[];b.onclick=()=>window.houseActions.push('open');const row=bind(card,()=>window.houseActions.push('settings'),()=>window.houseActions.push('delete'),'household');row.classList.add('dw-household-swipe-row');document.getElementById('fixture').append(row)},source.slice(helperStart,helperEnd));
 const card=page.locator('.sq-ng-workspace-directory-card'),box=await card.boundingBox();assert.ok(box);await page.mouse.move(box.x+box.width-25,box.y+40);await page.mouse.down();await page.mouse.move(box.x+25,box.y+40,{steps:8});await page.mouse.up();await page.waitForTimeout(250);assert.equal(await page.locator('.dw-household-swipe-row').evaluate(e=>e.classList.contains('dw-trip-swipe-open')),true);assert.deepEqual(await page.evaluate(()=>window.houseActions),[]);await page.getByRole('button',{name:'Settings'}).click();assert.deepEqual(await page.evaluate(()=>window.houseActions),['settings']);await page.getByRole('button',{name:'Open household'}).focus();await page.getByRole('button',{name:'Open household'}).press('ArrowLeft');await page.waitForTimeout(250);await page.getByRole('button',{name:'Delete'}).click();assert.deepEqual(await page.evaluate(()=>window.houseActions),['settings','delete']);
 }finally{await browser.close()}
 });
