/* DoWeo workspace preferences — local per signed-in account, no data mutations. */
(()=>{'use strict';
const d=document,body=d.body,$=id=>d.getElementById(id),robot=()=>body.classList.contains('dw-robotics'),access=()=>window.dwSearchAccess?.snapshot?.(),owner=()=>robot()?window.dwRobotPreferences?.owner?.():access()?.userId;
const key=name=>owner()?'doweo-lab:'+owner()+':'+(robot()?'robotics':'personal')+':'+name:null;
function read(name,fallback){try{const k=key(name);return k?JSON.parse(localStorage.getItem(k))??fallback:fallback}catch{return fallback}}
function save(name,value){const k=key(name);if(!k)return false;try{localStorage.setItem(k,JSON.stringify(value));return true}catch{return false}}
const accents={default:['Default','#087b76','#75d8cd'],indigo:['Indigo','#5555d8','#a8aaff'],blue:['Blue','#2563c9','#91baff'],navy:['Navy','#173653','#a4c9ed'],teal:['Teal','#087b76','#75d8cd'],green:['Green','#21764e','#86d8ae'],rose:['Rose','#a63c69','#f4a8cd'],purple:['Purple','#7844b6','#c8a5f6'],slate:['Slate','#53647e','#bac9df']};
const create=(tag,cls,label)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(label!==undefined)n.textContent=label;return n};
const btn=(label,fn)=>{const n=create('button','',label);n.type='button';n.onclick=fn;return n};
function tab(name){$('nav-home')?.click();d.querySelector('#tracker-dashboard [data-sq-tab="'+name+'"]')?.click()}
const widgets=[['balance','Balance summary','.dw-ref-stats',1],['chart','Cash Flow','.dw-ref-chart',1],['trackers','My Trackers','#dw-ref-trackers',2],['activity','Recent activity','.dw-ref-activity',1],['settle','Smart Settle-Up','.dw-ref-settle',1],['quick','Quick actions','#dw-lab-quick-widget',1],['people','Tracker members','#dw-lab-people-widget',1]];
const initial=()=>widgets.map(([id,,,width],i)=>({id,width,visible:i<5}));
function config(){const saved=read('layout',null);if(!Array.isArray(saved))return null;const result=[];for(const r of saved){if(!widgets.some(w=>w[0]===r?.id)||result.some(x=>x.id===r.id))continue;result.push({id:r.id,width:r.width===2?2:1,visible:r.visible===true})}for(const r of initial())if(!result.some(x=>x.id===r.id))result.push(r);return result}
function inline(el,prop,value){if(!el)return;if(value===null){if(el.style.getPropertyValue(prop))el.style.removeProperty(prop)}else if(el.style.getPropertyValue(prop)!==value||el.style.getPropertyPriority(prop)!=='important')el.style.setProperty(prop,value,'important')}
let lastAccent='',lastLayout='',lastHome=null,lastUser=null;
function applyAccent(){const choice=accents[read('accent','default')]||accents.default,mode=robot()?(body.classList.contains('r-theme-dark')?'dark':'light'):(body.dataset.personalTheme||'dark');const sig=[owner(),choice[0],mode,robot()].join('|');if(sig===lastAccent)return;lastAccent=sig;const customized=choice!==accents.default;body.toggleAttribute('data-dw-tinted-surfaces',customized);inline(body,'--dw-surface-tint',customized?choice[1]:null);const vars=robot()?['--rp-accent','--rp-link','--rp-on']:['--mc-accent','--mc-link','--mc-on','--am-action','--am-link','--am-action-on','--am-dock-add','--am-dock-on'];for(const v of vars)body.style.removeProperty(v);if(choice[1]){const fg=mode==='dark'?choice[2]:choice[1],action=choice===accents.default?fg:choice[1];const rgb=action.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);const lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2],on=(1.05/(lum+.05))>=4.5?'#ffffff':'#000000';inline(body,vars[0],action);inline(body,vars[1],fg);inline(body,vars[2],on);inline(body,'--approved-action',action);inline(body,'--approved-link',fg);inline(body,'--approved-on',on);if(!robot()){inline(body,'--am-action',action);inline(body,'--am-link',fg);inline(body,'--am-action-on',on);inline(body,'--am-dock-add',action);inline(body,'--am-dock-on',on);inline(body,'--p26-accent',fg)}}}
function extra(root,id){let n=root.querySelector('#dw-lab-'+id+'-widget');if(n)return n;n=create('section','dw-lab-widget');n.id='dw-lab-'+id+'-widget';n.append(create('h2','',id==='quick'?'Quick actions':'Tracker members'));const content=create('div','dw-lab-widget-content');n.append(content);if(id==='quick'){for(const [label,target] of [['Add expense','quick-expense'],['Log payment','quick-payment'],['Split bill','quick-split'],['Create tracker','tb-new']])content.append(btn(label,()=>$(target)?.click()))}else{content.append(create('strong','dw-lab-member-count','—'),btn('View members',()=>tab('members')))}root.append(n);return n}
function applyLayout(force=false){
 if(robot())return;const root=$('dw-ref-home');if(!root)return;const cfg=owner()&&window.innerWidth>760&&matchMedia('(min-width:901px)').matches&&!root.matches('[data-tracker-overview="trip"],[data-tracker-overview="household"]')?config():null;
 const signature=JSON.stringify(cfg);const lower=root.querySelector('.dw-ref-lower');const count=access()?.active?.members?.length;const countNode=root.querySelector('.dw-lab-member-count');if(countNode&&countNode.textContent!==(count==null?'—':String(count)))countNode.textContent=count==null?'—':String(count);
 if(!force&&lastHome===root&&signature===lastLayout&&(!cfg||widgets.every(w=>{const n=root.querySelector(w[2]);return !n||n.dataset.dwLabWidget==='yes'})))return;
 lastHome=root;lastLayout=signature;
 if(!cfg){if(!root.hasAttribute('data-lab-layout'))return;delete root.dataset.labLayout;inline(lower,'display',null);for(const [, ,sel] of widgets){const n=root.querySelector(sel);if(!n?.dataset.dwLabWidget)continue;if(n.classList.contains('dw-lab-widget')){n.remove();continue}delete n.dataset.dwLabWidget;for(const prop of ['display','grid-row','grid-column','order'])inline(n,prop,null)}return}
 root.dataset.labLayout='true';inline(lower,'display','contents');let row=2,col=1;
 for(const item of cfg){const [, ,sel]=widgets.find(x=>x[0]===item.id);let n=root.querySelector(sel);if(!n&&item.visible&&['quick','people'].includes(item.id))n=extra(root,item.id);if(!n)continue;n.dataset.dwLabWidget='yes';if(!item.visible){inline(n,'display','none');continue}inline(n,'display',null);if(item.width===2&&col===2){row++;col=1}inline(n,'grid-row',String(row));inline(n,'grid-column',item.width===2?'1 / -1':String(col));if(item.width===2||col===2){row++;col=1}else col=2}
 const c=root.querySelector('.dw-lab-member-count');const value=count==null?'—':String(count);if(c&&c.textContent!==value)c.textContent=value;
}
const style=create('style');style.textContent='.dw-lab-widget{background:var(--mc-panel);border:1px solid var(--mc-line);border-radius:12px;padding:17px;min-width:0;color:var(--mc-ink)}.dw-lab-widget h2{font:650 18px Inter,system-ui;margin:0 0 14px}.dw-lab-widget-content{display:flex;flex-wrap:wrap;gap:9px;align-items:center}.dw-lab-widget-content button{border:1px solid var(--mc-line);background:var(--mc-raised);border-radius:8px;padding:8px 12px;color:var(--mc-ink);cursor:pointer}.dw-lab-member-count{font-size:27px}.dw-lab-personal-customize{border:1px solid var(--mc-line);background:var(--mc-panel);color:var(--mc-link);border-radius:7px;padding:7px 10px;font:600 12px Inter,system-ui;cursor:pointer;white-space:nowrap}.dw-ref-balance-status .dw-lab-personal-customize{align-self:flex-end;display:inline-flex;align-items:center;gap:5px;margin-top:5px;padding:4px 7px;background:transparent;border-color:transparent;color:var(--mc-ink);font-weight:500}.dw-ref-balance-status .dw-lab-personal-customize:hover{background:var(--mc-panel);border-color:var(--mc-line)}.dw-lab-robot-favorites,.dw-lab-favorites-mobile,.dw-lab-favorites{display:none!important}';d.head.append(style);
let host=null;
function panel(title,draw){if(!owner())return;host?.remove();host=create('div');const thisHost=host;const root=host.attachShadow({mode:'open'});root.innerHTML='<style>:host{font:14px/1.4 Inter,system-ui,sans-serif}*{box-sizing:border-box}dialog{width:min(560px,calc(100vw - 24px));max-width:none;max-height:85dvh;overflow:auto;background:var(--mc-panel,var(--rp-panel,#20212d));color:var(--mc-ink,var(--rp-ink,#eeedf5));border:1px solid var(--mc-line,var(--rp-line,#353642));border-radius:14px;padding:22px;box-shadow:0 15px 60px #0005}dialog::backdrop{background:#080a12aa}header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}h2{font-size:23px;margin:0}h3{margin:20px 0 9px;font-size:15px}p{font-size:13px;color:var(--mc-muted,var(--rp-muted,#b1b0c0))}button,select{font:inherit;color:inherit;cursor:pointer;border:1px solid var(--mc-line,var(--rp-line,#353642));border-radius:7px;background:var(--mc-bg,var(--rp-bg,#181923));padding:8px 10px}button:disabled{opacity:.45;cursor:default}button:focus-visible,select:focus-visible,input:focus-visible{outline:2px solid var(--mc-link,var(--rp-link,#aaaaff))}.row{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--mc-line,var(--rp-line,#353642))}.row label{flex:1;display:flex;gap:7px;align-items:center;min-width:0}.row input{accent-color:var(--mc-accent,var(--rp-accent,#6265e9))}.row .name{flex:1}.colors{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.colors button{display:grid;justify-items:center;gap:7px;padding:9px 4px;font-size:12px}.colors button[aria-pressed=true]{border-color:var(--mc-link,var(--rp-link,#aaaaff));box-shadow:0 0 0 1px var(--mc-link,var(--rp-link,#aaaaff))}.swatch{width:27px;height:27px;border-radius:50%}.notice{font-size:12px;margin:12px 0 0}.primary{background:var(--mc-accent,var(--rp-accent,#6265e9));color:white;border:0}.quick-list{display:grid;gap:7px}.quick-list button{text-align:left}.status{min-height:1.2em} @media(max-width:420px){dialog{padding:15px}.row{gap:4px}.row button,.row select{padding:6px;font-size:12px}}</style><dialog><header><h2></h2><button type="button" aria-label="Close">×</button></header><main></main><p class="notice status" role="status"></p></dialog>';const dialog=root.querySelector('dialog'),content=root.querySelector('main'),status=root.querySelector('.status');root.querySelector('h2').textContent=title;dialog.setAttribute('aria-label',title);root.querySelector('header button').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{thisHost.remove();if(host===thisHost)host=null},{once:true});d.body.append(host);draw(content,status,dialog);dialog.showModal()}
function appearance(){panel('Accent color',(content,status)=>{content.append(create('p','','Change the accent and coordinated colors of cards, navigation and controls. Your choice is saved on this device.'));const grid=create('div','colors');for(const [id,[label,color]] of Object.entries(accents)){const n=btn(label,()=>{if(!save('accent',id)){status.textContent='Could not save.';return}applyAccent();for(const b of grid.children)b.setAttribute('aria-pressed',String(b===n));status.textContent='Accent saved.'});n.setAttribute('aria-pressed',String(id===read('accent','default')));const sw=create('span','swatch');sw.style.background=color||'#a8d4f5';n.prepend(sw);grid.append(n)}content.append(grid)})}
function customize(){if(robot())return;panel('Customize homepage',(content,status)=>{let draft=config()||initial();content.append(create('p','','Choose, reorder and resize desktop overview widgets. Your mobile and specialized tracker layouts stay unchanged.'));const list=create('div'),actions=create('div','row');content.append(list,actions);function draw(){list.replaceChildren();draft.forEach((item,i)=>{const row=create('div','row'),label=create('label'),check=create('input');check.type='checkbox';check.checked=item.visible;check.onchange=()=>item.visible=check.checked;label.append(check,create('span','',widgets.find(w=>w[0]===item.id)[1]));const size=create('select');size.setAttribute('aria-label','Widget width');for(const [v,l] of [['1','Half'],['2','Full']])size.add(new Option(l,v));size.value=String(item.width);size.onchange=()=>item.width=Number(size.value);const move=delta=>{const j=i+delta;if(j<0||j>=draft.length)return;[draft[i],draft[j]]=[draft[j],draft[i]];draw()};const up=btn('↑',()=>move(-1)),down=btn('↓',()=>move(1));up.disabled=i===0;down.disabled=i===draft.length-1;up.setAttribute('aria-label','Move up');down.setAttribute('aria-label','Move down');row.append(label,size,up,down);list.append(row)})}draw();const reset=btn('Reset layout',()=>{if(!save('layout',null)){status.textContent='Could not reset.';return}draft=initial();draw();applyLayout(true);status.textContent='Original layout restored.'}),apply=btn('Save layout',()=>{if(!draft.some(x=>x.visible)){status.textContent='Keep at least one widget visible.';return}if(!save('layout',draft)){status.textContent='Could not save.';return}applyLayout(true);status.textContent='Layout saved.'});apply.className='primary';actions.append(reset,apply)})}
window.dwWorkspaceLab={appearance,customize};

