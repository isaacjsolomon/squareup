const base='https://pajrdqarszbnrlstoyly.supabase.co';
const out=(v,s=200)=>Response.json(v,{status:s,headers:{'Cache-Control':'private, no-store'}});
function validCover(cover){
 if(!cover)return true;
 if(cover.startsWith('data:image/jpeg;base64,')){
  if(cover.length>180000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(cover))return false;
  try{const bytes=atob(cover.slice(23));return bytes.length>4&&bytes.charCodeAt(0)===255&&bytes.charCodeAt(1)===216&&bytes.charCodeAt(2)===255&&bytes.charCodeAt(bytes.length-2)===255&&bytes.charCodeAt(bytes.length-1)===217}catch{return false}
 }
 try{return new URL(cover).protocol==='https:'&&cover.length<=1000}catch{return false}
}

// Optional Robotics metadata; personal events retain their original behavior.
function roboticsOptions(raw,allowed){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid event options');
 const str=(v,n)=>String(v??'').trim().slice(0,n);
 const count=v=>Math.max(0,Math.min(1000000,Number(v)||0));
 const url=v=>{if(!v)return '';const x=new URL(String(v));if(x.protocol!=='https:')throw Error('Use HTTPS links');return x.href.slice(0,1000)};
 const ids=v=>[...new Set(Array.isArray(v)?v.filter(x=>allowed.has(x)):[])].slice(0,200);
 const reminder=[0,15,30,60,1440,10080].includes(Number(raw.reminder))?Number(raw.reminder):0;
 const color=['default','mint','blue','purple','orange','red'].includes(raw.color)?raw.color:'default';
 return {category:str(raw.category,50),all_day:raw.all_day===true,invite_mode:raw.invite_mode==='selected'||raw.invite_mode==='departments'?raw.invite_mode:'all',invite_ids:ids(raw.invite_ids),departments:(Array.isArray(raw.departments)?raw.departments:[]).map(x=>str(x,100)).slice(0,30),reminder,require_rsvp:raw.require_rsvp===true,track_attendance:raw.track_attendance===true,attendance:ids(raw.attendance),budget:Math.min(1e9,count(raw.budget)),meeting_url:url(raw.meeting_url),attachment_url:url(raw.attachment_url),color,checklist:(Array.isArray(raw.checklist)?raw.checklist:[]).slice(0,30).map(x=>({title:str(x.title,200),done:x.done===true})).filter(x=>x.title),impact:{people:count(raw.impact?.people),hours:count(raw.impact?.hours),partners:str(raw.impact?.partners,500)},series_id:/^[0-9a-f-]{36}$/i.test(raw.series_id||'')?raw.series_id:null,repeat:str(raw.repeat,30)};
}

