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


test('sponsor automation reuses stable task IDs, cancels open work and reopens follow-ups',async()=>{
 const {webcrypto}=await import('node:crypto');
 const source=readFileSync(new URL('../functions/api/[[path]].js',import.meta.url),'utf8');
 const start=source.indexOf('async function syncSponsorTasks('),end=source.indexOf('async function sponsorTaskResult(',start);
 assert.ok(start>=0&&end>start);
 const tasks=new Map(),member='11111111-1111-4111-8111-111111111111';
 const db=async(table,q)=>{
  if(table==='trackers')return [{owner_id:member}];
  if(table==='tracker_members')return [{user_id:member}];
  assert.equal(table,'doweo_robotics_operations');
  const id=q.filters?.id?.slice(3)||q.body?.id;
  if(q.method==='POST'){assert.ok(!tasks.has(id));const row={...q.body,updated_at:'created'};tasks.set(id,row);return [row];}
  if(q.method==='PATCH'){const prior=tasks.get(id);if(!prior||q.filters.updated_at!=='eq.'+prior.updated_at)return [];const row={...prior,...q.body};tasks.set(id,row);return [row];}
  return tasks.has(id)?[tasks.get(id)]:[];
 };
 const sync=new Function('db','me','crypto',source.slice(start,end)+';return syncSponsorTasks;')(db,{id:member},webcrypto);
 const sponsor={id:'22222222-2222-4222-8222-222222222222',kind:'funding',tracker_id:'33333333-3333-4333-8333-333333333333',status:'potential',title:'Example',funding_meta:{followUp:'2027-01-01',automation:{followup:true,assignee:member,benefits:['logo','thanks']}}};
 const open=()=>[...tasks.values()].filter(t=>t.data.status!=='done');
 await sync(sponsor);await sync(sponsor);assert.equal(tasks.size,1);assert.equal(open()[0].data.assignee,member);
 const confirmed={...sponsor,status:'received'};await sync(confirmed,sponsor);await sync(confirmed,sponsor);assert.equal(tasks.size,3);assert.equal(open().length,2);
 const closed={...confirmed,status:'rejected'};await sync(closed,confirmed);assert.equal(open().length,0);
 await sync(sponsor,closed);assert.equal(open().length,1);
 const task=open()[0];task.data.status='done';task.data.sponsor_cancelled=false;
 await sync(sponsor,sponsor);assert.equal(open().length,0);
 await sync({...sponsor,funding_meta:{...sponsor.funding_meta,followUp:'2027-02-01'}},sponsor);assert.equal(open().length,1);
 assert.equal(tasks.size,3);
});

test('document folders move descendants without modifying files or versions, reject unsafe deletes and cycles',async()=>{
 const {planDocumentFolder}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const rows=[{id:'1',title:'A',data:{folder:'A',is_folder:true}},{id:'2',title:'Receipt',data:{folder:'A/Sub',file:{path:'unchanged'},versions:[{path:'old'}]}},{id:'3',title:'B',data:{folder:'B',is_folder:true}}];
 const result=planDocumentFolder(rows,'A','B/A','rename');
 assert.equal(result.updates[1].data.folder,'B/A/Sub');
 assert.deepEqual(result.updates[1].data.file,rows[1].data.file);
 assert.deepEqual(result.updates[1].data.versions,rows[1].data.versions);
 assert.throws(()=>planDocumentFolder(rows,'A','A/Sub/A','rename'));
 assert.throws(()=>planDocumentFolder(rows,'A','B','rename'));
 assert.throws(()=>planDocumentFolder(rows,'A','','delete'));
 assert.equal(planDocumentFolder(rows,'B','','delete').remove.length,1);
});


test('retired inventory operations and history cannot be accessed', async()=>{
 assert.throws(()=>cleanOperation('inventory',{quantity:1},new Set(),new Set()),/Unsupported record/);
 for(const manager of [true,false]){
  assert.equal(visibleOperation({kind:'inventory',data:{}},manager,new Set()),false);
  assert.equal(visibleOperation({kind:'activity',data:{entity:'inventory'}},manager,new Set()),false);
  assert.equal(visibleOperation({kind:'activity',data:{entity:'purchase'}},manager,new Set()),true);
 }
 const app=readFileSync(new URL('../robotics/app.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../robotics/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(app,/openFinanceInventory|appendFinanceInventory|inventoryPanel|inventoryForm|Add to inventory|Inventory & equipment/i);
 assert.doesNotMatch(html,/r-finance-inventory/);
 const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const user='11111111-1111-4111-8111-111111111111',tracker='22222222-2222-4222-8222-222222222222';
 const originalFetch=globalThis.fetch;
 globalThis.fetch=async(url)=>{
  const path=new URL(url).pathname;
  if(path==='/auth/v1/user')return Response.json({id:user});
  if(path==='/rest/v1/trackers')return Response.json([{id:tracker,owner_id:user,name:'FTC #1 · Team · 2026–27'}]);
  throw Error('Unexpected database access: '+path);
 };
 try{
  for(const method of ['GET','POST','PATCH','DELETE']){
   const res=await onRequest({request:new Request('https://doweo.app/api/robotics-operations?tracker_id='+tracker+'&kind=inventory',{method,headers:{Authorization:'Bearer test'},...(method==='GET'?{}:{body:'{}'})}),env:{SUPABASE_SERVICE_ROLE_KEY:'test'}});
   assert.equal(res.status,400);assert.equal((await res.json()).error,'Unknown section');
  }
 }finally{globalThis.fetch=originalFetch;}
});


test('sponsor appearance accepts only supported colors and styles',()=>{
 const api=readFileSync(new URL('../functions/api/[[path]].js',import.meta.url),'utf8');
 const start=api.indexOf('  function fundingMeta(raw){'),end=api.indexOf('  async function syncSponsorTasks(',start);
 const sanitize=new Function('clean','validDate','closureReasons','uuid',api.slice(start,end)+';return fundingMeta')((v,max)=>String(v).slice(0,max),()=>true,[],/./);
 assert.deepEqual(sanitize({appearance:{color:'purple',style:'solid'}}).appearance,{color:'purple',style:'solid'});
 assert.equal(sanitize({appearance:{color:'url(bad)',style:'glass'}}),null);
 assert.equal(sanitize({appearance:{color:'teal',style:'unknown'}}),null);
 assert.equal(sanitize({}).appearance,undefined);
});