/* Greeting banner preferences, intentionally separate from workspace and accent. */
const greetingDefault='#23465E', greetingHex=/^#[0-9a-f]{6}$/i;
const greetingGradients={ocean:'linear-gradient(120deg,#173750,#286b79)',slate:'linear-gradient(120deg,#132b43,#526a84)',forest:'linear-gradient(120deg,#153e3b,#37684c)'};
const greetingPhotos=['alpineLakeScenic','midnightOcean','forestCanopy','nycSkyline','snowyPeaks','auroraBorealis'];
const greetingSelector='#dw-mobile-home-layered .dw-mh-intro,#dw-ref-home .dw-ref-greeting,#r-app main[data-page="overview"] .r-overview-greeting';

function greetingChoice(){const v=read('greeting-banner',null);return v&&typeof v==='object'?v:{kind:'solid',value:greetingDefault}}
function greetingAppearance(choice){
 const value=choice?.value,kind=choice?.kind;
 if(kind==='solid'&&typeof value==='string'&&greetingHex.test(value)){
  const rgb=value.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  const lum=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
  return {bg:value,ink:lum>.179?'#071b2e':'#ffffff',image:'none'};
 }
 if(kind==='gradient'&&Object.prototype.hasOwnProperty.call(greetingGradients,value))return {bg:greetingDefault,ink:'#ffffff',image:greetingGradients[value]};
 if(kind==='photo'&&greetingPhotos.includes(value)){
  const item=window.DoWeoBackdropCatalog?.[value];
  if(item?.css)return {bg:greetingDefault,ink:'#ffffff',image:'linear-gradient(#0009,#0009),'+item.css};
 }
 if(kind==='upload'&&typeof value==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value)&&value.length<1200000)return {bg:greetingDefault,ink:'#ffffff',image:'linear-gradient(#0009,#0009),url("'+value+'")'};
 return {bg:greetingDefault,ink:'#ffffff',image:'none'};
}
function paintGreeting(el,appearance){
 for(const [p,v] of Object.entries({'--dw-greeting-ink':appearance.ink,'--approved-banner':appearance.image==='none'?'linear-gradient('+appearance.bg+','+appearance.bg+')':appearance.image,'background-color':appearance.bg,'background-image':appearance.image,'background-size':'cover','background-position':'center','background-repeat':'no-repeat','color':appearance.ink}))inline(el,p,v);
 if(!el.classList.contains('dw-greeting-customized'))el.classList.add('dw-greeting-customized');
 for(const child of el.querySelectorAll('#dw-mh-greeting,#dw-mh-date,.dw-mh-time-icon,.r-greeting-title,.r-greeting-date,.r-greeting-icon,.dw-ref-greeting-copy h1,.dw-ref-greeting-date,.dw-ref-time-icon')){inline(child,'color',appearance.ink);inline(child,'-webkit-text-fill-color','currentColor')}
}
/* Paint one virtual image canvas, clipped into the header, safe area and greeting.
   All three slices share the same cover sizing and image origin. */
