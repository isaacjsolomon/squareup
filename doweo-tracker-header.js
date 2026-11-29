/* Enhance existing tracker controls without replacing the original dashboard. */
(()=>{'use strict';
 const desktop=window.matchMedia('(min-width:901px)');
 const $=id=>document.getElementById(id);
 let busy=false,queued=false;
 const detachedChatTabs=new Map();
 // Remove the actual Chat control, irrespective of which app renderer created
 // it or whether it carries data-sq-tab. Preserve the node for mobile.
 function syncTrackerChatTab(){
  if(!desktop.matches){
   for(const [tab,marker] of detachedChatTabs){
    if(marker.parentNode)marker.parentNode.insertBefore(tab,marker);
    marker.remove();
   }
   detachedChatTabs.clear();
   return;
  }
  const bars=[...document.querySelectorAll('.sq-workspace-tabs,.sq-bills-workspace-tabs,[role="tablist"]')];
  for(const bar of bars){
   const controls=[...bar.querySelectorAll('button,[role="tab"],a')];
   const label=el=>(el.textContent||'').trim().toLowerCase();
   if(!controls.some(el=>label(el)==='overview')||!controls.some(el=>label(el)==='expenses'))continue;
   bar.classList.add('dw-four-tracker-tabs');
   for(const tab of controls){
    if(label(tab)!=='chat'||detachedChatTabs.has(tab))continue;
    const marker=document.createComment('Chat is not in desktop tracker tabs');
    tab.parentNode.insertBefore(marker,tab);
    detachedChatTabs.set(tab,marker);
    tab.remove();
   }
  }
 }
 function visible(el){return !!el&&!!el.getClientRects().length;}
 function enhance(){
  if(busy)return;
  syncTrackerChatTab();
  if(!desktop.matches)return;
  busy=true;
  try{
   const tabs=[...document.querySelectorAll('.sq-workspace-tabs')].find(el=>
    [...el.querySelectorAll('[data-sq-tab]')].some(b=>b.dataset.sqTab==='overview'));
   if(!tabs)return;
   // Chat is not a tracker navigation tab on desktop. The original Chat
   // destination elsewhere in the app remains untouched.
   tabs.classList.add('dw-integrated-tabs');
   // Tracker switching belongs to the Trackers page, not the desktop header.
   $('dw-integrated-picker')?.remove();

  }finally{busy=false;}
 }
 function queue(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;enhance();});}
 new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
 document.addEventListener('change',queue,true);
 window.addEventListener('load',queue);
 desktop.addEventListener('change',queue);
 queue();
})();
