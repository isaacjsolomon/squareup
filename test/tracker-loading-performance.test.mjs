import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// Isolated, request-level regression tests. No live accounts, network or money writes.
const source = readFileSync(new URL('../functions/api/[[path]].js', import.meta.url), 'utf8');
const {onRequest} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const me = '11111111-1111-4111-8111-111111111111';
const friend = '22222222-2222-4222-8222-222222222222';
const outside = '33333333-3333-4333-8333-333333333333';
const legacy = '44444444-4444-4444-8444-444444444444';
const shared = '55555555-5555-4555-8555-555555555555';
const entryId = '66666666-6666-4666-8666-666666666666';
const hidden = '77777777-7777-4777-8777-777777777777';

function fixture({dueRecurring = false, snapshotRows = false, manyEntries = false} = {}) {
  const trackers = [
    {id:legacy,owner_id:me,name:'Legacy Owner',currency:'USD',created_at:'2026-01-01',backdrop:'ocean'},
    {id:shared,owner_id:outside,name:'Shared Trip',currency:'EUR',created_at:'2026-01-02',backdrop:'photo',backdrop_image:'private/tracker/photo.jpg'}
  ];
  // Owner lacks the legacy membership row; both people have shared memberships.
  const members = [
    {tracker_id:shared,user_id:me,name:'Alex',role:'editor'},
    {tracker_id:shared,user_id:friend,name:'Jordan',role:'editor'}
  ];
  if(snapshotRows){
    trackers.push({id:hidden,owner_id:outside,name:'Not accessible',currency:'USD'});
    members.push({tracker_id:hidden,user_id:outside,name:'Hidden member',role:'owner'});
  }
  const entries = snapshotRows ? [
    {id:entryId,tracker_id:shared,type:'debt',from_name:'Alex',to_name:'Jordan',amount:12,date_label:'2026-12-20',payment_status:'confirmed'},
    {id:outside,tracker_id:hidden,type:'debt',from_name:'Private',to_name:'Other',amount:999,date_label:'2026-12-20',payment_status:'confirmed'}
  ] : [];
  if(manyEntries)for(let i=0;i<105;i++)entries.push({id:'fixture-'+i,tracker_id:shared,type:'debt',from_name:'Alex',to_name:'Jordan',amount:1,date_label:'2026-12-20',payment_status:'confirmed'});
  const requests = [];
  let active = 0,maxActive = 0;
  const original = globalThis.fetch;
  globalThis.fetch = async (input, options={}) => {
    const url = new URL(input);
    if(url.pathname === '/auth/v1/user') return Response.json({
      id:me,email:'alex@example.test',user_metadata:{full_name:'Alex'}
    });
    assert.ok(url.pathname.startsWith('/rest/v1/'),'Unexpected backend call: '+url.pathname);
    const table = url.pathname.split('/').at(-1);
    const filters = url.searchParams;
    const method = options.method || 'GET';
    requests.push({table,method,filters:Object.fromEntries(filters)});
    active++;maxActive = Math.max(active,maxActive);
    // Gives truly concurrent requests time to overlap; verifies two-stage concurrency.
    await new Promise(resolve=>setTimeout(resolve,3));
    active--;
    let rows;
    if(table==='trackers') rows=trackers;
    else if(table==='tracker_members') rows=members;
    else if(table==='tracker_entries') {
      if(method==='POST'){
        const data=JSON.parse(options.body);
        entries.push({...data,id:entryId});
        rows=[entries.at(-1)];
      }else rows=entries;
    }
    else if(table==='squareup_tracker_permissions') rows=[];
    else if(table==='profiles') rows=snapshotRows?[{user_id:friend,display_name:'Jordan Updated'}]:[];
    else if(table==='squareup_tracker_settings') rows=[{require_expense_approval:false}];
    else if(table==='squareup_recurring_expenses'){
      if(method==='PATCH') rows=[{id:outside}];
      else rows=dueRecurring && (filters.get('tracker_id')==='eq.'+shared || filters.get('tracker_id')?.includes(shared))
        ? [{id:outside,tracker_id:shared,from_name:'Alex',to_name:'Jordan',amount:12,note:'Recurring lunch',created_by:me,frequency:'monthly',next_date:new Date().toISOString().slice(0,10),active:true}]
        : [];
    }
    else if(table==='squareup_notifications') rows=method==='POST'?[{id:outside}]:[];
    else assert.fail('Unexpected table: '+table);
    for(const [key,value] of filters.entries()){
      if (['tracker_id','owner_id','id','user_id','recurring_id','recurring_on'].includes(key)){
        if(value.startsWith('eq.'))rows=rows.filter(row=>String(row[key])===value.slice(3));
        if(value.startsWith('in.(')){
          const ids=value.slice(4,-1).split(',');
          rows=rows.filter(row=>ids.includes(String(row[key])));
        }
      }
    }
    const offset=Number(filters.get('offset')||0),limit=Number(filters.get('limit')||rows.length);
    return Response.json(rows.slice(offset,offset+limit));
  };
  return {
    requests,entries,get maxActive(){return maxActive},
    restore(){globalThis.fetch=original},
    async call(parts=['trackers'],query=''){
      return onRequest({
        request:new Request('https://doweo.app/api/'+parts.join('/')+query,{headers:{authorization:'Bearer fixture'}}),
        env:{SUPABASE_SERVICE_ROLE_KEY:'fixture-service-role'},
        params:{path:parts}
      });
    }
  };
}