let homeBand=null;
function clearHomeBand(){
 if(!homeBand)return;
 const {header,greeting,strip,headerArt,greetingArt}=homeBand;
 header.classList.remove('dw-home-band-header');greeting.classList.remove('dw-home-band-greeting');
 if(homeBand.border.value)header.style.setProperty('border-bottom',homeBand.border.value,homeBand.border.priority);else header.style.removeProperty('border-bottom');
 headerArt.remove();greetingArt.remove();strip.remove();
 if(homeBand.robotics){
  for(const [p,old] of Object.entries(homeBand.headerPaint)){if(old.value)header.style.setProperty(p,old.value,old.priority);else header.style.removeProperty(p)}
  const meta=d.querySelector('meta[name="theme-color"]');
  if(meta&&meta.content===homeBand.themeColor)meta.content=body.classList.contains('r-theme-dark')?'#181923':'#f6f6f9';
 }
 for(const p of ['--dw-home-band-ink','--dw-home-band-muted'])inline(header,p,null);
 homeBand=null;
}
function bandArt(parent){const art=create('span','dw-home-band-art');art.setAttribute('aria-hidden','true');parent.prepend(art);return art}
function syncHomeBand(a){
 const mobile=matchMedia(robot()?'(max-width:760px)':'(max-width:900px)').matches;
 const header=robot()?d.querySelector('#r-app .r-content>.r-top'):d.querySelector('.wrap>.sq-mobile-top');
 const greeting=robot()?d.querySelector('#r-app main[data-page=overview] .r-overview-greeting'):d.querySelector('#tracker-dashboard.dw-mobile-layered-home.sq-tab-overview #dw-mobile-home-layered .dw-mh-intro');
 const off=body.matches('.sq-auth-guest,.sq-auth-loading,.trackers-view,.analytics-view,.settings-view,.friends-view,.notifications-view,.about-view,.split-view,.sq-bills-open,.sq-finance-open,.dw-chats-open,.chat-view,.dw-polls-open,.sqev-page-open,.sq-help-view')||d.documentElement.classList.contains('dw-robotics-chat-embedded');
 if(!mobile||!owner()||!header||!greeting||(!robot()&&off)||!header.getClientRects().length||!greeting.getClientRects().length){clearHomeBand();return}
 if(homeBand&&(homeBand.header!==header||homeBand.greeting!==greeting||!homeBand.headerArt.isConnected||!homeBand.greetingArt.isConnected))clearHomeBand();
 if(!homeBand){
  const strip=create('div','dw-home-band-safe');strip.setAttribute('aria-hidden','true');body.append(strip);
  homeBand={header,greeting,strip,headerArt:bandArt(header),greetingArt:bandArt(greeting),safeArt:bandArt(strip),border:{value:header.style.getPropertyValue('border-bottom'),priority:header.style.getPropertyPriority('border-bottom')}};
  if(robot()){
   homeBand.robotics=true;
   homeBand.headerPaint=Object.fromEntries(['background-color','background-image'].map(p=>[p,{value:header.style.getPropertyValue(p),priority:header.style.getPropertyPriority(p)}]));
  }
  header.classList.add('dw-home-band-header');greeting.classList.add('dw-home-band-greeting');
 }
 const {strip,headerArt,greetingArt,safeArt}=homeBand;
 const h=header.getBoundingClientRect(),g=greeting.getBoundingClientRect(),safe=strip.getBoundingClientRect().height;
 if(homeBand.robotics){
  // The sticky header already reserves the safe-area inset. Use the natural
  // content origin rather than its moving sticky rectangle, so scrolling never
  // shifts the artwork or leaves a separate strip behind the iPhone clock.
  const content=header.parentElement.getBoundingClientRect();
  const offset=Math.max(h.height,g.top-content.top),total=Math.max(1,Math.ceil(offset+g.height)),width=Math.max(1,Math.ceil(h.width));
  inline(header,'border-bottom','0');inline(header,'--dw-home-band-ink',a.ink);inline(header,'--dw-home-band-muted',a.ink);
  inline(header,'background-color',a.bg);inline(header,'background-image','none');
  for(const [art,top,left,clip] of [[headerArt,0,0,'inset(0 0 '+Math.max(0,total-h.height)+'px 0)'],[greetingArt,-offset,h.left-g.left,'inset('+offset+'px 0 0 0)'],[safeArt,0,h.left,'none']]){
   for(const [p,v] of Object.entries({'top':top+'px','left':left+'px','width':width+'px','height':total+'px','background-color':a.bg,'background-image':a.image,'clip-path':clip}))inline(art,p,v);
  }
  // Safari's browser chrome only accepts a solid color; the standalone status
  // area is translucent and receives the same actual image as the header.
  const meta=d.querySelector('meta[name="theme-color"]');
  homeBand.themeColor=a.bg;if(meta&&meta.content!==a.bg)meta.content=a.bg;
 }else{
 const offset=Math.max(h.height,g.top-h.top)+safe,total=Math.max(1,Math.ceil(offset+g.height)),width=Math.max(1,Math.round(g.width));
 inline(header,'border-bottom','0');inline(header,'--dw-home-band-ink',a.ink);inline(header,'--dw-home-band-muted',a.ink);
 for(const [art,top,clip,left] of [[headerArt,-safe,'inset('+safe+'px 0 '+Math.max(0,total-offset)+'px 0)',g.left-h.left],[greetingArt,-offset,'inset('+offset+'px 0 0 0)',0],[safeArt,0,'none',g.left]]){
  for(const [p,v] of Object.entries({'top':top+'px','left':left+'px','width':width+'px','height':total+'px','background-color':a.bg,'background-image':a.image,'clip-path':clip}))inline(art,p,v);
 }
 }
 if(a.ink==='#071b2e'){if(!strip.classList.contains('dw-home-band-light'))strip.classList.add('dw-home-band-light')}else if(strip.classList.contains('dw-home-band-light'))strip.classList.remove('dw-home-band-light');
}
function applyGreeting(){
 if(!robot()&&!d.documentElement.classList.contains('dw-robotics-chat-embedded')){
  clearHomeBand();
  for(const el of d.querySelectorAll(greetingSelector)){
   el.classList.remove('dw-greeting-customized');
   inline(el,'--approved-banner','none');
   for(const [p,v] of Object.entries({'background':'transparent','background-color':'transparent','background-image':'none','box-shadow':'none','border':'0','color':'var(--approved-ink,var(--mc-ink,#f3f8fc))'}))inline(el,p,v);
   for(const child of el.querySelectorAll('#dw-mh-greeting,#dw-mh-date,.dw-mh-time-icon,.dw-ref-greeting-copy h1,.dw-ref-greeting-date,.dw-ref-time-icon')){inline(child,'color','var(--approved-ink,var(--mc-ink,#f3f8fc))');inline(child,'-webkit-text-fill-color','currentColor')}
  }
  return;
 }
 const choice=read('greeting-banner',null),workspaceSelected=robot()&&body.classList.contains('r-bg-selected');
 const a=workspaceSelected?{bg:greetingDefault,ink:'#ffffff',image:'var(--r-workspace-bg)'}:greetingAppearance(greetingChoice());
 for(const el of d.querySelectorAll(greetingSelector)){
  const desktop=robot()&&el.closest('.r-editorial-desktop');
  paintGreeting(el,desktop?{bg:'transparent',ink:'#ffffff',image:'none'}:a);
 }
 syncHomeBand(a);
 if(robot()&&owner())window.dwRobotPreferences?.paintOverview?.(choice?a:null);
}
const gs=create('style');gs.id='dw-greeting-customization-style';gs.textContent=String.raw`
html body #tracker-dashboard #dw-mobile-home-layered .dw-mh-intro.dw-greeting-customized :is(#dw-mh-greeting,#dw-mh-date,.dw-mh-time-icon),html body #dw-ref-home .dw-ref-greeting.dw-greeting-customized :is(h1,.dw-ref-greeting-date,.dw-ref-time-icon,.dw-ref-balance-line,.dw-lab-personal-customize),html body.dw-robotics #r-app main[data-page=overview] .r-overview-greeting.dw-greeting-customized :is(.r-greeting-title,.r-greeting-date,.r-greeting-icon,.r-greeting-context){color:var(--dw-greeting-ink)!important;-webkit-text-fill-color:currentColor!important;text-shadow:none!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-greeting::before,html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-greeting::after,html body:not(.dw-robotics) #tracker-dashboard #dw-mobile-home-layered .dw-mh-intro::before,html body:not(.dw-robotics) #tracker-dashboard #dw-mobile-home-layered .dw-mh-intro::after{content:none!important;display:none!important}
html body:not(.dw-robotics) #tracker-dashboard #dw-ref-home .dw-ref-intro{background:transparent!important;background-image:none!important;box-shadow:none!important;border:0!important}
html body #tracker-dashboard #dw-mobile-home-layered .dw-mh-intro.dw-greeting-customized::before,html body #tracker-dashboard #dw-mobile-home-layered .dw-mh-intro.dw-greeting-customized::after{content:none!important;display:none!important}
.dw-greeting-settings{min-width:0!important;grid-column:1/-1!important;box-sizing:border-box!important}
.dw-greeting-settings h3{margin:0 0 4px!important;font-size:17px!important}
.dw-greeting-settings .dw-greeting-desc{margin:0 0 12px;font-size:13px;line-height:1.4}
.dw-greeting-preview{display:flex;align-items:center;gap:12px;min-height:84px;box-sizing:border-box;padding:14px;border-radius:8px;margin:0 0 14px;overflow:hidden}
.dw-greeting-preview svg{width:27px;height:27px;flex-shrink:0;stroke:currentColor}
.dw-greeting-preview strong{font-size:17px;display:block;color:var(--dw-greeting-ink)!important;-webkit-text-fill-color:currentColor!important}
.dw-greeting-preview small{color:var(--dw-greeting-ink)!important;-webkit-text-fill-color:currentColor!important;font-size:12px}
.dw-greeting-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:9px 0}
.dw-greeting-actions button,.dw-greeting-settings .dw-greeting-reset{font:inherit;font-size:12px;min-height:40px;padding:7px 11px;border-radius:7px;cursor:pointer;border:1px solid var(--mc-line,var(--rp-line,#536477));background:transparent;color:inherit}
.dw-greeting-settings .dw-greeting-palette{display:grid;grid-template-columns:repeat(auto-fit,minmax(65px,1fr));gap:8px;margin:8px 0 13px}
.dw-greeting-settings .dw-greeting-tile{min-width:0;padding:4px;min-height:56px;border:1px solid transparent;border-radius:7px;color:inherit;background:transparent;font:inherit;font-size:11px;line-height:1.2;cursor:pointer;display:grid;gap:5px;text-align:center;justify-items:stretch}
.dw-greeting-settings .dw-greeting-tile[aria-pressed=true]{border-color:var(--mc-link,var(--rp-link,#8eb9d9));box-shadow:0 0 0 1px var(--mc-link,var(--rp-link,#8eb9d9))}
.dw-greeting-swatch{display:block;height:30px;border-radius:5px;background-size:cover;background-position:center}
.dw-greeting-settings .dw-greeting-color{appearance:auto!important;width:40px!important;height:36px!important;min-height:0!important;max-width:40px!important;padding:0!important;flex:0 0 40px!important;border:0!important;background:transparent!important}
.dw-greeting-settings .dw-greeting-file{max-width:100%;font-size:12px;margin:4px 0}
.dw-greeting-settings .dw-greeting-status{font-size:12px;display:block;min-height:1.2em;margin-top:8px}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page .settings-heading-area{background:transparent!important;background-image:none!important;padding:0 0 12px!important;min-height:0!important;box-shadow:none!important}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page .settings-heading-area :is(h1,h2,h3,p){color:var(--mc-ink,var(--approved-ink,#102b40))!important;-webkit-text-fill-color:currentColor!important}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page .settings-tabs{border:0!important;box-shadow:none!important;gap:4px!important;padding:3px!important;overflow-x:auto!important;scrollbar-width:none}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page .settings-tabs .settings-tab{font-size:12px!important;padding:8px 10px!important;min-height:42px!important;white-space:nowrap!important;flex:0 0 auto!important}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page #settings-content-customization .dw-personal-customization-grid>.settings-panel,html body.dw-robotics #r-app main[data-page=settings] .r-customization-grid>:is(.r-card,.r-as-panel,.dw-greeting-settings){border:0!important;box-shadow:none!important;border-radius:10px!important;padding:16px!important;min-height:0!important}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page #settings-content-customization .dw-sp-section-head{gap:10px!important;margin:0 0 12px!important}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page #settings-content-customization .dw-sp-icon{width:32px!important;height:32px!important;min-width:32px!important;border-radius:8px!important}
html body.settings-view:not(.dw-robotics) #settings-page#settings-page #settings-content-customization .dw-sp-section-head h3{font-size:17px!important;margin:0 0 4px!important}
html body.dw-robotics #r-app main[data-page=settings] .r-as-heading{background:transparent!important;background-image:none!important;box-shadow:none!important}
html body.dw-robotics #r-app main[data-page=settings] .r-settings-tabs{border:0!important;box-shadow:none!important}
html body :is(#settings-page,#r-app main[data-page=settings]) .dw-lab-accent-grid{gap:5px!important}
html body :is(#settings-page,#r-app main[data-page=settings]) .dw-lab-accent-option{min-height:52px!important;padding:6px 3px!important;font-size:12px!important}
html body :is(#settings-page,#r-app main[data-page=settings]) .dw-lab-accent-swatch{width:28px!important;height:28px!important}
@media(max-width:900px){html body.settings-view:not(.dw-robotics) #settings-page#settings-page{padding-inline:12px!important}html body.settings-view:not(.dw-robotics) #settings-page#settings-page .settings-heading-area :is(h1,h2){font-size:23px!important;line-height:1.2!important}html body.settings-view:not(.dw-robotics) #settings-page#settings-page .settings-heading-area p{font-size:13px!important;line-height:1.4!important}html body.settings-view:not(.dw-robotics) #settings-page#settings-page #settings-content-customization .dw-personal-customization-grid{gap:10px!important}}

/* Compact settings rows: expand only the controls you need. */
html body #settings-page#settings-page#settings-page .dw-compact-customization,html body.dw-robotics #r-app main[data-page=settings] .dw-compact-customization{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:0!important;border:0!important;background:transparent!important;box-shadow:none!important;align-items:start!important}
html body #settings-page#settings-page#settings-page .dw-compact-customization>.settings-panel,html body.dw-robotics #r-app main[data-page=settings] .dw-compact-customization>:is(.r-card,.r-as-panel){grid-column:1/-1!important;min-width:0!important;width:100%!important;min-height:0!important;height:auto!important;box-sizing:border-box!important;padding:12px 0!important;margin:0!important;border:0!important;border-bottom:1px solid var(--approved-line,var(--mc-line,var(--rp-line)))!important;border-radius:0!important;background:transparent!important;background-image:none!important;box-shadow:none!important}
.dw-compact-customization>.dw-greeting-settings{order:-4!important}
.dw-compact-customization>.dw-compact-theme{order:-3!important}
.dw-compact-customization>.dw-compact-collapsed{order:-2!important}
.dw-compact-fold{display:block!important;width:100%;min-width:0}
.dw-compact-summary{list-style:none!important;display:flex!important;align-items:center!important;gap:10px!important;min-height:48px!important;padding:0 2px!important;cursor:pointer;box-sizing:border-box!important}
.dw-compact-summary::-webkit-details-marker{display:none}
.dw-compact-copy{display:grid;gap:3px;flex:1;min-width:0}
.dw-compact-copy strong{font-size:15px!important;font-weight:650!important;line-height:1.25!important}
.dw-compact-copy small{font-size:12px!important;line-height:1.3!important;color:var(--approved-muted,var(--mc-muted,var(--rp-muted)))!important}
.dw-compact-chevron{font-size:24px!important;line-height:1;color:var(--approved-muted,var(--mc-muted,var(--rp-muted)))!important;transition:transform .15s}
.dw-compact-fold[open]>.dw-compact-summary .dw-compact-chevron{transform:rotate(90deg)}
.dw-compact-thumb{width:52px;height:30px;border-radius:5px;flex:0 0 52px}
.dw-compact-fold:not([open])>.dw-compact-content{display:none!important}
.dw-compact-content{padding:12px 2px 2px;min-width:0}
.dw-compact-collapsed .dw-compact-content>.dw-sp-section-head,.dw-compact-collapsed .dw-compact-content>.r-as-section-head,.dw-compact-collapsed .r-customization-background-info>.r-as-section-head{display:none!important}
.dw-compact-customization .dw-compact-theme :is(.dw-sp-icon,.r-as-icon){display:none!important}
.dw-compact-customization .dw-compact-theme :is(.dw-sp-section-head,.r-as-section-head){display:block!important;margin:0 0 8px!important;padding:0 2px!important}
.dw-compact-customization .dw-compact-theme :is(h2,h3){font-size:15px!important;line-height:1.25!important;margin:0!important}
.dw-compact-customization .dw-compact-theme :is(.settings-muted,.r-as-section-head small){display:none!important}
.dw-compact-customization .dw-compact-theme :is(.dw-personal-theme-options,.r-theme-options){gap:6px!important;margin:0!important}
.dw-compact-customization .dw-compact-theme button{min-height:42px!important;padding:7px 10px!important;font-size:13px!important}
.dw-greeting-categories{display:flex;gap:5px;margin:0 0 9px}
.dw-greeting-categories .dw-greeting-category{flex:1;min-width:0;min-height:40px;padding:6px 5px;font:inherit;font-size:12px;border:1px solid var(--approved-line,var(--mc-line,var(--rp-line)));border-radius:7px;background:transparent;color:inherit;cursor:pointer}
.dw-greeting-category[aria-pressed=true]{background:var(--approved-action,var(--mc-accent,var(--rp-accent)))!important;color:var(--approved-on,var(--mc-on,var(--rp-on)))!important;border-color:transparent!important}
.dw-greeting-settings .dw-greeting-palette[hidden]{display:none!important}
.dw-greeting-settings .dw-greeting-palette{grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 10px!important}
.dw-greeting-settings .dw-greeting-actions{grid-column:1/-1;margin:0!important}
.dw-greeting-actions label{display:flex;align-items:center;gap:8px;font-size:12px}
.dw-greeting-footer{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dw-greeting-upload-label{display:inline-flex;position:relative;align-items:center;min-height:40px;padding:6px 10px;border:1px solid var(--approved-line,var(--mc-line,var(--rp-line)));border-radius:7px;cursor:pointer;font-size:12px}
.dw-greeting-upload-label:focus-within{outline:2px solid var(--approved-link,var(--mc-link,var(--rp-link)))}
.dw-greeting-upload-label .dw-greeting-file{position:absolute!important;inset:0!important;opacity:0!important;width:100%!important;height:100%!important;margin:0!important;cursor:pointer}
.dw-greeting-preview{min-height:68px!important;margin-bottom:10px!important}
html body #settings-page#settings-page#settings-page .settings-heading-area,html body.dw-robotics #r-app main[data-page=settings] .r-as-heading{background:transparent!important;background-image:none!important;min-height:0!important;padding:8px 0!important;margin:0 0 8px!important;box-shadow:none!important;border:0!important}
html body #settings-page#settings-page#settings-page .settings-heading-area :is(h1,h2),html body.dw-robotics #r-app main[data-page=settings] .r-as-heading h1{font-size:22px!important;line-height:1.2!important;letter-spacing:-.02em!important}
html body #settings-page#settings-page#settings-page .settings-heading-area p,html body.dw-robotics #r-app main[data-page=settings] .r-as-heading p{font-size:12px!important;line-height:1.4!important;margin:4px 0 0!important}
html body.dw-robotics #r-app main[data-page=settings] .r-customization-heading-icon{display:none!important}
html body #settings-page#settings-page#settings-page .settings-tabs,html body.dw-robotics #r-app main[data-page=settings] .r-settings-tabs{display:flex!important;flex-wrap:nowrap!important;gap:3px!important;padding:0!important;margin:0 0 10px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;overflow-x:auto!important;scrollbar-width:none!important}
html body #settings-page#settings-page#settings-page .settings-tabs>button,html body.dw-robotics #r-app main[data-page=settings] .r-settings-tabs>button{flex:0 0 auto!important;min-width:0!important;min-height:44px!important;padding:6px 9px!important;border:0!important;border-radius:6px!important;white-space:nowrap!important;background:transparent!important;font-size:12px!important;box-shadow:none!important}
html body #settings-page#settings-page#settings-page .settings-tabs>button[aria-selected=true],html body.dw-robotics #r-app main[data-page=settings] .r-settings-tabs>button[aria-selected=true]{background:var(--approved-action,var(--mc-accent,var(--rp-accent)))!important;color:var(--approved-on,var(--mc-on,var(--rp-on)))!important}
@media(max-width:900px){html body #settings-page#settings-page#settings-page{padding-inline:14px!important}html body #settings-page#settings-page#settings-page .settings-panel,html body.dw-robotics #r-app main[data-page=settings] .r-as-panel{box-shadow:none!important}html body #settings-page#settings-page#settings-page .dw-compact-customization>.settings-panel,html body.dw-robotics #r-app main[data-page=settings] .dw-compact-customization>.r-card{padding:12px 0!important}}

/* Shared home image: one cover-sized canvas split into matching slices. */
.dw-home-band-art{position:absolute!important;display:block!important;pointer-events:none!important;z-index:-1!important;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;border:0!important;border-radius:0!important;margin:0!important;padding:0!important;max-width:none!important;max-height:none!important}
html body .dw-home-band-header.dw-home-band-header.dw-home-band-header,html body.dw-robotics #r-app .r-content>.r-top.dw-home-band-header{isolation:isolate!important;position:relative!important;overflow:visible!important;background:transparent!important;background-image:none!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important;color:var(--dw-home-band-ink)!important}
html body .dw-home-band-header.dw-home-band-header :is(.sq-brand,.dw-mc-brand-copy,.dw-mc-brand-copy strong,.dw-mc-brand-copy small,.r-approved-brand,.r-approved-brand strong,.r-approved-brand small,#sq-mobile-search,#sq-mobile-notifications,#sq-mobile-header-menu,.r-header-search,.r-reel-notifications,.r-account-tool),html body.dw-robotics #r-app .r-top.dw-home-band-header :is(.r-approved-brand strong,.r-approved-brand small,.r-header-search,.r-reel-notifications,.r-account-tool){color:var(--dw-home-band-ink)!important;-webkit-text-fill-color:currentColor!important}
html body .dw-home-band-header :is(#sq-mobile-search,#sq-mobile-notifications,#sq-mobile-header-menu,.r-header-search,.r-reel-notifications) svg{color:var(--dw-home-band-ink)!important;stroke:currentColor!important}
html body .dw-home-band-greeting.dw-home-band-greeting{position:relative!important;isolation:isolate!important;overflow:visible!important}
.dw-home-band-safe{position:fixed!important;top:0!important;left:0!important;right:0!important;height:env(safe-area-inset-top,0px)!important;overflow:hidden!important;isolation:isolate!important;pointer-events:none!important;z-index:10001!important}
.dw-home-band-safe.dw-home-band-light:after{content:"";position:absolute;inset:0;background:linear-gradient(#0009,#0004);pointer-events:none}
/* Flat customization index, with a dedicated background editor. */
html body #settings-page .dw-compact-customization .dw-compact-summary,html body.dw-robotics #r-app .dw-compact-customization .dw-compact-summary{min-height:58px!important;padding:0!important;gap:12px!important}
.dw-compact-summary .dw-compact-copy strong{font-size:15px!important;font-weight:600!important}
.dw-compact-summary .dw-compact-copy small{font-size:12px!important}
.dw-compact-summary .dw-compact-thumb{width:58px!important;height:36px!important;border-radius:6px!important}
.dw-compact-summary .dw-compact-chevron{font-size:22px!important}
.dw-greeting-editor{box-sizing:border-box!important;width:min(480px,100%)!important;max-width:100%!important;max-height:calc(100dvh - env(safe-area-inset-top,0px) - 12px)!important;padding:0!important;margin:auto!important;border:0!important;border-radius:16px!important;overflow:auto!important;background:var(--approved-bg,var(--mc-bg,var(--rp-bg,#0a1b2e)))!important;color:var(--approved-ink,var(--mc-ink,var(--rp-ink,#f3f8fc)))!important;box-shadow:0 12px 48px #0005!important}
.dw-greeting-editor:not([open]){display:none!important}
.dw-greeting-editor::backdrop{background:rgba(0,0,0,.48)}
.dw-greeting-editor .dw-editor-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px 12px;position:sticky;top:0;z-index:1;background:var(--approved-bg,var(--mc-bg,var(--rp-bg,#0a1b2e)))}
.dw-greeting-editor .dw-editor-head h2{font-size:18px!important;font-weight:650!important;margin:0!important;line-height:1.25!important;color:inherit!important}
.dw-greeting-editor .dw-editor-done{border:0!important;background:transparent!important;color:var(--approved-link,var(--mc-link,var(--rp-link,#a8d4f5)))!important;font-size:14px!important;font-weight:650!important;min-height:44px!important;padding:6px 0 6px 12px!important;cursor:pointer}
.dw-greeting-editor .dw-compact-content{padding:0 18px 18px!important}
.dw-greeting-editor .dw-greeting-preview{display:block!important;min-height:0!important;padding:0!important;border-radius:10px!important;margin:0 0 16px!important}
.dw-preview-top{display:flex;align-items:center;gap:7px;padding:14px 12px 8px;font-size:13px;font-weight:700}
.dw-preview-top img{width:23px;height:23px;object-fit:contain}
.dw-preview-top .dw-preview-tools{margin-inline-start:auto;display:flex;align-items:center;gap:12px}.dw-preview-top .dw-preview-tools svg{width:19px!important;height:19px!important}
.dw-preview-greeting{display:flex;align-items:center;gap:10px;padding:12px 12px 18px}
.dw-preview-greeting strong{font-size:17px!important}
.dw-preview-greeting small{font-size:12px!important}
.dw-greeting-editor .dw-greeting-categories{border-bottom:1px solid var(--approved-line,var(--mc-line,var(--rp-line,#355e72)));gap:12px;margin-bottom:14px!important}
.dw-greeting-editor .dw-greeting-category{border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;background:transparent!important;color:inherit!important;font-size:13px!important;min-height:44px!important}
.dw-greeting-editor .dw-greeting-category[aria-pressed=true]{border-bottom-color:var(--approved-link,var(--mc-link,var(--rp-link,#a8d4f5)))!important;color:var(--approved-link,var(--mc-link,var(--rp-link,#a8d4f5)))!important;font-weight:650!important}
.dw-greeting-editor .dw-greeting-palette{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:12px 9px!important}
.dw-greeting-editor .dw-greeting-palette[data-category=Colors]{grid-template-columns:repeat(4,minmax(0,1fr))!important}
.dw-greeting-editor .dw-greeting-tile{display:flex!important;flex-direction:column!important;align-items:center!important;gap:6px!important;border:0!important;box-shadow:none!important;padding:0!important;background:transparent!important;font-size:11px!important;min-height:0!important;text-align:center!important;line-height:1.25!important}
.dw-greeting-editor .dw-greeting-swatch{position:relative;width:100%;height:58px!important;border-radius:7px!important;box-shadow:inset 0 0 0 1px #8884}
.dw-greeting-editor .dw-greeting-palette[data-category=Colors] .dw-greeting-swatch{width:42px!important;height:42px!important;border-radius:50%!important}
.dw-greeting-editor .dw-greeting-tile[aria-pressed=true] .dw-greeting-swatch{outline:2px solid var(--approved-link,var(--mc-link,var(--rp-link,#a8d4f5)))!important;outline-offset:2px!important}
.dw-greeting-editor .dw-greeting-tile[aria-pressed=true] .dw-greeting-swatch:after{content:"✓";position:absolute;right:4px;bottom:4px;background:#102b40;color:white;border-radius:50%;width:17px;height:17px;display:grid;place-items:center;font-size:11px}
.dw-greeting-editor .dw-greeting-footer{margin-top:16px;padding-top:10px;border-top:1px solid var(--approved-line,var(--mc-line,var(--rp-line,#355e72)))}
.dw-greeting-editor .dw-greeting-footer :is(.dw-greeting-upload-label,.dw-greeting-reset){border:0!important;background:transparent!important;color:var(--approved-link,var(--mc-link,var(--rp-link,#a8d4f5)))!important;font-size:13px!important;font-weight:600!important;padding:6px 0!important}
.dw-greeting-editor .dw-greeting-status{font-size:11px!important;min-height:0!important;margin-top:3px!important}
@media(max-width:600px){.dw-greeting-editor{position:fixed!important;inset:auto 0 0!important;margin:0!important;width:100%!important;max-width:none!important;border-radius:18px 18px 0 0!important;padding-bottom:env(safe-area-inset-bottom,0px)!important}}

/* Customization only: native-style grouped rows, compact header and tabs. */
.dw-pref-icon{display:grid!important;place-items:center!important;width:21px!important;height:24px!important;flex:0 0 21px!important;color:var(--approved-muted,var(--mc-muted,var(--rp-muted)))!important;background:transparent!important;border:0!important;border-radius:0!important}
.dw-pref-icon svg{width:20px!important;height:20px!important;stroke:currentColor!important}
.dw-pref-accent{width:20px!important;height:20px!important;flex:0 0 20px!important;border-radius:50%!important;box-shadow:inset 0 0 0 1px #8885!important}
.dw-pref-wall{width:44px!important;height:30px!important;flex:0 0 44px!important;border-radius:5px!important;box-shadow:inset 0 0 0 1px #8884!important}
.dw-pref-note{max-width:720px!important;font-size:11px!important;line-height:1.4!important;margin:12px 2px 0!important;color:var(--approved-muted,var(--mc-muted,var(--rp-muted)))!important}
.dw-compact-customization .dw-compact-content{padding:2px 0 14px!important}
.dw-compact-customization .dw-greeting-editor .dw-compact-content{padding:0 18px 18px!important}
.dw-compact-customization .dw-compact-theme button::after,.dw-compact-customization .dw-compact-theme button::before{display:none!important;content:none!important}
html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) .settings-heading-area,html body.dw-robotics #r-app main.r-customization-page .r-as-heading{min-height:0!important;padding:0!important;margin:0 0 10px!important;gap:2px!important}
html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) .settings-heading-area :is(h1,h2),html body.dw-robotics #r-app main.r-customization-page .r-as-heading h1{font-size:23px!important;font-weight:650!important;line-height:1.2!important;letter-spacing:-.025em!important;margin:0!important}
html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) .settings-heading-area p,html body.dw-robotics #r-app main.r-customization-page .r-as-heading p{font-size:12px!important;line-height:1.4!important;margin:3px 0 0!important;color:var(--approved-muted,var(--mc-muted,var(--rp-muted)))!important}
html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) .settings-tabs,html body.dw-robotics #r-app main.r-customization-page .r-settings-tabs{display:flex!important;flex-wrap:nowrap!important;gap:0!important;padding:0!important;margin:0 0 18px!important;min-height:0!important;border:0!important;border-bottom:1px solid color-mix(in srgb,var(--approved-muted,var(--mc-muted,var(--rp-muted))) 20%,transparent)!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;overflow-x:auto!important;scrollbar-width:none!important}
html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) .settings-tabs>button,html body.dw-robotics #r-app main.r-customization-page .r-settings-tabs>button{flex:1 0 auto!important;min-width:0!important;width:auto!important;min-height:42px!important;height:auto!important;padding:7px 5px!important;margin:0!important;font-size:11px!important;font-weight:500!important;line-height:1.2!important;white-space:nowrap!important;background:transparent!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0!important;box-shadow:none!important;color:var(--approved-muted,var(--mc-muted,var(--rp-muted)))!important;-webkit-text-fill-color:currentColor!important}
html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) .settings-tabs>button[aria-selected=true],html body.dw-robotics #r-app main.r-customization-page .r-settings-tabs>button[aria-selected=true]{color:var(--approved-link,var(--mc-link,var(--rp-link)))!important;font-weight:650!important;border-bottom-color:currentColor!important}
@media(max-width:900px){
 html body.settings-view:not(.dw-robotics) #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])){padding:14px 16px 28px!important}
 html body #settings-page#settings-page#settings-page:has(#settings-content-customization:not([hidden])) #settings-signed-in{gap:0!important}
 html body.settings-view:has(#settings-content-customization:not([hidden])) .sq-legal-footer{display:none!important}
}


/* One mobile settings gutter for heading, tab rail, content and footnote. */
@media(max-width:900px){
 html body.settings-view:not(.dw-robotics) #settings-page#settings-page#settings-page#settings-page{
  box-sizing:border-box!important;width:100%!important;max-width:100%!important;margin:0!important;padding:14px 0 28px!important;
 }
 html body.settings-view:not(.dw-robotics) #settings-page#settings-page#settings-page #settings-signed-in{
  box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0 max(16px,env(safe-area-inset-right)) 0 max(16px,env(safe-area-inset-left))!important;
 }
 html body.settings-view:not(.dw-robotics) #settings-page#settings-page#settings-page #settings-signed-in>.settings-heading-area{
  box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-height:0!important;justify-content:flex-start!important;margin:0 0 12px!important;padding:0!important;
 }
 html body.settings-view:not(.dw-robotics) #settings-page#settings-page#settings-page #settings-signed-in>.settings-tab-content{
  box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;margin:0!important;padding:0!important;
 }
 html body.settings-view:not(.dw-robotics) #settings-page#settings-page#settings-page #settings-content-customization>.dw-pref-note{margin:12px 0 0!important;padding:0!important}
 html body.dw-robotics #r-app main.r-customization-page{box-sizing:border-box!important;padding-inline:16px!important}
 html body.dw-robotics #r-app main.r-customization-page .dw-pref-note{margin-inline:0!important}
}
/* Settings rail has no individual button containers or native scrollbars. */
.dw-settings-scroll-rail::-webkit-scrollbar{display:none!important;width:0!important;height:0!important}
.dw-settings-scroll-rail>button[role=tab]::before,.dw-settings-scroll-rail>button[role=tab]::after{content:none!important;display:none!important}
.dw-settings-scroll-rail>button[role=tab]:focus-visible{outline:2px solid currentColor!important;outline-offset:-4px!important;border-radius:4px!important}
.dw-settings-scroll-rail>.dw-settings-underline{display:block!important;position:absolute!important;left:0!important;bottom:0!important;height:2px!important;border-radius:2px 2px 0 0!important;pointer-events:none!important;z-index:1!important;transition:transform .22s ease,width .22s ease!important}
@media(prefers-reduced-motion:reduce){.dw-settings-scroll-rail>.dw-settings-underline{transition:none!important}}

`;d.head.append(gs);
function greetingUpload(file){return new Promise((resolve,reject)=>{
 if(!file||!file.type.startsWith('image/')||file.size>30*1024*1024){reject(new Error('Choose an image smaller than 30 MB.'));return}
 const url=URL.createObjectURL(file),img=new Image();
 img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error('Could not read this photo. Try JPEG or PNG.'))};
 img.onload=()=>{try{const scale=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight));const canvas=create('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=canvas.getContext('2d');ctx.fillStyle=greetingDefault;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const data=canvas.toDataURL('image/jpeg',.72);if(data.length>=1200000)throw new Error('Photo is too large. Try another photo.');resolve(data)}catch(err){reject(err)}finally{URL.revokeObjectURL(url)}};
 img.src=url;
})}

