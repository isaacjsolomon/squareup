import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const start=html.indexOf('function renderIcons(){');
const end=html.indexOf('function showBillSavedPopup(',start);
assert.ok(start>=0&&end>start);
const source=html.slice(start,end);
test('bill icon categories remain open while their clicked buttons are replaced',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:900}});
   await page.setContent('<div class="sq-icon-wrap"><button id="trigger">Icons</button><div id="picker" hidden><input id="search"><button id="clear">Clear</button><button id="dw-icon-close">Close</button><button id="dw-icon-upload">Upload</button><input id="file" type="file" hidden><div id="tabs"></div><div id="count"></div><div id="grid"></div><div id="message"></div></div></div><button id="outside">Outside</button>');
   await page.evaluate(code=>{
    const $=id=>document.getElementById(id),iconPicker=$('picker'),iconTrigger=$('trigger'),iconTabs=$('tabs'),iconGrid=$('grid'),search=$('search'),clear=$('clear'),count=$('count'),file=$('file'),uploadMessage=$('message');
    let currentCategory='Popular',chosenIcon='other';
    const categories=['Popular','Streaming','Music','Apps & AI','Utilities','Phone & Internet','Lifestyle','Other'];
    const services=[['netflix','Netflix','N','Streaming'],['spotify','Spotify','S','Music'],['water','Water','W','Utilities'],['other','Other','+','Other']];
    const popularKeys=['netflix','spotify'],customBillPrefix='test:',isCustomBillIcon=()=>false;
    const iconNode=key=>{const el=document.createElement('span');el.textContent=key;return el};
    function closeIcons(){iconPicker.hidden=true;iconTrigger.setAttribute('aria-expanded','false')}
    function setIcon(key){chosenIcon=key;closeIcons()}
    eval(code);
   },source);
   await page.locator('#trigger').click();
   for(const category of ['Streaming','Music','Utilities','Apps & AI','Phone & Internet','Lifestyle','Other','Popular']){
    await page.locator('#tabs').getByRole('button',{name:category,exact:true}).click();
    assert.equal(await page.locator('#picker').isVisible(),true,category+' stays open at '+width);
    assert.equal(await page.locator('#tabs button.active').textContent(),category);
    assert.match(await page.locator('#count').textContent(),new RegExp('^'+category.replace('&','&')));
   }
   await page.locator('#search').fill('Spotify');
   assert.equal(await page.locator('#picker').isVisible(),true);
   await page.locator('#clear').click();
   assert.equal(await page.locator('#picker').isVisible(),true);
   await page.locator('#grid').getByRole('button',{name:'Netflix',exact:true}).click();
   assert.equal(await page.locator('#picker').isVisible(),false,'selecting an icon closes picker');
   await page.locator('#trigger').click();await page.locator('#outside').click();
   assert.equal(await page.locator('#picker').isVisible(),false,'outside click closes picker');
   await page.locator('#trigger').click();await page.locator('#dw-icon-close').click();
   assert.equal(await page.locator('#picker').isVisible(),false,'close button works');
   await page.close();
  }
 }finally{await browser.close()}
});


test('Upcoming Bills titles use white foreground and text fill on dark cards',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900}});
  await page.setContent('<body class="sq-bills-open"><section id="sq-bills-page"><div class="dw-bills-upcoming"><div class="dw-bills-panel-head"><h3>Upcoming Bills</h3></div></div></section><div id="tracker-dashboard"><div id="dw-home-columns"><section id="dw-compact-upcoming"><h2 id="dw-upcoming-title">Upcoming Bills</h2></section></div><div id="dw-ref-home"><section class="dw-to-upcoming"><header><h2>Upcoming bills</h2></header></section></div></div></body>');
  await page.addStyleTag({content:'h2,h3{color:#102B40!important;-webkit-text-fill-color:#102B40!important}'});
  const sheet=html.split('<style id="dw-bills-desktop-redesign-v2">')[1].split('</style>')[0];
  await page.addStyleTag({content:sheet});
  for(const selector of ['.dw-bills-panel-head h3','#dw-upcoming-title','.dw-to-upcoming h2']){
   const colors=await page.locator(selector).evaluate(e=>{const s=getComputedStyle(e);return [s.color,s.webkitTextFillColor]});
   assert.deepEqual(colors,['rgb(243, 248, 252)','rgb(243, 248, 252)']);
  }
 }finally{await browser.close()}
});
