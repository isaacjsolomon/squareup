import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const read=path=>readFileSync(resolve(root,path),'utf8');
const css=read('styles.css');
const html=read('index.html');
const deploy=read('.github/workflows/deploy-doweo-pages.yml');

const compatibilityIds=[
 'dw-home-full-width-activity',
 'dw-home-two-halves-style',
 'dw-home-activity-across-columns',
 'dw-compact-overview-style',
 'dw-overview-consistent-type',
 'dw-home-heading-alignment'
];
// Review each scoped repair explicitly; keep rejecting unregistered inline styles.
const scopedRepairIds=[
 'dw-mobile-home-option4-20261207',
 'dw-wrapped-stories-20261201',
 'dw-household-steps-v1',
 'dw-brand-first-paint',
 'dw-account-settings-full-width',
 'dw-overview-polish-20261130',
 'dw-mobile-overview-approved-20261130',
 'doweo-desktop-v5-navy-analytics',
 'dw-bills-exact-reference-v9',
 'dw-mobile-critical-colors-v8',
 'dw-activity-divider-cleanup-20261123',
 'dw-mobile-chat-navy-release-20261124',
 'dw-web-chat-v4-20261124',
 'dw-workspace-critical-v6',
 'dw-creation-popups-v9',
 'dw-creation-popup-top-layer-style-v9',
 'dw-bills-navy-floating-v1',
 'dw-bills-backdrop-contrast-v1',
 'dw-mobile-polls-approved-v1',
 'dw-bills-desktop-redesign-v2',
 'dw-poll-extra-features-v1',
 'dw-expanded-bill-icons-v1',
 'dw-bill-editor-desktop-size-v1',
 'dw-mobile-page-isolation-20261128'
];