test('tracker list includes owner fallback, membership roles, and accurate counts with paired reads',async()=>{
  const h=fixture();
  try{
    const result=await h.call();
    assert.equal(result.status,200);
    assert.deepEqual(await result.json(),[
      {id:legacy,name:'Legacy Owner',currency:'USD',role:'owner',memberCount:0},
      {id:shared,name:'Shared Trip',currency:'EUR',role:'editor',memberCount:2}
    ]);
    assert.equal(h.requests.filter(r=>r.table==='trackers').length,2);
    assert.equal(h.requests.filter(r=>r.table==='tracker_members').length,2);
    assert.ok(h.maxActive>=2,'independent tracker reads should overlap');
    assert.ok(h.requests.every(r=>r.method==='GET'),'gallery must not write database records');
  }finally{h.restore()}
});

test('tracker detail avoids redundant membership and whole-tracker refetches when no recurrence is due',async()=>{
  const h=fixture();
  try{
    const result=await h.call(['trackers',shared]);
    assert.equal(result.status,200);
    const data=await result.json();
    assert.equal(data.name,'Shared Trip');
    assert.equal(data.role,'editor');
    assert.equal(data.members.length,2);
    assert.equal(data.members[0].ledgerName,'Alex');
    assert.deepEqual(data.entries,[]);
    const count=table=>h.requests.filter(r=>r.table===table).length;
    assert.equal(count('trackers'),3,'member authorization + owner record + detail, without duplicate detail membership lookup');
    assert.equal(count('tracker_members'),3,'authorization + permissions + detail, no duplicated detail membership lookup');
    assert.equal(count('tracker_entries'),1,'empty recurring sync must not refetch the ledger');
    assert.equal(count('squareup_recurring_expenses'),1,'still performs the real recurring sync check');
    assert.equal(count('profiles'),1,'no duplicate profile fetch');
    assert.ok(h.requests.every(r=>r.method==='GET'));
  }finally{h.restore()}
});

test('legacy owner can still open a tracker without a membership row',async()=>{
  const h=fixture();
  try{
    const result=await h.call(['trackers',legacy]);
    assert.equal(result.status,200);
    const detail=await result.json();
    assert.equal(detail.role,'owner');
    assert.equal(detail.members.length,0);
  }finally{h.restore()}
});

test('tracker with a newly due recurring expense refreshes its detail and shows the new entry',async()=>{
  const h=fixture({dueRecurring:true});
  try{
    const result=await h.call(['trackers',shared]);
    assert.equal(result.status,200);
    const data=await result.json();
    assert.equal(data.entries.length,1);
    assert.equal(data.entries[0].note,'Recurring lunch');
    assert.equal(data.entries[0].amount,12);
    assert.equal(h.requests.filter(r=>r.table==='tracker_entries'&&r.method==='POST').length,1);
    assert.equal(h.requests.filter(r=>r.table==='squareup_recurring_expenses'&&r.method==='PATCH').length,1);
    assert.equal(h.requests.filter(r=>r.table==='tracker_entries'&&r.method==='GET'&&!r.filters.recurring_id).length,2,
      'only an actual new entry should cause a second full detail read');
  }finally{h.restore()}
});

