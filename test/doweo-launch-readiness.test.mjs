import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const publicPages=['index.html','robotics/index.html','beta/index.html','privacy/index.html','terms/index.html'];
test('public landing and legal pages have discoverable, complete social metadata',()=>{
 for(const path of publicPages){
  const html=read(path);
  for(const pattern of [/<title>[^<]+<\/title>/,/<meta name="description" content="[^"]+"/,/<link rel="canonical" href="https:\/\/doweo\.app\//,/<meta property="og:image" content="https:\/\/doweo\.app\//,/<meta property="og:image:alt"/,/<link rel="icon"/]) assert.match(html,pattern,path);
 }
 const sitemap=read('sitemap.xml');
 for(const path of ['/','/robotics/','/beta/','/privacy/','/terms/'])assert.ok(sitemap.includes('<loc>https://doweo.app'+path+'</loc>'));
 assert.doesNotMatch(sitemap,/\/pay\//);
 assert.match(read('robots.txt'),/Disallow: \/api\//);
});
test('private links are not indexed and page content is not cached',()=>{
 assert.match(read('pay/index.html'),/name="robots" content="noindex, nofollow"/);
 assert.match(read('pay/index.html'),/name="referrer" content="no-referrer"/);
 const headers=read('_headers');
 for(const path of ['/pay','/pay/','/pay/index.html'])assert.ok(headers.includes(path+'\n  Cache-Control: no-store\n  X-Robots-Tag: noindex, nofollow'));
 assert.match(headers,/X-Content-Type-Options: nosniff/);
 assert.match(headers,/frame-ancestors 'self'/);
});
test('custom not-found page and existing public pay page are packaged',()=>{
 const html=read('404.html');
 assert.match(html,/name="robots" content="noindex, follow"/);
 assert.match(html,/href="\/">Back to DoWeo/);
 assert.match(html,/:focus-visible/);
 const workflow=read('.github/workflows/deploy-doweo-pages.yml');
 assert.match(workflow,/cp -R icons images beta privacy terms robotics third_party pay \.pages-output\//);
 assert.match(workflow,/cp robots.txt sitemap.xml _headers privacy.html terms.html 404.html \.pages-output\//);
});
