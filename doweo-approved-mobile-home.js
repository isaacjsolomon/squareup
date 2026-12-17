(()=>{'use strict';
const media=matchMedia('(max-width:900px)'),dock=document.querySelector('.sq-mobile-nav'),dash=document.getElementById('tracker-dashboard');
if(!dock||!dash)return;
const allowed=()=>media.matches&&!document.documentElement.classList.contains('dw-robotics-chat-embedded')&&!document.body.classList.contains('dw-robotics');
const homeButton=dock.querySelector('[data-target=nav-home]'),track=dock.querySelector('[data-target=nav-trackers]'),chat=dock.querySelector('#dw-chat-nav'),more=dock.querySelector('#sq-mobile-more'),add=dock.querySelector('.sq-add');
let frame=0;
function enhance(){
 frame=0;if(!allowed()){dock.classList.remove('dw-p26-dock');return}
 dock.classList.add('dw-p26-dock');
 if(homeButton)for(const n of homeButton.childNodes)if(n.nodeType===3&&n.textContent!=='Overview')n.textContent='Overview';
 add?.setAttribute('aria-label','Create actions');add?.setAttribute('aria-haspopup','dialog');add?.setAttribute('aria-controls','sq-balanced-add-sheet');
 const sheet=document.getElementById('sq-balanced-add-sheet'),actions=sheet?.querySelector('.sq-balanced-actions');
 if(actions&&!actions.querySelector('[data-sq-action=tb-new]')){
  const button=document.createElement('button');button.type='button';button.dataset.sqAction='tb-new';button.innerHTML='<span class="sq-balanced-icon">＋</span><span><strong>Create Tracker</strong><small>Start a shared workspace</small></span>';actions.prepend(button);
  const title=sheet.querySelector('h2');if(title)title.textContent='Create';
 }
 const home=document.getElementById('dw-mobile-home-layered');
 if(home&&!home.classList.contains('dw-p26-home')){
  home.classList.add('dw-p26-home');
  const chart=home.querySelector('.dw-mc-mobile-chart'),month=home.querySelector('.dw-approved-month-body');
  if(chart&&month){chart.classList.remove('dw-ref-support');month.append(chart);chart.querySelector('[data-chart-mode=bar]')?.click();}
  const label=home.querySelector('#dw-approved-month-title');if(label)label.textContent='Cash Flow';
  const monthSection=home.querySelector('.dw-approved-month');monthSection?.setAttribute('aria-label','Cash flow: this month totals and six-month net chart');
  const link=home.querySelector('.dw-approved-home-buttons [data-mh-action=tb-new] span');if(link)link.textContent='Add Tracker';
 }
 const body=document.body;
 const active=body.classList.contains('dw-chats-open')||body.classList.contains('chat-view')?chat:body.classList.contains('trackers-view')?track:['sq-bills-open','settings-view','analytics-view','sq-finance-open','notifications-view','friends-view','about-view','split-view','sqev-page-open','dw-polls-open'].some(c=>body.classList.contains(c))?more:homeButton;
 for(const n of dock.querySelectorAll('button')){if(n.classList.contains('active')!==(n===active))n.classList.toggle('active',n===active);if(n===active){if(n.getAttribute('aria-current')!=='page')n.setAttribute('aria-current','page')}else if(n.hasAttribute('aria-current'))n.removeAttribute('aria-current')}
}
function queue(){if(!frame)frame=requestAnimationFrame(enhance)}
new MutationObserver(queue).observe(dash,{childList:true,attributes:true,attributeFilter:['class']});
new MutationObserver(queue).observe(document.body,{attributes:true,attributeFilter:['class']});
media.addEventListener('change',queue);window.addEventListener('pageshow',queue);queue();
})();
