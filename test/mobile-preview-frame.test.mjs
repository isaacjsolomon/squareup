import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../mobile-preview/index.html',import.meta.url),'utf8');
test('phone preview preserves real mobile iframe geometry and mode routes',()=>{
 assert.match(html,/<iframe[^>]+width="390" height="844"/);
 assert.match(html,/routes=\{personal:'\/',robotics:'\/robotics\/'\}/);
 assert.match(html,/frame.style.width=width\+'px'/);
 assert.match(html,/frame.style.transform='scale\('/);
 assert.doesNotMatch(html,/<iframe[^>]+sandbox/);
 const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.doesNotThrow(()=>new vm.Script(js));
});
