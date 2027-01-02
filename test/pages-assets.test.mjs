import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,readFileSync,existsSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname} from 'node:path';
import {verifyPagesAssets,PUBLIC_ENTRYPOINTS} from '../scripts/verify-pages-assets.mjs';

test('production package verifies all public entrypoints and both apps',()=>{
 const workflow=readFileSync(new URL('../.github/workflows/deploy-doweo-pages.yml',import.meta.url),'utf8');
 assert.match(workflow,/node scripts\/verify-pages-assets\.mjs \.pages-output/);
 assert.match(workflow,/cp -R [^\n]*\bpay\b[^\n]*\.pages-output\//);
 const root=resolve(process.env.DOWEO_BUILD_ROOT||'.pages-output');
 if(existsSync(root))assert.ok(verifyPagesAssets(root,{entrypoints:PUBLIC_ENTRYPOINTS}).includes('pay/index.html'));
 else {
  // Without a build, verify that both applications reference actual source files.
  for(const file of ['index.html','robotics/index.html']){
   const html=readFileSync(file,'utf8');
   for(const [,ref] of html.matchAll(/<(?:script|link)\b[^>]*?(?:src|href)=["'](\/[^"']+)["']/gi)){
    if(ref.startsWith('//'))continue;
    const asset=ref.split('?')[0].slice(1);
    if(/\.(?:css|m?js|webmanifest)$/.test(asset))assert.ok(existsSync(asset),asset);
   }
  }
 }
});
test('packaging fails on missing CSS or HTML fallbacks masquerading as JavaScript',()=>{
 const root=mkdtempSync(join(tmpdir(),'doweo-assets-'));
 try{
  writeFileSync(join(root,'index.html'),'<link rel="stylesheet" href="/bills.css?v=2"><script src="/bills.js"></script>');
  assert.throws(()=>verifyPagesAssets(root),/Missing published asset: bills.css/);
  writeFileSync(join(root,'bills.css'),'body{}');
  writeFileSync(join(root,'bills.js'),'<!DOCTYPE html><html>');
  assert.throws(()=>verifyPagesAssets(root),/HTML returned for asset: bills.js/);
  writeFileSync(join(root,'bills.js'),'console.log("ready")');
  assert.equal(verifyPagesAssets(root).length,3);
 }finally{rmSync(root,{recursive:true,force:true})}
});
test('follows relative modules, dynamic scripts, CSS images, manifest icons and other entrypoints',()=>{
 const root=mkdtempSync(join(tmpdir(),'doweo-assets-'));
 const put=(name,text)=>{const path=join(root,name);mkdirSync(dirname(path),{recursive:true});writeFileSync(path,text)};
 try{
  put('index.html','<script type="module" src="/app/main.js"></script><link href="/app/site.css" rel="stylesheet"><link rel="manifest" href="/manifest.webmanifest">');
  put('app/main.js',"import {x} from './relative.js'; const s=document.createElement('script');s.src='/lazy.js?v=1';");
  put('app/site.css',"body{background:url('../img/background.webp')}");
  put('manifest.webmanifest',JSON.stringify({icons:[{src:'/img/icon.png'}]}));
  put('robotics/index.html','<script src="/robotics/app.js"></script>');
  put('robotics/app.js','');
  const entries=['index.html','robotics/index.html','pay/index.html'];
  assert.throws(()=>verifyPagesAssets(root,{entrypoints:entries}),/Missing published asset: pay\/index.html/);
  put('pay/index.html','<html></html>');
  for(const [name,content] of [['app/relative.js','export const x=1;'],['lazy.js',''],['img/background.webp','image'],['img/icon.png','icon']]){
   assert.throws(()=>verifyPagesAssets(root,{entrypoints:entries}),/Missing published asset/);
   put(name,content);
  }
  assert.ok(verifyPagesAssets(root,{entrypoints:entries}).includes('app/relative.js'));
  assert.ok(verifyPagesAssets(root,{entrypoints:entries}).includes('lazy.js'));
  assert.ok(verifyPagesAssets(root,{entrypoints:entries}).includes('img/background.webp'));
  assert.ok(verifyPagesAssets(root,{entrypoints:entries}).includes('img/icon.png'));
 }finally{rmSync(root,{recursive:true,force:true})}
});