test('opt-in tracker artwork metadata includes only preset and photo revision, without extra database reads',async()=>{
  const h=fixture();
  try{
    const result=await h.call(['trackers'],'?includeBackdrop=1');
    assert.equal(result.status,200);
    const rows=await result.json();
    assert.deepEqual(rows.map(row=>row.backdrop),[
      {preset:'ocean',photo:null},{preset:'photo',photo:'photo.jpg'}
    ]);
    assert.equal(h.requests.filter(r=>r.table==='trackers').length,2);
    assert.equal(h.requests.filter(r=>r.table==='tracker_members').length,2);
    assert.ok(h.requests.every(r=>r.method==='GET'));
  }finally{h.restore()}
});

test('batched snapshots check membership, include legacy owners, and never read an unauthorized ledger',async()=>{
 const h=fixture({snapshotRows:true});
 try{
  const result=await h.call(['tracker-snapshots'],'?ids='+[legacy,shared,hidden].join(','));
  assert.equal(result.status,200);
  const rows=await result.json();
  assert.deepEqual(rows.map(row=>row.id),[legacy,shared]);
  assert.deepEqual(rows[0].members,[]);
  assert.equal(rows[1].members.find(row=>row.id===friend).name,'Jordan Updated');
  assert.equal(rows[1].members.find(row=>row.id===friend).ledgerName,'Jordan');
  assert.equal(rows[1].entries.length,1);
  assert.equal(rows[1].entries[0].amount,12);
  const calls=h.requests.filter(r=>r.table==='tracker_entries');
  assert.equal(calls.length,1,'both authorized trackers use one ledger read');
  assert.ok(calls[0].filters.tracker_id.includes(shared));
  assert.ok(!calls[0].filters.tracker_id.includes(hidden));
  assert.ok(h.requests.every(r=>r.method==='GET'));
 }finally{h.restore()}
});
test('batched snapshots paginate rather than dropping expenses after the first page',async()=>{
 const h=fixture({snapshotRows:true,manyEntries:true});
 try{
  const result=await h.call(['tracker-snapshots'],'?ids='+shared);
  assert.equal(result.status,200);
  const rows=await result.json();
  assert.equal(rows[0].entries.length,106);
  assert.equal(h.requests.filter(r=>r.table==='tracker_entries').length,2);
 }finally{h.restore()}
});
test('batch with only inaccessible tracker does not read members or ledger details',async()=>{
 const h=fixture({snapshotRows:true});
 try{
  const result=await h.call(['tracker-snapshots'],'?ids='+hidden);
  assert.equal(result.status,200);
  assert.deepEqual(await result.json(),[]);
  assert.ok(!h.requests.some(r=>['tracker_entries','profiles','squareup_recurring_expenses'].includes(r.table)));
 }finally{h.restore()}
});
test('batch validates the bounded ID list before querying',async()=>{
 const h=fixture();
 try{
  const result=await h.call(['tracker-snapshots'],'?ids=invalid');
  assert.equal(result.status,400);
  assert.equal(h.requests.length,0);
 }finally{h.restore()}
});
test('batch still materializes a due recurring expense',async()=>{
 const h=fixture({dueRecurring:true});
 try{
  const result=await h.call(['tracker-snapshots'],'?ids='+shared);
  assert.equal(result.status,200);
  const rows=await result.json();
  assert.equal(rows[0].entries.length,1);
  assert.equal(rows[0].entries[0].amount,12);
  assert.equal(h.requests.filter(r=>r.table==='tracker_entries'&&r.method==='POST').length,1);
 }finally{h.restore()}
});
test('permissions endpoint does not fetch permissions individually for each member',async()=>{
 const h=fixture();
 try{
  const result=await h.call(['trackers',shared,'permissions']);
  assert.equal(result.status,200);
  const data=await result.json();
  assert.equal(data.members.length,2);
  assert.ok(data.members.every(row=>row.role==='editor'&&row.permissions.add_expenses));
  assert.equal(h.requests.filter(row=>row.table==='squareup_tracker_permissions').length,2,
    'one caller authorization and one batch for all members');
 }finally{h.restore()}
});

