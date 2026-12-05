import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../functions/api/robotics-graphic-ai.js',import.meta.url),'utf8');
const {validateGraphicPlan}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
test('AI plan contains only supported layout fields and exact metric keys',()=>{
 const p=validateGraphicPlan({topic:'outreach',format:'square',style:'hero',palette:'navy',metrics:['people','hours','people','invented'],amount:99999});
 assert.deepEqual(p,{topic:'outreach',format:'square',style:'hero',palette:'navy',metrics:['people','hours']});
 assert.throws(()=>validateGraphicPlan({...p,format:'javascript:'}));
 assert.throws(()=>validateGraphicPlan({...p,metrics:['made-up']}));
});
