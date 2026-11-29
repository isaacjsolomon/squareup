import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const search=readFileSync(new URL('../doweo-global-search.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../doweo-reference-home.css',import.meta.url),'utf8');
const mobileCss=readFileSync(new URL('../styles.css',import.meta.url),'utf8');
const home=readFileSync(new URL('../doweo-reference-home.js',import.meta.url),'utf8');
const workflow=readFileSync(new URL('../.github/workflows/deploy-doweo-pages.yml',import.meta.url),'utf8');

test('search is a real browser script loaded by DoWeo and bundled for Cloudflare',()=>{
  assert.match(html,/<script id="sq-global-search-script" defer src="\/doweo-global-search\.js\?v=[A-Za-z0-9-]+"><\/script>/);
  assert.match(workflow,/cp index\.html [^\n]*doweo-global-search\.js/);
  assert.match(workflow,/test -s \.pages-output\/doweo-global-search\.js/);
  assert.match(search,/window\.dwGlobalSearchReady=true/);
  assert.match(search,/document\.getElementById\('sq-mobile-search'\)/);
  assert.match(search,/window\.dwOpenGlobalSearch=open/);
});

test('search uses authenticated account-scoped access instead of unscoped site-wide scraping',()=>{
  assert.match(html,/window\.dwSearchAccess = \{/);
  assert.match(html,/snapshot: \(\) => \(\{/);
  assert.match(html,/userId: currentUser\?\.id \|\| null/);
  assert.match(html,/trackers: Array\.isArray\(trackers\)/);
  assert.match(html,/notifications: Array\.isArray\(inbox\)/);
  assert.match(html,/supabase\.rpc\('sq_find_users'/);
  assert.match(html,/supabase\.rpc\('sq_list_friends'/);
  assert.match(search,/Only use tracker IDs returned by this account's authenticated tracker list/);
  assert.match(search,/window\.squareUpApi\(path\)/);
  assert.match(search,/activeOwner\(\)===owner/);
  assert.doesNotMatch(search,/service.role|SERVICE_ROLE_KEY|anon.*select\('\*'\)/i);
});

test('all requested searchable collections are indexed across authorized trackers',()=>{
  for(const endpoint of ["'/polls'","'/bills'","'/chat'","'/wishlist'"])
    assert.ok(search.includes("base+"+endpoint),'missing scoped '+endpoint+' lookup');
  for(const endpoint of ["'notifications'","'social/notifications'","'trackers'"])
    assert.ok(search.includes("api("+endpoint+")"),'missing scoped '+endpoint+' lookup');
  for(const name of [
    'Trackers','Shared tracker members','Friends','Friend profiles',
    'Expenses & payments','Group polls','Bills & subscriptions','Notifications','Messages','Wishlist ideas'
  ])assert.ok(search.includes("'"+name+"'"),name+' section missing');
  assert.match(search,/for\(const tracker of all\)/);
  assert.match(search,/for\(const member of asList\(tracker\.members\)\)/);
  assert.match(search,/for\(const entry of asList\(tracker\.entries\)\)/);
  assert.match(search,/const trackerById=new Map/);
  assert.match(search,/cache\.trackers=list\.filter/);
});

test('matching results navigate to the relevant existing application area',()=>{
  assert.match(search,/await window\.sqOpenTrackerForWeo\(tracker\.id\)/);
  assert.match(search,/async function goExpense\(tracker,entry\)/);
  assert.match(search,/async function goPoll\(tracker,pollId\)/);
  assert.match(search,/window\.dwOpenPollsPage/);
  assert.match(search,/data-poll-card-id/);
  assert.match(search,/const button=buttons\.find\(b=>b\.dataset\.sqTab===tab\)/);
  assert.match(html,/openNotification: async \(id, social\)/);
  assert.match(html,/await refreshInbox\(\)/);
  assert.match(html,/openFriends: \(mode, username\)/);
});

test('responsive search supports keyboard navigation and avoids stale user/profile results',()=>{
  assert.match(search,/event\.metaKey\|\|event\.ctrlKey/);
  assert.match(search,/event\.key==='Escape'/);
  assert.match(search,/if\(event\.key!=='Tab'/);
  assert.match(search,/event\.shiftKey&&document\.activeElement===first/);
  assert.match(search,/document\.activeElement===last/);
  assert.match(search,/if\(returnFocus&&returnFocus\.focus\)returnFocus\.focus\(\)/);
  assert.match(search,/if\(serial!==querySerial\|\|!overlay\.classList\.contains\('open'\)\|\|currentQuery\(\)!==q\)return/);
  assert.match(search,/const owner=activeOwner\(\)/);
  assert.match(search,/cache\.loadedAt<120000/);
  assert.match(search,/const workers=Math\.min\(3,list\.length\)/);
  assert.match(search,/textContent=text\(item\.title\)/);
});

test('Recent Activity rows have no internal colored dividers, retaining layout and labels',()=>{
  assert.match(css,/#sq-return-activity>\.sq-return-row\{[\s\S]*?border:0!important;border-top:0!important;border-bottom:0!important/);
  assert.match(css,/\.sq-return-row \.dw-activity-name/);
  assert.match(css,/\.sq-return-row \.dw-activity-value/);
  assert.match(home,/activitySlot\.id='dw-ref-activity-slot'/);
});

test('mobile Recent Activity has no mint separator lines',()=>{
  const row=mobileCss.split('html body #dw-mobile-home-layered .dw-mh-entry{')[1]?.split('}')[0];
  assert.ok(row,'mobile activity row styles must exist');
  assert.match(row,/border-top:0!important/);
  assert.doesNotMatch(row,/border-top:1px solid var\(--accent\)/);
  assert.match(row,/display:grid!important/);
});

test('search preloads the signed-in account and includes private financial history',()=>{
  assert.match(search,/if\(activeOwner\(\)\)void loadIndex\(\)/);
  assert.match(search,/capture\(api\('finance\/transactions'\)\)/);
  assert.match(search,/cache\.personal=asList\(personal\)/);
  assert.match(search,/\['Personal transactions',personalHits\]/);
  assert.match(search,/\['Group polls',pollHits\]/);
  assert.match(search,/\['Notifications',notificationHits\]/);
  assert.match(search,/\['Friend profiles',profileHits\]/);
  assert.match(html,/field\.dispatchEvent\(new Event\('input',\{bubbles:true\}\)\)/);
});

test('compact search filters keep all indexed categories available and use accessible controls',()=>{
  assert.match(search,/\['all','All'\],\['people','People'\],\['trackers','Trackers'\],\['expenses','Expenses'\]/);
  assert.match(search,/selectedFilter==='all'\|\|groupCategory\(name\)===selectedFilter/);
  assert.match(search,/aria-pressed/);
  assert.match(search,/filterBar\.querySelectorAll\('button:not\(\[disabled\]\)'\)/);
  assert.match(search,/window\.dwMobileTrackerBanner\(item\.trackerId,glyph\)/);
  assert.match(mobileCss,/doweo-compact-search-20261128-v2/);
  assert.match(mobileCss,/\.sq-search-hit-copy small\{[^}]*color:#ABC6D7!important/);
  assert.match(mobileCss,/#sq-global-search#sq-global-search\.open\{[^}]*background:#0A1B2E!important/);
});

test('mobile search is excluded from the light-paper cascade and keeps an opaque navy safe area',()=>{
  const theme=readFileSync(new URL('../doweo-mobile-app-theme.css',import.meta.url),'utf8');
  const whitePaperGroup=theme.split('background:var(--mobile-paper)!important')[0];
  assert.ok(!whitePaperGroup.includes('.sq-search-panel'),'Search must not inherit the white card theme');
  const fix=theme.split('UI_RELEASE: doweo-search-solid-navy-20261128-v3')[1];
  assert.ok(fix);
  assert.match(fix,/@layer mobileApp/);
  assert.match(fix,/#sq-global-search\.open \.sq-search-panel/);
  assert.match(fix,/#sq-global-search\.open #sq-search-results\{[\s\S]*?background:#0A1B2E!important/);
  assert.match(fix,/#sq-global-search\.open #sq-global-query\{\s*background:#102B40!important/);
  assert.match(fix,/button\[aria-pressed=true\]\{\s*background:#60F1AD!important/);
  assert.match(fix,/\.sq-search-hit-copy small\{\s*color:#ABC6D7!important/);
  assert.match(html,/doweo-mobile-app-theme\.css\?v=20261128-search-solid-navy-v3/);
});
