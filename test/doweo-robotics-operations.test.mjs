import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../functions/api/robotics-operations.js',import.meta.url),'utf8');
const {cleanOperation,visibleOperation,calendarText}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('operations sanitization rejects non-HTTPS links and foreign assignments',()=>{
 assert.throws(()=>cleanOperation('resource',{url:'javascript:alert(1)'},new Set(),new Set()));
 assert.equal(cleanOperation('task',{assignee:'foreign',department:'foreign',status:'bad'},new Set(),new Set()).assignee,'');
 assert.equal(cleanOperation('campaign',{goal:-10,raised:50},new Set(),new Set()).goal,0);
});
test('scheduled and department announcements are scoped',()=>{
 const row={kind:'announcement',data:{department:'Operations',publish_at:'2099-01-01T00:00:00Z'}};
 assert.equal(visibleOperation(row,false,new Set(['Operations']),Date.parse('2026-12-04')),false);
 assert.equal(visibleOperation(row,false,new Set(),Date.parse('2100-01-01')),false);
 assert.equal(visibleOperation(row,true,new Set()),true);
});
test('calendar escapes content and excludes private descriptions',()=>{
 const ics=calendarText([{id:'test',title:'Meeting\nLOCATION:fake',description:'private',starts_at:'2026-12-04T00:00:00Z',ends_at:'2026-12-05T00:00:00Z',robotics_options:{all_day:true,ftc_key:'2026:TEST'}}]);
 assert.match(ics,/DTSTART;VALUE=DATE:20261204/);assert.match(ics,/SUMMARY:Meeting\\nLOCATION:fake/);assert.ok(!ics.includes('private'));
});

test('task details retain checklist, attachment links and custom stage IDs without accepting spoofed comments',()=>{
 const stage='11111111-1111-4111-8111-111111111111';
 const task=cleanOperation('task',{stage,status:'doing',checklist:[{text:'Review',done:true},{text:'',done:false}],attachments:[{name:'Plan',url:'https://example.com/plan'}],comments:[{author_id:'fake'}]},new Set(),new Set());
 assert.equal(task.stage,stage);assert.deepEqual(task.checklist,[{text:'Review',done:true}]);assert.equal(task.attachments[0].url,'https://example.com/plan');assert.equal(task.comments,undefined);
 assert.throws(()=>cleanOperation('task',{attachments:[{url:'javascript:alert(1)'}]},new Set(),new Set()));
});
