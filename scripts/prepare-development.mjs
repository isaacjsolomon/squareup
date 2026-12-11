import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
export const PROD_REF='pajrdqarszbnrlstoyly';
export const DEV_REF='athpsntkfhclgkploddl';
export const PROD_KEY='sb_publishable_iyr6Jv8Xa4FjmkQNANtVUA_xaguZX5q';
export function validateKey(key){
  if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key||'')||key===PROD_KEY)throw Error('Set DOWEO_DEV_PUBLISHABLE_KEY to the development project publishable key (not a secret key).');
}
export function rewriteRuntime(text,key){
  validateKey(key);
  return text.replaceAll(PROD_REF,DEV_REF).replaceAll(PROD_KEY,key);
}
export function isRuntime(file){
  const name=file.replaceAll('\\','/');
  if(/^(?:\.github\/|docs\/|supabase\/|scripts\/|test\/|tests\/)/.test(name)||/^\./.test(name)||/\.(?:md|sql)$/i.test(name))return false;
  return true;
}
const textual=/\.(?:html?|js|mjs|cjs|ts|tsx|jsx|css|json|webmanifest|svg|xml|txt|toml|ya?ml)$/i;
export function prepare({root,output,key}){
  validateKey(key);
  root=fs.realpathSync(root);
  output=path.resolve(output);
  // Never overwrite an existing folder or write into a source checkout.
  if(output===root||output.startsWith(root+path.sep)||root.startsWith(output+path.sep)||fs.existsSync(output))throw Error('Use a new output folder outside the repository.');
  const files=execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:16*1024*1024}).split('\0').filter(Boolean).filter(isRuntime);
  if(!files.includes('index.html')||!files.includes('robotics/app.js')||!files.includes('functions/api/[[path]].js'))throw Error('Missing required application entry points.');
  fs.mkdirSync(output,{recursive:false});
  let changed=0;
  try{
    for(const file of files){
      const src=path.resolve(root,file),dst=path.resolve(output,file);
      if(!src.startsWith(root+path.sep)||!dst.startsWith(output+path.sep)||!fs.lstatSync(src).isFile())throw Error('Unsafe file: '+file);
      fs.mkdirSync(path.dirname(dst),{recursive:true});
      const data=fs.readFileSync(src);
      if(textual.test(file)||/^_(?:headers|redirects|routes\.json)$/.test(file)){
        const before=data.toString('utf8'),after=rewriteRuntime(before,key);
        if(before!==after)changed++;
        if(after.includes(PROD_REF)||after.includes(PROD_KEY))throw Error('Production configuration remains in '+file);
        fs.writeFileSync(dst,after);
      }else{
        if(data.includes(Buffer.from(PROD_REF))||data.includes(Buffer.from(PROD_KEY)))throw Error('Unexpected production reference in non-text asset: '+file);
        fs.writeFileSync(dst,data);
      }
    }
    if(changed<3)throw Error('Unexpectedly few development substitutions; check the source checkout.');
    for(const f of ['index.html','robotics/app.js','functions/api/[[path]].js']){
      if(!fs.readFileSync(path.join(output,f),'utf8').includes(DEV_REF))throw Error('Missing development project reference in '+f);
    }
    fs.appendFileSync(path.join(output,'_headers'),'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
    fs.writeFileSync(path.join(output,'doweo-build-environment.json'),JSON.stringify({environment:'development',supabaseProject:DEV_REF},null,2));
    return {files:files.length,changed};
  }catch(err){fs.rmSync(output,{recursive:true,force:true});throw err;}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const output=process.argv[2];if(!output)throw Error('Usage: DOWEO_DEV_PUBLISHABLE_KEY=... node scripts/prepare-development.mjs /new/external/folder');
  const root=fileURLToPath(new URL('../',import.meta.url));
  console.log('Prepared development-only deployment tree:',prepare({root,output,key:process.env.DOWEO_DEV_PUBLISHABLE_KEY}));
}
