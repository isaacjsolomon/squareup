import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
const read=p=>readFileSync(p,'utf8');
const html=read('index.html'), robotics=read('robotics/index.html'), flow=read('.github/workflows/deploy-doweo-pages.yml');
const retired=['doweo-desktop-polish.css','doweo-desktop-standalone.js','doweo-first-run.css','doweo-first-run.js','doweo-home-add-menu.css','doweo-home-add-menu.js','doweo-mobile-home-navy-cards.css','doweo-split-bill-modal.css','doweo-split-bill-modal.js','doweo-tracker-header.css','doweo-tracker-header.js','robotics/app-dark.css','robotics/landing.js'];
test('retired implementations are removed; actual desktop, mobile and Robotics controllers remain packaged',()=>{
 for(const name of retired){
  assert.equal(existsSync(name),false,name);
  for(const source of [html,robotics,flow])assert.ok(!source.includes(name),name);
 }
 assert.match(html,/<script id="dw-desktop-workspace-controller-v8">/);
 assert.match(html,/window\.dwOpenExpenseTool=quick/);
 assert.match(read('doweo-workspace-lab.js'),/dw-welcome-tour/);
 assert.match(robotics,/robotics\/dark-theme\.css/);
 assert.match(flow,/scripts\/build-desktop-responsive\.py/);
 assert.match(flow,/test\/responsive-desktop-personal-browser\.test\.mjs/);
 assert.match(flow,/test\/responsive-desktop-robotics-browser\.test\.mjs/);
});
test('active backdrop, chat and payment-link dependencies are included',()=>{
 assert.match(html,/<script defer src="\/doweo-backdrop-images\.js\?v=/);
 assert.match(html,/window\.DoWeoBackdropImages\.prepareBackdrop/);
 assert.match(flow,/\bdoweo-mobile-chat-mockup\.js\b/);
 assert.match(read('doweo-localize-ui.js'),/doweo-mobile-chat-mockup\.js/);
 assert.match(read('functions/api/finance-plus/[[path]].js'),/\/pay\/\?token=/);
 assert.match(flow,/cp -R [^\n]*\bpay\b/);
 assert.match(read('pay/index.html'),/\/api\/payment-preview\//);
 assert.match(html,/name: String\(m\.ledgerName \|\| m\.name/);
 assert.match(html,/displayName: String\(m\.name \|\| m\.ledgerName/);
});
test('compiled styles omit impossible legacy media branches without losing the physical-width renderer', {skip:!existsSync(resolve('.pages-output/index.html'))},()=>{
 const path=resolve('.pages-output/index.html'), release=read(path).match(/doweo-responsive-desktop\.([a-f0-9]{40})\.css/)[1];
 assert.ok(existsSync(resolve('.pages-output',`doweo-responsive-desktop.${release}.css`)));
 for(const file of ['styles.css','robotics/app.css','robotics/dark-theme.css','doweo-mobile-system.css']){
  const original=read(file), packaged=read(resolve('.pages-output',file));
  assert.ok(packaged.length<original.length,file+' should omit unreachable blocks');
  assert.doesNotMatch(packaged,/@media\s*\(max-width:\s*(?:[0-6]\d\d|7[0-5]\d|760)px\)\s*and\s*\(min-width:761px\)\s*\{/);
 }
});