export async function onRequest({request,env,params}){
 const key=env.SUPABASE_SERVICE_ROLE_KEY;
 if(!key)return out({error:'Not configured'},503);
 const h=request.headers.get('authorization')||'';
 if(!h.startsWith('Bearer '))return out({error:'Sign in required'},401);
 const auth=await fetch(base+'/auth/v1/user',{headers:{apikey:key,authorization:h}});
 if(!auth.ok)return out({error:'Session expired'},401);
 const me=await auth.json();
 const db=async(t,m='GET',f={},b)=>{
  const u=new URL(base+'/rest/v1/'+t);
  u.searchParams.set('select','*');
  for(const [k,v] of Object.entries(f))u.searchParams.set(k,v);
  const r=await fetch(u,{method:m,headers:{apikey:key,authorization:'Bearer '+key,Prefer:'return=representation','Content-Type':'application/json'},body:b?JSON.stringify(b):undefined});
  const d=await r.json().catch(()=>[]);
  if(!r.ok)throw Error(d.message||'Database error');
  return d;
 };
 const access=async id=>{
  if(!/^[0-9a-f-]{36}$/i.test(id||''))return false;
  const t=(await db('trackers','GET',{id:'eq.'+id}))[0];
  if(!t)return false;
  return t.owner_id===me.id || (await db('tracker_members','GET',{tracker_id:'eq.'+id,user_id:'eq.'+me.id})).length>0;
 };
 const p=params.path||[],m=request.method,b=['POST','PATCH'].includes(m)?await request.json().catch(()=>({})):{};
 try{
  if(p.length===1&&p[0]==='import-ftc'&&m==='POST'){
   const id=b.tracker_id,season=Number(b.season),code=String(b.code||'').trim().toUpperCase();
   if(!await access(id))return out({error:'Access denied'},403);
   if(!Number.isInteger(season)||season<2023||season>2100||!/^[A-Z0-9]{3,40}$/.test(code))return out({error:'Invalid competition'},400);
   const tracker=(await db('trackers','GET',{id:'eq.'+id}))[0];
   if(!tracker||!/^FTC\s+#\d+/i.test(tracker.name||''))return out({error:'Choose an FTC workspace first'},400);
   if(tracker.owner_id!==me.id){
    const member=(await db('tracker_members','GET',{tracker_id:'eq.'+id,user_id:'eq.'+me.id}))[0];
    const saved=(await db('squareup_tracker_permissions','GET',{tracker_id:'eq.'+id,user_id:'eq.'+me.id}))[0];
    if(!member||!(typeof saved?.add_expenses==='boolean'?saved.add_expenses:(saved?.role||member.role)!=='viewer'))return out({error:'Permission denied'},403);
   }
   const ftcKey=season+':'+code,filters={tracker_id:'eq.'+id,'robotics_options->>ftc_key':'eq.'+ftcKey,limit:'1'};
   const existing=async()=>(await db('squareup_events','GET',filters))[0];
   const prior=await existing();if(prior)return out({event:prior,already_added:true});
   let official;
   for(const version of ['v5','v4','v3']){
    const row=(await db('ftc_directory_cache','GET',{cache_key:'eq.'+season+':events-'+version+':all',limit:'1'}))[0];
    official=Array.isArray(row?.payload)?row.payload.find(x=>String(x.code||'').toUpperCase()===code):null;if(official)break;
   }
   if(!official)return out({error:'Competition is not in the official cached directory. Refresh Competitions and retry.'},404);
   const start=String(official.start||'').slice(0,10),end=String(official.end||official.start||'').slice(0,10);
   const validDay=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T00:00:00Z'))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
   if(!validDay(start)||!validDay(end)||end<start)return out({error:'This competition does not have confirmed dates yet.'},400);
   const finish=new Date(end+'T00:00:00Z');finish.setUTCDate(finish.getUTCDate()+1);
   const value={tracker_id:id,created_by:me.id,title:String(official.name||code).slice(0,120),description:'Official FTC competition · '+code,location:[official.venue,official.city,official.state,official.country].filter(Boolean).join(', ').slice(0,300),starts_at:start+'T00:00:00Z',ends_at:finish.toISOString(),robotics_options:{category:'competition',all_day:true,ftc_key:ftcKey,ftc_season:season,ftc_code:code,ftc_start:start,ftc_end:end,invite_mode:'all'}};
   try{const event=(await db('squareup_events','POST',{},value))[0];return out({event,already_added:false},201)}catch(err){const duplicate=await existing();if(duplicate)return out({event:duplicate,already_added:true});throw err}
  }
  if(!p.length){
   if(m==='GET'){
    const id=new URL(request.url).searchParams.get('tracker_id');
    if(!await access(id))return out({error:'Access denied'},403);
    const events=await db('squareup_events','GET',{tracker_id:'eq.'+id});
    const ids=events.map(e=>e.id),rsvps=[];
    for(let i=0;i<ids.length;i+=100)rsvps.push(...await db('squareup_event_rsvps','GET',{event_id:'in.('+ids.slice(i,i+100).join(',')+')'}));
    const summaries=new Map();
    for(const r of rsvps){const summary=summaries.get(r.event_id)||{going_count:0,my_rsvp:null};if(r.status==='going')summary.going_count++;if(r.user_id===me.id)summary.my_rsvp=r.status;summaries.set(r.event_id,summary)}
    return out(events.map(e=>({...e,...(summaries.get(e.id)||{going_count:0,my_rsvp:null})})));
   }
   if(m==='POST'){
    if(!await access(b.tracker_id))return out({error:'Access denied'},403);
    if(!String(b.title||'').trim())return out({error:'Enter an event name.'},400);
    if(!Date.parse(b.starts_at)||!Date.parse(b.ends_at))return out({error:'Choose valid start and end dates.'},400);
    if(Date.parse(b.starts_at)>=Date.parse(b.ends_at))return out({error:'The event must end after it starts. Change the end date or time.'},400);
    const cover=String(b.cover_url||'').trim();
    if(!validCover(cover))return out({error:'Invalid or oversized event photo'},400);
    const members=await db('tracker_members','GET',{tracker_id:'eq.'+b.tracker_id});
    const tracker=(await db('trackers','GET',{id:'eq.'+b.tracker_id}))[0];
    const allowed=new Set([...members.map(x=>x.user_id),tracker?.owner_id,me.id].filter(Boolean));
    let opts=null,dates=[{starts_at:b.starts_at,ends_at:b.ends_at}];
    if(b.robotics_options!==undefined){
     try{opts=roboticsOptions(b.robotics_options,allowed)}catch{return out({error:'Invalid event options or links'},400)}
     if(opts.invite_mode!=='all'&&!opts.invite_ids.length)return out({error:'Select at least one attendee'},400);
     if(Array.isArray(b.occurrences)&&b.occurrences.length){
      if(b.occurrences.length>104)return out({error:'Create at most 104 occurrences at a time'},400);
      const seen=new Set([Date.parse(b.starts_at)]);
      for(const item of b.occurrences){const start=Date.parse(item.starts_at),end=Date.parse(item.ends_at);if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start||start<=Date.parse(b.starts_at)||start>Date.parse(b.starts_at)+366*86400000||seen.has(start))return out({error:'Invalid recurring dates'},400);seen.add(start);dates.push({starts_at:new Date(start).toISOString(),ends_at:new Date(end).toISOString()})}
      opts.series_id=crypto.randomUUID();
     }
    }
    const values=dates.map(date=>({tracker_id:b.tracker_id,created_by:me.id,title:String(b.title).trim().slice(0,120),description:String(b.description||'').slice(0,2000),location:String(b.location||'').slice(0,300),...date,...(cover?{cover_url:cover}:{}),...(opts?{robotics_options:opts}:{})}));
    const created=await db('squareup_events','POST',{},values.length===1?values[0]:values),e=created[0];
    const recipients=[...allowed].filter(x=>x!==me.id&&(!opts||opts.invite_mode==='all'||opts.invite_ids.includes(x)));
    await Promise.allSettled([
     db('squareup_event_rsvps','POST',{},created.map(x=>({event_id:x.id,user_id:me.id,status:'going'}))),
     ...(opts&&recipients.length?[db('squareup_event_invites','POST',{},created.flatMap(x=>recipients.map(user_id=>({event_id:x.id,user_id,invited_by:me.id}))))]:[]),
     ...recipients.map(recipient_id=>db('squareup_notifications','POST',{},{recipient_id,tracker_id:b.tracker_id,kind:'event',title:'Event invitation',message:'You are invited to '+e.title+(created.length>1?' ('+created.length+' dates)':'')}))
    ]);
    return out(e,201);
   }
  }
  const e=(await db('squareup_events','GET',{id:'eq.'+p[0]}))[0];
  if(!e||!await access(e.tracker_id))return out({error:'Event not found'},404);
  if(p.length===1&&m==='GET'){
   const [rsvps,schedule,links,tasks,invites,members]=await Promise.all([
    db('squareup_event_rsvps','GET',{event_id:'eq.'+e.id}),
    db('squareup_event_schedule','GET',{event_id:'eq.'+e.id}),
    db('squareup_event_expenses','GET',{event_id:'eq.'+e.id}),
    db('squareup_event_tasks','GET',{event_id:'eq.'+e.id}),
    db('squareup_event_invites','GET',{event_id:'eq.'+e.id}),
    db('tracker_members','GET',{tracker_id:'eq.'+e.tracker_id})
   ]);
   const expenses=links.length?await db('tracker_entries','GET',{tracker_id:'eq.'+e.tracker_id,id:'in.('+links.map(x=>x.entry_id).join(',')+')'}):[];
   const ids=[...new Set([...members.map(x=>x.user_id),...rsvps.map(x=>x.user_id)].filter(Boolean))];
   const profiles=ids.length?await db('profiles','GET',{user_id:'in.('+ids.join(',')+')'}).catch(()=>[]):[];
   const people=members.map(m=>{
    const p=profiles.find(x=>x.user_id===m.user_id);
    return {id:m.user_id,name:p?.display_name||m.name||'Member',username:p?.username||'',
      photo:p?.photo_key||null,status:rsvps.find(x=>x.user_id===m.user_id)?.status||'not_responded',
      invited:invites.some(x=>x.user_id===m.user_id)};
   });
   return out({event:e,rsvps,schedule,expenses,tasks,people,invites});
  }
  if(p.length===1&&m==='PATCH'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   const changes={updated_at:new Date().toISOString()};
   for(const k of ['title','description','location','starts_at','ends_at'])if(b[k]!==undefined)changes[k]=b[k];
   if(b.cover_url!==undefined){
    const cover=String(b.cover_url||'').trim();
    if(!validCover(cover))return out({error:'Invalid or oversized event photo'},400);
    changes.cover_url=cover||null;
   }
   if(b.robotics_options!==undefined){
    const members=await db('tracker_members','GET',{tracker_id:'eq.'+e.tracker_id});
    const tracker=(await db('trackers','GET',{id:'eq.'+e.tracker_id}))[0];
    try{changes.robotics_options=roboticsOptions({...e.robotics_options,...b.robotics_options},new Set([...members.map(x=>x.user_id),tracker?.owner_id,me.id].filter(Boolean)));for(const k of ['ftc_key','ftc_season','ftc_code','ftc_start','ftc_end'])if(e.robotics_options?.[k]!==undefined)changes.robotics_options[k]=e.robotics_options[k]}catch{return out({error:'Invalid event options or links'},400)}
   }
   if(changes.title!==undefined)changes.title=String(changes.title).trim().slice(0,120);
   if(!String(changes.title??e.title).trim())return out({error:'Title required'},400);
   const start=Date.parse(changes.starts_at||e.starts_at),end=Date.parse(changes.ends_at||e.ends_at);
   if(!start||!end||end<=start)return out({error:'Invalid event dates'},400);
   return out((await db('squareup_events','PATCH',{id:'eq.'+e.id},changes))[0]);
  }
  if(p.length===1&&m==='DELETE'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   await db('squareup_events','DELETE',{id:'eq.'+e.id});
   return out({ok:true});
  }
  if(p[1]==='rsvp'&&m==='POST'){
   if(!['going','maybe','declined'].includes(b.status))return out({error:'Invalid RSVP'},400);
   const f={event_id:'eq.'+e.id,user_id:'eq.'+me.id};
   const exists=await db('squareup_event_rsvps','GET',f);
   const rows=await db('squareup_event_rsvps',exists.length?'PATCH':'POST',exists.length?f:{},exists.length?{status:b.status,updated_at:new Date().toISOString()}:{event_id:e.id,user_id:me.id,status:b.status});
   return out(rows[0]);
  }
  if(p[1]==='schedule'&&m==='POST'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   if(!String(b.title||'').trim()||!Date.parse(b.starts_at))return out({error:'Invalid schedule item'},400);
   const rows=await db('squareup_event_schedule','POST',{},{
    event_id:e.id,title:String(b.title).slice(0,120),starts_at:b.starts_at,
    ends_at:b.ends_at||null,location:String(b.location||'').slice(0,300),notes:String(b.notes||'').slice(0,1000)
   });
   return out(rows[0],201);
  }
  if(p[1]==='schedule'&&p[2]&&m==='DELETE'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   await db('squareup_event_schedule','DELETE',{event_id:'eq.'+e.id,id:'eq.'+p[2]});
   return out({ok:true});
  }
  if(p[1]==='expenses'&&m==='POST'){
   const match=await db('tracker_entries','GET',{id:'eq.'+b.entry_id,tracker_id:'eq.'+e.tracker_id});
   if(!match.length)return out({error:'Expense not in event tracker'},400);
   const filters={event_id:'eq.'+e.id,entry_id:'eq.'+b.entry_id};
   if(!(await db('squareup_event_expenses','GET',filters)).length)
    await db('squareup_event_expenses','POST',{},{event_id:e.id,entry_id:b.entry_id});
   return out({ok:true});
  }
  if(p[1]==='expenses'&&p[2]&&m==='DELETE'){
   await db('squareup_event_expenses','DELETE',{event_id:'eq.'+e.id,entry_id:'eq.'+p[2]});
   return out({ok:true});
  }
  if(p[1]==='schedule'&&p[2]&&m==='PATCH'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   const existing=(await db('squareup_event_schedule','GET',{event_id:'eq.'+e.id,id:'eq.'+p[2]}))[0];
   if(!existing)return out({error:'Schedule item not found'},404);
   const title=String(b.title??existing.title).trim().slice(0,120);
   const start=b.starts_at??existing.starts_at;
   const end=b.ends_at??existing.ends_at;
   if(!title||!Date.parse(start)||(end&&(!Date.parse(end)||Date.parse(end)<Date.parse(start))))return out({error:'Invalid schedule item'},400);
   const updated=await db('squareup_event_schedule','PATCH',{event_id:'eq.'+e.id,id:'eq.'+p[2]},
    {title,starts_at:start,ends_at:end||null,location:String(b.location??existing.location??'').slice(0,300),notes:String(b.notes??existing.notes??'').slice(0,1000)});
   return out(updated[0]);
  }
  if(p[1]==='invites'&&m==='POST'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   const id=String(b.user_id||'');
   const members=await db('tracker_members','GET',{tracker_id:'eq.'+e.tracker_id,user_id:'eq.'+id});
   if(!members.length)return out({error:'Invite this person to the tracker first'},400);
   const f={event_id:'eq.'+e.id,user_id:'eq.'+id};
   if(!(await db('squareup_event_invites','GET',f)).length)
    await db('squareup_event_invites','POST',{},{event_id:e.id,user_id:id,invited_by:me.id});
   await db('squareup_notifications','POST',{},{
    recipient_id:id,tracker_id:e.tracker_id,kind:'event',title:'Event invitation',
    message:'You were invited to '+e.title
   }).catch(()=>{});
   return out({ok:true});
  }
  if(p[1]==='tasks'&&p.length===2&&m==='POST'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   const title=String(b.title||'').trim().slice(0,200);
   if(!title)return out({error:'Task name required'},400);
   const assigned=String(b.assigned_to||'');
   if(assigned && !(await db('tracker_members','GET',{tracker_id:'eq.'+e.tracker_id,user_id:'eq.'+assigned})).length)
    return out({error:'Assign only tracker members'},400);
   const rows=await db('squareup_event_tasks','POST',{},{event_id:e.id,title,assigned_to:assigned||null});
   return out(rows[0],201);
  }
  if(p[1]==='tasks'&&p[2]&&m==='PATCH'){
   const rows=await db('squareup_event_tasks','GET',{event_id:'eq.'+e.id,id:'eq.'+p[2]});
   if(!rows.length)return out({error:'Task not found'},404);
   if(e.created_by!==me.id&&rows[0].assigned_to!==me.id)return out({error:'Not your task'},403);
   return out((await db('squareup_event_tasks','PATCH',{event_id:'eq.'+e.id,id:'eq.'+p[2]},{completed:b.completed===true}))[0]);
  }
  if(p[1]==='tasks'&&p[2]&&m==='DELETE'){
   if(e.created_by!==me.id)return out({error:'Organizer only'},403);
   await db('squareup_event_tasks','DELETE',{event_id:'eq.'+e.id,id:'eq.'+p[2]});
   return out({ok:true});
  }
  return out({error:'Not found'},404);
 }catch(error){return out({error:'Event request failed'},500)}
}