/* Appearance preferences share a single, compact settings group. Existing
   controls and their persistence handlers remain the source of truth. */
const appearanceIcons={
 theme:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 accent:'<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.5 1.5 1.5 0 0 1 1-2.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8zM7 10h.01M10 6h.01M15 6h.01M18 10h.01"/>',
 home:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-14 5h7m-7 3h4"/>',
 workspace:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 17 5-5 4 4 4-5 5 6"/><circle cx="8" cy="8" r="1"/>'
};
function appearanceIcon(kind){const node=create('span','dw-pref-icon');node.setAttribute('aria-hidden','true');node.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+appearanceIcons[kind]+'</svg>';return node}
function prefStyle(el,props){if(el)for(const [p,v] of Object.entries(props))inline(el,p,v)}
function prefText(el,value){if(el&&el.textContent!==value)el.textContent=value}
function greetingName(){const {kind,value}=greetingChoice();if(kind==='photo')return window.DoWeoBackdropCatalog?.[value]?.label||'Photo';if(kind==='upload')return 'Custom photo';if(kind==='gradient')return ({ocean:'Ocean',slate:'Slate',forest:'Forest'})[value]||'Gradient';return ({[greetingDefault]:'Default','#102B40':'Navy','#2D5E88':'Blue','#246A69':'Teal','#355D4A':'Forest','#546478':'Slate','#C9DFEE':'Ice'})[value]||'Custom color'}
function compactSettings(grid){
 if(!grid.classList.contains('dw-compact-customization'))grid.classList.add('dw-compact-customization');
 const surface='var(--approved-panel,var(--mc-panel,var(--rp-panel,#102b40)))',ink='var(--approved-ink,var(--mc-ink,var(--rp-ink)))',muted='var(--approved-muted,var(--mc-muted,var(--rp-muted)))',link='var(--approved-link,var(--mc-link,var(--rp-link)))';
 prefStyle(grid,{'display':'grid','grid-template-columns':'minmax(0,1fr)','grid-template-rows':'none','grid-auto-rows':'max-content','align-content':'start','min-height':'0','height':'auto','gap':'0','background':surface,'border':'0','border-radius':'12px','box-shadow':'none','padding':'0','max-width':'720px','width':'100%','box-sizing':'border-box','align-items':'start','margin':'0'});
 const theme=grid.querySelector(robot()?'.r-customization-theme':'#settings-personal-theme'),accent=grid.querySelector(robot()?'.r-customization-colors':'.dw-personal-accent'),wall=grid.querySelector(robot()?'.r-customization-background':'#dw-workspace-background-panel'),home=grid.querySelector('.dw-greeting-settings');
 const rows=[theme,accent,home,wall];
 for(const [i,panel] of rows.entries()){if(!panel)continue;
  prefStyle(panel,{'grid-column':'1 / -1','order':String(i),'padding':'0 12px','margin':'0','min-height':'0','height':'auto','border':'0','border-bottom':i===3?'0':'1px solid color-mix(in srgb, '+muted+' 17%, transparent)','border-radius':'0','background':'transparent','background-image':'none','box-shadow':'none','width':'100%','min-width':'0','box-sizing':'border-box','align-self':'start'});
 }
 function collapse(panel,title,kind){
  if(!panel)return;
  let details=panel.querySelector(':scope > .dw-compact-fold');
  if(!details){details=create('details','dw-compact-fold');const summary=create('summary','dw-compact-summary'),copy=create('span','dw-compact-copy'),content=create('div','dw-compact-content');copy.append(create('strong','',title),create('small','',''));summary.append(copy,create('span','dw-compact-chevron','›'));for(const child of [...panel.childNodes])content.append(child);details.append(summary,content);panel.append(details);panel.classList.add('dw-compact-collapsed')}
  const summary=details.querySelector(':scope > summary');
  if(!summary.querySelector('.dw-pref-icon'))summary.prepend(appearanceIcon(kind));
  prefStyle(summary,{'display':'flex','align-items':'center','gap':'10px','min-height':'62px','padding':'8px 0','margin':'0','box-sizing':'border-box','background':'transparent','border':'0','box-shadow':'none','color':ink});
  const copy=summary.querySelector('.dw-compact-copy');prefStyle(copy,{'display':'grid','gap':'3px','flex':'1 1 0','min-width':'0'});
  prefStyle(copy.querySelector('strong'),{'font-size':'14px','font-weight':'600','line-height':'1.3','color':ink,'margin':'0'});
  prefStyle(copy.querySelector('small'),{'font-size':'12px','line-height':'1.25','color':muted,'margin':'0','white-space':'nowrap','overflow':'hidden','text-overflow':'ellipsis'});
  prefStyle(summary.querySelector('.dw-compact-chevron'),{'font-size':'19px','color':muted,'flex':'0 0 auto'});
  return summary;
 }
 const a=collapse(accent,'Accent color','accent');
 if(a){const selected=accents[read('accent','default')]||accents.default;prefText(a.querySelector('small'),selected[0]);let sw=a.querySelector('.dw-pref-accent');if(!sw){sw=create('span','dw-pref-accent');sw.setAttribute('aria-hidden','true');a.insertBefore(sw,a.querySelector('.dw-compact-chevron'))}prefStyle(sw,{'background':selected[1]||link})}
 const g=collapse(home,'Home background','home');
 if(g){prefText(g.querySelector('small'),greetingName());prefStyle(g.querySelector('.dw-compact-thumb'),{'width':'44px','height':'30px','flex':'0 0 44px','border-radius':'5px'})}
 const w=collapse(wall,'Workspace background','workspace');
 if(w){
  const root=$('dw-workspace-background-options')?.shadowRoot,selected=robot()?wall.querySelector('.r-customization-presets [aria-pressed=true]'):root?.querySelector('.wall-option[aria-pressed=true]');
  const name=robot()?selected?.getAttribute('aria-label'):root?.querySelector('.wall-selected')?.textContent;
  prefText(w.querySelector('small'),name||'Default');let thumb=w.querySelector('.dw-pref-wall');if(!thumb){thumb=create('span','dw-pref-wall');thumb.setAttribute('aria-hidden','true');w.insertBefore(thumb,w.querySelector('.dw-compact-chevron'))}
  const source=robot()?wall.querySelector('.r-customization-preview'):root?.querySelector('.wall-mini');
  const style=source?getComputedStyle(source):null;prefStyle(thumb,{'background-color':style?.backgroundColor||surface,'background-image':style?.backgroundImage||'none','background-size':'cover','background-position':'center'});
 }
 if(theme){
  if(!theme.classList.contains('dw-compact-theme'))theme.classList.add('dw-compact-theme');
  prefStyle(theme,{'display':'flex','flex-direction':'row','flex-wrap':'nowrap','align-items':'center','justify-content':'space-between','gap':'8px','min-height':'64px','padding':'8px 12px'});
  const heading=theme.querySelector('.dw-sp-section-head,.r-as-section-head'),copy=heading?.querySelector('div'),label=heading?.querySelector('h2,h3');
  if(heading){if(!heading.querySelector('.dw-pref-icon'))heading.prepend(appearanceIcon('theme'));prefStyle(heading,{'display':'flex','align-items':'center','gap':'10px','flex':'1 1 0','min-width':'0','margin':'0','padding':'0','background':'transparent','border':'0'});prefStyle(heading.querySelector('.dw-sp-icon,.r-as-icon'),{'display':'none'});prefStyle(copy,{'min-width':'0','margin':'0'});prefText(label,'Appearance');prefStyle(label,{'font-size':'14px','font-weight':'600','line-height':'1.3','margin':'0','color':ink});prefStyle(heading.querySelector('p,small'),{'display':'none'})}
  const wrapper=theme.querySelector('.r-theme-setting');if(wrapper){prefStyle(wrapper,{'display':'contents','margin':'0','padding':'0'});for(const node of wrapper.querySelectorAll(':scope > h3,:scope > p'))prefStyle(node,{'display':'none'})}
  const options=theme.querySelector('.dw-personal-theme-options,.r-theme-options');prefStyle(options,{'display':'grid','grid-template-columns':'repeat(2,minmax(0,1fr))','gap':'2px','flex':'0 0 124px','width':'124px','max-width':'48%','min-width':'0','margin':'0','padding':'3px','border':'0','border-radius':'8px','background':'var(--approved-bg,var(--mc-bg,var(--rp-bg)))','box-shadow':'none','box-sizing':'border-box'});
  for(const button of options?.querySelectorAll('button')||[]){const mode=button.dataset.personalTheme||button.dataset.roboticsTheme;if(!mode)continue;const label=mode==='light'?'Light':'Dark';if(button.dataset.dwPrefLabel!==label){button.textContent=label;button.dataset.dwPrefLabel=label;button.setAttribute('aria-label',label+' theme')}const active=button.getAttribute('aria-pressed')==='true';prefStyle(button,{'display':'flex','align-items':'center','justify-content':'center','gap':'0','width':'100%','min-width':'0','height':'36px','min-height':'36px','margin':'0','padding':'0 3px','border':'0','border-radius':'6px','background':active?'var(--approved-raised,var(--mc-raised,var(--rp-raised)))':'transparent','color':active?ink:muted,'font-size':'12px','font-weight':active?'650':'500','box-shadow':'none','white-space':'nowrap','text-align':'center'})}
 }
 let note=grid.parentElement.querySelector(':scope > .dw-pref-note');if(!note){note=create('p','dw-pref-note','Preferences are saved on this device.');grid.after(note)}
}


