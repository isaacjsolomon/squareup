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
    const e=(await db('squareup_events','POST',{},{
     tracker_id:b.tracker_id,created_by:me.id,title:String(b.title).trim().slice(0,120),
     description:String(b.description||'').slice(0,2000),location:String(b.location||'').slice(0,300),
     starts_at:b.starts_at,ends_at:b.ends_at,...(cover?{cover_url:cover}:{})
    }))[0];
    await db('squareup_event_rsvps','POST',{},{
     event_id:e.id,user_id:me.id,status:'going'
    });
    // Notify existing tracker members; RSVP requires their signed-in account.
    const members=await db('tracker_members','GET',{tracker_id:'eq.'+b.tracker_id});
    const recipients=[...new Set(members.map(x=>x.user_id))].filter(x=>x&&x!==me.id);
    await Promise.allSettled(recipients.map(recipient_id=>
     db('squareup_notifications','POST',{},{
      recipient_id,tracker_id:b.tracker_id,kind:'event',
      title:'New SquareUp event',message:'You are invited to '+e.title
     })
    ));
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