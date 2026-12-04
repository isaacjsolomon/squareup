alter table public.trackers add column if not exists robotics_profile jsonb not null default '{}'::jsonb;
alter table public.trackers drop constraint if exists trackers_robotics_profile_check;
alter table public.trackers add constraint trackers_robotics_profile_check check (jsonb_typeof(robotics_profile)='object' and octet_length(robotics_profile::text)<=110000);
notify pgrst, 'reload schema';
