import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const style=html.match(/<style id="dw-approved-mobile-overview-final-20261211">([\s\S]*?)<\/style>/)?.[1];
const mobile=html.match(/<script id="dw-mobile-home-layered-script">([\s\S]*?)<\/script>/)?.[1];
test('approved mobile overview uses first priority scoped shell and no nested frame',()=>{
 assert.ok(style);
 assert.ok(html.indexOf('dwApprovedMobileOverviewFinal')<html.indexOf('dwApprovedPersonalMobile'));
 assert.match(style,/@media\(max-width:900px\)/);
 assert.match(style,/\.sq-tab-overview:not\(\[hidden\]\)/);
 assert.match(style,/\.wrap\{[^}]*padding:0!important[^}]*border:0!important/);
 assert.match(style,/#dw-mobile-home-layered\{[^}]*background:transparent!important/);
});
test('overview dock uses five destinations and a single circular add control',()=>{
 assert.match(style,/\.sq-mobile-nav\{[^}]*grid-template-columns:repeat\(5,minmax\(0,1fr\)\)!important/);
 assert.ok(html.includes('data-dw-mobile-section="expenses"'));assert.ok(html.includes('data-dw-mobile-section="bills"'));assert.ok(html.includes('class="dw-approved-legacy-dock" id="dw-chat-nav"'));
 assert.match(style,/button\.sq-add\{font-size:0!important;gap:0!important;background:transparent!important/);
 assert.match(style,/button\.sq-add \.sq-m-icon\{[^}]*width:48px!important[^}]*border-radius:50%!important/);
 assert.match(style,/#dw-global-back\{display:none!important\}/);
 assert.match(html,/<nav aria-label="Mobile navigation"[^>]*>[\s\S]*?Home<\/button>/);
});
test('My trackers and approved tracker actions retain the existing data handlers',()=>{
 assert.ok(mobile);
 assert.doesNotThrow(()=>new Function(mobile));
 assert.doesNotMatch(mobile,/dw-approved-today|paintApprovedToday/);
 assert.equal((mobile.match(/<section class="dw-mh-tracker-section"/g)||[]).length,1);
 assert.ok(mobile.includes('class="dw-approved-home-buttons"'));assert.ok(mobile.includes('data-mh-action="tb-new"'));assert.ok(mobile.includes('data-mh-action="nav-trackers"'));
 assert.ok(mobile.indexOf('<section class="dw-mh-tracker-section"')<mobile.indexOf('<section class="dw-approved-month"'));
 assert.match(style,/\.dw-mh-finance-panel>\.dw-mh-tracker-section\{order:2!important/);
 assert.match(mobile,/squareUpApi\('finance\/transactions'\)/);
});
