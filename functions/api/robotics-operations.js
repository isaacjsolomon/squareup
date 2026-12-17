const BASE='https://pajrdqarszbnrlstoyly.supabase.co';
const TABLE='doweo_robotics_operations';
const RESOURCE_BUCKET='robotics-resources',RESOURCE_MAX=10485760;
export function decodeResourceFile(raw){
 if(!raw||typeof raw.name!=='string'||typeof raw.base64!=='string')throw Error('Invalid file');
 const name=raw.name.replace(/[\x00-\x1f\x7f/\\]/g,'_').trim().slice(0,200);
 if(!/\.(pdf|docx?|xlsx?|pptx?|txt|csv|png|jpe?g|webp|zip|stl|step|stp|3mf|dxf|obj|json|java|py|md)$/i.test(name))throw Error('Unsupported file type');
 if(!raw.base64.length||raw.base64.length>Math.ceil(RESOURCE_MAX/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(raw.base64))throw Error('Invalid file or file exceeds 10 MB');
 let decoded;try{decoded=atob(raw.base64)}catch{throw Error('Invalid file')}
 if(!decoded.length||decoded.length>RESOURCE_MAX)throw Error('File exceeds 10 MB');
 return {name,bytes:Uint8Array.from(decoded,c=>c.charCodeAt(0))};
}
const validResourcePath=(id,path)=>typeof path==='string'&&path.startsWith(id+'/')&&uuid(path.slice(id.length+1));
const kinds=new Set(['task','campaign','correspondence','announcement','resource','archive','meeting','competition_prep','inventory','activity']);
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const text=(v,n=2000)=>String(v??'').trim().slice(0,n);
const number=v=>Math.max(0,Math.min(1e9,Number(v)||0));
const choice=(v,options,fallback)=>options.includes(v)?v:fallback;
const day=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'')&&Number.isFinite(Date.parse(v))?v:'';
const iso=v=>v&&Number.isFinite(Date.parse(v))?new Date(v).toISOString():'';
const https=v=>{if(!v)return '';const u=new URL(v);if(u.protocol!=='https:'||u.username||u.password)throw Error('Use a valid HTTPS link');return u.href.slice(0,1000)};
const response=(v,s=200)=>Response.json(v,{status:s,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const digest=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v))),b=>b.toString(16).padStart(2,'0')).join('');
const recordKinds=['task','campaign','correspondence','announcement','resource','archive'];

const folderContains=(path,root)=>path===root||path.startsWith(root+'/');
function validFolderPath(path,allowRoot=false){return typeof path==='string'&&(allowRoot&&path===''||path.length>0&&path.length<=80&&path.split('/').every(p=>p&&p===p.trim()&&p!=='.'&&p!=='..'&&!/[\x00-\x1f\x7f\\]/.test(p)))}
export function planDocumentFolder(rows,source,destination,action){
 if(!validFolderPath(source)||!['rename','delete'].includes(action))throw Error('Invalid folder action');
 const affected=rows.filter(r=>folderContains(String(r.data?.folder||''),source));
 if(!affected.length)throw Error('Folder no longer exists. Refresh and try again.');
 if(action==='delete'){
  if(affected.some(r=>!r.data?.is_folder||r.data.folder!==source))throw Error('Move all files and subfolders out before deleting this folder.');
  return {remove:affected,updates:[]};
 }
 if(!validFolderPath(destination))throw Error('Invalid destination folder');
 if(source===destination)return {remove:[],updates:[]};
 if(destination.toLowerCase().startsWith(source.toLowerCase()+'/'))throw Error('A folder cannot be moved inside itself.');
 const outside=rows.filter(r=>!affected.includes(r));
 if(outside.some(r=>folderContains(String(r.data?.folder||'').toLowerCase(),destination.toLowerCase())))throw Error('A folder with this name already exists.');
 const parent=destination.includes('/')?destination.slice(0,destination.lastIndexOf('/')):'';
 if(parent&&!outside.some(r=>folderContains(String(r.data?.folder||''),parent)))throw Error('Destination folder no longer exists.');
 const updates=affected.map(r=>{const folder=destination+String(r.data.folder).slice(source.length);if(!validFolderPath(folder))throw Error('The new folder path exceeds 80 characters or is invalid.');return {row:r,title:r.data.is_folder?folder.split('/').at(-1):r.title,data:{...r.data,folder}}});
 return {remove:[],updates};
}

