import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('index.html'),js=read('doweo-reference-home.js'),css=read('doweo-reference-home.css');
const guard=html.match(/<script id="dw-template-home-layout-guard">([\s\S]*?)<\/script>/)[1];
test('selected tracker changes desktop Overview and never uses personal totals in special layouts',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://overview.test/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body><div id="tracker-dashboard" class="sq-tab-overview"><div class="sq-workspace-tabs"><button data-sq-tab="overview">Overview</button><button data-sq-tab="expenses">Expenses</button><button data-sq-tab="bills">Bills</button><button data-sq-tab="members">Members</button></div><div><div id="sq-return-activity"></div><div id="sq-return-smart-host"></div></div><div id="sq-clean-net">$0.00</div><div id="sq-return-greeting">Welcome back</div></div></body>'}));
 await page.goto('https://overview.test/');
 await page.evaluate(()=>{
  localStorage.setItem('sq_tracker_template_trip1','1');localStorage.setItem('sq_tracker_template_home1','4');
  const today=new Date().toISOString().slice(0,10);
  window.fixtures={trip1:{id:'trip1',name:'Australia 2027',currency:'USD',members:[{},{}],entries:[{type:'debt',amount:200,note:'[Category: Flights] tickets',date:today},{type:'payment',amount:1000},{type:'debt',amount:999,paymentStatus:'rejected'}]},home1:{id:'home1',name:'Apartment',currency:'USD',members:[{}],entries:[{type:'debt',amount:300,note:'Rent',date:today}]},normal:{id:'normal',name:'Friends',currency:'USD',members:[],entries:[]}};
  window.sqLastOpenedTrackerDetail=fixtures.trip1;
  window.dwSearchAccess={snapshot:()=>({userId:'test-account',active:window.sqLastOpenedTrackerDetail})};
  window.squareUpApi=async path=>path==='finance/workspace?type=trip'?[{tracker_id:'trip1',title:'Trip budget',item_type:'Trip budget',amount:5500},{tracker_id:'trip1',title:'Trip profile',item_type:'Trip details',notes:'{"city":"Sydney","country":"Australia","start":"2027-02-24","end":"2027-02-26"}'},{tracker_id:'trip1',title:'Hotel booking',item_type:'Reservation',amount:800}]:path==='finance/workspace?type=household'?[{tracker_id:'home1',title:'Household budget',item_type:'Household budget',amount:1800}]:path==='trackers/home1/bills'?[{name:'Internet',amount:60,due:'2027-01-01'}]:[];
  window.dwOpenSelectedTrackerWorkspace=(kind,id)=>{window.opened={kind,id}};
  window.switchTracker=id=>{window.sqLastOpenedTrackerDetail=fixtures[id];window.dispatchEvent(new CustomEvent('squareup:tracker-detail',{detail:{id}}))};
 });
 await page.addStyleTag({content:css});
 // Reproduce the late production greeting CSS which previously defeated the hide rule.
 const late=[...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m=>m[1]).filter(s=>s.includes('Authoritative desktop greeting geometry'));
 assert.equal(late.length,1);
 await page.addStyleTag({content:late[0]});
 await page.addStyleTag({content:'#tracker-dashboard{max-width:1180px;margin:auto}'});await page.addScriptTag({content:guard});await page.addScriptTag({content:js});
 await page.locator('.dw-template-overview-head h1').waitFor({state:'visible'});
 assert.equal(await page.locator('.dw-template-overview-head h1').textContent(),'Australia 2027');
 await page.waitForFunction(()=>document.querySelector('#dw-ref-template-overview').textContent.includes('$5,500.00'));
 assert.match(await page.locator('#dw-ref-template-overview').textContent(),/\$200\.00/);
 assert.match(await page.locator('#dw-ref-template-overview').textContent(),/Hotel booking/);
 assert.equal(await page.locator('.dw-ref-stats').isVisible(),false);
 assert.equal(await page.locator('.dw-ref-intro .dw-ref-greeting').count(),0);
 for(const width of [1440,1100,960]){
  await page.setViewportSize({width,height:900});
  const header=await page.locator('.dw-template-overview-head').boundingBox(),intro=await page.locator('.dw-ref-intro').boundingBox(),title=await page.locator('.dw-template-overview-head h1').boundingBox(),add=await page.locator('#dw-ref-add').boundingBox();
  assert.ok(header.width>=intro.width*.55,'header must occupy most of the row at '+width);
  assert.ok(header.height<210,'header must remain compact at '+width);
  assert.ok(title.width>150,'title must not collapse at '+width);
  assert.ok(header.x+header.width<=add.x+1,'header must not overlap Add at '+width);
 }
 await page.setViewportSize({width:1440,height:900});
 await page.locator('.dw-to-open').click();
 assert.deepEqual(await page.evaluate(()=>window.opened),{kind:'trip',id:'trip1'});
 await page.evaluate(()=>switchTracker('home1'));
 await page.waitForFunction(()=>document.querySelector('#dw-ref-template-overview').textContent.includes('Internet'));
 assert.match(await page.locator('#dw-ref-template-overview').textContent(),/\$300\.00/);
 assert.match(await page.locator('#dw-ref-template-overview').textContent(),/\$1,800\.00/);
 assert.doesNotMatch(await page.locator('#dw-ref-template-overview').textContent(),/Hotel booking/);
 await page.evaluate(()=>{localStorage.setItem('sq_tracker_template_home1','-1');window.dispatchEvent(new CustomEvent('dw:tracker-type-changed',{detail:{id:'home1',index:-1}}));});
 await page.waitForFunction(()=>document.getElementById('dw-ref-home').dataset.trackerOverview==='');
 await page.evaluate(()=>{localStorage.setItem('sq_tracker_template_home1','1');window.dispatchEvent(new CustomEvent('dw:tracker-type-changed',{detail:{id:'home1',index:1}}));});
 await page.waitForFunction(()=>document.getElementById('dw-ref-home').dataset.trackerOverview==='trip');
 await page.evaluate(()=>switchTracker('normal'));
 await page.locator('#dw-ref-template-overview').waitFor({state:'hidden'});
 assert.equal(await page.locator('.dw-ref-stats').isVisible(),true);
 assert.equal(await page.locator('.dw-ref-intro .dw-ref-greeting').isVisible(),true);
 assert.equal(await page.locator('.dw-ref-intro .dw-template-overview-head').count(),0);
 await page.evaluate(()=>switchTracker('trip1'));
 await page.locator('#dw-ref-template-overview').waitFor({state:'visible'});
 await page.setViewportSize({width:390,height:800});
 await page.locator('#dw-ref-template-overview').waitFor({state:'hidden'});
 await page.waitForFunction(()=>document.getElementById('tracker-dashboard').classList.contains('dw-template-original'));
 assert.deepEqual(errors,[]);
 await page.close();
 }finally{await browser.close()}
});

