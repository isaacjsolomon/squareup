// Official FIRST FTC directory. Credentials and imports stay on the server.
const BASE='https://pajrdqarszbnrlstoyly.supabase.co';
const API='https://ftc-api.firstinspires.org/v2.0';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const clean=(v,n=120)=>String(v??'').trim().slice(0,n);
export function normalizeTeamSocial(platform,raw){
 const v=String(raw??'').trim();if(!v||v==='https://')return '';
 if(v.length>500)throw Error('Social link is too long.');
 const hosts={instagram:['instagram.com','www.instagram.com'],tiktok:['tiktok.com','www.tiktok.com'],youtube:['youtube.com','www.youtube.com','youtu.be'],github:['github.com'],website:[]};
 if(!Object.hasOwn(hosts,platform))throw Error('Unsupported platform.');
 const handle=v.replace(/^@/,'');
 if(platform!=='website'&&/^[\p{L}\p{N}_.-]{1,100}$/u.test(handle)&&!handle.includes('..')&&!handle.startsWith('.')&&!handle.endsWith('.')&&!handle.startsWith('-')&&!handle.endsWith('-')){
  if(platform==='instagram')return 'https://www.instagram.com/'+encodeURIComponent(handle)+'/';
  if(platform==='tiktok')return 'https://www.tiktok.com/@'+encodeURIComponent(handle);
  if(platform==='youtube')return 'https://www.youtube.com/@'+encodeURIComponent(handle);
  if(platform==='github')return 'https://github.com/'+encodeURIComponent(handle);
 }
 let url;try{url=new URL(/^https?:\/\//i.test(v)?v:'https://'+v)}catch{throw Error('Enter a valid '+platform+' username or HTTPS link.')}
 if(url.protocol!=='https:'||url.username||url.password||url.port||!url.hostname.includes('.')||(hosts[platform].length&&!hosts[platform].includes(url.hostname)))throw Error('Enter a valid official '+platform+' username or HTTPS link.');
 if(platform!=='website'&&url.pathname==='/')throw Error('Enter the team’s '+platform+' profile username or link.');
 return url.href;
}
const validNum=v=>/^[1-9][0-9]{0,4}$/.test(String(v));
const validEvent=v=>/^[a-z0-9]{3,40}$/i.test(v);
const quota=new Map();
function limit(id){const now=Date.now();if(quota.size>10000)quota.clear();const a=(quota.get(id)||[]).filter(t=>now-t<60000);if(a.length>=30)return false;a.push(now);quota.set(id,a);return true}
function headers(env){return {apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_ROLE_KEY}}
async function db(env,table,params={},body){const u=new URL(BASE+'/rest/v1/'+table);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);const res=await fetch(u,{method:body?'POST':'GET',headers:{...headers(env),...(body?{'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'}:{})},body:body?JSON.stringify(body):undefined});if(!res.ok)throw Error('Directory database unavailable.');return body?null:res.json()}
async function first(env,path,params={}){
 const username=String(env.FTC_API_USERNAME||'').trim(),token=String(env.FTC_API_TOKEN||'').trim();
 if(!username||!token)throw Error('FIRST credentials have not been configured.');
 const u=new URL(API+path);for(const [k,v] of Object.entries(params))u.searchParams.set(k,v);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  let r;
  try{r=await fetch(u,{headers:{Authorization:'Basic '+btoa(username+':'+token),Accept:'application/json'},redirect:'manual',signal:controller.signal})}
  catch{throw Error(controller.signal.aborted?'FIRST API request timed out. Please try again.':'Could not connect to the FIRST API.')}
  if(r.status===401||r.status===403)throw Error('FIRST rejected the configured credentials (HTTP '+r.status+').');
  if(r.status>=300&&r.status<400)throw Error('FIRST API returned an unexpected redirect (HTTP '+r.status+').');
  if(!r.ok)throw Error('FIRST API is temporarily unavailable (HTTP '+r.status+').');
  try{return await r.json()}catch{throw Error(controller.signal.aborted?'FIRST API response timed out.':'FIRST API returned an invalid JSON response.')}
 }finally{clearTimeout(timer)}
}
async function cache(env,key,ttl,load){const rows=await db(env,'ftc_directory_cache',{cache_key:'eq.'+key,select:'payload,updated_at',limit:'1'});if(rows[0]&&Date.now()-Date.parse(rows[0].updated_at)<ttl)return rows[0].payload;const payload=await load();await db(env,'ftc_directory_cache',{on_conflict:'cache_key'},[{cache_key:key,payload,updated_at:new Date().toISOString()}]);return payload}
async function currentSeason(env){return cache(env,'current-season',86400000,async()=>{const x=await first(env,'');if(!Number.isInteger(x.currentSeason)||x.currentSeason<2023||x.currentSeason>2100)throw Error('FIRST season unavailable.');return x.currentSeason})}
function teamRows(x,season){return (Array.isArray(x.teams)?x.teams:[]).filter(a=>validNum(a.teamNumber)).map(a=>({season,team_number:Number(a.teamNumber),name:clean(a.nameShort||a.nameFull||('Team '+a.teamNumber),160),updated_at:new Date().toISOString()}))}
async function store(env,rows){if(rows.length)await db(env,'ftc_directory_teams',{on_conflict:'season,team_number'},rows)}
export function eventRows(x){return (Array.isArray(x.events)?x.events:[]).filter(a=>validEvent(a.code)).map(a=>({code:clean(a.code,40),name:clean(a.name,160),type:clean(a.typeName||a.type),region:clean(a.regionCode,30),country:clean(a.country,100),city:clean(a.city,100),state:clean(a.stateprov||a.stateProv||a.state,100),venue:clean(a.venue,150),start:clean(a.dateStart,40),end:clean(a.dateEnd,40)}))}