export function cleanOperation(kind,raw,memberIds,deptNames){
 const d=raw&&typeof raw==='object'?raw:{},desc=text(d.notes,4000),assignee=memberIds.has(d.assignee)?d.assignee:'',department=deptNames.has(d.department)?d.department:'';
 switch(kind){
 case 'task':{const start=day(d.start),due=day(d.due);if(start&&due&&start>due)throw Error('Start date must be on or before the due date.');return {notes:desc,assignee,department,start,due,priority:choice(d.priority,['low','normal','high'],'normal'),status:choice(d.status,['todo','doing','done'],'todo'),dependency:uuid(d.dependency)?d.dependency:'',stage:uuid(d.stage)?d.stage:'',checklist:(Array.isArray(d.checklist)?d.checklist:[]).slice(0,50).map(x=>({text:text(x?.text,240),done:x?.done===true})).filter(x=>x.text),attachments:(Array.isArray(d.attachments)?d.attachments:[]).slice(0,20).map(x=>({name:text(x?.name,160),url:https(x?.url)})).filter(x=>x.url)};}
 case 'meeting':{const when=day(d.date);if(!when)throw Error('Choose a meeting date');return {notes:desc,date:when,department,attendance:(Array.isArray(d.attendance)?d.attendance:[]).filter(x=>memberIds.has(x?.member)).slice(0,500).filter((x,i,a)=>a.findIndex(y=>y.member===x.member)===i).map(x=>({member:x.member,status:choice(x.status,['present','absent','excused'],'absent'),minutes:x.status==='present'?Math.min(1440,Math.round(number(x.minutes))):0}))};}
 case 'competition_prep':return {notes:desc,date:day(d.date),location:text(d.location,240),goals:text(d.goals,2000),checklist:(Array.isArray(d.checklist)?d.checklist:[]).slice(0,100).map(x=>({text:text(x?.text,240),category:choice(x?.category,['Packing','Judging','Robot','Logistics'],'Logistics'),assignee:memberIds.has(x?.assignee)?x.assignee:'',done:x?.done===true})).filter(x=>x.text)};
 case 'campaign':return {notes:desc,goal:number(d.goal),raised:number(d.raised),due:day(d.due),status:choice(d.status,['active','completed','paused'],'active'),url:https(d.url)};
 case 'correspondence':return {notes:desc,organization:text(d.organization,160),assignee,status:choice(d.status,['open','waiting','closed'],'open'),due:day(d.due),category:choice(d.category,['sponsor','supplier','outreach','other'],'other')};
 case 'announcement':return {notes:desc,department,pinned:d.pinned===true,publish_at:iso(d.publish_at)};
 case 'inventory':{const quantity=Number(d.quantity),minimum=Number(d.minimum??0),unit_cost=Number(d.unit_cost??0);if(!Number.isSafeInteger(quantity)||quantity<0||quantity>1000000||!Number.isSafeInteger(minimum)||minimum<0||minimum>1000000||!Number.isFinite(unit_cost)||unit_cost<0||unit_cost>1e8)throw Error('Enter valid stock quantities and unit cost');return {notes:desc,department,quantity,minimum,unit_cost:Math.round(unit_cost*100)/100,location:text(d.location,160),category:choice(d.category,['parts','tools','electronics','consumables','other'],'other'),source_id:uuid(d.source_id)?d.source_id:''};}
 case 'resource':if(d.folder!==undefined&&!(typeof d.folder==='string'&&validFolderPath(d.folder.trim(),true)))throw Error('Invalid folder path');return {notes:desc,url:https(d.url),category:choice(d.category,['sponsorship','finance','engineering','receipts','outreach','policies','other'],'other'),folder:text(d.folder,80),department,...(d.is_folder===true?{is_folder:true}:{})};
 default:throw Error('Unsupported record');
 }
}
export function visibleOperation(row,manager,departments,now=Date.now()){
 if(row.kind!=='announcement'||manager)return true;
 const d=row.data||{};return (!d.publish_at||Date.parse(d.publish_at)<=now)&&(!d.department||departments.has(d.department));
}
export function calendarText(events){
 const esc=v=>String(v??'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const stamp=v=>new Date(v).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DoWeo//Robotics Calendar//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const r of events){if(!Number.isFinite(Date.parse(r.starts_at))||!Number.isFinite(Date.parse(r.ends_at)))continue;
 const o=r.robotics_options||{},all=o.all_day&&o.ftc_key;
 lines.push('BEGIN:VEVENT','UID:'+r.id+'@doweo.app','DTSTAMP:'+stamp(r.updated_at||r.created_at||Date.now()),all?'DTSTART;VALUE=DATE:'+r.starts_at.slice(0,10).replace(/-/g,''):'DTSTART:'+stamp(r.starts_at),all?'DTEND;VALUE=DATE:'+r.ends_at.slice(0,10).replace(/-/g,''):'DTEND:'+stamp(r.ends_at),'SUMMARY:'+esc(r.title),'END:VEVENT');}
 return [...lines,'END:VCALENDAR',''].join('\r\n');
}
export async function onRequest({request,env}){
 const key=env.SUPABASE_SERVICE_ROLE_KEY;if(!key)return response({error:'Not configured'},503);
 const u=new URL(request.url),m=request.method;
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==u.origin)return response({error:'Origin not allowed'},403);
 const db=async(table,filters={},method='GET',body)=>{const q=new URL(BASE+'/rest/v1/'+table);for(const [k,v] of Object.entries(filters))q.searchParams.set(k,v);const r=await fetch(q,{method,headers:{apikey:key,authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});if(!r.ok)throw Error('Database request failed');return r.json()};
 const membership=async(id,user)=>{if(!uuid(id)||!uuid(user))return null;const tracker=(await db('trackers',{id:'eq.'+id,select:'id,name,owner_id,budget_amount,currency',limit:1}))[0];if(!tracker||!/^(FTC|FRC|FLL) #\d+ · .+ · \d{4}–\d{2}$/.test(tracker.name))return null;
 const owner=tracker.owner_id===user,member=owner?null:(await db('tracker_members',{tracker_id:'eq.'+id,user_id:'eq.'+user,select:'role',limit:1}))[0];if(!owner&&!member)return null;
 const saved=owner?null:(await db('squareup_tracker_permissions',{tracker_id:'eq.'+id,user_id:'eq.'+user,select:'add_expenses,change_settings',limit:1}))[0];
 return {tracker,owner,manage:owner||saved?.change_settings===true,edit:owner||saved?.change_settings===true||(typeof saved?.add_expenses==='boolean'?saved.add_expenses:member?.role==='editor')};};
 const storageHeaders={apikey:key,authorization:'Bearer '+key};
 const storagePath=path=>BASE+'/storage/v1/object/'+RESOURCE_BUCKET+'/'+path;
 const removeFile=async(id,file)=>{if(!validResourcePath(id,file?.path))return;try{await fetch(BASE+'/storage/v1/object/'+RESOURCE_BUCKET,{method:'DELETE',headers:{...storageHeaders,'Content-Type':'application/json'},body:JSON.stringify({prefixes:[file.path]})})}catch{}};
 const rowsFor=(id,kind)=>db(TABLE,{tracker_id:'eq.'+id,kind:'eq.'+kind,order:'created_at.desc',limit:500});
 const membersFor=id=>db('tracker_members',{tracker_id:'eq.'+id,select:'user_id',limit:1000});
 const deptsFor=id=>db('doweo_robotics_records',{tracker_id:'eq.'+id,kind:'eq.department',select:'id,title,funding_meta',limit:500});
 try{
 if(m==='GET'&&u.searchParams.has('feed')){
  const token=u.searchParams.get('feed')||'';if(!/^[0-9a-f]{64}$/.test(token))return response({error:'Invalid feed'},404);
  const row=(await db(TABLE,{kind:'eq.calendar','data->>token_hash':'eq.'+await digest(token),limit:1}))[0];if(!row||!await membership(row.tracker_id,row.created_by))return response({error:'Feed revoked'},404);
  const events=await db('squareup_events',{tracker_id:'eq.'+row.tracker_id,select:'id,title,starts_at,ends_at,updated_at,created_at,robotics_options',order:'starts_at.asc',limit:1000});
  return new Response(calendarText(events),{headers:{'Content-Type':'text/calendar; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}});
 }
 const authorization=request.headers.get('Authorization')||'';if(!authorization.startsWith('Bearer '))return response({error:'Sign in required'},401);
 let auth;try{auth=await fetch(BASE+'/auth/v1/user',{headers:{apikey:key,authorization}})}catch{return response({error:'Authentication service temporarily unavailable. Please try again.'},503)}
 if(!auth.ok){if(auth.status===401||auth.status===403)return response({error:'Session expired',code:'AUTH_SESSION_INVALID'},401);return response({error:'Authentication service temporarily unavailable. Please try again.'},503)}const me=await auth.json();
 const body=['POST','PATCH','DELETE'].includes(m)?await request.json().catch(()=>({})):{};const id=u.searchParams.get('tracker_id')||body.tracker_id,kind=u.searchParams.get('kind')||body.kind;
 const access=await membership(id,me.id);if(!access)return response({error:'Access denied'},403);


 if(kind==='workspace'){
  if(m!=='GET')return response({error:'Method not allowed'},405);
  const today=new Date().toISOString().slice(0,10),week=new Date(Date.now()+7*86400000).toISOString().slice(0,10),now=Date.now();
  const [allTasks,allAnnouncements,depts,events]=await Promise.all([rowsFor(id,'task'),rowsFor(id,'announcement'),deptsFor(id),db('squareup_events',{tracker_id:'eq.'+id,select:'id,title,starts_at,ends_at,robotics_options',order:'starts_at.asc',limit:1000})]);
  const myDepts=new Set(depts.filter(x=>(x.funding_meta?.member_ids||[]).includes(me.id)).map(x=>x.title));
  const tasks=allTasks.filter(r=>r.data?.assignee===me.id),announcements=allAnnouncements.filter(r=>visibleOperation(r,false,myDepts,now)).slice(0,20),upcoming=events.filter(r=>Date.parse(r.ends_at)>=now).slice(0,20),alerts=[];
  const addAlert=(key,title,detail,route)=>alerts.push({key,title,detail,route});
  for(const r of tasks.filter(r=>r.data?.status!=='done')){const due=r.data?.due||'';addAlert('task:'+r.id+':'+(r.data?.assignee||'')+':'+due,r.title,due?(due<today?'Overdue · ':due<=week?'Due soon · ':'Assigned · ')+due:'Assigned to you','tasks')}
  for(const r of upcoming.filter(r=>r.starts_at.slice(0,10)<=week&&(r.robotics_options?.category==='competition'||r.robotics_options?.ftc_key)))addAlert('event:'+r.id+':'+r.starts_at,r.title,'Upcoming competition · '+r.starts_at.slice(0,10),'events');
  for(const r of announcements.filter(r=>Date.parse(r.updated_at||r.created_at)>=now-14*86400000))addAlert('announcement:'+r.id+':'+(r.updated_at||r.created_at),r.title,'Team announcement'+(r.data?.department?' · '+r.data.department:''),'announcements');
  if(access.manage){const ledger=await db('doweo_robotics_records',{tracker_id:'eq.'+id,select:'id,kind,title,status,funding_meta,date',limit:1000});for(const r of ledger){if(['request','reimbursement'].includes(r.kind)&&r.status==='pending')addAlert('approval:'+r.id,r.title,'Awaiting approval',r.kind==='request'?'approvals':'reimbursements');if(r.kind==='funding'&&!['received','rejected'].includes(r.status)&&r.funding_meta?.followUp&&r.funding_meta.followUp<=week&&!allTasks.some(t=>t.data?.sponsor_source?.id===r.id&&t.data?.sponsor_source?.key==='followup'&&t.data?.due===r.funding_meta.followUp&&(t.data?.assignee===me.id||t.data?.status==='done')))addAlert('sponsor:'+r.id+':'+r.funding_meta.followUp,r.title,'Sponsor follow-up · '+r.funding_meta.followUp,'sponsors');if(r.kind==='funding'&&!['received','rejected'].includes(r.status)&&r.funding_meta?.type==='grant'&&r.funding_meta?.deadline&&r.funding_meta.deadline<=week)addAlert('grant:'+r.id+':'+r.funding_meta.deadline,r.title,'Grant deadline · '+r.funding_meta.deadline,'sponsors');if(r.kind==='funding'&&r.status==='received'&&r.funding_meta?.renewalDate&&r.funding_meta.renewalDate<=week)addAlert('renewal:'+r.id+':'+r.funding_meta.renewalDate,r.title,'Sponsor renewal · '+r.funding_meta.renewalDate,'sponsors');if(r.kind==='funding'&&r.status==='rejected'&&r.funding_meta?.closure?.revisit&&r.funding_meta.closure.revisit<=week)addAlert('revisit:'+r.id+':'+r.funding_meta.closure.revisit,r.title,'Revisit sponsorship · '+r.funding_meta.closure.revisit,'sponsors')}}
  const season=access.tracker.name.split(' · ').at(-1),dues=(await db('doweo_robotics_dues',{tracker_id:'eq.'+id,season:'eq.'+season,limit:1}))[0]?.data;
  if(dues){for(const fee of dues.fees||[]){if(dues.waivers?.some(w=>w.member===me.id&&w.fee===fee.id))continue;const paid=(dues.payments||[]).filter(p=>p.member===me.id&&p.fee===fee.id).reduce((n,p)=>n+p.cents,0);if(fee.cents>paid)addAlert('dues:'+fee.id+':'+(fee.cents-paid),fee.name,'Your participation fee has an outstanding balance','dues')}}
  const departmentProgress=depts.map(d=>{const rows=allTasks.filter(r=>r.data?.department===d.title&&!r.data?.sponsor_cancelled);return {name:d.title,total:rows.length,done:rows.filter(r=>r.data?.status==='done').length}}).filter(d=>d.total);
  return response({tasks,announcements,events:upcoming,departments:[...myDepts],departmentProgress,alerts:alerts.slice(0,100)});
 }
 if(kind==='dues'){
  const season=access.tracker.name.split(' · ').at(-1),table='doweo_robotics_dues',filter={tracker_id:'eq.'+id,season:'eq.'+season};
  const roster=[...new Set([access.tracker.owner_id,...(await membersFor(id)).map(x=>x.user_id)])],eligible=new Set(roster);
  const current=(await db(table,{...filter,limit:1}))[0],revision=current?.revision||0;
  const suggested=/^FTC #18657 · .+ · 2026–27$/.test(access.tracker.name)?55000:0;
  const data=current?.data||{fees:[{id:'season',name:'Season participation fee',cents:suggested}],payments:[],waivers:[]};
  const paid=(fee,member)=>data.payments.filter(p=>p.fee===fee&&p.member===member).reduce((n,p)=>n+p.cents,0);
  function result(){
   let expected=0,outstanding=0,fullyPaid=0,waived=0;const collected=data.payments.reduce((n,p)=>n+p.cents,0),monthly={};
   for(const p of data.payments){const month=p.date.slice(0,7);monthly[month]=(monthly[month]||0)+p.cents}
   for(const member of roster){let due=0,got=0,exempt=0;for(const f of data.fees){const amount=paid(f.id,member),skip=data.waivers.some(w=>w.fee===f.id&&w.member===member);if(skip){exempt++;expected+=Math.min(f.cents,amount)}else{expected+=f.cents;due+=Math.max(0,f.cents-amount)}got+=amount}outstanding+=due;if(exempt===data.fees.length)waived++;else if(!due&&data.fees.some(f=>f.cents>0))fullyPaid++}
   const summary={expected,collected,outstanding,fullyPaid,waived,members:roster.length,monthly,seasonFee:data.fees.find(f=>f.id==='season')?.cents||0};
   return {season,summary,...(access.manage?{revision,data,roster}: {})}
  }
  if(m==='GET')return response(result());
  if(!access.manage)return response({error:'Manager access required'},403);
  if(m!=='POST')return response({error:'Method not allowed'},405);
  if(body.revision!==revision)return response({error:'Dues were changed by another manager. Refresh and try again.'},409);
  const action=body.action,fee=data.fees.find(f=>f.id===body.fee),member=body.member;
  const cents=v=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=100000000? v:null;
  if(action==='save_fee'){
   const name=text(body.name,80),amount=cents(body.cents);if(!name||amount===null||(!fee&&data.fees.length>=30))return response({error:'Enter a valid fee name and amount.'},400);
   if(fee){fee.name=name;fee.cents=amount}else data.fees.push({id:crypto.randomUUID(),name,cents:amount});
  }else if(action==='payment'){
   const amount=cents(body.cents),when=day(body.date);if(!fee||!eligible.has(member)||!amount||!when||new Date(when+'T00:00:00Z').toISOString().slice(0,10)!==when||when>new Date().toISOString().slice(0,10)||data.payments.length>=2000)return response({error:'Enter a valid member, payment amount and date.'},400);
   if(data.waivers.some(w=>w.fee===fee.id&&w.member===member)||amount>Math.max(0,fee.cents-paid(fee.id,member)))return response({error:'Payment exceeds outstanding dues or this fee is waived.'},400);
   data.payments.push({id:crypto.randomUUID(),fee:fee.id,member,cents:amount,date:when,method:choice(body.method,['cash','check','transfer','school','other'],'other'),receipt:text(body.receipt,200),notes:text(body.notes,500),recorded_by:me.id});
  }else if(action==='waive'){
   if(!fee||!eligible.has(member)||typeof body.waived!=='boolean')return response({error:'Invalid waiver.'},400);
   data.waivers=data.waivers.filter(w=>w.fee!==fee.id||w.member!==member);if(body.waived)data.waivers.push({fee:fee.id,member});
  }else if(action==='delete_payment'){
   if(!data.payments.some(p=>p.id===body.payment))return response({error:'Payment not found.'},404);data.payments=data.payments.filter(p=>p.id!==body.payment);
  }else return response({error:'Unknown dues action.'},400);
  const value={data,revision:revision+1,updated_at:new Date().toISOString()};
  if(current){const saved=await db(table,{...filter,revision:'eq.'+revision},'PATCH',value);if(!saved.length)return response({error:'Dues changed. Refresh and try again.'},409)}
  else{try{await db(table,{},'POST',{tracker_id:id,season,...value})}catch{return response({error:'Could not save dues. Refresh and try again.'},409)}}
  return response({...result(),revision:revision+1});
 }
 if(kind==='calendar'){
  const filter={tracker_id:'eq.'+id,created_by:'eq.'+me.id,kind:'eq.calendar'};const prior=(await db(TABLE,filter))[0];
  if(m==='GET')return response({active:!!prior});
  if(m==='DELETE'){await db(TABLE,filter,'DELETE');return response({active:false})}
  if(m!=='POST')return response({error:'Method not allowed'},405);
  const token=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join(''),value={title:'Private calendar subscription',data:{token_hash:await digest(token)},updated_at:new Date().toISOString()};
  if(prior)await db(TABLE,{...filter,id:'eq.'+prior.id},'PATCH',value);else await db(TABLE,{},'POST',{...value,tracker_id:id,created_by:me.id,kind:'calendar'});
  return response({active:true,token},201);
 }
 if(kind==='task_column'){
  const columns=await rowsFor(id,'task_column');
  if(m==='GET')return response(columns.reverse());
  if(!access.manage)return response({error:'Manager access required'},403);
  if(m!=='POST')return response({error:'Method not allowed'},405);
  const title=text(body.title,50);if(!title)return response({error:'Enter a column name'},400);
  if(columns.length>=12)return response({error:'Up to 12 additional columns are supported'},400);
  if(['to do','in progress','done',...columns.map(x=>x.title.toLowerCase())].includes(title.toLowerCase()))return response({error:'Column already exists'},409);
  return response((await db(TABLE,{},'POST',{tracker_id:id,created_by:me.id,kind,title,data:{}}))[0],201);
 }
 if(!kinds.has(kind))return response({error:'Unknown section'},400);
 const depts=await deptsFor(id),deptNames=new Set(depts.map(x=>x.title)),myDepts=new Set(depts.filter(x=>(x.funding_meta?.member_ids||[]).includes(me.id)).map(x=>x.title));
 const myDeptIds=new Set(depts.filter(x=>(x.funding_meta?.member_ids||[]).includes(me.id)).map(x=>x.id));
 const restrictedFolders=async()=>{const folders=await db(TABLE,{tracker_id:'eq.'+id,kind:'eq.resource','data->>is_folder':'eq.true','data->>access_department':'not.is.null',limit:1000});if(folders.length>=1000)throw Error('Folder permissions unavailable');return folders.filter(r=>uuid(r.data?.access_department));};
 const resourceVisible=(row,restrictions)=>access.manage||!restrictions.some(r=>folderContains(String(row.data?.folder||''),String(r.data.folder||''))&&!myDeptIds.has(r.data.access_department));
 if(m==='GET'){
  if(kind==='resource'&&u.searchParams.has('download')){
   const rowId=u.searchParams.get('download');if(!uuid(rowId))return response({error:'Invalid resource'},400);
   const row=(await db(TABLE,{id:'eq.'+rowId,tracker_id:'eq.'+id,kind:'eq.resource',limit:1}))[0],version=u.searchParams.get('version'),file=version?(row?.data?.versions||[]).find(x=>x.path===id+'/'+version):row?.data?.file;
   if(!row||!validResourcePath(id,file?.path)||!access.manage&&!resourceVisible(row,await restrictedFolders()))return response({error:'File not found'},404);
   const download=await fetch(BASE+'/storage/v1/object/authenticated/'+RESOURCE_BUCKET+'/'+file.path,{headers:storageHeaders});
   if(!download.ok)return response({error:'File unavailable'},404);
   return new Response(download.body,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':'attachment','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
  }
  if(kind==='correspondence'&&!access.edit)return response({error:'Correspondence requires editor access'},403);
  if(kind==='archive'&&!access.manage)return response({error:'Archives require manager access'},403);
  const rows=await rowsFor(id,kind);const restrictions=kind==='resource'&&!access.manage?await restrictedFolders():[];return response(rows.filter(r=>visibleOperation(r,access.manage,myDepts)&&(kind!=='resource'||resourceVisible(r,restrictions))&&(kind!=='activity'||access.manage||r.data?.entity!=='resource')));
 }
 if(kind==='activity')return response({error:'Activity is read only'},405);
 const audit=async(action,row)=>{if(!row||!['task','resource','inventory','campaign'].includes(kind))return;try{await db(TABLE,{},'POST',{tracker_id:id,created_by:me.id,kind:'activity',title:text(row.title,160),data:{action,entity:kind,entity_id:row.id}})}catch(err){console.error('Activity write failed',err.message)}};
 const canWrite=kind==='task'||kind==='correspondence'?access.edit:access.manage;
 if(!canWrite)return response({error:'Permission denied'},403);
 if(kind==='resource'&&body.folder_action==='permissions'){
  if(m!=='PATCH'||!validFolderPath(body.source))return response({error:'Invalid folder permission request'},400);
  const dept=body.department_id||'';if(dept&&!depts.some(x=>x.id===dept))return response({error:'Choose a current team department'},400);
  const rows=await rowsFor(id,'resource');if(rows.length>=500)return response({error:'Too many documents to safely change permissions'},409);
  const folder=rows.find(r=>r.data?.is_folder===true&&r.data.folder===body.source);if(!folder)return response({error:'Create this folder explicitly before restricting it'},400);
  const updated=await db(TABLE,{id:'eq.'+folder.id,tracker_id:'eq.'+id,kind:'eq.resource',updated_at:'eq.'+folder.updated_at},'PATCH',{data:{...folder.data,access_department:dept||null},updated_at:new Date().toISOString()});if(!updated.length)return response({error:'Folder changed. Refresh and retry.'},409);await audit('changed folder permissions',folder);return response({ok:true});
 }
 if(kind==='resource'&&body.folder_action!==undefined){
  if(m!=='PATCH')return response({error:'Method not allowed'},405);
  const rows=await rowsFor(id,'resource');if(rows.length>=500)return response({error:'Too many documents to safely change this folder.'},409);
  let plan;try{plan=planDocumentFolder(rows,body.source,body.destination,body.folder_action)}catch(err){return response({error:err.message},400)}
  const changed=[];const scoped=row=>({id:'eq.'+row.id,tracker_id:'eq.'+id,kind:'eq.resource',updated_at:'eq.'+row.updated_at});
  try{
   for(const item of plan.updates){const saved=(await db(TABLE,scoped(item.row),'PATCH',{title:item.title,data:item.data,updated_at:new Date().toISOString()}))[0];if(!saved)throw Error('Folder changed');changed.push({old:item.row,saved});}
   for(const row of plan.remove){const deleted=await db(TABLE,scoped(row),'DELETE');if(!deleted.length)throw Error('Folder changed');}
  }catch{
   let restored=true;for(const {old,saved} of changed.reverse()){try{const back=await db(TABLE,scoped(saved),'PATCH',{title:old.title,data:old.data,updated_at:new Date().toISOString()});if(!back.length)restored=false;}catch{restored=false}}
   return response({error:restored?'Folder changed or could not be saved. Refresh and retry.':'Some folder paths changed. Refresh to review them before retrying. No files were deleted.'},409);
  }
  await audit(body.folder_action==='delete'?'deleted folder':'moved folder',{title:body.source,id:null});
  return response({ok:true,updated:plan.updates.length,removed:plan.remove.length});
 }
 const rowId=body.id,filter={id:'eq.'+rowId,tracker_id:'eq.'+id,kind:'eq.'+kind};
 if(m==='DELETE'){if(!uuid(rowId))return response({error:'Invalid record'},400);if(kind==='archive')return response({error:'Archives are immutable'},400);if(kind==='resource'){const prior=(await db(TABLE,{...filter,limit:1}))[0];if(!prior)return response({error:'Document not found'},404);if(prior.data?.is_folder)return response({error:'Use the folder menu to delete folders.'},400);if(body.expected_updated_at&&body.expected_updated_at!==prior.updated_at)return response({error:'Document changed. Refresh and try again.'},409);filter.updated_at='eq.'+prior.updated_at;}const removed=await db(TABLE,filter,'DELETE');if(kind==='resource'&&!removed.length)return response({error:'Document changed or not found'},409);if(kind==='resource'){await removeFile(id,removed[0]?.data?.file);for(const v of removed[0]?.data?.versions||[])await removeFile(id,v)}await audit('deleted',removed[0]);return response({ok:true})}
 if(!['POST','PATCH'].includes(m))return response({error:'Method not allowed'},405);
 let existing=null;
 if(['task','meeting','competition_prep','inventory'].includes(kind)&&m==='PATCH'){
  if(!uuid(rowId))return response({error:'Invalid record'},400);
  existing=(await db(TABLE,filter))[0];if(!existing)return response({error:'Record not found'},404);
  if(body.expected_updated_at&&body.expected_updated_at!==existing.updated_at)return response({error:'Task was changed by another member. Reopen it and try again.'},409);
  filter.updated_at='eq.'+existing.updated_at;
 }
 const title=text(body.title??existing?.title,160);if(!title)return response({error:'Enter a title'},400);
 if(kind==='archive'){
  if(m!=='POST')return response({error:'Archives are immutable'},400);
  const finance=await db('doweo_robotics_records',{tracker_id:'eq.'+id,select:'kind,title,department,amount,status,date',limit:1000});
  const events=await db('squareup_events',{tracker_id:'eq.'+id,select:'title,starts_at,ends_at,robotics_options,description',limit:1000});
  const resources=(await rowsFor(id,'resource')).map(r=>({title:r.title,url:r.data?.url,category:r.data?.category}));
  const sum=(kind,status)=>finance.filter(r=>r.kind===kind&&(!status||r.status===status)).reduce((n,r)=>n+Math.round(Number(r.amount||0)*100),0)/100;
  const outreach=events.filter(r=>String(r.description||'').startsWith('[DoWeo Outreach:'));
  const snapshot={season:access.tracker.name.split(' · ').at(-1),budget:Number(access.tracker.budget_amount||0),currency:access.tracker.currency||'USD',spent:sum('purchase')+sum('request','completed'),committed:sum('request','approved'),funding:sum('funding','received'),outreach_count:outreach.length,people:outreach.reduce((n,r)=>n+number(r.robotics_options?.impact?.people),0),hours:outreach.reduce((n,r)=>n+number(r.robotics_options?.impact?.hours),0),finance,resources,notes:text(body.data?.notes,4000)};
  return response((await db(TABLE,{},'POST',{tracker_id:id,created_by:me.id,kind,title,data:snapshot}))[0],201);
 }
 const memberIds=new Set([access.tracker.owner_id,...(await membersFor(id)).map(x=>x.user_id)]);let data;
 try{data=cleanOperation(kind,['task','meeting','competition_prep','inventory'].includes(kind)?{...existing?.data,...body.data}:body.data,memberIds,deptNames)}catch(err){return response({error:err.message},400)}
 if(kind==='task'){
  if(data.stage){const columns=await rowsFor(id,'task_column');if(!columns.some(c=>c.id===data.stage))return response({error:'Choose a column in this team'},400);data.status='doing'}
  data.comments=Array.isArray(existing?.data?.comments)?existing.data.comments:[];if(existing?.data?.sponsor_source){data.sponsor_source=existing.data.sponsor_source;data.sponsor_cancelled=existing.data.sponsor_cancelled===true;}
  const comment=text(body.comment,1200);
  if(comment){if(data.comments.length>=100)return response({error:'Comment limit reached'},400);data.comments=[...data.comments,{id:crypto.randomUUID(),author_id:me.id,text:comment,created_at:new Date().toISOString()}]}
 }
 let priorFile=null,newFile=null,priorVersions=[];
 if(kind==='resource'){
  if(m==='PATCH'){if(!uuid(rowId))return response({error:'Invalid record'},400);const prior=(await db(TABLE,{...filter,limit:1}))[0];if(!prior)return response({error:'Record not found'},404);if(body.expected_updated_at&&body.expected_updated_at!==prior.updated_at)return response({error:'Resource changed. Refresh and try again.'},409);filter.updated_at='eq.'+prior.updated_at;if(!!prior.data?.is_folder!==!!data.is_folder)return response({error:'Cannot change a file into a folder or vice versa'},400);if(data.is_folder&&(prior.data.folder!==data.folder||prior.title!==title))return response({error:'Folder renaming is not supported yet'},400);if(prior.data?.access_department)data.access_department=prior.data.access_department;priorFile=prior.data?.file||null;priorVersions=(prior.data?.versions||[]).filter(v=>validResourcePath(id,v.path))}
  if(data.is_folder){const parts=data.folder.split('/');if(!data.folder||parts.some(p=>!p.trim()||p!==p.trim()||p==='.'||p==='..'||/[\x00-\x1f]/.test(p))||parts.at(-1)!==title||body.attachment||data.url)return response({error:'Invalid folder details'},400);if(m==='POST'){const priorRows=await rowsFor(id,'resource');if(priorRows.some(r=>String(r.data?.folder||'').toLowerCase()===data.folder.toLowerCase()||String(r.data?.folder||'').toLowerCase().startsWith(data.folder.toLowerCase()+'/')))return response({error:'Folder already exists'},409);}}
  if(body.attachment){
   let file;try{file=decodeResourceFile(body.attachment)}catch(err){return response({error:err.message},400)}
   const path=id+'/'+crypto.randomUUID();
   const uploaded=await fetch(storagePath(path),{method:'POST',headers:{...storageHeaders,'Content-Type':'application/octet-stream','x-upsert':'false'},body:file.bytes});
   if(!uploaded.ok)return response({error:'File upload failed. Please retry.'},502);
   newFile={path,name:file.name,size:file.bytes.length,uploaded_at:new Date().toISOString()};data.file=newFile;
  }else if(!body.remove_file&&validResourcePath(id,priorFile?.path))data.file=priorFile;
  if(!data.is_folder&&!data.url&&!data.file)return response({error:'Enter an HTTPS resource link or upload a file'},400);
  data.versions=[...(newFile&&priorFile?[{...priorFile,uploaded_at:priorFile.uploaded_at||null}]:[]),...priorVersions].slice(0,10);
 }
 if(kind==='inventory'&&existing&&(existing.data?.source_id||'')!==data.source_id)return response({error:'Purchase link cannot change'},400);
 if(kind==='inventory'&&data.source_id&&!existing){const source=(await db('doweo_robotics_records',{id:'eq.'+data.source_id,tracker_id:'eq.'+id,select:'id,kind,status',limit:1}))[0];if(!source||!(source.kind==='purchase'||source.kind==='request'&&source.status==='completed'))return response({error:'Link a recorded purchase or completed request from this team'},400);if(m==='POST'&&(await db(TABLE,{tracker_id:'eq.'+id,kind:'eq.inventory','data->>source_id':'eq.'+data.source_id,limit:1})).length)return response({error:'This purchase is already linked to inventory'},409);}
 if(kind==='campaign'&&!(data.goal>0))return response({error:'Enter a positive fundraising goal'},400);
 if(kind==='task'&&data.dependency){
  if(data.dependency===rowId)return response({error:'A task cannot depend on itself'},400);
  const tasks=await rowsFor(id,'task'),map=new Map(tasks.map(r=>[r.id,r]));let cur=map.get(data.dependency),seen=new Set([rowId]);if(!cur)return response({error:'Dependency must be a task in this team'},400);
  if(data.status==='done'&&cur.data?.status!=='done')return response({error:'Complete the prerequisite task first'},400);
  while(cur){if(seen.has(cur.id))return response({error:'Circular task dependency'},400);seen.add(cur.id);cur=map.get(cur.data?.dependency)}
 }
 const value={title,data,updated_at:new Date().toISOString()};
 let saved;try{
 if(m==='PATCH'){if(!uuid(rowId))return response({error:'Invalid record'},400);saved=(await db(TABLE,filter,'PATCH',value))[0]}
 else saved=(await db(TABLE,{},'POST',{...value,tracker_id:id,created_by:me.id,kind}))[0];
 }catch(err){if(newFile)await removeFile(id,newFile);throw err}
 if(!saved){if(newFile)await removeFile(id,newFile);return response({error:['task','resource'].includes(kind)?'Record changed. Refresh and try again.':'Record not found'},['task','resource'].includes(kind)?409:404)}
 if(kind==='resource'){const retained=new Set([data.file?.path,...(data.versions||[]).map(v=>v.path)]);for(const file of [priorFile,...priorVersions])if(file&&!retained.has(file.path))await removeFile(id,file)}
 await audit(m==='PATCH'?'updated':'created',saved);
 return response(saved,m==='PATCH'?200:201);
 }catch{return response({error:'Operations workspace unavailable. Please retry.'},502)}
}
