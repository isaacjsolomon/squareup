import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const source=html.match(/<script id="sq-nextgen-script">([\s\S]*?)<\/script>/)[1];
const start=source.indexOf('function drawTripWorkspace(');
const end=source.indexOf('function trackerLinks(',start);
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
