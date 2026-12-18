import test from 'node:test';
import assert from 'node:assert/strict';
import {compareReleaseHTML} from '../scripts/verify-release-html.mjs';
const html='<!doctype html><html><body><script>window.theme="light";</script></body></html>';
const beacon='<!-- Cloudflare Pages Analytics --><script defer src=\'https://static.cloudflareinsights.com/beacon.min.js\' data-cf-beacon=\'{"token": "example"}\'></script>';
const inject=(tag,source=html)=>source.replace('</body>',tag+'</body>');
test('unchanged release passes',()=>assert.ok(compareReleaseHTML(html,html)));
test('trailing whitespace passes',()=>assert.ok(compareReleaseHTML(html+'\n\n',html)));
test('known Cloudflare Pages analytics passes',()=>assert.ok(compareReleaseHTML(inject(beacon),html)));
test('modified application content fails even with analytics',()=>assert.equal(compareReleaseHTML(inject(beacon,html.replace('light','dark')),html),false));
test('unknown script fails',()=>assert.equal(compareReleaseHTML(inject(beacon.replace('static.cloudflareinsights.com','other.example')),html),false));
test('extra script fails',()=>assert.equal(compareReleaseHTML(inject(beacon+'<script>unrelated()</script>'),html),false));
test('duplicate injection fails',()=>assert.equal(compareReleaseHTML(inject(beacon+beacon),html),false));
test('different release marker fails',()=>assert.equal(compareReleaseHTML(html.replace('<body>','<body>old'),html),false));

test('Cloudflare opening and closing analytics comments pass',()=>assert.ok(compareReleaseHTML(inject(beacon+'<!-- Cloudflare Pages Analytics -->'),html)));
test('closing analytics comment does not conceal other changes',()=>assert.equal(compareReleaseHTML(inject(beacon+'<!-- Cloudflare Pages Analytics -->',html.replace('light','dark')),html),false));
test('closing comment does not permit extra scripts',()=>assert.equal(compareReleaseHTML(inject(beacon+'<!-- Cloudflare Pages Analytics --><script>unrelated()</script>'),html),false));


// The release builder must not convert public marketing pages to the
// desktop-derived app breakpoint. That was the cause of the cramped phone hero.
import {existsSync, readFileSync} from 'node:fs';
import {resolve} from 'node:path';
test('packaged public landing styles keep real mobile breakpoints', {skip:!existsSync(resolve(process.env.DOWEO_BUILD_ROOT||'.pages-output','index.html'))}, ()=>{
  const root=resolve(process.env.DOWEO_BUILD_ROOT||'.pages-output');
  for(const [file,id] of [['index.html','dw-public-home'],['robotics/index.html','dw-robotics-public-home']]){
    const source=readFileSync(file,'utf8');
    const packaged=readFileSync(resolve(root,file),'utf8');
    const style=new RegExp('<style id="'+id+'-style">[\\s\\S]*?</style>');
    assert.ok(source.match(style),'source includes the landing styles');
    assert.equal(packaged.match(style)?.[0],source.match(style)[0],'landing media queries must not be remapped');
    assert.match(packaged,/<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">/);
    const stylesheet=packaged.match(/href="\/(doweo-responsive-desktop\.[a-f0-9]{40}\.css)"/)?.[1];
    assert.ok(stylesheet,'physical-width layout stylesheet is linked');
    const css=readFileSync(resolve(root,stylesheet),'utf8');
    assert.match(css,/grid-template-areas:"kicker" "title" "lead" "visual" "action" "note"/);
    assert.match(css,/\.lp-cta-mobile\{display:inline\}/);
    assert.match(packaged,/class="lp-mobile-only lp-mobile-end"/);
    if(file==='index.html')assert.match(packaged,/class="lp-mobile-only lp-mode-picker"/);
  }
});
