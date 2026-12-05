alter table public.squareup_tracker_permissions add column if not exists robotics_role text check (robotics_role is null or char_length(robotics_role) between 1 and 80);
