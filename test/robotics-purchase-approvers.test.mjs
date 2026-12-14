import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const api=readFileSync(new URL('../functions/api/[[path]].js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../robotics/app.js',import.meta.url),'utf8');
test('request approval is separate from administrative access',()=>{assert.match(api,/if\(!isPurchaseApprover\)/);assert.match(api,/String\(row.created_by\).toLowerCase\(\)===String\(me.id\).toLowerCase\(\)/);assert.match(api,/if\(kind!=='request'&&!can\(/);assert.match(ui,/kind==='request'\?canReviewPurchase\(r\):manage\(\)/);});
test('configuration is owner-only and validates current membership',()=>{const section=api.slice(api.indexOf('if(body.purchase_approver_ids!==undefined)'),api.indexOf('if(body.robotics_role_templates!==undefined)'));assert.match(section,/if\(!owner\|\|/);assert.match(section,/currentMembers/);assert.match(section,/ids.some\(x=>!eligible.has\(x\)\)/);assert.match(ui,/if\(team\?\.role!=='owner'\)return;/);});
test('approval uses a conditional status update and records decision actor',()=>{assert.match(api,/purchase_decision:\{by:me.id,status,at:/);assert.match(api,/filters:\{\.\.\.writeFilters,status:'eq.'\+row.status\},body:statusPatch/);assert.match(ui,/Requested by /);});
