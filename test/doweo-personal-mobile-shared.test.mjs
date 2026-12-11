import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=html.match(/<style id="dw-personal-mobile-shared-20261211">([\s\S]*?)<\/style>/)?.[1];
const js=html.match(/<script id="dw-personal-mobile-shared-dock-runtime">([\s\S]*?)<\/script>/)?.[1];
test('shared mobile palette and shell are scoped to signed-in Personal',()=>{
 assert.ok(css&&js);
 assert.ok(html.indexOf('dwPersonalMobileShared')<html.indexOf('dwApprovedMobileOverviewFinal'));
 assert.match(css,/@media\(max-width:900px\)/);
 assert.match(css,/body:not\(\.dw-robotics,\.sq-auth-guest,\.sq-auth-loading\)/);
 for(const page of ['#tracker-dashboard','#trackers-page','#analytics-page','#settings-page','#notifications-page','#friends-page','#dw-polls-page','#sq-bills-page','#sq-nextgen','#dw-chats','#sqev-view','#sq-mobile-more-sheet'])assert.ok(css.includes(page),page);
 assert.match(css,/--mc-panel:var\(--am-panel\)!important/);
 assert.doesNotThrow(()=>new Function(js));
});
test('all Personal routes share one dock and Cash Flow removes its duplicate',()=>{
 assert.match(css,/\.sq-mobile-nav\{[^}]*grid-template-columns:repeat\(5,minmax\(0,1fr\)\)!important/);
 assert.match(css,/#dw-chat-nav\{display:flex!important;grid-column:4!important/);
 assert.match(css,/button\.sq-add\{font-size:0!important;gap:0!important;background:transparent!important/);
 assert.match(css,/button\.sq-add \.sq-m-icon\{[^}]*width:48px!important[^}]*border-radius:50%!important/);
 assert.ok(html.includes("content.querySelector('.cf-nav')?.remove();"));
 assert.ok(!html.includes("if(nav)root.appendChild(nav);"));
 assert.match(css,/#dw-global-back\{bottom:calc\(78px \+ env\(safe-area-inset-bottom,0px\)\)!important/);
});
test('members shadow layout and finance sheet use shared theme',()=>{
 assert.ok(html.includes('.dw-member-glass-card{background:var(--am-panel,#192335)'));
 assert.ok(html.includes("root.style.setProperty('background','var(--am-bg,var(--mc-bg))','important')"));
 assert.match(css,/#dw-cf-mobile \.cf-cats \.cf-muted\{grid-column:1\/-1!important/);
});
