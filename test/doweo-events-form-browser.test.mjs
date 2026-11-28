import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const moduleSource=readFileSync(new URL('../squareup-events.js',import.meta.url),'utf8');
test('Events mobile and desktop create form stays inside viewport and submits valid dates',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:width===1280?850:740}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route('https://events.test/**',async route=>{
    const path=new URL(route.request().url()).pathname;
    if(path==='/squareup-events.js')return route.fulfill({contentType:'text/javascript',body:moduleSource});
    if(path==='/beta-feedback.js')return route.fulfill({contentType:'text/javascript',body:'export function initBetaFeedback(){}'});
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>dialog,input,select,textarea{background:red!important;width:150vw!important;filter:blur(3px)!important}.sq-mobile-nav{position:fixed;bottom:0}</style><div class="sidebar"><button id="nav-home">Home</button><button id="sqev-nav">Events</button></div><div class="wrap"></div><nav class="sq-mobile-nav"><button id="sqev-mobile-nav">Events</button></nav>'});
    return route.fulfill({status:404,body:''});
   });
   await page.goto('https://events.test/');
   await page.evaluate(async()=>{
    const {initEvents}=await import('/squareup-events.js');
    window.submissions=[];window.failNext=true;let events=[];
    initEvents({getTrackers:()=>[{id:'tracker-1',name:'Friends'}],getUser:()=>({id:'me'}),api:async(path,method,body)=>{
     if(path.startsWith('events?'))return events;
     if(path==='events'&&method==='POST'){
      window.submissions.push(body);
      if(window.failNext){window.failNext=false;throw Error('Test save failure')}
      const e={...body,id:'event-1',created_by:'me'};events=[e];return e;
     }
     return {};
    }});
   });
   await page.locator('#sqev-nav').click();
   await page.locator('#sqev-create-toggle').click();
   const dialog=page.locator('#sqev-create-box');
   await dialog.waitFor({state:'visible'});
   const geo=await dialog.evaluate(d=>{
    const r=d.getBoundingClientRect(),footer=d.querySelector('.sqev-form-footer').getBoundingClientRect(),body=d.querySelector('.sqev-form-body');
    return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,footerBottom:footer.bottom,overflow:body.scrollWidth-body.clientWidth,background:getComputedStyle(d).backgroundColor,filter:getComputedStyle(d).filter,fields:[...d.querySelectorAll('input:not([type=hidden]),select,textarea')].every(e=>{const a=e.getBoundingClientRect();return a.left>=r.left-1&&a.right<=r.right+1})};
   });
   assert.ok(geo.left>=-1&&geo.right<=width+1&&geo.top>=-1&&geo.bottom<=(width===1280?851:741),JSON.stringify(geo));
   assert.ok(geo.footerBottom<=geo.bottom+1&&geo.overflow<=1&&geo.fields,JSON.stringify(geo));
   assert.equal(geo.background,'rgb(243, 248, 252)');assert.equal(geo.filter,'none');
   assert.ok(await dialog.locator('[name=start_date]').inputValue());assert.ok(await dialog.locator('[name=start_time]').inputValue());
   await dialog.locator('[name=title]').fill('Dinner');
   await dialog.locator('[name=start_date]').fill('2027-01-10');
   await dialog.locator('[name=start_time]').fill('18:00');
   await dialog.locator('[name=end_date]').fill('2027-01-10');
   await dialog.locator('[name=end_time]').fill('20:00');
   await dialog.getByRole('button',{name:'Create Event',exact:true}).click();
   await dialog.locator('#sqev-form-status').getByText('Test save failure').waitFor();
   assert.equal(await dialog.locator('[name=title]').inputValue(),'Dinner');
   await dialog.getByRole('button',{name:'Create Event',exact:true}).click();
   await dialog.waitFor({state:'hidden'});
   const payload=await page.evaluate(()=>window.submissions);
   assert.equal(payload.length,2);assert.equal(payload[1].tracker_id,'tracker-1');assert.ok(Date.parse(payload[1].ends_at)>Date.parse(payload[1].starts_at));
   assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('sqev-creating-event')),false);
   await page.locator('#sqev-create-toggle').click();
   await dialog.getByRole('button',{name:'Close popup'}).click();
   await dialog.waitFor({state:'hidden'});
   assert.deepEqual(errors,[]);
   await page.close();
  }
 }finally{await browser.close()}
});
