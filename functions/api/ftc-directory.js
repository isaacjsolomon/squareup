// Official FIRST FTC directory. Credentials and imports stay on the server.
const BASE='https://pajrdqarszbnrlstoyly.supabase.co';
const API='https://ftc-api.firstinspires.org/v2.0';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean=(v,n=120)=>String(v??'').trim().slice(0,n);
const validNum=v=>/^[1-9][0-9]{0,4}$/.test(String(v));
const validEvent=v=>/^[a-z0-9]{3,40}$/i.test(v);
const quota=new Map();
function limit(id){const now=Date.now();if(quota.size>10000)quota.clear();const a=(quota.get(id)||[]).filter(t=>now-t<60000);if(a.length>=30)return false;a.push(now);quota.set(id,a);return true}
function headers(env){return {apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY}}
async function db(env,table,params={},body){const u=new URL(BASE+'/rest/v1/'+table);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);const res=await fetch(u,{method:body?'POST':'GET',headers:{...headers(env),...(body?{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}:{})},body:body?JSON.stringify(body):undefined});if(!res.ok)throw Error('Directory database unavailable.');return body?null:res.json()}
async function first(env,path,params={}){if(!env.FTC_API_USERNAME||!env.FTC_API_TOKEN)throw Error('FIRST credentials have not been configured.');const u=new URL(API+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);const r=await fetch(u,{headers:{Authorization:'Basic '+btoa(env.FTC_API_USERNAME+':'+env.FTC_API_TOKEN),Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(r.status===401?'FIRST rejected the configured credentials.':'FIRST data is temporarily unavailable.');return r.json()}
async function cache(env,key,ttl,load){const rows=await db(env,'ftc_directory_cache',{cache_key:'eq.'+key,select:'payload,updated_at',limit:'1'});if(rows[0]&&Date.now()-Date.parse(rows[0].updated_at)<ttl)return rows[0].payload;const payload=await load();await db(env,'ftc_directory_cache',{on_conflict:'cache_key'},[{cache_key:key,payload,updated_at:new Date().toISOString()}]);return payload}
async function currentSeason(env){return cache(env,'current-season',86400000,async()=>{const x=await first(env,'');if(!Number.isInteger(x.currentSeason)||x.currentSeason<2023||x.currentSeason>2100)throw Error('FIRST season unavailable.');return x.currentSeason})}
function teamRows(x,season){return (Array.isArray(x.teams)?x.teams:[]).filter(a=>validNum(a.teamNumber)).map(a=>({season,team_number:Number(a.teamNumber),name:clean(a.nameShort||a.nameFull||('Team '+a.teamNumber),160),updated_at:new Date().toISOString()}))}
async function store(env,rows){if(rows.length)await db(env,'ftc_directory_teams',{on_conflict:'season,team_number'},rows)}
function eventRows(x){return (Array.isArray(x.events)?x.events:[]).filter(a=>a.published===true&&validEvent(a.code)).map(a=>({code:clean(a.code,40),name:clean(a.name,160),type:clean(a.typeName||a.type),region:clean(a.regionCode,30),start:clean(a.dateStart,40),end:clean(a.dateEnd,40)}))}
export async function onRequest({request,env}){
 const u=new URL(request.url),mode=u.searchParams.get('mode')||'search';
 if(request.method!=='GET'&&request.method!=='POST')return json({error:'Method not allowed'},405);
 if(!env.SUPABASE_SERVICE_ROLE_KEY)return json({error:'Directory backend not configured.'},503);
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==u.origin)return json({error:'Origin not allowed.'},403);
 const bearer=request.headers.get('Authorization')||'';
 // Bulk import is a separate, operator-only, explicitly enabled operation.
 if(mode==='sync'){
   if(request.method!=='POST'||!env.FTC_DIRECTORY_SYNC_SECRET||bearer!=='Bearer '+env.FTC_DIRECTORY_SYNC_SECRET)return json({error:'Not authorized.'},403);
   if(env.FTC_DIRECTORY_ENABLED!=='true')return json({error:'Full import is disabled pending FIRST usage notification.'},503);
   if(!limit('operator'))return json({error:'Please slow down.'},429);
   try{const season=await currentSeason(env),page=Number(u.searchParams.get('page')||1);if(!Number.isInteger(page)||page<1||page>5000)return json({error:'Invalid page.'},400);const data=await first(env,'/'+season+'/teams',{page});const rows=teamRows(data,season);await store(env,rows);return json({season,page,pageTotal:data.pageTotal,imported:rows.length})}catch(err){return json({error:err.message},502)}
 }
 if(request.method!=='GET')return json({error:'Method not allowed'},405);
 if(!bearer.startsWith('Bearer '))return json({error:'Sign in first.'},401);
 const auth=await fetch(BASE+'/auth/v1/user',{headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:bearer}});
 if(!auth.ok)return json({error:'Sign in first.'},401);
 const user=await auth.json();
 if(!user.id)return json({error:'Sign in first.'},401);
 if(env.FTC_DIRECTORY_ENABLED!=='true'&&user.id!==env.FTC_DIRECTORY_PILOT_USER_ID)return json({error:'FTC directory is awaiting pilot activation.'},503);
 if(!limit(user.id))return json({error:'Please slow down.'},429);
 try{
  const season=await currentSeason(env);
  if(mode==='search'){
   const q=clean(u.searchParams.get('q'),80).replace(/^#/,'').replace(/[^\p{L}\p{N} .'-]/gu,'').trim();
   if(q.length<2)return json({season,teams:[]});
   const number=/^\d+$/.test(q);
   const params={season:'eq.'+season,select:'team_number,name',limit:'20',order:'team_number.asc'};
   if(number)params.number_text='like.'+q+'*';else params.name='ilike.*'+q+'*';
   let teams=await db(env,'ftc_directory_teams',params);
   if(number&&validNum(q)&&u.searchParams.get('live')==='1'&&!teams.some(x=>String(x.team_number)===q)){
     const rows=await cache(env,season+':team:'+q,86400000,async()=>{const x=teamRows(await first(env,'/'+season+'/teams',{teamNumber:q}),season);await store(env,x);return x});
     teams=[...rows.map(({team_number,name})=>({team_number,name})),...teams].slice(0,20);
   }
   return json({season,teams});
  }
  if(mode==='events'){
   const number=u.searchParams.get('number')||'';if(number&&!validNum(number))return json({error:'Invalid team number.'},400);
   const events=await cache(env,season+':events:'+(number||'all'),21600000,async()=>eventRows(await first(env,'/'+season+'/events',number?{teamNumber:number}:{})));
   const q=clean(u.searchParams.get('q'),80).toLowerCase();const upcoming=u.searchParams.get('past')!=='1';const today=new Date().toISOString().slice(0,10);
   const filtered=events.filter(a=>(upcoming?a.end.slice(0,10)>=today:a.end.slice(0,10)<today)&&(!q||(a.name+' '+a.code+' '+a.region).toLowerCase().includes(q))).sort((a,b)=>upcoming?a.start.localeCompare(b.start):b.start.localeCompare(a.start));
   const page=Math.max(1,Math.min(1000,Number(u.searchParams.get('page'))||1));return json({season,events:filtered.slice((page-1)*30,page*30),total:filtered.length,page});
  }
  if(mode==='roster'){
   const code=u.searchParams.get('code')||'';if(!validEvent(code))return json({error:'Invalid event code.'},400);
   const page=Number(u.searchParams.get('page')||1);if(!Number.isInteger(page)||page<1||page>100)return json({error:'Invalid page.'},400);
   const payload=await cache(env,season+':roster:'+code.toUpperCase()+':'+page,21600000,async()=>{
    const events=eventRows(await first(env,'/'+season+'/events',{eventCode:code}));if(!events.length)throw Error('No published event found.');
    const data=await first(env,'/'+season+'/teams',{eventCode:code,excludeNonCompeting:'true',page});const rows=teamRows(data,season);await store(env,rows);return {teams:rows.map(({team_number,name})=>({team_number,name})),pageTotal:data.pageTotal||1};
   });return json({season,...payload,page});
  }
  return json({error:'Invalid directory request.'},400);
 }catch(err){return json({error:err.message||'Directory unavailable.'},502)}
}