function alignMobileSettings(){
 if(robot())return;
 const page=$('settings-page'),signed=$('settings-signed-in');
 if(!page||!signed||!page.getClientRects().length||signed.hidden)return;
 const mobile=matchMedia('(max-width:900px)').matches;
 if(!mobile){if(signed.dataset.dwMobileGutter){delete signed.dataset.dwMobileGutter;for(const prop of ['padding-inline','width','max-width','margin-inline'])inline(signed,prop,null);inline(page,'padding-inline',null);for(const el of signed.querySelectorAll(':scope > .settings-heading-area,:scope > .settings-tab-content'))for(const prop of ['width','max-width','margin-inline','padding-inline'])inline(el,prop,null)}return}
 signed.dataset.dwMobileGutter='true';
 prefStyle(page,{'padding-inline':'0','box-sizing':'border-box'});
 prefStyle(signed,{'padding-inline':'16px','width':'100%','max-width':'100%','margin-inline':'0','box-sizing':'border-box'});
 for(const el of signed.querySelectorAll(':scope > .settings-heading-area,:scope > .settings-tab-content')){
  prefStyle(el,{'width':'100%','max-width':'100%','margin-inline':'0','padding-inline':'0','box-sizing':'border-box'});
 }
 const note=signed.querySelector('.dw-pref-note');if(note)prefStyle(note,{'margin-inline':'0','padding-inline':'0'});
}
function mountGreeting(user){
 applyGreeting();
 const heading=robot()?d.querySelector('#r-app main[data-page=settings] .r-as-heading'):$('settings-page')?.querySelector('.settings-heading-area');
 if(heading){inline(heading,'background','transparent');inline(heading,'background-image','none');inline(heading,'min-height','0');for(const child of heading.querySelectorAll('h1,h2,p')){inline(child,'color',child.tagName==='P'?'var(--approved-muted,var(--mc-muted,var(--rp-muted)))':'var(--approved-ink,var(--mc-ink,var(--rp-ink)))');inline(child,'-webkit-text-fill-color','currentColor')}}
 const grid=robot()?d.querySelector('#r-app main[data-page=settings] .r-customization-grid'):$('settings-content-customization')?.querySelector('.dw-personal-customization-grid');
 if(!grid||!user)return;
 compactSettings(grid);const old=grid.querySelector('.dw-greeting-settings');if(!robot()){if(old)old.remove();return}if(old?.dataset.owner===user)return;if(old)old.remove();
 const section=create('section',(robot()?'r-as-panel r-card':'settings-panel')+' dw-greeting-settings');section.dataset.owner=user;
 const fold=create('details','dw-compact-fold'),summary=create('summary','dw-compact-summary'),copy=create('span','dw-compact-copy'),thumb=create('span','dw-compact-thumb');thumb.setAttribute('aria-hidden','true');copy.append(create('strong','','Home background'),create('small','','Header and greeting'));summary.append(copy,thumb,create('span','dw-compact-chevron','›'));fold.append(summary);section.append(fold);
 const editor=create('dialog','dw-greeting-editor');editor.setAttribute('aria-label','Home background');const editorHead=create('div','dw-editor-head'),done=btn('Done',()=>editor.close());done.className='dw-editor-done';editorHead.append(create('h2','','Home background'),done);const controls=create('div','dw-compact-content');editor.append(editorHead,controls);fold.append(editor);
 fold.addEventListener('toggle',()=>{if(fold.open&&!editor.open&&section.isConnected)editor.showModal();else if(!fold.open&&editor.open)editor.close()});editor.addEventListener('close',()=>{fold.open=false;summary.focus()});editor.addEventListener('click',ev=>{if(ev.target===editor){const r=editor.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)editor.close()}});
 const preview=create('div','dw-greeting-preview');preview.innerHTML='<div class="dw-preview-top"><img src="/images/logo.png" alt="">DoWeo<span class="dw-preview-tools" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M18 9a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8M10 21h4"/></svg></span></div><div class="dw-preview-greeting"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M2 17h20M4 21h16M6 14a6 6 0 0 1 12 0M12 2v3M4 6l2 2M20 6l-2 2"/></svg><div><strong>Good afternoon!</strong><small>Wednesday, December 16</small></div></div>';controls.append(preview);const now=new Date(),hour=now.getHours();preview.querySelector('.dw-preview-greeting strong').textContent='Good '+(hour<12?'morning':hour<17?'afternoon':'evening')+'!';preview.querySelector('.dw-preview-greeting small').textContent=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 const status=create('small','dw-greeting-status');status.setAttribute('role','status');const tiles=[];
 const color=create('input','dw-greeting-color');color.type='color';color.setAttribute('aria-label','Custom greeting color');
 function redraw(){const v=greetingChoice(),a=greetingAppearance(v);paintGreeting(preview,a);paintGreeting(thumb,a);color.value=v.kind==='solid'&&greetingHex.test(v.value)?v.value:greetingDefault;for(const x of tiles)x.node.setAttribute('aria-pressed',String(x.kind===v.kind&&x.value===v.value));}
 function choose(kind,value){if(owner()!==user)return;if(!save('greeting-banner',{kind,value})){status.textContent='Could not save. Your device storage may be full.';redraw();return}applyGreeting();redraw();status.textContent='Saved on this device.'}
 const categories=create('div','dw-greeting-categories'),groups=create('div','dw-greeting-groups');controls.append(categories,groups);let activeCategory=null;
 function group(label,items){const row=create('div','dw-greeting-palette');row.dataset.category=label;row.hidden=true;const n=btn(label,()=>{activeCategory=label;for(const x of categories.children)x.setAttribute('aria-pressed',String(x===n));for(const x of groups.children)x.hidden=x!==row});n.className='dw-greeting-category';n.setAttribute('aria-pressed','false');categories.append(n);groups.append(row);for(const [name,kind,value] of items){const tile=btn(name,()=>choose(kind,value));tile.className='dw-greeting-tile';tile.dataset.greetingKind=kind;tile.dataset.greetingValue=value;const sw=create('span','dw-greeting-swatch'),a=greetingAppearance({kind,value});sw.style.backgroundColor=a.bg;sw.style.backgroundImage=a.image;tile.prepend(sw);tiles.push({node:tile,kind,value});row.append(tile)}return row}
 const colors=group('Colors',[['Default','solid',greetingDefault],['Navy','solid','#102B40'],['Blue','solid','#2D5E88'],['Teal','solid','#246A69'],['Forest','solid','#355D4A'],['Slate','solid','#546478'],['Ice','solid','#C9DFEE']]);
 const actions=create('div','dw-greeting-actions'),label=create('label','','Custom color');label.append(color);color.oninput=()=>paintGreeting(preview,greetingAppearance({kind:'solid',value:color.value}));color.onchange=()=>choose('solid',color.value);actions.append(label);colors.append(actions);
 group('Gradients',[['Ocean','gradient','ocean'],['Slate','gradient','slate'],['Forest','gradient','forest']]);
 group('Photos',greetingPhotos.map(id=>[window.DoWeoBackdropCatalog?.[id]?.label||id,'photo',id]));
 const selected=greetingChoice().kind;categories.children[selected==='gradient'?1:selected==='photo'?2:0].click();
 const upload=create('input','dw-greeting-file');upload.type='file';upload.accept='image/*';upload.setAttribute('aria-label','Upload greeting background photo');upload.onchange=async()=>{const file=upload.files?.[0];if(!file)return;upload.disabled=true;status.textContent='Preparing photo…';try{const data=await greetingUpload(file);if(section.isConnected&&owner()===user)choose('upload',data)}catch(err){status.textContent=err.message}finally{upload.disabled=false;upload.value=''}};
 const reset=btn('Reset to default',()=>choose('solid',greetingDefault));reset.className='dw-greeting-reset';const footer=create('div','dw-greeting-footer'),uploadLabel=create('label','dw-greeting-upload-label','Upload photo');uploadLabel.append(upload);footer.append(uploadLabel,reset);controls.append(footer,status);grid.prepend(section);compactSettings(grid);redraw();
}