const countryAliases=new Map(Object.entries({
 'us':'United States','usa':'United States','u.s.a.':'United States','united states of america':'United States',
 'uk':'United Kingdom','u.k.':'United Kingdom','great britain':'United Kingdom','gb':'United Kingdom','gbr':'United Kingdom',
 'kor':'South Korea','republic of korea':'South Korea','korea, republic of':'South Korea','korea':'South Korea',
 'turkey':'Türkiye','turkiye':'Türkiye','türkiye':'Türkiye','czech republic':'Czechia',
 'the netherlands':'Netherlands','viet nam':'Vietnam','hong kong sar':'Hong Kong'
}));
const displayCountries=new Intl.DisplayNames(['en'],{type:'region',fallback:'none'});
export function countryName(value){
 const v=clean(value,100);if(!v)return '';
 const alias=countryAliases.get(v.toLowerCase());if(alias)return alias;
 if(/^[A-Za-z]{2}$/.test(v)){try{return displayCountries.of(v.toUpperCase())||v}catch{}}
 return v;
}
const regionCode=value=>clean(value,80).toUpperCase();
const stateNames=Object.fromEntries('AL:Alabama|AK:Alaska|AZ:Arizona|AR:Arkansas|CA:California|CO:Colorado|CT:Connecticut|DE:Delaware|DC:District of Columbia|FL:Florida|GA:Georgia|HI:Hawaii|ID:Idaho|IL:Illinois|IN:Indiana|IA:Iowa|KS:Kansas|KY:Kentucky|LA:Louisiana|ME:Maine|MD:Maryland|MA:Massachusetts|MI:Michigan|MN:Minnesota|MS:Mississippi|MO:Missouri|MT:Montana|NE:Nebraska|NV:Nevada|NH:New Hampshire|NJ:New Jersey|NM:New Mexico|NY:New York|NC:North Carolina|ND:North Dakota|OH:Ohio|OK:Oklahoma|OR:Oregon|PA:Pennsylvania|RI:Rhode Island|SC:South Carolina|SD:South Dakota|TN:Tennessee|TX:Texas|UT:Utah|VT:Vermont|VA:Virginia|WA:Washington|WV:West Virginia|WI:Wisconsin|WY:Wyoming'.split('|').map(s=>s.split(':')));
const provinceNames=Object.fromEntries('AB:Alberta|BC:British Columbia|MB:Manitoba|NB:New Brunswick|NL:Newfoundland and Labrador|NS:Nova Scotia|NT:Northwest Territories|NU:Nunavut|ON:Ontario|PE:Prince Edward Island|QC:Quebec|SK:Saskatchewan|YT:Yukon'.split('|').map(s=>s.split(':')));
const searchNormalize=value=>String(value??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function eventMatchesSearch(event,query){
 const q=searchNormalize(query);if(!q)return true;
 const country=countryName(event.country),region=regionCode(event.region),state=String(event.state||'').toUpperCase();
 const names=country==='United States'?stateNames:country==='Canada'?provinceNames:{};
 const regionNames=region.startsWith('US')?stateNames:region.startsWith('CA')?provinceNames:{};
 const stateName=names[state]||regionNames[region.slice(2,4)]||'';
 const nyc=region.startsWith('USNYNY')||/\bNYC\b/i.test(event.name||'')||/^(New York|Brooklyn|Bronx|Queens|Staten Island|Manhattan)$/i.test(event.city||'');
 const text=searchNormalize([event.name,event.code,event.region,event.country,country,event.city,event.state,stateName,event.venue,event.type,nyc?'NYC New York City':''].filter(Boolean).join(' '));
 return text.includes(q)||q.split(' ').every(word=>text.split(' ').includes(word));
}
export function eventTypeOptions(events,extraTypes=[]){
 const byKey=new Map();
 for(const value of [...events.map(event=>event.type),...extraTypes]){
  const name=clean(value,80);if(name&&!byKey.has(name.toLowerCase()))byKey.set(name.toLowerCase(),name);
 }
 return [...byKey.values()].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}));
}
const uniqueValues=values=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}));
export function teamGeography(data){
 const teams=Array.isArray(data?.teams)?data.teams:[];
 return {countries:uniqueValues(teams.map(a=>countryName(a.country))),regions:uniqueValues(teams.map(a=>regionCode(a.homeRegion)))};
}
export function geographyOptions(eventGroups=[],extras=[]){
 const countries=[],regions=[],types=[];
 for(const group of eventGroups)for(const event of group||[]){
  countries.push(countryName(event.country));regions.push(regionCode(event.region));types.push(clean(event.type,80));
 }
 for(const extra of extras){countries.push(...(extra?.countries||[]).map(countryName));regions.push(...(extra?.regions||[]).map(regionCode));types.push(...(extra?.types||[]))}
 return {countries:uniqueValues(countries),regions:uniqueValues(regions),types:eventTypeOptions([],types)};
}
export function uniqueSeasonEvents(rows){const byCode=new Map();for(const row of rows||[]){if(!row||!validEvent(row.code))continue;const key=row.code.toUpperCase();byCode.set(key,{...byCode.get(key),...row})}return [...byCode.values()]}
async function seasonEvents(env,season,number=''){
 const suffix=number||'all',key=season+':events-v5:'+suffix;
 const cached=await db(env,'ftc_directory_cache',{cache_key:'eq.'+key,select:'payload,updated_at',limit:'1'});
 if(cached[0]&&Date.now()-Date.parse(cached[0].updated_at)<900000)return uniqueSeasonEvents(cached[0].payload);
 const old=async()=>{if(cached[0]?.payload?.length)return uniqueSeasonEvents(cached[0].payload);for(const version of ['v4','v3']){const rows=await db(env,'ftc_directory_cache',{cache_key:'eq.'+season+':events-'+version+':'+suffix,select:'payload',limit:'1'});if(rows[0]?.payload?.length)return uniqueSeasonEvents(rows[0].payload)}return []};
 try{
  const data=await first(env,'/'+season+'/events',number?{teamNumber:number}:{});
  if(!Array.isArray(data.events))throw Error('FIRST returned an incomplete event listing.');
  const events=uniqueSeasonEvents(eventRows(data));
  if(!number&&!events.length)throw Error('FIRST returned an empty worldwide listing.');
  await db(env,'ftc_directory_cache',{on_conflict:'cache_key'},[{cache_key:key,payload:events,updated_at:new Date().toISOString()}]);
  return events;
 }catch(err){const prior=await old();if(prior.length)return prior;throw err}
}
export function eventPeriod(event,today){const end=(event.end||event.start||'').slice(0,10);return !end?'undated':end>=today?'upcoming':'past'}
export function seasonEventCounts(events,today){const counts={all:events.length,upcoming:0,past:0,undated:0};for(const event of events)counts[eventPeriod(event,today)]++;return counts}