const personalHtml=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const roboticsSource=readFileSync(new URL('../robotics/app.js',import.meta.url),'utf8');
function pendingHarness(){
 const start=personalHtml.indexOf('async function mutate(path, method, body)');
 const end=personalHtml.indexOf('function applyDetail(',start);
 assert.ok(start>=0&&end>start);
 let resolve,reject,saves=0,paint=0,applied=0;
 const request=new Promise((good,bad)=>{resolve=good;reject=bad});
 const context={
  window:{dispatchEvent(){}},CustomEvent:class {},
  sessionUserId:me,currentUser:{id:me},current:{id:shared},$(){return {textContent:''}},
  api(){saves++;return request},applyDetail(){applied++},alert(){},loadTrackers(){},
  sqPaintPendingSharedEntry(){paint++}
 };
 runInNewContext(personalHtml.slice(start,end),context);
 return {context,resolve,reject,get saves(){return saves},get applied(){return applied},get paint(){return paint}};
}
test('pending expense preview is immediate, cannot double-submit and clears on failure',async()=>{
 const h=pendingHarness();
 const path='trackers/'+shared+'/entries',body={type:'debt',from:'Alex',to:'Jordan',amount:12};
 const pending=h.context.mutate(path,'POST',body);
 assert.equal(h.context.window.sqPendingSharedEntry.entry.amount,12);
 assert.equal(h.applied,0,'unsaved entry must not reach authoritative balances');
 assert.equal(await h.context.mutate(path,'POST',body),false);
 assert.equal(h.saves,1);
 h.reject(Error('Disconnected'));
 assert.equal(await pending,false);
 assert.equal(h.context.window.sqPendingSharedEntry,null);
 assert.equal(h.applied,0);
 assert.ok(h.paint>=2);
});
test('pending payment preview only installs authoritative data after save',async()=>{
 const h=pendingHarness();
 const pending=h.context.mutate('trackers/'+shared+'/entries','POST',{type:'payment',amount:10});
 assert.equal(h.applied,0);
 h.resolve({id:shared,entries:[{paymentStatus:'pending'}]});
 assert.equal(await pending,true);
 assert.equal(h.applied,1);
 assert.equal(h.context.window.sqPendingSharedEntry,null);
});
test('late save response cannot overwrite another tracker',async()=>{
 const h=pendingHarness();
 const pending=h.context.mutate('trackers/'+shared+'/entries','POST',{type:'debt',amount:10});
 h.context.current={id:legacy};
 h.resolve({id:shared,entries:[]});
 assert.equal(await pending,true);
 assert.equal(h.applied,0);
 assert.equal(h.context.window.sqPendingSharedEntry,null);
});
for(const [mode,source,begin,end,stub] of [
 ['personal',personalHtml,'var sqReadFlights=new Map();','async function apiRequest','apiRequest'],
 ['robotics',roboticsSource,'const roboticsReadFlights=new Map();','async function roboticsApiRequest','roboticsApiRequest']
]){
 test(mode+' deduplicates identical concurrent reads but not writes and returns independent data',async()=>{
  const start=source.indexOf(begin),stop=source.indexOf(end,start);
  assert.ok(start>=0&&stop>start);
  let calls=0,finish;
  const sharedRead=new Promise(resolve=>{finish=resolve});
  const context={currentUser:{id:me},session:{user:{id:me}},[stub](_path,method){calls++;return method==='GET'?sharedRead:Promise.resolve({id:entryId})}};
  runInNewContext(source.slice(start,stop),context);
  const first=context.api('trackers','GET'),second=context.api('trackers','GET');
  assert.equal(calls,1);
  finish({items:[1]});
  const a=await first,b=await second;
  a.items.push(2);
  assert.equal(b.items.length,1);
  await Promise.all([context.api('trackers','POST',{}),context.api('trackers','POST',{})]);
  assert.equal(calls,3);
 });
}