/* One shared, touch-scrollable tab rail for every settings section. */
let settingsRail=null;
function updateSettingsRail(){
 const bar=robot()?d.querySelector('#r-app main[data-page=settings] .r-settings-tabs'):$('settings-page')?.querySelector('.settings-tabs');
 if(!bar||!bar.getClientRects().length||bar.clientWidth===0){
  if(settingsRail){settingsRail.observer?.disconnect();settingsRail.bar.removeEventListener('scroll',settingsRail.fade);settingsRail=null}
  return;
 }
 const tabs=[...bar.querySelectorAll(':scope > button[role=tab]')];if(!tabs.length)return;
 const accent=accents[read('accent','default')]||accents.default;
 const ink='var(--approved-ink,var(--mc-ink,var(--rp-ink,#f3f8fc)))',muted='var(--approved-muted,var(--mc-muted,var(--rp-muted,#abc6d7)))';
 const link=accent[1]?(robot()?'var(--rp-link)':'var(--mc-link)'):'var(--approved-link,var(--mc-link,var(--rp-link,#a8d4f5)))';
 const mobile=matchMedia(robot()?'(max-width:760px)':'(max-width:900px)').matches;
 const fresh=settingsRail?.bar!==bar;
 let previous=null;
 if(fresh){
  previous=settingsRail;
  if(previous){previous.observer?.disconnect();previous.bar.removeEventListener('scroll',previous.fade)}
  let line=bar.querySelector(':scope > .dw-settings-underline');
  if(!line){line=create('span','dw-settings-underline');line.setAttribute('aria-hidden','true');bar.append(line)}
  if(!bar.classList.contains('dw-settings-scroll-rail'))bar.classList.add('dw-settings-scroll-rail');
  const fade=()=>{
   if(settingsRail?.bar===bar)settingsRail.scroll=bar.scrollLeft;
   const max=Math.max(0,bar.scrollWidth-bar.clientWidth),left=bar.scrollLeft>2,right=bar.scrollLeft<max-2;
   const mask=left||right?'linear-gradient(to right,'+(left?'transparent 0px,#000 12px':'#000 0px')+','+(right?'#000 calc(100% - 12px),transparent 100%':'#000 100%')+')':'none';
   inline(bar,'mask-image',mask);inline(bar,'-webkit-mask-image',mask);
  };
  settingsRail={bar,line,fade,active:null,width:0,observer:null};
  bar.addEventListener('scroll',fade,{passive:true});
  if(typeof ResizeObserver==='function'){settingsRail.observer=new ResizeObserver(schedule);settingsRail.observer.observe(bar)}
 }
 const state=settingsRail;
 prefStyle(bar,{'display':'flex','flex-wrap':'nowrap','align-items':'stretch','justify-content':'flex-start','gap':mobile?'6px':'12px','width':'100%','max-width':'100%','min-width':'0','min-height':'44px','height':'auto','box-sizing':'border-box','position':'relative','inset':'auto','transform':'none','padding':'0','margin':'0 0 16px','background':'transparent','background-image':'none','border':'0','border-bottom':'1px solid color-mix(in srgb, '+muted+' 22%, transparent)','border-radius':'0','box-shadow':'none','overflow-x':'auto','overflow-y':'hidden','scrollbar-width':'none','-webkit-overflow-scrolling':'touch','overscroll-behavior-x':'contain','scroll-snap-type':'none'});
 const active=tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0];
 for(const tab of tabs){
  const selected=tab===active;
  prefStyle(tab,{'display':'flex','flex':'0 0 auto','align-items':'center','justify-content':'center','position':'relative','inset':'auto','transform':'none','width':'auto','min-width':'max-content','max-width':'none','min-height':'44px','height':'44px','box-sizing':'border-box','margin':'0','padding':mobile?'0 12px':'0 15px','border':'0','border-radius':'0','background':'transparent','background-image':'none','box-shadow':'none','color':selected?link:muted,'-webkit-text-fill-color':'currentColor','font-size':'14px','font-weight':selected?'650':'500','line-height':'1.25','white-space':'nowrap','overflow-wrap':'normal','text-overflow':'clip','visibility':'visible','opacity':'1','cursor':'pointer'});
 }
 const width=bar.clientWidth,changed=state.active!==active.id||state.width!==width;
 const rect=active.getBoundingClientRect(),outer=bar.getBoundingClientRect(),x=rect.left-outer.left+bar.scrollLeft+10,lineWidth=Math.max(0,rect.width-20);
 const replacing=fresh&&previous?.active&&previous.bar.isConnected===false;
 if(replacing){
  bar.scrollLeft=previous.scroll||0;
  if(previous.active!==active.id&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   prefStyle(state.line,{'background':link,'width':previous.line.style.width,'transform':previous.line.style.transform});
   state.line.getBoundingClientRect();
  }
 }
 prefStyle(state.line,{'background':link,'width':lineWidth+'px','transform':'translateX('+x+'px)'});
 if(changed){
  const target=Math.max(0,Math.min(bar.scrollWidth-width,x+lineWidth/2-width/2));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  bar.scrollTo({left:target,behavior:(fresh&&!replacing)||reduced?'instant':'smooth'});
  state.active=active.id;state.width=width;
 }
 state.scroll=bar.scrollLeft;
 state.fade();
}

