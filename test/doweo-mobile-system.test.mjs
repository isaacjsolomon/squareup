import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const personal=read('index.html'),robot=read('robotics/index.html'),app=read('robotics/app.js'),css=read('doweo-mobile-system.css');
test('shared mobile system loads before competing styles in both entry points',()=>{
 for(const html of [personal,robot]){
  const start=html.indexOf('href="/doweo-mobile-system.css');
  assert.ok(start>0);
  assert.ok(start<html.indexOf('<style'));
  assert.equal((html.match(/href="\/doweo-mobile-system\.css/g)||[]).length,1);
 }
 assert.ok(css.includes('@layer dwMobileSystem'));
 assert.ok(css.includes('--dm-touch:44px'));
 assert.ok(css.includes('env(safe-area-inset-bottom,0px)'));
});
test('allocation data cards preserve both actions on mobile',()=>{
 assert.match(css,/\.r-allocation-table tbody tr\{display:grid!important/);
 assert.match(css,/content:attr\(data-label\)/);
 assert.match(css,/\.r-allocation-row-actions\{display:grid!important/);
 assert.ok(app.includes('()=>editAllocation(r.d,1)'));
 assert.ok(app.includes('()=>editAllocation(r.d,-1)'));
});
test('inbox preserves safe routing and visible composer',()=>{
 assert.ok(app.includes("url.hash='chat'"));
 assert.ok(app.includes('moreSlot.append(switcher)'));
 assert.ok(personal.includes("roboticsChatEmbedded?'dw-robotics-chat-attach':'dw-mobile-chat-attach'"));
 assert.ok(personal.includes("String(current.id)!==String(input.dataset.dwTracker)"));
 assert.ok(css.includes('#tracker-chat-form,#dw-dm-form'));
 assert.ok(css.includes('pointer-events:none!important'));
});
test('mobile theme uses active palette and desktop-only legacy styles are isolated',()=>{
 assert.ok(css.includes('var(--am-panel,var(--personal-panel))'));
 assert.ok(css.includes('--dm-panel:var(--rp-panel)'));
 assert.ok(css.includes('--dm-panel:var(--cp-panel)'));
 assert.ok(css.includes('#sq-bills-page'));
 assert.ok(css.includes('@media(max-width:760px)'));
 assert.ok(css.includes('@media(max-width:900px)'));
});
