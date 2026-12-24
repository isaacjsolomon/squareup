import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const trips=readFileSync(new URL('../doweo-trips-activity.js',import.meta.url),'utf8');
const navCss=readFileSync(new URL('../doweo-trackers-tabs.css',import.meta.url),'utf8');
const menu=readFileSync(new URL('../doweo-home-add-menu.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../doweo-home-add-menu.css',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const reference=readFileSync(new URL('../doweo-directory-reference.js',import.meta.url),'utf8');

test('restored directory section switcher keeps independent native workspace navigation',()=>{
 assert.doesNotThrow(()=>new Script(trips));
 assert.doesNotThrow(()=>new Script(menu));
 assert.doesNotMatch(trips,/dw-trackers-workspace-host|dataset\.inlineWorkspaces|host\.append\(hub\)/);
 assert.doesNotMatch(menu,/retiredNavSelector|removeRetiredNav/);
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

test('the Overview dropdown retains original expense, receipt, and split flows',()=>{
 assert.match(menu,/old\.cloneNode\(true\)/);
 for(const id of ['quick-expense','quick-receipt','quick-split'])assert.match(menu,new RegExp(id));
 assert.match(menu,/dwOpenExpenseTool/);
 assert.match(menu,/aria-expanded/);
 assert.match(menu,/Escape/);
 assert.match(css,/@media\(min-width:901px\)/);
 assert.match(css,/@media\(max-width:900px\)/);
});
