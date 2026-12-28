import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Check the deploy directory, not the source tree: Pages may return the
// site's HTML for a missing static file. Walk all actual public entry points,
// static and lazy imports, literal script URLs, CSS URLs, and manifest icons.
export const PUBLIC_ENTRYPOINTS=['index.html','robotics/index.html','beta/index.html',
 'beta.html','privacy/index.html','privacy.html','terms/index.html','terms.html','pay/index.html'];
const assetExt=/\.(?:css|m?js|webmanifest|png|jpe?g|webp|svg|ico|gif|woff2?|ttf|otf)$/i;
function references(file,source){
 const refs=[];
 const add=(r)=>refs.push(r);
 if(file.endsWith('.html')){
  for(const m of source.matchAll(/<(?:script|link|img|source)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["']/gi))add(m[1]);
 }
 if(file.endsWith('.webmanifest')){
  const manifest=JSON.parse(source);
  for(const icon of [...(manifest.icons||[]),...(manifest.screenshots||[]),...(manifest.shortcuts||[]).flatMap(s=>s.icons||[])])if(icon.src)add(icon.src);
 }
 if(/\.(?:html|m?js|css)$/.test(file)){
  for(const m of source.matchAll(/\b(?:import|export)\s+(?:[^;\n]{0,250}?\sfrom\s*)?["']([^"']+)["']|\bimport\s*\(\s*["']([^"']+)["']/g))add(m[1]||m[2]);
  for(const m of source.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']|\burl\(\s*(?:"([^"]+)"|'([^']+)'|([^\s)]+))\s*\)/gi))add(m[1]||m[2]||m[3]||m[4]);
  // Literal root-relative URLs used by dynamic script creation, image converters,
  // service-worker caches and registration. Ignore computed paths and external URLs.
  for(const m of source.matchAll(/(["'])((?:\/|\.\.?\/)[A-Za-z0-9_./-]+\.(?:m?js|css|webmanifest|png|jpe?g|webp|svg|ico|gif|woff2?|ttf|otf)(?:\?[^"'\s<>\\]*)?)\1/gi))add(m[2]);
 }
 return refs;
}
export function verifyPagesAssets(directory,{entrypoints=['index.html']}={}) {
 const root=resolve(directory), queue=[...entrypoints], checked=new Set();
 while(queue.length) {
  const file=queue.shift();
  if(checked.has(file))continue;
  checked.add(file);
  const path=resolve(root,file);
  if(!path.startsWith(root+'/')||!existsSync(path))throw Error('Missing published asset: '+file);
  if(!/\.(?:html|css|m?js|webmanifest)$/i.test(file))continue;
  const source=readFileSync(path,'utf8');
  if(/\.(?:css|m?js|webmanifest)$/.test(file)&&/^\s*(?:<!doctype|<html)/i.test(source))throw Error('HTML returned for asset: '+file);
  for(const ref of references(file,source)) {
   if(!ref||/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)||/[{}<>\\\s]/.test(ref))continue;
   const url=new URL(ref,'https://assets.invalid/'+file);
   if(url.origin!=='https://assets.invalid'||!assetExt.test(url.pathname))continue;
   const name=decodeURIComponent(url.pathname).replace(/^\//,'');
   if(!checked.has(name))queue.push(name);
  }
 }
 return [...checked];
}
// Inspect every text asset, including lazy routes and source maps. Never print matches.
export function checkPublicText(text, file) {
 const reject = () => { throw Error('Possible private credential in '+file); };
 if (/\b(?:sb_secret_|sk-(?:proj-|ant-)?|sk_live_|gh[pousr]_|github_pat_|xox[baprs]-|AIza)[\w-]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|postgres(?:ql)?:\/\/[^/\s]+:[^/\s]+@/.test(text)) reject();
 if (/(?:service_role_key|api_secret|client_secret|private_key|api[_-]?key|access_token)["']?\s*[:=]\s*["'](?!eyJ|sb_publishable_)[\w./+=-]{24,}["']/i.test(text)) reject();
 for (const [,payload] of text.matchAll(/eyJ[\w-]+\.([\w-]+)\.[\w-]+/g)) {
  let claims;
  try { claims=JSON.parse(Buffer.from(payload,'base64url').toString()); }
  catch { continue; }
  if (claims?.role !== 'anon' || claims?.sub) reject();
 }
}
export function checkPublicFiles(directory) {
 let total=0;
 for (const entry of readdirSync(directory,{withFileTypes:true})) {
  const path=resolve(directory,entry.name);
  if(entry.isDirectory()) total+=checkPublicFiles(path);
  else if(/\.(?:html?|[cm]?js|css|json|map|svg|xml|webmanifest|txt)$/i.test(path)||['_headers','_redirects'].includes(entry.name)) {
   checkPublicText(readFileSync(path,'utf8'),path);
   total++;
  }
 }
 return total;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
 console.log('Checked public files for credentials:',checkPublicFiles(process.argv[2]||'.pages-output'));
 console.log('Verified published assets:',verifyPagesAssets(process.argv[2]||'.pages-output',{entrypoints:PUBLIC_ENTRYPOINTS}).join(', '));
}