// Supplement worldwide current-season events with official region allocations, leagues,
// and the preceding season. These are filter options only; event results remain current-season.
async function extraGeography(env,season){
 return cache(env,season+':geography-supplement-v1',86400000,async()=>{
  const sources=await Promise.allSettled([
   seasonEvents(env,season-1),
   first(env,'/'+season+'/advancement'),
   first(env,'/'+season+'/leagues')
  ]);
  const past=sources[0].status==='fulfilled'?sources[0].value:[];
  const allocations=sources[1].status==='fulfilled'&&Array.isArray(sources[1].value)?sources[1].value:[];
  const leagues=sources[2].status==='fulfilled'&&Array.isArray(sources[2].value?.leagues)?sources[2].value.leagues:[];
  return geographyOptions([past],[{regions:[...allocations.map(x=>x.regionCode),...leagues.map(x=>x.region)]}]);
 });
}
// The existing authorized team sync records only country and region sets per page.
// Browsing competitions never triggers a bulk import or exposes private team trackers.
async function registeredGeography(env,season){
 const rows=await db(env,'ftc_directory_cache',{cache_key:'like.'+season+':geo-team-page:*',select:'payload',order:'cache_key.asc',limit:'1000'});
 return rows.map(row=>row.payload).filter(Boolean);
}

