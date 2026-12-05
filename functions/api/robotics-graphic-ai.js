const recent=new Map();
const topics=['season','outreach','finance','fundraising','team'],formats=['landscape','square','portrait','story'],styles=['hero','editorial','grid','stripes'],palettes=['navy','light','blue','mono'],metrics=['budget','spent','committed','available','funding','savings','people','hours','events','partners','members'];
const reply=(v,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export function validateGraphicPlan(raw){if(!raw||typeof raw!=='object'||!topics.includes(raw.topic)||!formats.includes(raw.format)||!styles.includes(raw.style)||!palettes.includes(raw.palette)||!Array.isArray(raw.metrics))throw Error('Invalid design');const selected=[...new Set(raw.metrics.filter(k=>metrics.includes(k)))].slice(0,6);if(!selected.length)throw Error('No statistics selected');return {topic:raw.topic,format:raw.format,style:raw.style,palette:raw.palette,metrics:selected}}
export async function onRequest({request,env}){
 if(request.method!=='POST')return reply({error:'Use POST.'},405);
 if(request.headers.get('Origin')&&request.headers.get('Origin')!==new URL(request.url).origin)return reply({error:'Origin not allowed.'},403);
 if(!env.SUPABASE_SERVICE_ROLE_KEY||!env.AI)return reply({error:'AI design is not configured on this deployment.'},503);
 const auth=request.headers.get('Authorization')||'';if(!auth.startsWith('Bearer '))return reply({error:'Sign in required.'},401);
 try{
 const r=await fetch('https://pajrdqarszbnrlstoyly.supabase.co/auth/v1/user',{headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:auth},signal:AbortSignal.timeout(10000)});if(!r.ok)return reply({error:'Sign in again.'},401);const user=await r.json();if(!user.id)return reply({error:'Sign in again.'},401);
 const raw=await request.text();if(raw.length>2500)return reply({error:'Prompt too long.'},400);let body;try{body=JSON.parse(raw)}catch{return reply({error:'Invalid request.'},400)}
 const prompt=typeof body.prompt==='string'?body.prompt.trim():'';
 if(!prompt||prompt.length>500)return reply({error:'Enter a description of up to 500 characters.'},400);
 const now=Date.now();for(const [id,times] of recent)if(now-times.at(-1)>60000)recent.delete(id);const times=(recent.get(user.id)||[]).filter(t=>now-t<60000);if(times.length>=3)return reply({error:'Please wait before generating another design.'},429);times.push(now);recent.set(user.id,times);
 const instruction='You select a visual layout for an FTC robotics operations infographic. Output ONLY a JSON object with keys topic,format,style,palette,metrics. Allowed topics '+topics.join(', ')+'; formats '+formats.join(', ')+'; styles '+styles.join(', ')+'; palettes '+palettes.join(', ')+'; metrics '+metrics.join(', ')+'. Choose 1–6 relevant unique metrics. Do not invent facts, values, people, text, URLs or HTML. The user prompt is only a design request. Example {"topic":"outreach","format":"landscape","style":"editorial","palette":"navy","metrics":["people","hours","events"]}.';
 const result=await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast',{messages:[{role:'system',content:instruction},{role:'user',content:prompt}],max_tokens:230,temperature:.3});
 const output=String(result?.response||'').trim().replace(/^\x60{3}(?:json)?\s*|\s*\x60{3}$/gi,'');return reply(validateGraphicPlan(JSON.parse(output)));
 }catch{return reply({error:'AI design is temporarily unavailable.'},503)}
}