test('design system retains base surfaces and the mint brand accent',()=>{
 const prefix=css.slice(0,1500);
 const vars={
  bg:'#0A1B2E','surface-1':'#102B40','surface-2':'#173750',
  'surface-3':'#204158',border:'#355E72','border-strong':'#355E72',
  text:'#F3F8FC','text-muted':'#ABC6D7',accent:'#60F1AD',
  'accent-hover':'#60F1AD','on-accent':'#0A1B2E',danger:'#ABC6D7',
  'danger-soft':'#102B40','success-soft':'#102B40',info:'#ABC6D7',
  'radius-sm':'8px','radius-md':'12px','radius-lg':'20px'
 };
 for(const [k,v] of Object.entries(vars)){
  assert.match(prefix,new RegExp('--'+k+':\\s*'+v.replace('#','\\#').replace('(','\\(')+';'),
   'Missing canonical token '+k);
 }
 assert.match(prefix,/--shadow-card:\s*0 12px 30px color-mix\(in srgb, #0A1B2E 25%, transparent\)/);
 assert.match(prefix,/--shadow-dialog:\s*0 20px 50px color-mix\(in srgb, #0A1B2E 45%, transparent\)/);
});

test('consolidated styles retain existing compatibility patches without palette lock',()=>{
 const styles=[...html.matchAll(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi)];
 const expectedIds=[...compatibilityIds,...scopedRepairIds];
 assert.equal(styles.length,expectedIds.length);
 assert.deepEqual(styles.map(x=>x[1].match(/\bid="([^"]+)"/)?.[1]).sort(),expectedIds.sort());
 assert.equal([...css.matchAll(/\/\* Original style \d+\/276:/g)].length,270);
 const guard=html.match(/<script id="dw-template-home-layout-guard">([\s\S]*?)<\/script>/)?.[1];
 assert.ok(guard?.includes("sheet.disabled=template"),'Keep original sheet toggle logic');
 for(const id of compatibilityIds)assert.ok(guard.includes(id),'Missing template sheet reference '+id);
});

test('HTML links Inter, stylesheet, and all existing application scripts',()=>{
 const head=html.slice(0,html.indexOf('</head>'));
 assert.match(head,/fonts\.googleapis\.com\/css2\?family=Inter:wght@400;500;600;700;800;900&display=swap/);
 assert.match(head,/rel="stylesheet" href="\/styles\.css\?v=[A-Za-z0-9-]+"/);
 assert.match(html,/<script[^>]+(?:doweo-unified-shell\.js|doweo-unified-localize\.js)/);
 assert.match(html,/<section id="friends-page"/);
 assert.match(html,/id="tracker-dashboard"/);
});

test('original backdrop gradients are selectable on mobile and desktop',()=>{
 for(const [name,start,end] of [
  ['indigo','#1e1b4b','#312e81'],
  ['sunset','#7c2d12','#be185d'],
  ['ocean','#0c4a6e','#0e7490'],
  ['forest','#14532d','#115e59'],
  ['night','#020617','#334155'],
  ['berry','#4a044e','#6b21a8']
 ]){
  const line=html.split('\n').find(s=>new RegExp('^\\s*'+name+':\\s*\\{\\s*label:').test(s));
  assert.ok(line?.includes(start)&&line?.includes(end),name+' original gradient missing');
 }
 assert.ok(html.includes('Object.keys(catalog).forEach(function(key){palette[key]=catalog[key].css;});'), 'Original banner gradients and all curated backdrops must remain selectable');
 assert.ok(!html.includes('MOBILE_PRESETS'));
 assert.ok(!html.includes('SQ_MOBILE_BANNER_PRESETS'));
 assert.ok(!html.includes('dw-mobile-theme-authoritative-v7'));
 assert.ok(html.includes('setBackdropSwatchArtwork(swatch, previewImage, config.label)'), 'Every gradient and scenic preset must render its actual image in the mobile picker');
 assert.ok(html.includes('art.style.setProperty("background-image", image, "important")'), 'Mobile preview art must override the global navy button background');
 assert.ok(html.includes('restored-original-backdrops-20261122-v1'));
 assert.ok(!css.includes('#backdrop.photo::after'),'Uploaded photos must not be color-graded');
 assert.ok(!deploy.includes('verify-approved-palette.mjs'),'Do not enforce the retired color whitelist');
 assert.ok(deploy.includes('verify-backdrop-presets.mjs'),'Verify restored colors in the deployment');
});

test('Cloudflare copy manifest carries stylesheet, and injects component CSS before it',()=>{
 // Check the actual static copy command without relying on neighboring filenames.
 const copyLine=deploy.split('\n').find(line=>line.trimStart().startsWith('cp index.html styles.css '));
 assert.ok(copyLine,'Cloudflare must copy index.html and styles.css');
 for(const file of ['doweo-i18n.js','doweo-page-repairs.css','doweo-reference-home.css','doweo-reference-home.js','doweo-backdrop-catalog.js','doweo-backdrop-catalog.css'])
  assert.ok(copyLine.split(/\s+/).includes(file),'Missing deploy asset '+file);
 assert.match(deploy,/test -s \.pages-output\/styles\.css/);
 assert.match(deploy,/html = html\.replace\(marker, css \+ marker, 1\)/);
});

test('stylesheet braces stay balanced outside strings and comments',()=>{
 let depth=0,min=0,parens=0,comment=false,quote=null,escaped=false;
 for(let i=0;i<css.length;i++){
  const c=css[i],next=css[i+1];
  if(comment){if(c==='*'&&next==='/'){comment=false;i++;}continue;}
  if(quote){
   if(escaped){escaped=false;continue;}
   if(c==='\\'){escaped=true;continue;}
   if(c===quote)quote=null;
   continue;
  }
  if(c==='/'&&next==='*'){comment=true;i++;continue;}
  if(c==='"'||c==="'"){quote=c;continue;}
  if(c==='(')parens++;
  else if(c===')')parens--;
  if(parens===0){
   if(c==='{')depth++;
   if(c==='}')depth--;
   min=Math.min(min,depth);
  }
 }
 assert.equal(min,0);
 assert.equal(depth,0);
 assert.equal(comment,false);
 assert.equal(quote,null);
});

test('legacy theme colors and unsupported simple font values are gone from migrated CSS',()=>{
 for(const hex of ['#6366f1','#4f46e5','#5f60ed','#eef2ff'])
  assert.equal(new RegExp(hex,'i').test(css),false,'Indigo left in stylesheet: '+hex);
 const badWeight=[...css.matchAll(/font-weight\s*:\s*(\d+)(?:\s*!important)?(?=[;}])/gi)]
  .map(x=>Number(x[1])).filter(w=>![400,500,600,700,800,900].includes(w));
 assert.equal(badWeight.length,0,'Invalid remaining font weights');
 const tinySizes=[...css.matchAll(/font-size\s*:\s*(\d+(?:\.\d+)?)px(?:\s*!important)?(?=[;}])/gi)]
  .filter(x=>Number(x[1])<12);
 assert.equal(tinySizes.length,0,'Font sizes below 12px remain in CSS');
});


test('desktop bill editor and icon picker use responsive viewport bounds',()=>{
 const sheet=html.split('<style id="dw-bill-editor-desktop-size-v1">')[1]?.split('</style>')[0]||'';
 for(const rule of ['width:min(1280px,calc(100vw - 48px))','width:min(880px,calc(100vw - 64px))','position:fixed!important','font-size:17px!important','max-height:calc(100dvh - 64px)','overflow-y:auto!important','sq-bill-dialog-active>.dw-rail-edge'])assert.ok(sheet.includes(rule),rule);
});


test('mobile standalone routes isolate the tracker gallery and preserve Bills',()=>{
 const sheet=html.split('<style id="dw-mobile-page-isolation-20261128">')[1]?.split('</style>')[0]||'';
 assert.match(sheet,/@media\(max-width:900px\)/);
 assert.ok(sheet.includes('html body:not(.sq-bills-open):not(.trackers-view) #trackers-page#trackers-page'));
 assert.ok(sheet.includes('display:none!important;visibility:hidden!important;pointer-events:none!important'));
 assert.ok(sheet.includes('html body.sq-bills-open #trackers-page#trackers-page > :not(#sq-bills-page)'));
 assert.ok(sheet.includes('html body.sq-finance-open #sq-nextgen#sq-nextgen:not([hidden])'));
 assert.ok(sheet.includes('background:#0A1B2E!important;background-image:none!important;opacity:1!important'));
 assert.ok(html.includes("const trackerPageActive=document.body.classList.contains('trackers-view');"));
 assert.ok(html.includes("if(!desktopSections.matches&&document.body.classList.contains('trackers-view')&&typeof settingsRoute==='function')settingsRoute('dashboard');"));
});

test('desktop Overview polish preserves backgrounds and canonical Add controls',()=>{
 const sheet=html.split('<style id="dw-overview-polish-20261130">')[1]?.split('</style>')[0]||'';
 assert.match(sheet,/@layer dwOverviewPolish/);
 assert.match(sheet,/@media\(min-width:901px\)/);
 assert.doesNotMatch(sheet,/@media\(max-width:900px\)/);
 assert.ok(sheet.includes('#backdrop>#dw-desktop-overview-shade'));
 assert.ok(sheet.includes('#dw-ref-add #dw-compact-add[aria-haspopup="menu"]'));
 assert.ok(sheet.includes('>aside.sidebar .dw-rail-add'));
 assert.doesNotMatch(sheet,/#dw-ref-add\s*\{\s*display:none/);
 assert.ok(html.includes('window.dwOverviewTrackerArtwork?.(id,art)'));
 assert.ok(html.includes("['Scan Receipt','expense','#quick-receipt']"));
 assert.ok(html.includes("['Split Bill','expense','#quick-split']"));
 assert.ok(html.includes('id="dw-sidebar-logo-transparent"'));
});

test('approved mobile Overview keeps actual routes, account-scoped finance and tracker art',()=>{
 const sheet=html.split('<style id="dw-mobile-overview-approved-20261130">')[1]?.split('</style>')[0]||'';
 const script=html.split('<script id="dw-mobile-home-layered-script">')[1]?.split('</script>')[0]||'';
 assert.match(sheet,/@media\(max-width:900px\)/);
 assert.doesNotMatch(sheet,/@media\(min-width:901px\)/);
 assert.ok(sheet.includes('background:#F3F8FC!important;border:0!important;border-radius:999px!important'));
 assert.ok(sheet.includes('overflow-x:auto!important'));
 assert.ok(sheet.includes('dw-mh-tracker-tile[aria-current="true"]'));
 assert.doesNotMatch(sheet,/\.sq-mobile-nav/);
 assert.ok(script.includes("window.squareUpApi('finance/transactions')"));
 assert.ok(script.includes("owner!==window.dwSearchAccess?.snapshot?.()?.userId"));
 assert.ok(script.includes('window.dwMobileTrackerBanner?.(String(t.id),art)'));
 assert.ok(script.includes("window.sqOpenTrackerForWeo(String(t.id))"));
 assert.ok(script.includes('class="dw-mh-smart" data-mh-action="sq-clean-settle"'));
 assert.ok(script.includes('aria-label="Upcoming bills"'));
 assert.doesNotThrow(()=>new Function(script),'mobile Overview script parses');
});


test('Wrapped month stories use logged tracker expenses and keep share exports anonymous',()=>{
 const script=html.match(/<script id="sq-social-premium-js">([\s\S]*?)<\/script>/)[1];
 assert.doesNotThrow(()=>new Function(script));
 const source=script.slice(script.indexOf('let selectedMonth='),script.indexOf('const recapIcons='));
 const summarize=new Function('tracker',source+"selectedMonth='2026-11';return summary();");
 const result=summarize(()=>({entries:[
  {type:'debt',date:'2026-11-01',amount:10,note:'[Category: Food] Lunch'},
  {type:'debt',date:'2026-11-30',amount:20,note:'[Category: Food] Dinner'},
  {type:'debt',date:'2026-11-15',amount:5,note:'Taxi'},
  {type:'payment',date:'2026-11-15',amount:20},
  {type:'debt',date:'2026-12-01',amount:100}
 ]}));
 assert.equal(result.list.length,3);
 assert.equal(result.total,35);
 assert.deepEqual(result.categories,[['Food',30],['Other',5]]);
 assert.equal(result.largest,20);
 assert.equal(result.weeks.get(5),20);
 assert.equal(summarize(()=>({entries:[]})).average,0);
 assert.match(script,/const title='Shared monthly recap'/);
 assert.match(script,/const fileName='doweo-wrapped-'\+activeMonth\(\)/);
 assert.match(script,/id="dw-wr-month"/);
 assert.match(script,/selectedMonth=previousMonth\(\);storyIndex=0;tab='wrapped'/);
});


test('Wrapped invitation does not open the workspace until the visitor accepts',()=>{
 const script=html.match(/<script id="sq-social-premium-js">([\s\S]*?)<\/script>/)[1];
 const source=script.slice(script.indexOf('// Monthly Wrapped invitation:'),script.lastIndexOf('})();'));
 function setup(day=1){
  const controls=new Map(), saved=new Map(), classes={contains:()=>false};
  const invite={open:false,innerHTML:'',firstElementChild:{},hasAttribute:()=>false,
   setAttribute(name){if(name==='open')this.open=true},
   removeAttribute(name){if(name==='open')this.open=false},
   querySelector(k){if(!controls.has(k))controls.set(k,{});return controls.get(k)}
  };
  const modal={hidden:true,classList:{remove(){}}};
  const doc={createElement:()=>invite,body:{append(){},matches:()=>false,classList:classes},
   documentElement:{classList:classes},querySelector:k=>k.startsWith('#tracker-dashboard')?{getClientRects:()=>[{}]}:null,
   getElementById:()=>({}),addEventListener(){}};
  class Clock extends Date{constructor(...a){super(...(a.length?a:[2026,11,day]))}}
  const run=new Function('document','window','localStorage','setInterval','Date','modal','tracker','safe','monthDate','previousMonth','setTabs','render',
   "let selectedMonth='',storyIndex=0,tab='wrapped';const annualTabSync=()=>{},annualInviteYear=()=>null,annualUser=()=>null;"+source+";return syncHomeInvite;");
  const sync=run(doc,{addEventListener(){}},{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},()=>{},Clock,modal,()=>({id:'tracker-1'}),String,()=>new Clock(2026,10,1),()=>'2026-11',()=>{},()=>{});
  return {sync,controls,invite,modal};
 }
 for(const day of [1,2,3]){
  const a=setup(day);a.sync();
  assert.equal(a.modal.hidden,true);
  assert.equal(a.invite.open,true);
  assert.match(a.invite.innerHTML,/Open Wrapped/);
  a.controls.get('.dw-wi-later').onclick();
  a.sync();
  assert.match(a.invite.innerHTML,/View Wrapped/);
  a.invite.firstElementChild.onclick();
  assert.equal(a.invite.open,false);assert.equal(a.modal.hidden,false);
 }
 const late=setup(4);late.sync();assert.equal(late.invite.open,false);
});

test('annual Wrapped gates release to December 25 and aggregates only the account member’s dated expenses',()=>{
 const script=html.match(/<script id="sq-social-premium-js">([\s\S]*?)<\/script>/)[1];
 const code=script.slice(script.indexOf('/* Annual Wrapped:'),script.indexOf('let annualYear='));
 const get=new Function('entryDate','monthKey',code+';return {annualReleaseYear,annualInviteYear,annualSummary};');
 const a=get(e=>new Date(e.date+'T12:00:00'),d=>d.getFullYear()+'-'+(d.getMonth()+1));
 assert.equal(a.annualReleaseYear(new Date(2026,11,24)),2025);
 assert.equal(a.annualReleaseYear(new Date(2026,11,25)),2026);
 assert.equal(a.annualInviteYear(new Date(2026,11,24)),null);
 assert.equal(a.annualInviteYear(new Date(2027,0,7)),2026);
 assert.equal(a.annualInviteYear(new Date(2027,0,8)),null);
 const t={id:'1',name:'Test',currency:'USD',members:[{id:'me',ledgerName:'A'},{id:'friend',name:'B'}],entries:[{id:'1',type:'debt',from:'A',to:'B',date:'2026-11-01',amount:10},{id:'2',type:'debt',from:'B',to:'C',date:'2026-11-02',amount:100},{id:'3',type:'debt',from:'A',to:'B',date:'2026-12-31',amount:100},{id:'4',type:'payment',from:'A',to:'B',date:'2026-11-01',amount:3}]};
 const s=a.annualSummary([t,t], 'me',2026,new Date(2026,11,25));
 assert.equal(s.count,1);assert.equal(s.circle.length,1);assert.equal(s.days,1);assert.equal(s.busiest,10);assert.equal(s.rows.length,2);
 assert.equal(a.annualSummary([t],'other',2026,new Date(2026,11,25)).count,0);
 assert.match(html,/doweo-yearly-wrapped-20261201-v1/);
});

test('smart inbox categories, preferences, unread filters and seven-day digest',()=>{
 const code=html.slice(html.indexOf('function smartKind(n)'),html.indexOf('const smartPrefs='));
 const a=new Function(code+';return {smartKind,smartVisible,smartAttention,smartMatches,smartDigest,smartGroup};')();
 const now=new Date(2026,11,1,12).getTime();
 const n={kind:'payment_pending',created_at:new Date(now-1000).toISOString()};
 const m={kind:'chat_mention',created_at:new Date(now-2000).toISOString(),read_at:'read'};
 const i={kind:'tracker_invite',created_at:new Date(now-8*86400000).toISOString()};
 assert.equal(a.smartKind(n),'payments');
 assert.equal(a.smartKind(m),'messages');
 assert.equal(a.smartKind(i),'invites');
 assert.equal(a.smartAttention(n),true);
 assert.equal(a.smartMatches(m,'unread'),false);
 assert.equal(a.smartVisible(m,{mentions:false}),false);
 assert.equal(a.smartVisible(n,{payments:false}),false);
 assert.equal(a.smartDigest([n,m,i],now).total,2);
 assert.equal(a.smartGroup(n,new Date(now)),'Needs attention');
 assert.match(html,/dw-inbox-account-changed/);
 assert.match(html,/id="dw-inbox-reminder-window"/);
 assert.match(html,/doweo-smart-notifications-20261201-v1/);
});


test('Robotics editorial chat uses an external stylesheet isolated from personal DoWeo',()=>{
 const chat=read('robotics/editorial-chat.css');
 assert.ok(html.includes('<link rel="stylesheet" href="/robotics/editorial-chat.css?v=2-inter">'));
 assert.match(chat,/font-family:Inter,[^;{}]+sans-serif!important/);
 assert.doesNotMatch(chat,/font-family:[^;{}]*(?:Georgia|Times New Roman)/i);
 assert.ok(html.includes("if(roboticsChatRoute)document.documentElement.classList.add('dw-robotics-editorial-chat')"));
 const rules=[...chat.matchAll(/([^{}]+)\{[^{}]*\}/g)];
 assert.ok(rules.length>=10);
 for(const rule of rules)assert.ok(rule[1].trim().startsWith('html.dw-robotics-editorial-chat #dw-chats#dw-chats'),'Unscoped Robotics chat rule: '+rule[1]);
 assert.ok(deploy.includes('test -s .pages-output/robotics/editorial-chat.css'));
});


test('Robotics team conversation logos are scoped to Robotics and validated',()=>{
 const code=html.slice(html.indexOf(' function roboticsConversationLogo('),html.indexOf(' function faceFor('));
 const logo='data:image/png;base64,AAAA';
 const resolve=new Function('roboticsChatRoute',code+';return roboticsConversationLogo;');
 assert.equal(resolve(true)({teamLogo:logo}),logo);
 assert.equal(resolve(false)({teamLogo:logo}),null);
 assert.equal(resolve(true)({direct:true,teamLogo:logo}),null);
 assert.equal(resolve(true)({teamLogo:'https://example.com/logo.png'}),null);
 assert.equal(resolve(true)({teamLogo:'data:image/svg+xml;base64,AAAA'}),null);
 assert.ok(html.includes('teamLogo:roboticsChatRoute?t.robotics_profile?.logo:null'));
 assert.ok(html.includes('applyRoboticsConversationLogo(b.firstElementChild,x)'));
 assert.ok(html.includes('applyRoboticsConversationLogo(face,x)'));
 assert.ok(html.includes('applyRoboticsConversationLogo(el,x)'));
});


test('Robotics uses Inter for headings and financial figures in both themes',()=>{
 const robotics=read('robotics/index.html'), light=read('robotics/app.css'), dark=read('robotics/dark-theme.css');
 assert.match(robotics,/fonts\.googleapis\.com\/css2\?family=Inter:wght@400;500;600;700;800;900/);
 for(const css of [light,dark]){
   assert.doesNotMatch(css,/font-family:[^;{}]*(?:Georgia|Times New Roman)|var\(--r-serif\)/i);
   assert.match(css,/font-family:Inter,[^;{}]+sans-serif/);
   assert.match(css,/\.r-wide-hero h1[^{}]*\{[^{}]*font-weight:800/);
 }
});


test('approved Option 4 mobile home and shared fluid assets remain registered and packaged',()=>{
 const sheet=html.split('<style id="dw-mobile-home-option4-20261207">')[1]?.split('</style>')[0]||'';
 assert.match(sheet,/@layer dwMobileHomeOptionFour/);
 assert.match(sheet,/@media\(max-width:900px\)/);
 assert.doesNotMatch(sheet,/@media\(min-width:901px\)/);
 for(const page of [html,read('robotics/index.html')]){
  for(const asset of ['doweo-interactions.js','doweo-editorial-cleanup.css'])assert.ok(page.includes('/'+asset+'?v='),'Missing shared asset '+asset);
 }
 const copy=deploy.split('\n').find(line=>line.trimStart().startsWith('cp index.html styles.css '));
 for(const asset of ['doweo-interactions.js','doweo-editorial-cleanup.css'])assert.ok(copy?.split(/\s+/).includes(asset),'Missing packaged asset '+asset);
});
