import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
test('sample review has useful compact sections and responsive navigation in both themes',{timeout:60000},async()=>{
 const browser=await chromium.launch({headless:true});
 try{for(const mode of ['personal','robotics'])for(const theme of ['light','dark']){
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const url=new URL('../mobile-preview/design.html',import.meta.url);url.searchParams.set('mode',mode);url.searchParams.set('theme',theme);
 await page.goto(url.href);
 assert.equal(await page.locator('body').evaluate(el=>el.classList.contains('dark')),theme==='dark');
 assert.ok(await page.getByRole('heading',{name:mode==='robotics'?'Competition Countdown':'Upcoming Bills',exact:true}).isVisible());
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 if(mode==='robotics'){await page.locator('.dock [data-go=tasks]').click();assert.ok(await page.getByRole('heading',{name:'Due Next',exact:true}).isVisible());}
 else {await page.locator('.dock [data-go=bills]').click();assert.ok(await page.getByText('Upcoming total',{exact:true}).isVisible());}
 await page.close();
 }}finally{await browser.close()}
});