test('tracker settings type dialog saves every choice without mutating tracker records',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 await page.route('https://type.test/**',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}));
 await page.goto('https://type.test/');
 const helper=html.slice(html.indexOf('window.dwTrackerTypeOptions='),html.indexOf('function sqTemplateIndexForTracker(){'));
 assert.ok(helper.includes('dwOpenTrackerTypeDialog'));
 await page.addStyleTag({content:read('doweo-tracker-settings-hub.css')});
 await page.addScriptTag({content:'var current={id:"trip1",entries:[{id:"saved",amount:30}],members:[{id:"member"}]};function sqRenderTemplateDashboard(){};'+helper});
 await page.evaluate(()=>{localStorage.setItem('sq_tracker_template_trip1','1');window.dwOpenTrackerTypeDialog({id:'trip1',name:'Australia 2027'});});
 assert.equal(await page.locator('#dw-tracker-type-dialog input[type=radio]').count(),8);
 assert.equal(await page.locator('#dw-tracker-type-dialog input:checked').inputValue(),'1');
 await page.locator('#dw-tracker-type-dialog input[value="-1"]').check();
 await page.locator('.dw-type-save').click();
 await page.locator('#dw-tracker-type-dialog').waitFor({state:'detached'});
 assert.equal(await page.evaluate(()=>localStorage.getItem('sq_tracker_template_trip1')),'-1');
 assert.deepEqual(await page.evaluate(()=>current.entries),[{id:'saved',amount:30}]);
 await page.evaluate(()=>window.dwOpenTrackerTypeDialog({id:'trip1',name:'Australia 2027'}));
 assert.equal(await page.locator('#dw-tracker-type-dialog input:checked').inputValue(),'-1');
 await page.locator('#dw-tracker-type-dialog input[value="4"]').check();
 await page.locator('.dw-type-cancel').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('sq_tracker_template_trip1')),'-1');
 await page.close();
 }finally{await browser.close()}
});
