import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const trips=readFileSync(new URL('../doweo-trips-activity.js',import.meta.url),'utf8');
const navCss=readFileSync(new URL('../doweo-trackers-tabs.css',import.meta.url),'utf8');
const phone=readFileSync(new URL('../doweo-responsive-desktop.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const reference=readFileSync(new URL('../doweo-directory-reference.js',import.meta.url),'utf8');

test('restored directory section switcher keeps independent native workspace navigation',()=>{
 assert.doesNotThrow(()=>new Script(trips));
 assert.doesNotThrow(()=>new Script(phone));
 assert.doesNotMatch(trips,/dw-trackers-workspace-host|dataset\.inlineWorkspaces|host\.append\(hub\)/);
 assert.doesNotMatch(reference,/retiredNavSelector|removeRetiredNav/);
 assert.match(navCss,/nav\.dw-section-tabs\[aria-label="Tracker sections"\]/);
 assert.match(navCss,/@layer dwDirectoryReference/);
 assert.match(html,/data-dw-section="trackers"/);
 assert.match(html,/data-dw-section="trip"/);
 assert.match(html,/data-dw-section="home"/);
 assert.match(html,/doweo-directory-reference\.js/);
 assert.doesNotThrow(()=>new Script(reference));
 assert.match(reference,/householdDirectory/);
 assert.match(reference,/addCreateTile/);
});

test('current Overview and native Create retain the real expense, receipt, and split flows',()=>{
 assert.match(html,/window\.dwOpenExpenseTool=quick/);
 for(const id of ['quick-expense','quick-receipt','quick-split']){
  assert.ok(html.includes(id),id);
  assert.ok(phone.includes(id),id);
 }
 assert.match(phone,/dw-phone-create-dialog/);
 assert.match(html,/split-save/);
});
