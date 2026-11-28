import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../squareup-events.js',import.meta.url),'utf8');
const api=readFileSync(new URL('../functions/api/events/[[path]].js',import.meta.url),'utf8');
test('Events uses a native accessible dialog with a responsive layout and scoped styles',()=>{
  assert.match(source,/<dialog[^>]*id="sqev-create-box"[^>]*aria-labelledby="sqev-create-title"/);
  assert.match(source,/dialog\.showModal\(\)/);
  assert.match(source,/dialog\.close\(\)/);
  assert.match(source,/#sqev-create-box::backdrop/);
  assert.match(source,/100dvh/);
  assert.match(source,/#60F1AD/);
  assert.match(source,/role="alert"/);
});
test('Events filters and cards use the actual tracker and RSVP data',()=>{
  for(const key of ['all','mine','going','past'])assert.ok(source.includes('data-filter="'+key+'"'));
  assert.match(source,/my_rsvp/);
  assert.match(source,/going_count/);
  assert.match(source,/data-bookmark/);
  assert.match(source,/renderCalendar/);
  assert.match(api,/if\(!await access\(id\)\)/);
  assert.match(api,/r\.user_id===me\.id/);
});
test('Create Event retains linked tracker and validates dates, image URL and repeat submit',()=>{
  assert.match(source,/if\(creating\)return/);
  assert.match(source,/tracker_id:f\.tracker_id\.value/);
  assert.match(source,/if\(end<=start\)/);
  assert.match(source,/cover_url:f\.cover_url\.value\.trim\(\)/);
  assert.match(api,/new URL\(cover\)\.protocol==='https:'/);assert.match(api,/validCover\(cover\)/);
  assert.match(api,/\.\.\.\(cover\?\{cover_url:cover\}:\{\}\)/);
});
