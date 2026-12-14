// Compare HTML exactly, excluding whitespace after the closing document only.
import {readFileSync} from 'node:fs';
const [actual,expected]=process.argv.slice(2);
const a=readFileSync(actual,'utf8').replace(/\s+$/,'');
const b=readFileSync(expected,'utf8').replace(/\s+$/,'');
if(a!==b){
 let n=0;while(n<a.length&&n<b.length&&a[n]===b[n])n++;
 console.error('HTML content mismatch: first differing character',n,'line',b.slice(0,n).split('\n').length,'served length',a.length,'expected length',b.length);
 console.error('Served excerpt:',JSON.stringify(a.slice(Math.max(0,n-70),n+150)));
 console.error('Expected excerpt:',JSON.stringify(b.slice(Math.max(0,n-70),n+150)));
 process.exitCode=1;
}