export async function onRequest(context){
 try{return await handleRequest(context)}catch{console.error('FTC directory: unexpected request failure');return json({error:'FTC directory server encountered an unexpected error.'},502)}
}
async function handleRequest({request,env}){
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
   try{const season=await currentSeason(env),page=Number(u.searchParams.get('page')||1);if(!Number.isInteger(page)||page<1||page>5000)return json({error:'Invalid page.'},400);const data=await first(env,'/'+season+'/teams',{page});const rows=teamRows(data,season);await store(env,rows);await db(env,'ftc_directory_cache',{on_conflict:'cache_key'},[{cache_key:season+':geo-team-page:'+page,payload:teamGeography(data),updated_at:new Date().toISOString()}]);return json({season,page,pageTotal:data.pageTotal,imported:rows.length})}catch(err){return json({error:err.message},502)}
 }
 if(request.method!=='GET'&&!(request.method==='POST'&&mode==='publish-profile'))return json({error:'Method not allowed'},405);
 if(!bearer.startsWith('Bearer '))return json({error:'Sign in first.'},401);
 let auth;
 try{auth=await fetch(BASE+'/auth/v1/user',{headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:bearer}})}catch{return json({error:'Could not reach DoWeo authentication. Please try again.'},502)}
 if(auth.status>=500)return json({error:'DoWeo authentication is temporarily unavailable.'},502);
 if(!auth.ok)return json({error:'Sign in first.'},401);
 const user=await auth.json();
 if(!user.id)return json({error:'Sign in first.'},401);
 if(env.FTC_DIRECTORY_ENABLED!=='true'&&user.id!==env.FTC_DIRECTORY_PILOT_USER_ID)return json({error:'FTC directory is awaiting pilot activation.'},503);
 if(!limit(user.id))return json({error:'Please slow down.'},429);
 try{
  const season=await currentSeason(env);

  if(mode==='profile'||mode==='publish-profile'||mode==='awards'){
   const number=u.searchParams.get('number')||'';
   if(!validNum(number))return json({error:'Invalid team number.'},400);
   const key='public-ftc-profile-v1:'+number;
   const savedRows=mode==='awards'?[]:await db(env,'ftc_directory_cache',{cache_key:'eq.'+key,select:'payload',limit:'1'});
   const saved=savedRows[0]?.payload;
   // The existing unique FTC team workspace is the DoWeo claim. Directory lookup
   // alone never creates a claim. Require current ownership AND membership.
   const claims=mode==='awards'?[]:await db(env,'trackers',{name:'like.FTC #'+number+' · *',select:'id,owner_id,name',limit:'2'});
   const claim=claims.length===1&&String(claims[0].name).startsWith('FTC #'+number+' · ')?claims[0]:null;
   const membership=claim&&String(claim.owner_id).toLowerCase()===String(user.id).toLowerCase()
     ?(await db(env,'tracker_members',{tracker_id:'eq.'+claim.id,user_id:'eq.'+user.id,select:'role',limit:'2'})).find(row=>row.role==='owner'):null;
   const canEdit=Boolean(claim&&membership);
   if(mode==='publish-profile'){
    if(request.method!=='POST')return json({error:'Method not allowed.'},405);
    const value=await request.json();
    if(!value||typeof value!=='object'||!/^[0-9a-f-]{36}$/i.test(String(value.trackerId)))return json({error:'Invalid team workspace.'},400);
    if(!canEdit||String(claim.id)!==String(value.trackerId))return json({error:'Only a current owner and member of the claimed DoWeo team may edit its profile.'},403);
    const tracker=claim;
    if(saved?.trackerId&&saved.trackerId!==tracker.id){
      const existing=(await db(env,'trackers',{id:'eq.'+saved.trackerId,select:'id,name',limit:'1'}))[0];
      if(existing&&String(existing.name).startsWith('FTC #'+number+' · '))return json({error:'A different workspace already manages this public profile.'},409);
    }
    const links={};
    for(const platform of ['instagram','tiktok','youtube','github','website']){
      try{const link=normalizeTeamSocial(platform,value.links?.[platform]);if(link)links[platform]=link}
      catch(err){return json({error:err.message},400)}
    }
    // Accept only bounded raster image data, never SVG, external image URLs or HTML.
    const imageData=(raw,max)=>{if(raw==null||raw==='')return '';if(typeof raw!=='string'||raw.length>max||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(raw))throw Error('Choose a supported, smaller team image.');return raw};
    const logo=imageData(value.logo,140000),banner=imageData(value.banner,420000);
    const projectItems=Array.isArray(value.projectItems)?value.projectItems.slice(0,12).map(p=>({title:clean(p?.title,100),description:clean(p?.description,300)})).filter(p=>p.title):undefined;
    const publicData={published:value.published===true,bio:clean(value.bio,500),interests:clean(value.interests,240),projects:clean(value.projects,1000),collaboration:value.collaboration===true,links,logo,banner,...(projectItems?{projectItems}:{})};
    await db(env,'ftc_directory_cache',{on_conflict:'cache_key'},[{cache_key:key,payload:{trackerId:tracker.id,...publicData},updated_at:new Date().toISOString()}]);
    return json({saved:true});
   }
   if(mode==='profile'){
    const data=await cache(env,season+':public-team-v1:'+number,86400000,async()=>{
     const x=await first(env,'/'+season+'/teams',{teamNumber:number});
     const a=(x.teams||[]).find(t=>String(t.teamNumber)===number);
     if(!a)throw Error('No official team found for this season.');
     let website='';try{const v=new URL(a.website);if(v.protocol==='https:'&&!v.username&&!v.password)website=v.href}catch{}
     return {number:Number(number),name:clean(a.nameShort||a.nameFull||'Team '+number,160),city:clean(a.city,80),state:clean(a.stateProv||a.stateprov,80),country:countryName(a.country),region:clean(a.homeRegion,80),website};
    });
    let publicProfile=null,editable=canEdit?{}:null;
    if(claim&&saved?.trackerId===claim.id){
      const {published,bio,interests,projects,collaboration,links,logo,banner,projectItems}=saved;
      const fields={published,bio,interests,projects,collaboration,links,logo,banner,projectItems};
      if(published)publicProfile=fields;
      if(canEdit)editable=fields;
    }
    return json({season,team:data,profile:publicProfile,editable,canEdit,...(canEdit?{editableTrackerId:claim.id}:{})});
   }
   const selected=Number(u.searchParams.get('season')||season);
   if(!Number.isInteger(selected)||selected<2019||selected>season)return json({error:'Invalid season.'},400);
   const payload=await cache(env,selected+':public-awards-v1:'+number,86400000,async()=>{
    const events=await seasonEvents(env,selected,number);
    const past=events.filter(ev=>eventPeriod(ev,new Date().toISOString().slice(0,10))==='past'||ev.start?.slice(0,10)<=new Date().toISOString().slice(0,10));
    const awards=[];
    for(let i=0;i<past.length;i+=4){
     const batch=await Promise.all(past.slice(i,i+4).map(async ev=>{
      const result=await first(env,'/'+selected+'/awards/'+encodeURIComponent(ev.code)+'/'+number);
      if(!Array.isArray(result.awards)&&result.awards!==null)throw Error('FIRST returned an incomplete awards response.');
      return (result.awards||[]).filter(a=>String(a.teamNumber)===number&&!a.person).map(a=>({name:clean(a.name||a.awardName||'Award',160),event:ev.name,code:ev.code,date:ev.start}));
     }));
     awards.push(...batch.flat());
    }
    return {awards,events:events.length,syncedAt:new Date().toISOString()};
   });
   return json({season:selected,...payload});
  }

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
   const events=await seasonEvents(env,season,number);
   const [worldwide,supplement,registered]=await Promise.allSettled([number?seasonEvents(env,season):Promise.resolve(events),extraGeography(env,season),registeredGeography(env,season)]);
   const geo=geographyOptions([events,worldwide.status==='fulfilled'?worldwide.value:[]],[...(supplement.status==='fulfilled'?[supplement.value]:[]),...(registered.status==='fulfilled'?registered.value:[])]);
   const q=clean(u.searchParams.get('q'),80).toLowerCase(),country=countryName(u.searchParams.get('country')),region=regionCode(u.searchParams.get('region')),type=clean(u.searchParams.get('type'),80);
   const scope=u.searchParams.get('scope')||(u.searchParams.get('past')==='1'?'past':'all'),today=new Date().toISOString().slice(0,10);
   const filtered=events.filter(a=>(scope==='all'||eventPeriod(a,today)===scope)&&(!country||countryName(a.country)===country)&&(!region||regionCode(a.region)===region)&&(!type||a.type.toLowerCase()===type.toLowerCase())&&eventMatchesSearch(a,q)).sort((a,b)=>{if(scope==='all'){const order={upcoming:0,undated:1,past:2},x=eventPeriod(a,today),y=eventPeriod(b,today);if(x!==y)return order[x]-order[y];if(x==='past')return b.start.localeCompare(a.start)}return scope==='past'?b.start.localeCompare(a.start):a.start.localeCompare(b.start)});
   const page=Math.max(1,Math.min(1000,Math.floor(Number(u.searchParams.get('page'))||1)));return json({season,events:filtered.slice((page-1)*30,page*30),total:filtered.length,page,seasonCounts:seasonEventCounts(events,today),worldwideCounts:seasonEventCounts(worldwide.status==='fulfilled'?worldwide.value:events,today),countries:geo.countries,regions:geo.regions,types:eventTypeOptions(worldwide.status==='fulfilled'?worldwide.value:events,events.map(a=>a.type))});
  }
  if(mode==='roster'){
   const code=u.searchParams.get('code')||'';if(!validEvent(code))return json({error:'Invalid event code.'},400);
   const page=Number(u.searchParams.get('page')||1);if(!Number.isInteger(page)||page<1||page>100)return json({error:'Invalid page.'},400);
   const payload=await cache(env,season+':roster-v2:'+code.toUpperCase()+':'+page,21600000,async()=>{
    const events=eventRows(await first(env,'/'+season+'/events',{eventCode:code}));if(!events.length)throw Error('No official event found.');
    const data=await first(env,'/'+season+'/teams',{eventCode:code,excludeNonCompeting:'true',page});const rows=teamRows(data,season);await store(env,rows);return {teams:rows.map(({team_number,name})=>({team_number,name})),pageTotal:data.pageTotal||1};
   });return json({season,...payload,page});
  }
  return json({error:'Invalid directory request.'},400);
 }catch(err){return json({error:err.message||'Directory unavailable.'},502)}
}