function mount(){
 const user=owner();if(user!==lastUser){if(host){host.remove();host=null}lastUser=user;lastLayout='';lastAccent=''}
 applyAccent();applyLayout();mountGreeting(user);alignMobileSettings();updateSettingsRail();if(!user)return;
 // Remove legacy navigation favorites without modifying saved preferences.
 for(const node of d.querySelectorAll('.dw-lab-robot-favorites,.dw-lab-favorites-mobile,.dw-lab-favorites'))node.remove();
 if(robot()){
  const main=d.querySelector('#r-app main[data-page=settings]');
  if(main){
   for(const n of main.querySelectorAll(':scope > .dw-lab-appearance'))n.remove();
   const slot=main.querySelector('[data-dw-accent-slot]');
   if(slot&&!slot.querySelector('.dw-lab-accent-grid')){
    const grid=create('div','dw-lab-accent-grid'),status=create('small','dw-lab-accent-status');status.setAttribute('role','status');
    const paint=()=>{for(const n of grid.children)n.setAttribute('aria-pressed',String(n.dataset.accent===read('accent','default')))};
    for(const [id,[label,color]] of Object.entries(accents)){
     const n=btn(label,()=>{if(!save('accent',id)){status.textContent='Could not save color.';return}applyAccent();paint();status.textContent='Accent saved on this device.'});n.className='r-button dw-lab-accent-option';n.dataset.accent=id;const sw=create('span','dw-lab-accent-swatch');sw.style.background=color||'#a8d4f5';n.prepend(sw);grid.append(n)
    }slot.append(grid,status);paint();
   }
  }return
 }
 const theme=$('settings-personal-theme');if(theme)for(const n of theme.querySelectorAll('.dw-lab-appearance,button.settings-action'))if(n.classList.contains('dw-lab-appearance')||n.textContent.trim()==='Manage favorites')n.remove();
 const slot=d.querySelector('[data-dw-personal-accent-slot]');if(slot){
  if(slot.dataset.owner!==user){slot.replaceChildren();slot.dataset.owner=user;}
  if(!slot.querySelector('.dw-lab-accent-grid')){
   const grid=create('div','dw-lab-accent-grid'),status=create('small','dw-lab-accent-status');status.setAttribute('role','status');
   const paint=()=>{for(const n of grid.children)n.setAttribute('aria-pressed',String(n.dataset.accent===read('accent','default')))};
   for(const [id,[label,color]] of Object.entries(accents)){
    const n=btn(label,()=>{if(!save('accent',id)){status.textContent='Could not save color.';return}applyAccent();paint();status.textContent='Accent saved on this device.'});n.className='settings-action dw-lab-accent-option';n.dataset.accent=id;const sw=create('span','dw-lab-accent-swatch');sw.style.background=color||'#a8d4f5';n.prepend(sw);grid.append(n)
   }slot.append(grid,status);paint();
  }
 }
 const intro=$('dw-ref-home')?.querySelector('.dw-ref-intro');if(intro&&!intro.querySelector('.dw-lab-personal-customize')){const n=btn('Customize',customize);n.className='dw-lab-personal-customize';(intro.querySelector('.dw-ref-balance-status')||intro).append(n)}
}
let queued=false;function schedule(){if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;mount()})}}
const labRelevant='#settings-page,#dw-ref-home,#dw-mobile-home-layered,#r-app [data-page="overview"],#dw-clean-personal-rail,#r-app [data-page="settings"],[data-dw-accent-slot],[data-dw-personal-accent-slot]';
new MutationObserver(records=>{if(records.some(r=>r.target===body||r.target.closest?.(labRelevant)||(r.type==='childList'&&[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches(labRelevant)||n.querySelector(labRelevant))))))schedule()}).observe(body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-personal-theme','data-tracker-overview']});window.addEventListener('resize',schedule);window.addEventListener('squareup:tracker-detail',schedule);window.addEventListener('dw-inbox-account-changed',schedule);d.addEventListener('click',schedule);schedule();
})();

/* Welcome tour: shared, isolated UI; one completion per account, mode and device.
   Never perform an expense, membership or workspace mutation from the tour. */
