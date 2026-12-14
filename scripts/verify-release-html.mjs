// Verify published HTML, allowing only the known Cloudflare Pages analytics injection.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const analytics=/<!-- Cloudflare Pages Analytics -->\s*<script\b([^>]*)>\s*<\/script>(?:\s*<!-- Cloudflare Pages Analytics -->)?(?=\s*<\/body>)/gi;
export function normalizeServedHTML(value) {
 const matches=[...value.matchAll(analytics)];
 if(matches.length===1){
  const [tag,attrs]=matches[0];
  const attrRe=/([a-zA-Z][\w-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  const parsed=[...attrs.matchAll(attrRe)];
  const allowed=new Set(['defer','async','src','data-cf-beacon','integrity','crossorigin','type','referrerpolicy']);
  const src=parsed.find(m=>m[1].toLowerCase()==='src');
  const leftover=attrs.replace(attrRe,'').trim();
  if(!leftover&&parsed.every(m=>allowed.has(m[1].toLowerCase()))&&src&&(src[2]??src[3]??src[4])==='https://static.cloudflareinsights.com/beacon.min.js'&&parsed.some(m=>m[1].toLowerCase()==='data-cf-beacon'))value=value.replace(tag,'');
 }
 return value.replace(/\s+$/,'');
}
export function compareReleaseHTML(served, expected) {
 return normalizeServedHTML(served)===expected.replace(/\s+$/,'');
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const [actual,expected]=process.argv.slice(2);
 const a=normalizeServedHTML(readFileSync(actual,'utf8'));
 const b=readFileSync(expected,'utf8').replace(/\s+$/,'');
 if(a!==b){
  let n=0;while(n<a.length&&n<b.length&&a[n]===b[n])n++;
  console.error('HTML content mismatch: first differing character',n,'line',b.slice(0,n).split('\n').length,'served length',a.length,'expected length',b.length);
  process.exitCode=1;
 } else console.log('Verified exact application HTML (excluding only Cloudflare Pages analytics).');
}
