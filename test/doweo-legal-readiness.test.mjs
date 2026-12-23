import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {test} from 'node:test';
const read=f=>fs.readFileSync(new URL('../'+f,import.meta.url),'utf8');
const personal=read('index.html'),robotics=read('robotics/app.js');
const authModule=await import('data:text/javascript;base64,'+Buffer.from(read('functions/api/[[path]].js')).toString('base64'));
const owner='12345678-1234-1234-1234-123456789abc',tracker='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',photo='bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
test('all legal routes share the same text and date',()=>{
 for(const page of ['privacy','terms']){
  const html=read(page+'/index.html');assert.equal(html,read(page+'.html'));
  assert.match(html,/Last updated:<\/strong> December 22, 2026/);
  assert.match(html,/mailto:help@doweo\.app/);assert.doesNotMatch(html,/draft for review|pending review/i);
 }
 assert.doesNotMatch(personal,/Draft for review before publication|drafts pending review/i);
});
test('personal and robotics eligibility gates reject invalid age, missing acceptance and underage with session block',()=>{
 for(const source of [personal,robotics]){
  const code=source.match(/const LEGAL_VERSION = '[^']+';[\s\S]*?return \{doweo_age_band:[^\n]+\n\}/)[0];
  const store=new Map();const ctx=vm.createContext({sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  vm.runInContext(code,ctx);
  assert.throws(()=>ctx.signupEligibility('',true),/age in years/);
  assert.throws(()=>ctx.signupEligibility('15',false),/accept/);
  assert.equal(ctx.signupEligibility('13',true).doweo_age_band,'13-17');
  assert.equal(ctx.signupEligibility('18',true).doweo_age_band,'18+');
  assert.equal(ctx.signupEligibility('18',true).doweo_legal_version,'2026-12-22');
  assert.throws(()=>ctx.signupEligibility('12',true),/unavailable/);
  assert.throws(()=>ctx.signupEligibility('22',true),/unavailable/);
 }
 assert.match(personal,/signup\(email, password, \{\.\.\.\(name\?/);
 assert.match(robotics,/doweo_experience:chosen,\.\.\.legalMeta/);
});
async function runDelete({confirmation='DELETE',owned=false,ready=true,malformed=false,storageFail=false}={}){
 const old=globalThis.fetch,calls=[];
 globalThis.fetch=async(url,opts={})=>{
  const u=new URL(url),path=u.pathname;calls.push({path,method:opts.method||'GET',body:opts.body});
  if(path==='/auth/v1/user')return Response.json({id:owner,email:'test@example.invalid',user_metadata:{full_name:'Test'}});
  if(path==='/rest/v1/trackers')return Response.json(owned?[{id:tracker}]:[]);
  if(path==='/rest/v1/rpc/doweo_account_deletion_ready')return Response.json(ready);
  if(path==='/rest/v1/profiles')return Response.json([{photo_key:malformed?'other-user/file':owner+'/'+photo}]);
  if(path==='/rest/v1/squareup_chat_photos'||path==='/rest/v1/squareup_expense_attachments')return Response.json([]);
  if(path==='/storage/v1/object/profile-photos')return Response.json([], {status:storageFail?500:200});
  if(path==='/auth/v1/admin/users/'+owner)return Response.json({});
  throw Error('Unexpected request: '+path);
 };
 try{
  const result=await authModule.onRequest({request:new Request('https://doweo.app/api/account',{method:'DELETE',headers:{Authorization:'Bearer fake','Content-Type':'application/json'},body:JSON.stringify({confirmation,user_id:'not-the-caller'})}),env:{SUPABASE_SERVICE_ROLE_KEY:'fake-test-secret'},params:{path:['account']}});
  return {status:result.status,calls};
 }finally{globalThis.fetch=old}
}
test('account deletion requires confirmation and does not delete owned workspaces',async()=>{
 const a=await runDelete({confirmation:'no'});assert.equal(a.status,400);assert.equal(a.calls.length,1);
 const b=await runDelete({owned:true});assert.equal(b.status,409);assert.equal(b.calls.length,2);
 const c=await runDelete({ready:false});assert.equal(c.status,503);assert.ok(c.calls.every(x=>x.method!=='DELETE'));
});
test('account deletion checks file paths, fails closed and deletes only the authenticated account',async()=>{
 const a=await runDelete({malformed:true});assert.ok(a.status>=400);assert.ok(a.calls.every(x=>x.method!=='DELETE'));
 const b=await runDelete({storageFail:true});assert.ok(b.status>=400);assert.ok(!b.calls.some(x=>x.path.includes('/admin/users/')));
 const c=await runDelete();assert.equal(c.status,200);assert.equal(c.calls.at(-1).path,'/auth/v1/admin/users/'+owner);
 assert.deepEqual(JSON.parse(c.calls.find(x=>x.path==='/storage/v1/object/profile-photos').body).prefixes,[owner+'/'+photo]);
});
test('beta age check also enforced on the server',()=>{
 assert.match(read('beta/index.html'),/age_band:eligibility/);
 assert.match(read('functions/api/beta-signup.js'),/\['13-17','18\+'\]\.includes\(b\.age_band\)/);
});
