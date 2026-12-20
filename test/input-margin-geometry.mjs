import assert from 'node:assert/strict';
// Check actual rendered field geometry: relative to the immediate layout slot,
// never the full screen. Inline filters and intentionally scrollable rows are
// not forced to stretch. Hidden inputs/absolute overlays don't participate.
export async function assertInputMargins(scope, selector, description){
 const report=await scope.locator(selector).evaluate(async root=>{
  // Allow a newly navigated route to finish its responsive layout pass.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const selector='input:not([type=hidden],[type=checkbox],[type=radio],[type=range],[type=color],[type=button],[type=submit],[type=reset],[type=image]),textarea,select';
  const bad=[];let checked=0,aligned=0;
  for(const el of root.querySelectorAll(selector)){
   if(el.checkVisibility&&!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
   const s=getComputedStyle(el),r=el.getBoundingClientRect();
   if(r.width<1||r.height<1||s.visibility==='hidden'||Number(s.opacity)===0||['absolute','fixed'].includes(s.position))continue;
   const field=el.id||el.name||el.getAttribute('aria-label')||el.tagName;
   checked++;
   if(s.boxSizing!=='border-box')bad.push({field,problem:'box-sizing',actual:s.boxSizing});
   let p=el.parentElement;
   while(p&&p!==root&&['inline','contents'].includes(getComputedStyle(p).display))p=p.parentElement;
   if(!p||!root.contains(p)&&p!==root)continue;
   const ps=getComputedStyle(p),pr=p.getBoundingClientRect();
   if(pr.width<1||['inline','contents'].includes(ps.display)||['auto','scroll'].includes(ps.overflowX))continue;
   if(r.left<pr.left-2||r.right>pr.right+2)bad.push({field,problem:'outside field container',left:Math.round(r.left-pr.left),right:Math.round(pr.right-r.right),parent:p.id||p.className||p.tagName,fieldWidth:r.width,parentWidth:pr.width,cssWidth:s.width,cssMinWidth:s.minWidth,cssMaxWidth:s.maxWidth,parentDisplay:ps.display,fieldMargin:s.margin,fieldPosition:s.position,parentPadding:ps.padding});
   if(p.matches('.settings-field,.feature-field,.split-field')&&ps.display==='block'&&p.querySelectorAll(':scope > '+selector.split(',textarea')[0]+',:scope > textarea,:scope > select').length===1){
    const left=pr.left+parseFloat(ps.borderLeftWidth)+parseFloat(ps.paddingLeft),right=pr.right-parseFloat(ps.borderRightWidth)-parseFloat(ps.paddingRight);
    aligned++;
    if(Math.abs(r.left-left)>2||Math.abs(r.right-right)>2)bad.push({field,problem:'full-width label edges',left:Math.round(r.left-left),right:Math.round(right-r.right)});
   }
  }
  return {checked,aligned,bad};
 });
 assert.deepEqual(report.bad,[],description+' input margins: '+JSON.stringify(report));
 return report.checked;
}
