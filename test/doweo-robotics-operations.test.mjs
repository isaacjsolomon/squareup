import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../functions/api/robotics-operations.js',import.meta.url),'utf8');
const {cleanOperation,visibleOperation,calendarText,decodeResourceFile}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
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

test('resource upload validates size and extension and keeps bytes',()=>{
 const decoded=decodeResourceFile({name:'team-plan.pdf',base64:'YWJj'});assert.equal(decoded.name,'team-plan.pdf');assert.deepEqual([...decoded.bytes],[97,98,99]);
 assert.throws(()=>decodeResourceFile({name:'bad.html',base64:'YWJj'}));assert.throws(()=>decodeResourceFile({name:'empty.pdf',base64:''}));assert.throws(()=>decodeResourceFile({name:'bad.pdf',base64:'!'}));
 assert.throws(()=>decodeResourceFile({name:'large.pdf',base64:'A'.repeat(13981020)}));
 assert.equal(cleanOperation('resource',{file:{path:'foreign'}},new Set(),new Set()).file,undefined);
});


test('task timeline dates persist, remain optional, and reject backwards ranges',()=>{const clean=d=>cleanOperation('task',d,new Set(),new Set());assert.equal(clean({start:'2026-12-05',due:'2026-12-07'}).start,'2026-12-05');assert.equal(clean({due:'2026-12-07'}).start,'');assert.equal(clean({start:'2026-12-05'}).due,'');assert.throws(()=>clean({start:'2026-12-08',due:'2026-12-07'}),/Start date/)});

test('resources retain folder and allowed department metadata without accepting forged versions',()=>{const clean=cleanOperation('resource',{folder:'  Design documents  ',department:'Mechanics',url:'https://example.com/design',versions:[{path:'fake'}]},new Set(),new Set(['Mechanics']));assert.equal(clean.folder,'Design documents');assert.equal(clean.department,'Mechanics');assert.equal(clean.versions,undefined);assert.equal(cleanOperation('resource',{department:'Other team'},new Set(),new Set()).department,'')});

test('meeting and competition preparation sanitize member references and attendance minutes',()=>{const members=new Set(['member']),depts=new Set(['Build']);const m=cleanOperation('meeting',{date:'2026-12-05',department:'Build',attendance:[{member:'member',status:'present',minutes:9999},{member:'foreign',status:'present',minutes:20}]},members,depts);assert.equal(m.attendance.length,1);assert.equal(m.attendance[0].minutes,1440);const p=cleanOperation('competition_prep',{checklist:[{text:'Pack tools',category:'Packing',assignee:'foreign',done:true}]},members,depts);assert.equal(p.checklist[0].assignee,'');assert.equal(p.checklist[0].done,true)});
