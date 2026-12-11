import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

// Cloudflare Pages modules are ES modules even without package.json.
const source = await fs.readFile(new URL('../functions/api/ftc-directory.js',import.meta.url),'utf8');
const { onRequest, normalizeTeamSocial } = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const id='11111111-1111-4111-8111-111111111111';
const other='22222222-2222-4222-8222-222222222222';
const owner='33333333-3333-4333-8333-333333333333';
const stranger='44444444-4444-4444-8444-444444444444';
const env={SUPABASE_SERVICE_ROLE_KEY:'test-only-key',FTC_DIRECTORY_ENABLED:'true'};
const now=new Date().toISOString();
const reply=data=>Response.json(data);
async function scenario({user=owner,role='owner',claims=1,trackerId=id,token=true,published=true,mode='publish-profile'}={}) {
  let writes=0;
  const original=globalThis.fetch;
  globalThis.fetch=async (input,options={})=>{
    const url=new URL(input);
    if(url.pathname==='/auth/v1/user')return reply({id:user});
    if(url.pathname==='/rest/v1/trackers')return reply(Array.from({length:claims},(_,i)=>({id:i?other:id,owner_id:owner,name:'FTC #12345 · Test team'})));
    if(url.pathname==='/rest/v1/tracker_members')return reply(role?[{role}]:[]);
    if(url.pathname==='/rest/v1/ftc_directory_cache'){
      if(options.method==='POST'){writes++;return new Response(null,{status:204});}
      const key=url.searchParams.get('cache_key');
      if(key==='eq.current-season')return reply([{payload:2026,updated_at:now}]);
      if(key==='eq.public-ftc-profile-v1:12345')return reply([{payload:{trackerId:id,published,bio:'Test team',links:{}},updated_at:now}]);
      if(key==='eq.2026:public-team-v1:12345')return reply([{payload:{number:12345,name:'Test team'},updated_at:now}]);
    }
    throw Error('Unexpected fetch in test: '+url.pathname);
  };
  try {
    const request=new Request('https://example.test/api/ftc-directory?mode='+mode+'&number=12345',{
      method:mode==='profile'?'GET':'POST',
      headers:{...(token?{Authorization:'Bearer test-token'}:{}),'Content-Type':'application/json'},
      ...(mode==='profile'?{}:{body:JSON.stringify({trackerId,published:true,bio:'Test team',links:{instagram:'test.team'}})})
    });
    const response=await onRequest({request,env});
    return {status:response.status,body:await response.json(),writes};
  } finally { globalThis.fetch=original; }
}
test('anonymous publishing fails without a database write',async()=>{const x=await scenario({token:false});assert.equal(x.status,401);assert.equal(x.writes,0)});
test('unrelated user cannot publish',async()=>{const x=await scenario({user:stranger});assert.equal(x.status,403);assert.equal(x.writes,0)});
test('owner must still be a current member',async()=>{const x=await scenario({role:null});assert.equal(x.status,403);assert.equal(x.writes,0)});
test('non-owner membership does not permit publishing',async()=>{const x=await scenario({role:'member'});assert.equal(x.status,403);assert.equal(x.writes,0)});
test('wrong workspace ID cannot publish',async()=>{const x=await scenario({trackerId:other});assert.equal(x.status,403);assert.equal(x.writes,0)});
test('ambiguous duplicate claims cannot publish',async()=>{const x=await scenario({claims:2});assert.equal(x.status,403);assert.equal(x.writes,0)});
test('owner of a unique claimed workspace can publish',async()=>{const x=await scenario();assert.equal(x.status,200);assert.equal(x.writes,1);assert.equal(x.body.saved,true)});
test('unrelated users see no unpublished or editable profile',async()=>{const x=await scenario({user:stranger,published:false,mode:'profile'});assert.equal(x.status,200);assert.equal(x.body.profile,null);assert.equal(x.body.editable,null);assert.equal(x.body.canEdit,false);assert.equal(x.body.editableTrackerId,undefined);assert.equal(x.writes,0)});
test('unrelated users can read only the published profile',async()=>{const x=await scenario({user:stranger,mode:'profile'});assert.equal(x.status,200);assert.equal(x.body.profile.bio,'Test team');assert.equal(x.body.editable,null);assert.equal(x.body.canEdit,false)});
test('social handles expand to safe links and deceptive host is rejected',()=>{assert.equal(normalizeTeamSocial('instagram','@test.team'),'https://www.instagram.com/test.team/');assert.throws(()=>normalizeTeamSocial('instagram','https://instagram.com.example.test/profile'));assert.throws(()=>normalizeTeamSocial('website','http://example.test'))});
