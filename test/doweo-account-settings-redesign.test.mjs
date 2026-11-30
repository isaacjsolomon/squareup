import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chromium} from 'playwright';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const section=html.slice(html.indexOf('<section id="settings-page"'),html.indexOf('<!-- Only shown after a NEW account'));
const css=html.match(/<style id="dw-account-settings-full-width">([\s\S]*?)<\/style>/)[1];
const script=html.match(/\/\/ Account settings tabs: existing forms and button handlers remain unchanged\.\s*([\s\S]*?)<\/script>/)[1];
test('full-width settings preserves the real profile form, supported payment routes and account safeguards',async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:960}});
 await page.setContent('<body class="settings-view"><main style="margin-left:240px">'+section+'</main></body>');
 await page.addStyleTag({content:css});
 await page.evaluate(()=>{document.getElementById('settings-signed-in').hidden=false;document.getElementById('settings-guest').hidden=true;document.getElementById('settings-display-name').value='Example User';document.getElementById('settings-username').value='example';window.saved=0;document.getElementById('settings-profile-form').onsubmit=e=>{e.preventDefault();window.saved++}});
 await page.addScriptTag({content:script});
 const grid=page.locator('.dw-as-profile-grid'),hero=page.locator('.dw-as-hero'),personal=page.locator('.dw-as-personal'),payments=page.locator('.dw-as-payment');
 const boxes=await Promise.all([grid,hero,personal,payments].map(e=>e.boundingBox()));
 assert.ok(boxes[0].width>1100,'page uses available width');assert.ok(Math.abs(boxes[0].width-boxes[1].width)<2,'hero spans full width');assert.ok(boxes[2].x<boxes[3].x&&Math.abs(boxes[2].y-boxes[3].y)<2,'two columns');
 await page.locator('#settings-profile-save').click();assert.equal(await page.evaluate(()=>window.saved),1);
 await page.locator('#settings-bio').fill('Hello');assert.equal(await page.locator('#dw-as-bio-count').textContent(),'5 / 180');
 assert.ok(await page.locator('#settings-language-preference').isVisible());
 assert.equal(await page.locator('#settings-language-preference').count(),1);
 await page.getByRole('tab',{name:'Notifications',exact:true}).click();
 const contrast=await page.locator('#settings-push-enable').evaluate(e=>({bg:getComputedStyle(e).backgroundColor,fg:getComputedStyle(e).webkitTextFillColor}));
 assert.deepEqual(contrast,{bg:'rgb(16, 43, 64)',fg:'rgb(243, 248, 252)'});
 await page.getByRole('tab',{name:'Profile',exact:true}).click();
 await page.locator('#dw-as-edit-pay').click();assert.ok(await page.locator('#settings-pay-form').isVisible());assert.ok(await page.locator('#settings-applecash').isVisible());
 await page.getByRole('tab',{name:'Profile',exact:true}).click();await page.locator('.dw-as-danger summary').click();await page.locator('#dw-as-delete-link').click();assert.ok(await page.locator('#settings-delete-account').isVisible());
 await page.getByRole('tab',{name:'Profile',exact:true}).click();await page.setViewportSize({width:390,height:844});assert.equal(await payments.isVisible(),false);assert.ok(await page.locator('#settings-language-preference').isVisible());assert.ok(await page.locator('#settings-profile-save').isVisible());
 }finally{await browser.close()}
});