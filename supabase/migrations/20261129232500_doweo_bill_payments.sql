-- Store actual payment confirmations separately from scheduled bills.
alter table public.squareup_bills add column if not exists completed_at timestamptz;
alter table public.squareup_bills drop constraint if exists squareup_bills_frequency_check;
alter table public.squareup_bills add constraint squareup_bills_frequency_check check (frequency in ('once','weekly','monthly','yearly'));
create table if not exists public.doweo_bill_payments (
 id uuid primary key default gen_random_uuid(),
 tracker_id uuid not null references public.trackers(id) on delete cascade,
 bill_id uuid not null,
 recorded_by uuid not null references auth.users(id) on delete cascade,
 name text not null,
 kind text not null check (kind in ('bill','subscription')),
 amount numeric(12,2) not null check (amount > 0),
 scheduled_due date not null,
 anchor_due date not null,
 paid_on date not null,
 payment_method text not null check (payment_method in ('automatic','card','bank','cash','other')),
 next_due date,
 previous_active boolean not null,
 cashflow_transaction_id uuid,
 created_at timestamptz not null default now(),
 unique(bill_id,scheduled_due)
);
create index if not exists doweo_bill_payments_tracker_date on public.doweo_bill_payments(tracker_id,paid_on desc,created_at desc);
alter table public.doweo_bill_payments enable row level security;
revoke all on public.doweo_bill_payments from public,anon,authenticated;
grant select,insert,delete on public.doweo_bill_payments to service_role;

create or replace function public.doweo_record_bill_payment(
 p_tracker_id uuid,p_bill_id uuid,p_actor_id uuid,p_expected_due date,
 p_paid_on date,p_amount numeric,p_method text,p_cashflow boolean
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare b public.squareup_bills%rowtype; prior public.doweo_bill_payments%rowtype;
 new_payment public.doweo_bill_payments%rowtype; next_date date; anchor date; target_month date; txn uuid;
begin
 if p_paid_on is null or p_paid_on > current_date + 1 or p_amount is null or p_amount <= 0 or p_amount > 99999999 or p_amount <> round(p_amount,2)
 or p_method is null or p_method not in ('automatic','card','bank','cash','other') then
   return jsonb_build_object('error','Enter valid payment details.','status',400);
 end if;
 select * into b from public.squareup_bills where id=p_bill_id and tracker_id=p_tracker_id for update;
 if not found then return jsonb_build_object('error','Bill not found.','status',404); end if;
 if b.completed_at is not null or b.active is false or b.due is distinct from p_expected_due then
   return jsonb_build_object('error','The schedule changed or this payment was already recorded. Refresh and try again.','status',409);
 end if;
 if exists(select 1 from public.doweo_bill_payments where bill_id=b.id and scheduled_due=b.due) then
   return jsonb_build_object('error','This scheduled payment is already recorded.','status',409);
 end if;
 anchor:=b.due;
 select * into prior from public.doweo_bill_payments where bill_id=b.id and next_due=b.due order by created_at desc limit 1;
 if found then anchor:=prior.anchor_due; end if;
 if b.frequency='weekly' then next_date:=b.due+7;
 elsif b.frequency in ('monthly','yearly') then
   target_month:=(date_trunc('month',b.due::timestamp)+case when b.frequency='yearly' then interval '1 year' else interval '1 month' end)::date;
   next_date:=target_month+least(extract(day from anchor)::int,extract(day from (target_month+interval '1 month - 1 day'))::int)-1;
 elsif b.frequency='once' then next_date:=null;
 else return jsonb_build_object('error','Unknown billing frequency.','status',400);
 end if;
 if p_cashflow then
   insert into public.squareup_personal_transactions(user_id,kind,description,category,amount,currency,occurred_on)
   values(p_actor_id,'expense',b.name,case when b.kind='subscription' then 'Subscriptions' else 'Bills' end,p_amount,'USD',p_paid_on) returning id into txn;
 end if;
 insert into public.doweo_bill_payments(tracker_id,bill_id,recorded_by,name,kind,amount,scheduled_due,anchor_due,paid_on,payment_method,next_due,previous_active,cashflow_transaction_id)
 values(b.tracker_id,b.id,p_actor_id,b.name,b.kind,p_amount,b.due,anchor,p_paid_on,p_method,next_date,b.active,txn) returning * into new_payment;
 if next_date is null then update public.squareup_bills set completed_at=now(),active=false where id=b.id;
 else update public.squareup_bills set due=next_date where id=b.id; end if;
 return jsonb_build_object('id',new_payment.id,'next_due',next_date);
end;
$$;
revoke all on function public.doweo_record_bill_payment(uuid,uuid,uuid,date,date,numeric,text,boolean) from public,anon,authenticated;
grant execute on function public.doweo_record_bill_payment(uuid,uuid,uuid,date,date,numeric,text,boolean) to service_role;

create or replace function public.doweo_undo_bill_payment(p_tracker_id uuid,p_payment_id uuid,p_actor_id uuid)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare p public.doweo_bill_payments%rowtype; b public.squareup_bills%rowtype;
begin
 select * into p from public.doweo_bill_payments where id=p_payment_id and tracker_id=p_tracker_id;
 if not found then return jsonb_build_object('error','Payment not found.','status',404); end if;
 if p.recorded_by<>p_actor_id then return jsonb_build_object('error','Only the person who recorded this payment can undo it.','status',403); end if;
 select * into b from public.squareup_bills where id=p.bill_id and tracker_id=p_tracker_id for update;
 if not found then return jsonb_build_object('error','The original bill was removed; this payment remains in history.','status',409); end if;
 if not exists(select 1 from public.doweo_bill_payments where id=p.id) then return jsonb_build_object('error','Payment already undone.','status',409); end if;
 if exists(select 1 from public.doweo_bill_payments where bill_id=p.bill_id and (created_at,id)>(p.created_at,p.id))
 or (p.next_due is not null and (b.due is distinct from p.next_due or b.completed_at is not null))
 or (p.next_due is null and (b.completed_at is null or b.due is distinct from p.scheduled_due)) then
   return jsonb_build_object('error','Undo the latest payment first; the schedule must not have changed.','status',409);
 end if;
 if p.cashflow_transaction_id is not null then
   delete from public.squareup_personal_transactions where id=p.cashflow_transaction_id and user_id=p_actor_id;
 end if;
 update public.squareup_bills set due=p.scheduled_due,active=p.previous_active,completed_at=null where id=b.id;
 delete from public.doweo_bill_payments where id=p.id;
 return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.doweo_undo_bill_payment(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.doweo_undo_bill_payment(uuid,uuid,uuid) to service_role;
