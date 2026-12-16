-- Review migration: generate a migration filename using the Supabase CLI before applying.
-- Apply to development first. Do not run on production before integration tests.
begin;
create table if not exists public.doweo_entry_operations (
  actor_id uuid not null,
  tracker_id uuid not null,
  operation_id uuid not null,
  request_hash text not null,
  entry_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  primary key (actor_id, tracker_id, operation_id)
);
alter table public.doweo_entry_operations enable row level security;
revoke all on public.doweo_entry_operations from public, anon, authenticated;
grant select, insert, update on public.doweo_entry_operations to service_role;

create or replace function public.doweo_commit_entries(
  p_actor uuid, p_tracker uuid, p_operation uuid, p_hash text, p_rows jsonb
) returns jsonb language plpgsql security invoker set search_path = ''
as $$
declare
  prior public.doweo_entry_operations%rowtype;
  item jsonb;
  row_data public.tracker_entries%rowtype;
  entry_id uuid;
  ids uuid[] := '{}';
begin
  if p_actor is null or p_tracker is null or p_operation is null
     or p_hash is null or p_hash !~ '^[0-9a-f]{64}$'
     or jsonb_typeof(p_rows) is distinct from 'array'
     or jsonb_array_length(p_rows) not between 1 and 100 then
    raise exception 'Invalid financial operation' using errcode = '22023';
  end if;
  -- A concurrent insert waits for the first transaction. The receipt survives
  -- deletion/editing of an entry so an old retry cannot recreate it.
  insert into public.doweo_entry_operations(actor_id,tracker_id,operation_id,request_hash)
    values(p_actor,p_tracker,p_operation,p_hash) on conflict do nothing;
  if not found then
    select * into strict prior from public.doweo_entry_operations
      where actor_id=p_actor and tracker_id=p_tracker and operation_id=p_operation;
    if prior.request_hash <> p_hash then
      raise exception 'Operation ID already used with different details' using errcode='23505';
    end if;
    return jsonb_build_object('entry_ids',prior.entry_ids,'replayed',true);
  end if;
  for item in select value from jsonb_array_elements(p_rows) loop
    row_data := jsonb_populate_record(null::public.tracker_entries,item->'entry');
    insert into public.tracker_entries(
      tracker_id,created_by,type,from_name,to_name,amount,note,date_label,due_date,
      payment_status,original_amount,original_currency,exchange_rate
    ) values(
      p_tracker,p_actor::text,row_data.type,row_data.from_name,row_data.to_name,
      row_data.amount,row_data.note,row_data.date_label,row_data.due_date,
      row_data.payment_status,row_data.original_amount,row_data.original_currency,row_data.exchange_rate
    ) returning id into entry_id;
    ids := array_append(ids,entry_id);
    if item->'recurring' is not null and item->'recurring' <> 'null'::jsonb then
      insert into public.squareup_recurring_expenses(
        tracker_id,created_by,from_name,to_name,amount,note,frequency,next_date,active
      ) values(p_tracker,p_actor,row_data.from_name,row_data.to_name,row_data.amount,row_data.note,
        item->'recurring'->>'frequency',(item->'recurring'->>'next_date')::date,true);
    end if;
  end loop;
  update public.doweo_entry_operations set entry_ids=ids
    where actor_id=p_actor and tracker_id=p_tracker and operation_id=p_operation;
  return jsonb_build_object('entry_ids',ids,'replayed',false);
end;
$$;
revoke all on function public.doweo_commit_entries(uuid,uuid,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.doweo_commit_entries(uuid,uuid,uuid,text,jsonb) to service_role;
commit;
