// Verify published HTML, allowing only the known Cloudflare Pages analytics injection.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const analytics = /<!-- Cloudflare Pages Analytics -->\s*<script\s+defer\s+src=(['"])https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js\1\s+data-cf-beacon=(['"])(?:(?!\2)[^<>])*\2(?:\s+integrity=(['"])[^<>]*?\3)?(?:\s+crossorigin=(['"])anonymous\4)?\s*><\/script>(?=\s*<\/body>\s*<\/html>\s*$)/;
export function normalizeServedHTML(value) {
 return value.replace(analytics,'').replace(/\s+$/,'');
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
