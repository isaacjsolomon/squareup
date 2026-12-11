import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
export const PROD_REF='pajrdqarszbnrlstoyly';
export const DEV_REF='athpsntkfhclgkploddl';
export const PROD_KEY='sb_publishable_iyr6Jv8Xa4FjmkQNANtVUA_xaguZX5q';
export const DEV_KEY='sb_publishable_kT_9O59JxGkK90YzD6b8Fg_F2a9FU7k'; // public browser key, not a server credential
const allowedRoot = new Set(["index.html","doweo-personal-design.css","styles.css","doweo-editorial-cleanup.css","doweo-interactions.js","doweo-mobile-overview.css","doweo-mobile-app-theme.css","doweo-page-repairs.css","doweo-i18n.js","doweo-translations.js","manifest.webmanifest","sw.js","squareup-events.js","beta-feedback.js","weo-mascot.js","weo-mascot.css","weo-actions.js","weo-actions.css","weo-history.js","doweo-localize-ui.js","doweo-ui-catalog.mjs","doweo-core-locales.mjs","doweo-bills-mobile-dashboard.js","doweo-bills-mobile-dashboard.css","doweo-finance-planning.js","doweo-trips-activity.js","doweo-paylinks-currency.js","doweo-trackers-tabs.css","doweo-home-add-menu.js","doweo-home-add-menu.css","doweo-desktop-polish.css","doweo-mobile-more-pages.js","doweo-mobile-more-pages.css","doweo-mobile-home-navy-cards.css","doweo-mint-dashboard.css","doweo-reference-home.css","doweo-global-search.js","doweo-reference-home.js","doweo-desktop-standalone.css","doweo-desktop-standalone.js","doweo-cashflow-analytics.js","doweo-polls-dashboard.js","doweo-polls-dashboard.css","doweo-unified-shell.css","doweo-unified-shell.js","doweo-unified-localize.js","doweo-unified-locales.mjs","doweo-beta-nudge.css","doweo-beta-nudge.js","doweo-first-run.js","doweo-first-run.css","doweo-split-bill-modal.css","doweo-split-bill-modal.js","doweo-backdrop-images.js","doweo-backdrop-catalog.js","doweo-backdrop-catalog.css","doweo-web-chat.css","doweo-ocean-welcome.css","doweo-tracker-settings-hub.css","doweo-tracker-header.css","doweo-tracker-header.js","doweo-workspace-lab.js","robots.txt","sitemap.xml","_headers"]);
const allowedDirs = new Set(["icons","images","beta","privacy","terms","robotics","third_party","functions"]);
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
  return allowedRoot.has(name)||allowedDirs.has(name.split('/')[0]);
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
        const before=data.toString('utf8');
        let after=rewriteRuntime(before,key);
        if(file.startsWith('functions/')){
          // Rename every direct environment binding. Existing production bindings are never used.
          after=after.replace(/\benv(\??\.)(([A-Z][A-Z0-9_]+))/g,(_m,dot,name)=>'env'+dot+'DOWEO_DEV_'+name);
          after=after.replaceAll('DOWEO_DEV_SUPABASE_SERVICE_ROLE_KEY','DOWEO_DEV_SERVICE_ROLE_KEY');
          if(/\benv\s*\[/.test(after))throw Error('Review dynamic environment binding in '+file);
        }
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
    // Keep the Pages worker code out of the public asset directory.
    // This middleware exists only in the generated staging worker tree.
    const middleware=path.join(output,'functions','_middleware.js');
    if(fs.existsSync(middleware))throw Error('Review existing root middleware before composing the staging guard.');
    fs.writeFileSync(middleware, `export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.pathname.startsWith('/api/')) {
    const key = context.env.DOWEO_DEV_SERVICE_ROLE_KEY;
    if (!key) return Response.json({error:'Isolated development backend is not configured.'},{status:503,headers:{'Cache-Control':'no-store'}});
    // Legacy project JWT is expected by the current REST gateway.
    let claims;
    try { claims=JSON.parse(atob(key.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))); } catch {}
    if (claims?.ref !== 'athpsntkfhclgkploddl' || claims?.role !== 'service_role') return Response.json({error:'Development database key mismatch.'},{status:503,headers:{'Cache-Control':'no-store'}});
    // Generated API source reads only prefixed development environment bindings.
  }
  return context.next();
}
`);
    fs.copyFileSync(path.join(output,'beta/index.html'),path.join(output,'beta.html'));
    fs.appendFileSync(path.join(output,'_headers'),'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
    fs.writeFileSync(path.join(output,'doweo-build-environment.json'),JSON.stringify({environment:'development',supabaseProject:DEV_REF},null,2));
    return {files:files.length,changed};
  }catch(err){fs.rmSync(output,{recursive:true,force:true});throw err;}
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const output=process.argv[2];if(!output)throw Error('Usage: DOWEO_DEV_PUBLISHABLE_KEY=... node scripts/prepare-development.mjs /new/external/folder');
  const root=fileURLToPath(new URL('../',import.meta.url));
  console.log('Prepared development-only deployment tree:',prepare({root,output,key:process.env.DOWEO_DEV_PUBLISHABLE_KEY||DEV_KEY}));
}
