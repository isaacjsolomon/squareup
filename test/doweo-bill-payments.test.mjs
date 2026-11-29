import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const api=readFileSync(new URL('../functions/api/[[path]].js',import.meta.url),'utf8');
const migration=readFileSync(new URL('../supabase/migrations/20261129232500_doweo_bill_payments.sql',import.meta.url),'utf8');
test('bill payment UI is wired to confirmation, history and undo',()=>{
 assert.match(html,/dwBillPaymentUI\?\.button\(item,id\)/);
 assert.match(html,/dwBillPaymentUI\?\.load\(id\)/);
 assert.match(html,/expected_due:String\(item\.due\)/);
 assert.match(html,/cashflow:cash\.checked/);
 assert.match(html,/Undo payment/);
 assert.match(html,/touchend/);
 assert.match(html,/option value="once">One-time/);
 assert.match(html,/frequency!==\x27once\x27/);
});
test('payment route uses authenticated tracker membership and database RPC',()=>{
 const route=api.slice(api.indexOf("if (sub === 'bill-payments')"),api.indexOf("if (['bills', 'trips', 'vault'].includes(sub))"));
 assert.ok(route.length>1000);
 assert.match(route,/tracker_id:'eq\.'\+id/);
 assert.match(route,/can\('add_expenses'\)/);
 assert.match(route,/p_actor_id:me.id/);
 assert.match(route,/doweo_record_bill_payment/);
 assert.match(route,/doweo_undo_bill_payment/);
 assert.match(api,/completed_at:'is.null'/);
});
test('database stores unique payment cycles, locks schedule and restricts RPC',()=>{
 assert.match(migration,/unique\(bill_id,scheduled_due\)/);
 assert.match(migration,/for update/);
 assert.match(migration,/enable row level security/);
 assert.match(migration,/from public,anon,authenticated/);
 assert.match(migration,/grant execute.+to service_role/);
 assert.match(migration,/insert into public.squareup_personal_transactions/);
 assert.match(migration,/delete from public.squareup_personal_transactions where id=p.cashflow_transaction_id and user_id=p_actor_id/);
 assert.match(migration,/completed_at=now\(\),active=false/);
});
