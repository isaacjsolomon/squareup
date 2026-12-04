-- Sponsorship pool and prospect metadata; production migration: robotics_shared_sponsorship_scope.
alter table public.doweo_robotics_records add column if not exists funding_team_ids uuid[], add column if not exists funding_meta jsonb not null default '{}'::jsonb;
alter table public.doweo_robotics_records drop constraint if exists doweo_robotics_records_status_check;
alter table public.doweo_robotics_records add constraint doweo_robotics_records_status_check check (status in ('recorded','pending','approved','rejected','completed','pledged','received') or (kind='funding' and status in ('potential','contacted')));
alter table public.doweo_robotics_records drop constraint if exists doweo_robotics_funding_scope_check;
alter table public.doweo_robotics_records add constraint doweo_robotics_funding_scope_check check (funding_team_ids is null or (kind='funding' and cardinality(funding_team_ids) between 1 and 20 and tracker_id=any(funding_team_ids) and array_position(funding_team_ids,null) is null));
alter table public.doweo_robotics_records drop constraint if exists doweo_robotics_funding_meta_check;
alter table public.doweo_robotics_records add constraint doweo_robotics_funding_meta_check check (jsonb_typeof(funding_meta)='object' and octet_length(funding_meta::text)<=8000);
create index if not exists doweo_robotics_funding_scope_idx on public.doweo_robotics_records using gin(funding_team_ids) where kind='funding';
alter table public.doweo_robotics_records enable row level security;
notify pgrst, 'reload schema';
