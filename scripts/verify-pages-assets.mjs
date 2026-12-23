import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Check the deploy directory, not the source tree: Pages returns index.html for
// missing assets, which can make a successful upload ship a broken application.
export function verifyPagesAssets(directory) {
 const root=resolve(directory), queue=['index.html'], checked=new Set();
 while(queue.length) {
  const file=queue.shift();
  if(checked.has(file))continue;
  checked.add(file);
  const path=resolve(root,file);
  if(!path.startsWith(root+'/')||!existsSync(path))throw Error('Missing published asset: '+file);
  const source=readFileSync(path,'utf8');
  if(/\.(?:css|m?js)$/.test(file)&&/^\s*(?:<!doctype|<html)/i.test(source))throw Error('HTML returned for asset: '+file);
  const refs=file.endsWith('.html')
   ? [...source.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+)["']/gi)].map(m=>m[1])
   : [...source.matchAll(/import\s*(?:\(\s*)?["'](\/[^"']+)["']/g)].map(m=>m[1]);
  for(const ref of refs) {
   if(/^(?:https?:|\/\/|data:)/.test(ref))continue;
   const name=ref.split(/[?#]/)[0].replace(/^\//,'');
   if(/\.(?:css|m?js|webmanifest)$/.test(name))queue.push(name);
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
 console.log('Verified published assets:',verifyPagesAssets(process.argv[2]||'.pages-output').join(', '));
}