(()=>{
'use strict';
if(window.top!==window.self||document.documentElement.classList.contains('dw-robotics-chat-embedded'))return;
const d=document,body=d.body,robot=()=>body.classList.contains('dw-robotics'),account=()=>robot()?window.dwRobotPreferences?.owner?.():window.dwSearchAccess?.snapshot?.()?.userId;
const mode=()=>robot()?'robotics':'personal',key=()=>account()?'doweo-lab:'+account()+':'+mode()+':welcome-tour-v1':null;
const seen=new Set();
const personal=[
 ['home','Welcome to DoWeo','Keep track of shared money without the confusion.','Use Overview to see what you owe, what others owe you and recent activity.','A clear picture of your balance helps you avoid forgetting expenses.'],
 ['layers','Trackers','A tracker is a shared space for a group of people.','Open Trackers, create one and invite the people you share expenses with. Choose a template or start from scratch.','Keep each group, trip or household separate so balances stay accurate.'],
 ['plus','Create and split expenses','Use the + button to record something new.','Choose Add expense, Log payment, Scan receipt or Split a bill. Pick the payer and people sharing the cost, then review before saving. The quick calculator can estimate a share.','Everyone can see what was recorded and how much they owe. DoWeo records expenses; saving does not transfer money.'],
 ['wallet','Payments and balances','Keep track of money that has been paid back.','Open Expenses or choose Log payment from +. Record a payment after it happens. Pay now can guide you to supported payment options.','Recording repayments keeps everyone’s balance up to date.'],
 ['calendar','Bills and subscriptions','Manage recurring shared costs.','Open Bills, add a bill or subscription, set its due date and mark it paid when appropriate.','Know what is coming up so you can plan and avoid missed bills.'],
 ['chart','Finance and analytics','See where your money is going.','Use Finance or Analytics where available to review recorded income, spending and expenses.','Recognize patterns and plan future spending.'],
 ['plane','Trips and households','Organize shared plans and costs in one place.','Open Trackers and choose Trips or Households. Create or link a tracker, then manage plans, budgets and shared expenses.','Keep travel and living costs organized with the people involved.'],
 ['chat','Chat, friends and polls','Make decisions together.','Open Chat to message people or groups. Use Social to manage friends and create polls where available.','Keep conversations and group decisions close to your shared expenses.'],
 ['calendar','Events and documents','Keep plans and useful information together.','Open More to find Events and Documents. Add relevant dates or organize files and folders where available.','Everyone can find the information they need in one place.'],
 ['search','Search and notifications','Find your way around quickly.','Use the search icon to find trackers or features, and the bell to see updates. Open More or the side menu for the rest of the app.','Find information without digging through every page.'],
 ['settings','Make DoWeo yours','You can customize your workspace.','Open Settings to manage your profile, notification preferences, colors and backgrounds. Switch experiences if your account supports both.','Make the app work the way you prefer. You can replay this tour anytime in Settings.']
];
const robotics=[
 ['home','Welcome to DoWeo Robotics','One workspace for running your robotics team.','Open Overview to see team finances, upcoming events and important activity.','Understand what needs attention without checking multiple tools.'],
 ['layers','My teams and directory','Start by joining or managing a team.','Use My teams or Directory to find a team, request membership or claim an available team if eligible. Switch teams when needed.','Keep each team’s information, people and finances separate.'],
 ['wallet','Finance & Budgeting','Plan and track how your team uses money.','Open Finance & Budgeting to see the budget, allocations, purchases, requests, reimbursements and dues. Use the available controls to add or review records.','Understand what has been spent and what is available before making decisions.'],
 ['chart','Sponsorships','Organize sponsor relationships and funding.','Open Sponsorships to add sponsors, track contacts and follow-ups, move records on the Board, or review the Directory and Campaigns.','Know which sponsors need a follow-up and which funding is confirmed.'],
 ['tasks','Tasks','Give everyone a clear next step.','Open Tasks to create assignments, set deadlines and move tasks between board columns. Use List or Timeline for another view.','See who is responsible for what and keep work on schedule.'],
 ['people','Team and departments','Organize your team’s people.','Open Team to see members, departments and requests. Use the three-dot menu or Add people for management actions if you have permission.','Keep responsibilities clear and give people the right access.'],
 ['folder','Documents','Keep team files organized.','Open Documents to create folders, add files or links, search, star documents, and switch between list and grid views. Use the three-dot menu for available editing actions.','Find receipts, plans and important resources without searching through chats.'],
 ['calendar','Events and outreach','Plan competitions and team activities.','Open Events to see schedules, add activities, and find FTC competitions. Use available outreach tools to record team impact.','Keep everyone informed about important dates and community work.'],
 ['chat','Chat and team updates','Communicate with your team.','Open Chat to message team members. Check notifications for updates, and use announcements or correspondence where available.','Keep conversations and updates connected to your team’s work.'],
 ['chart','Reports and team profiles','Share progress and tell your team’s story.','Use Reports, Portfolio or the team profile tools where available to review activity and manage information others can see.','Help the team reflect on progress and communicate its work.'],
 ['settings','Find anything and make it yours','Use search, More and Settings.','Search for pages or teams, use + for quick actions, and open Settings to change colors, backgrounds and preferences. Some editing actions depend on your role.','Spend less time finding tools. Replay the tour in Settings anytime.']
];
const paths={home:'M3 10 12 3l9 7v10h-6v-7H9v7H3z',layers:'M12 3 3 8l9 5 9-5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',plus:'M12 5v14M5 12h14',wallet:'M4 6h16v14H4zM4 6l13-3v3M20 11h-5v4h5',calendar:'M4 5h16v15H4zM8 3v4M16 3v4M4 10h16',chart:'M4 19V5M4 19h16M8 15v-4M12 15V7M16 15v-6',plane:'m3 10 7 2 4-8 3 1-2 9 5 4-2 2-6-3-4 4-2-1 1-6z',chat:'M4 4h16v12H9l-5 4zM8 9h8M8 12h5',search:'M16 16l5 5M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0',settings:'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2m8.8 8.8 2 2M5.6 18.4l2-2m8.8-8.8 2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',tasks:'M4 4h16v16H4zM8 9l2 2 5-5M8 15h8',people:'M4 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M20 20v-2a5 5 0 0 0-3-4M17 3a4 4 0 0 1 0 8',folder:'M3 6h7l2 2h9v12H3z'};
function el(tag,cls,text){const n=d.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function glyph(name){const ns='http://www.w3.org/2000/svg',s=d.createElementNS(ns,'svg'),p=d.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.7');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');s.setAttribute('aria-hidden','true');p.setAttribute('d',paths[name]||paths.home);s.append(p);return s}
function button(label,cls,fn){const n=el('button',cls,label);n.type='button';n.addEventListener('click',fn);return n}
let host,dialog,shadow,activeKey=null,index=0,steps=[],timer=null,returnFocus=null;
function completed(k){if(seen.has(k))return true;try{return localStorage.getItem(k)==='done'}catch{return false}}
function remember(k){if(!k)return;seen.add(k);try{localStorage.setItem(k,'done')}catch{}}
function visible(n){return !!n&&!n.hidden&&n.getClientRects().length>0&&getComputedStyle(n).visibility!=='hidden'}
function blocked(){return body.classList.contains('split-view')||[...d.querySelectorAll('dialog[open],#auth-modal.open,#onboarding-page:not([hidden]),#sq-startup-overlay:not([hidden]),#r-loading:not([hidden]),[role="dialog"][aria-modal="true"]')].some(visible)}
function ready(){if(!key()||d.visibilityState==='hidden'||body.matches('.sq-auth-guest,.sq-auth-loading')||d.documentElement.matches('.sq-auth-guest,.sq-auth-loading'))return false;if(robot())return !!d.querySelector('#r-app .r-app-shell main[data-page]');return window.dwSearchAccess?.snapshot?.()?.tourReady===true&&!!d.querySelector('#tracker-dashboard')}
function setup(){
 if(host)return;
 host=el('div');host.id='dw-welcome-tour-host';shadow=host.attachShadow({mode:'open'});
 const css=el('style');css.textContent=[
 ':host{display:block;position:fixed;width:0;height:0;inset:0;z-index:2147483600;pointer-events:none;font-family:Inter,system-ui,-apple-system,sans-serif}',
 '#dw-welcome-tour{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(460px,calc(100% - 28px));max-width:100%;max-height:calc(100dvh - 32px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));padding:0;border:1px solid var(--tour-line);border-radius:20px;background:var(--tour-panel);color:var(--tour-ink);box-shadow:0 20px 72px #0005;overflow:auto;overscroll-behavior:contain;pointer-events:auto;color-scheme:inherit}',
 '#dw-welcome-tour::backdrop{background:rgba(4,12,24,.65)}',
 '.inside{box-sizing:border-box;padding:22px;display:grid;gap:18px;min-width:0}',
 '.top{display:flex;justify-content:space-between;align-items:center;gap:10px}.brand{display:flex;align-items:center;gap:8px;font-weight:700;font-size:15px}.brand img{width:27px;height:27px;object-fit:contain}',
 'button{font:inherit;cursor:pointer;color:inherit;background:transparent;border:0;min-height:44px;box-sizing:border-box}button:focus-visible{outline:2px solid var(--tour-link);outline-offset:3px}button:disabled{opacity:.4;cursor:default}',
 '.skip{font-size:13px;color:var(--tour-muted);padding:4px 8px}.progress{display:flex;gap:5px;align-items:center}.progress span{height:4px;flex:1;border-radius:8px;background:var(--tour-line)}.progress span.done{background:var(--tour-link)}',
 '.step{font-size:12px;color:var(--tour-muted);margin:0}.feature{display:grid;gap:9px}.symbol{width:48px;height:48px;border-radius:13px;display:grid;place-items:center;background:color-mix(in srgb,var(--tour-link) 15%,var(--tour-panel));color:var(--tour-link)}.symbol svg{width:27px;height:27px}',
 'h2{font-size:26px;line-height:1.15;letter-spacing:-.025em;margin:0;font-weight:700;overflow-wrap:break-word}p{margin:0;line-height:1.5;font-size:14px}.subtitle{color:var(--tour-muted);font-size:15px}',
 '.guide{border:1px solid var(--tour-line);border-radius:12px;padding:14px;background:color-mix(in srgb,var(--tour-panel) 83%,var(--tour-base));display:grid;gap:12px}.guide div{display:grid;gap:4px}.guide strong{font-size:12px;color:var(--tour-link);font-weight:650}.guide p{color:var(--tour-ink)}',
 '.foot{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.back,.next{padding:10px 12px;border-radius:10px;font-weight:650;font-size:14px}.back{border:1px solid var(--tour-line)}.next{background:var(--tour-action);color:var(--tour-on)}',
 '@media(max-width:760px){#dw-welcome-tour{width:calc(100% - 24px);border-radius:18px}.inside{padding:18px;gap:14px}h2{font-size:23px}.guide{padding:12px}.symbol{width:42px;height:42px}}',
 '@media(max-height:550px){.inside{gap:10px;padding:14px}.symbol{width:36px;height:36px}h2{font-size:20px}}'
 ].join('\n');
 dialog=el('dialog');dialog.id='dw-welcome-tour';dialog.setAttribute('aria-label','DoWeo welcome tour');dialog.addEventListener('cancel',ev=>{ev.preventDefault();finish()});dialog.addEventListener('close',()=>{const focus=returnFocus;returnFocus=null;activeKey=null;if(focus?.isConnected)focus.focus({preventScroll:true});schedule()});shadow.append(css,dialog);body.append(host);
}
function paintTheme(){if(!host)return;const r=robot(),light=r?!body.classList.contains('r-theme-dark'):body.dataset.personalTheme==='light'||d.documentElement.classList.contains('dw-personal-light');const pre=r?'--rp-':'--mc-';const values={panel:'var(--dw-slate-panel,var('+pre+'panel,'+(light?'#f0f5fa':'#35455b')+'))',base:light?'#ffffff':'#132438',ink:'var(--dw-slate-ink,var('+pre+'ink,'+(light?'#172b42':'#f5f8fc')+'))',muted:'var(--dw-slate-muted,var('+pre+'muted,'+(light?'#465e76':'#c0cddd')+'))',line:'var(--dw-slate-line,var('+pre+'line,'+(light?'#bdcddd':'#52657b')+'))',link:'var('+pre+'link,'+(light?'#087b76':'#a4c9ed')+')',action:'var('+pre+'accent,#75d8cd)',on:'var('+pre+'on,#102b40)'};for(const [k,v] of Object.entries(values))host.style.setProperty('--tour-'+k,v)}
function finish(){if(!dialog?.open)return;remember(activeKey);dialog.close()}
function draw(){
 const [ico,title,sub,how,why]=steps[index];
 const root=el('div','inside'),top=el('div','top'),brand=el('div','brand'),logo=el('img');logo.src='/images/logo.png';logo.alt='';brand.append(logo,el('span','',robot()?'DoWeo Robotics':'DoWeo'));top.append(brand,button('Skip tour','skip',finish));
 const progress=el('div','progress');progress.setAttribute('aria-hidden','true');for(let i=0;i<steps.length;i++)progress.append(el('span',i<=index?'done':''));
 const feature=el('div','feature'),symbol=el('div','symbol');symbol.append(glyph(ico));const heading=el('h2','',title);heading.id='dw-tour-title';heading.tabIndex=-1;feature.append(el('p','step','Step '+(index+1)+' of '+steps.length),symbol,heading,el('p','subtitle',sub));
 const guide=el('div','guide');for(const [label,value] of [['How to use it',how],['Why it matters',why]]){const section=el('div');section.append(el('strong','',label),el('p','',value));guide.append(section)}
 const foot=el('div','foot'),back=button('Back','back',()=>{if(index>0){index--;draw();shadow.getElementById('dw-tour-title')?.focus()}});back.disabled=index===0;const next=button(index===steps.length-1?'Get started':'Next','next',()=>{if(index===steps.length-1)finish();else{index++;draw();shadow.getElementById('dw-tour-title')?.focus()}});foot.append(back,next);root.append(top,progress,feature,guide,foot);dialog.replaceChildren(root);dialog.setAttribute('aria-label',title+' — step '+(index+1)+' of '+steps.length);dialog.scrollTop=0;
}
function open(replay=false){const k=key();if(!k||!ready()||blocked()||dialog?.open||(!replay&&completed(k)))return false;setup();paintTheme();activeKey=k;steps=robot()?robotics:personal;index=0;returnFocus=d.activeElement;draw();try{dialog.showModal();shadow.getElementById('dw-tour-title')?.focus();return true}catch{activeKey=null;return false}}
function mountReplay(){if(!account())return;const head=robot()?d.querySelector('#r-app main[data-page=settings] .r-as-heading'):d.querySelector('#settings-signed-in>.settings-heading-area');if(!head||head.querySelector('#dw-replay-welcome-tour'))return;const b=button('Replay welcome tour','',()=>open(true));b.id='dw-replay-welcome-tour';b.setAttribute('aria-label','Replay welcome tour');b.style.cssText='display:inline-flex!important;align-items:center!important;gap:7px!important;min-height:40px!important;width:max-content!important;max-width:100%!important;padding:7px 11px!important;margin:8px 0 4px!important;font-size:13px!important;border:1px solid var(--dw-slate-line,var(--mc-line,var(--rp-line,#52657b)))!important;border-radius:8px!important;background:var(--dw-slate-panel,var(--mc-panel,var(--rp-panel,#35455b)))!important;color:var(--dw-slate-ink,var(--mc-ink,var(--rp-ink,#f5f8fc)))!important;cursor:pointer!important';const icon=glyph('home');icon.style.cssText='width:17px;height:17px;flex:none';b.prepend(icon);head.append(b)}
function sync(){if(dialog?.open&&activeKey!==key()){returnFocus=null;dialog.close();return}mountReplay();if(dialog?.open){paintTheme();return}if(!ready()||blocked()||completed(key())){if(timer!==null){clearTimeout(timer);timer=null}return}if(timer===null)timer=setTimeout(()=>{timer=null;open(false)},350)}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;sync()})}
new MutationObserver(records=>{if(records.some(r=>r.target!==host))schedule()}).observe(body,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','open','aria-hidden','data-personal-theme']});
for(const event of ['dw-inbox-account-changed','dw-welcome-ready','pageshow','resize','hashchange'])window.addEventListener(event,schedule);
d.addEventListener('visibilitychange',schedule);d.addEventListener('close',schedule,true);schedule();
})();
