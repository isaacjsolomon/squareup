import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../functions/api/ftc-directory.js',import.meta.url),'utf8');
const {countryName,teamGeography,geographyOptions,eventMatchesSearch,eventTypeOptions,uniqueSeasonEvents,eventPeriod,seasonEventCounts}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('country aliases have a consistent event-filter value',()=>{
 assert.equal(countryName('USA'),'United States');
 assert.equal(countryName('US'),'United States');
 assert.equal(countryName('United States'),'United States');
 assert.equal(countryName('GB'),'United Kingdom');
});
test('worldwide filters include other teams, previous-season events and registered teams without events',()=>{
 const current=[{country:'USA',region:'USNYNY',type:'Qualifier'}];
 const global=[{country:'Canada',region:'CAON',type:'Championship'},{country:'United States',region:'USNYNY',type:'Qualifier'}];
 const supplement=geographyOptions([[{country:'Brazil',region:'BR',type:'Qualifier'}]],[{regions:['USCA','USNYNY']}]);
 const registered=teamGeography({teams:[{country:'Japan',homeRegion:'JP'},{country:'USA',homeRegion:'USNYNY'}]});
 const actual=geographyOptions([current,global],[supplement,registered]);
 assert.deepEqual(actual.countries,['Brazil','Canada','Japan','United States']);
 assert.deepEqual(actual.regions,['BR','CAON','JP','USCA','USNYNY']);
 assert.deepEqual(actual.types,['Championship','Qualifier']);
});

test('New York includes NYC qualifiers and meets with NY state abbreviations',()=>{
 assert.equal(eventMatchesSearch({name:'NYC Qualifier 8',country:'USA',state:'NY',region:'USNYNY'},'New York'),true);
 assert.equal(eventMatchesSearch({name:'Ravena Qualifier',country:'USA',state:'NY'},'New York'),true);
 assert.equal(eventMatchesSearch({name:'League Meet',country:'USA',state:'NY'},'New York'),true);
 assert.equal(eventMatchesSearch({name:'Qualifier',country:'USA',state:'NJ'},'New York'),false);
 assert.equal(eventMatchesSearch({name:'Meet',country:'Canada',state:'ON'},'Ontario'),true);
});
test('all worldwide scheduled types are retained, independently of the current team',()=>{
 const world=[{type:'Qualifier'},{type:'League Meet'},{type:'Championship'},{type:'Non-Advancement'},{type:'New Official Type'},{type:'qualifier'}];
 assert.deepEqual(eventTypeOptions(world,['League Tournament']),['Championship','League Meet','League Tournament','New Official Type','Non-Advancement','Qualifier']);
});

test('season catalog includes upcoming, completed and date-TBD events without duplicate codes',()=>{
 const all=uniqueSeasonEvents([{code:'USNYNYBRQ4',start:'2026-12-06',end:'2026-12-06'},{code:'usnynybrq4',start:'2026-12-06',end:'2026-12-06'},{code:'USFLROM1',start:'2026-11-07',end:'2026-11-07'},{code:'TESTTBD',start:'',end:''}]);
 assert.equal(all.length,3);
 assert.deepEqual(seasonEventCounts(all,'2026-12-04'),{all:3,upcoming:1,past:1,undated:1});
 assert.equal(eventPeriod({start:'2027-03-14',end:''},'2026-12-04'),'upcoming');
});


test('public profile permissions require both current owner membership and matching claimed workspace',async()=>{
 const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 const owner='11111111-1111-4111-8111-111111111111',stranger='22222222-2222-4222-8222-222222222222',id='33333333-3333-4333-8333-333333333333';
 const claim={id,owner_id:owner,name:'FTC #28432 · Launch Robotics · 2026–27'};
 let user=owner,member=true,claimed=true,writes=0;
 const previous=globalThis.fetch;
 globalThis.fetch=async(url,options={})=>{
  const u=new URL(url),p=u.pathname,k=u.searchParams.get('cache_key');
  if(p.endsWith('/auth/v1/user'))return Response.json({id:user});
  if(p.endsWith('/ftc_directory_cache')){
   if(options.method==='POST'){writes++;return new Response(null,{status:201})}
   if(k==='eq.current-season')return Response.json([{payload:2026,updated_at:new Date().toISOString()}]);
   if(k==='eq.2026:public-team-v1:28432')return Response.json([{payload:{number:28432,name:'Launch Robotics'},updated_at:new Date().toISOString()}]);
   return Response.json([]);
  }
  if(p.endsWith('/trackers'))return Response.json(claimed?[claim]:[]);
  if(p.endsWith('/tracker_members'))return Response.json(member&&user===owner?[{role:'owner'}]:[]);
  throw Error('Unexpected fetch '+u.href);
 };
 const env={SUPABASE_SERVICE_ROLE_KEY:'test',FTC_DIRECTORY_ENABLED:'true'};
 const request=(mode,trackerId=id)=>onRequest({env,request:new Request('https://doweo.app/api/ftc-directory?mode='+mode+'&number=28432',{method:mode==='publish-profile'?'POST':'GET',headers:{Authorization:'Bearer test','Content-Type':'application/json'},...(mode==='publish-profile'?{body:JSON.stringify({trackerId,published:true,bio:'Team profile'})}:{})})});
 try{
  let result=await request('profile');assert.equal(result.status,200);assert.equal((await result.json()).canEdit,true);
  user=stranger;result=await request('publish-profile');assert.equal(result.status,403);assert.equal(writes,0);
  result=await request('profile');assert.equal((await result.json()).canEdit,false);
  user=owner;member=false;result=await request('publish-profile');assert.equal(result.status,403);
  member=true;claimed=false;result=await request('publish-profile');assert.equal(result.status,403);
  claimed=true;result=await request('publish-profile',stranger);assert.equal(result.status,403);
  result=await request('publish-profile');assert.equal(result.status,200);assert.equal(writes,1);
 }finally{globalThis.fetch=previous}
});


test('team social handles normalize to platform-specific HTTPS profile links',async()=>{
 const {normalizeTeamSocial}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
 assert.equal(normalizeTeamSocial('instagram','aimrobotics_'),'https://www.instagram.com/aimrobotics_/');
 assert.equal(normalizeTeamSocial('instagram','@aimrobotics_'),'https://www.instagram.com/aimrobotics_/');
 assert.equal(normalizeTeamSocial('tiktok','@team28432'),'https://www.tiktok.com/@team28432');
 assert.equal(normalizeTeamSocial('youtube','team28432'),'https://www.youtube.com/@team28432');
 assert.equal(normalizeTeamSocial('github','team28432'),'https://github.com/team28432');
 assert.equal(normalizeTeamSocial('website','example.org'),'https://example.org/');
 assert.equal(normalizeTeamSocial('youtube','https://www.youtube.com/channel/UC123'),'https://www.youtube.com/channel/UC123');
 assert.equal(normalizeTeamSocial('instagram',''),'');
 assert.throws(()=>normalizeTeamSocial('instagram','https://example.org/team'));
 assert.throws(()=>normalizeTeamSocial('instagram','javascript:alert(1)'));
});
