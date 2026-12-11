import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const source=await fs.readFile(new URL('../functions/api/[[path]].js',import.meta.url),'utf8');
const {onRequest}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const actor='11111111-1111-4111-8111-111111111111';
const foreign='22222222-2222-4222-8222-222222222222';
async function run({token=true,auth='ok',body={program:'FTC',number:'12345',p_actor:foreign,user_id:foreign}}={}){
  const original=globalThis.fetch;let rpc=null;let requests=0;
  globalThis.fetch=async(input,options={})=>{
    requests++;const url=new URL(input);
    if(url.pathname==='/auth/v1/user'){
      if(auth==='network')throw Error('offline');
      if(auth==='unavailable')return new Response(null,{status:503});
      if(auth==='invalid')return Response.json({error:'invalid'},{status:401});
      if(auth==='malformed')return new Response('not JSON',{status:200});
      if(auth==='no-id')return Response.json({email:'example@example.test'});
      if(auth==='bad-id')return Response.json({id:'not-a-uuid'});
      return Response.json({id:actor,email:'example@example.test',user_metadata:{full_name:'Test'}});
    }
    if(url.pathname==='/rest/v1/rpc/doweo_robotics_join'){rpc=JSON.parse(options.body);return Response.json({ok:true});}
    throw Error('Unexpected fetch');
  };
  try{
    const request=new Request('https://example.test/api/robotics-join-requests',{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer test-token'}:{})},body:JSON.stringify(body)});
    const response=await onRequest({request,env:{SUPABASE_SERVICE_ROLE_KEY:'test-only'},params:{path:['robotics-join-requests']}});
    return {status:response.status,rpc,requests};
  }finally{globalThis.fetch=original;}
}
test('missing bearer fails before any backend request',async()=>{const x=await run({token:false});assert.equal(x.status,401);assert.equal(x.requests,0)});
for(const auth of ['invalid','malformed','no-id','bad-id'])test('rejects '+auth+' session before privileged RPC',async()=>{const x=await run({auth});assert.equal(x.status,401);assert.equal(x.rpc,null);assert.equal(x.requests,1)});
for(const auth of ['network','unavailable'])test('auth '+auth+' returns retryable 503 without privileged RPC',async()=>{const x=await run({auth});assert.equal(x.status,503);assert.equal(x.rpc,null);assert.equal(x.requests,1)});
test('join request actor always comes from verified session',async()=>{const x=await run();assert.equal(x.status,200);assert.equal(x.rpc.p_actor,actor);assert.notEqual(x.rpc.p_actor,foreign);assert.equal(x.rpc.p_number,'12345');assert.equal(x.rpc.p_action,'request')});
