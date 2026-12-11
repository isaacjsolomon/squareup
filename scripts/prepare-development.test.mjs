import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rewriteRuntime,validateKey,isRuntime,PROD_REF,DEV_REF,PROD_KEY} from './prepare-development.mjs';
const key='sb_publishable_test_only';
test('development URL and browser key are rewritten everywhere',()=>{
 const source='https://'+PROD_REF+'.supabase.co '+PROD_KEY+' '+PROD_REF;
 assert.equal(rewriteRuntime(source,key),'https://'+DEV_REF+'.supabase.co '+key+' '+DEV_REF);
});
test('rejects production, empty and secret keys',()=>{
 for(const value of [PROD_KEY,'','sb_secret_test_only','not-a-key'])assert.throws(()=>validateKey(value));
});
test('runtime files include Pages functions but not tests, docs or dotfiles',()=>{
 for(const p of ['index.html','robotics/app.js','functions/api/[[path]].js','_headers'])assert.equal(isRuntime(p),true);
 for(const p of ['.env','.github/workflows/deploy.yml','supabase/migrations/a.sql','test/x.js','docs/a.md','scripts/a.mjs'])assert.equal(isRuntime(p),false);
});
