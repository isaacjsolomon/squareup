create table if not exists public.doweo_robotics_dues (
 tracker_id uuid not null references public.trackers(id) on delete cascade,
 season text not null,
 revision integer not null default 1 check (revision>0),
 data jsonb not null default '{}'::jsonb check (jsonb_typeof(data)='object'),
 updated_at timestamptz not null default now(),
 primary key(tracker_id,season)
);
alter table public.doweo_robotics_dues enable row level security;
revoke all on table public.doweo_robotics_dues from public,anon,authenticated;
grant select,insert,update,delete on table public.doweo_robotics_dues to service_role;