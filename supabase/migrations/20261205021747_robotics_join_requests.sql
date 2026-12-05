create table if not exists public.doweo_robotics_join_requests (
 id uuid primary key default gen_random_uuid(),
 tracker_id uuid not null references public.trackers(id) on delete cascade,
 applicant_id uuid not null references auth.users(id) on delete cascade,
 applicant_name text not null,
 applicant_email text not null default '',
 status text not null default 'pending' check(status in ('pending','approved','declined')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 owner_read_at timestamptz,
 applicant_read_at timestamptz,
 unique(tracker_id,applicant_id)
);
alter table public.doweo_robotics_join_requests enable row level security;
revoke all on public.doweo_robotics_join_requests from public,anon,authenticated;
grant select,insert,update,delete on public.doweo_robotics_join_requests to service_role;
create index if not exists doweo_robotics_join_applicant_idx on public.doweo_robotics_join_requests(applicant_id,updated_at desc);
create or replace function public.doweo_robotics_join(p_actor uuid,p_action text,p_program text default '',p_number text default '',p_request uuid default null,p_name text default '',p_email text default '')
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare tr public.trackers%rowtype; req public.doweo_robotics_join_requests%rowtype; result jsonb;
begin
 if p_actor is null then return jsonb_build_object('error','Sign in first.','status',401); end if;
 if p_action='list' then
  select coalesce(jsonb_agg(to_jsonb(x) order by x.updated_at desc),'[]'::jsonb) into result from (
   select r.id,t.name as team_name,r.status,r.created_at,r.updated_at,
    case when t.owner_id=p_actor::text then 'incoming' else 'outgoing' end as direction,
    case when t.owner_id=p_actor::text then r.applicant_name else null end as applicant_name,
    case when t.owner_id=p_actor::text then r.owner_read_at is null else r.status<>'pending' and r.applicant_read_at is null end as unread
   from public.doweo_robotics_join_requests r join public.trackers t on t.id=r.tracker_id
   where (t.owner_id=p_actor::text or r.applicant_id=p_actor)
   and t.name ~ '^(FTC|FRC|FLL) #[0-9]{1,7} · .+ · [0-9]{4}–[0-9]{2}$'
   order by r.updated_at desc limit 200
  ) x;
  return jsonb_build_object('requests',result);
 elsif p_action='read' then
  update public.doweo_robotics_join_requests r set owner_read_at=now() from public.trackers t where r.tracker_id=t.id and t.owner_id=p_actor::text and r.owner_read_at is null;
  update public.doweo_robotics_join_requests set applicant_read_at=now() where applicant_id=p_actor and status<>'pending' and applicant_read_at is null;
  return jsonb_build_object('ok',true);
 elsif p_action='request' then
  if p_program not in ('FTC','FRC','FLL') or p_number !~ '^[0-9]{1,7}$' then return jsonb_build_object('error','Enter a valid team number.','status',400); end if;
  if p_number::integer<1 then return jsonb_build_object('error','Enter a valid team number.','status',400); end if;
  select * into tr from public.trackers t where t.name ~ ('^'||p_program||' #0*'||p_number::integer::text||' · .+ · [0-9]{4}–[0-9]{2}$') limit 1 for update;
  if not found then return jsonb_build_object('error','This team does not have a DoWeo tracker yet.','status',404); end if;
  if tr.owner_id=p_actor::text or exists(select 1 from public.tracker_members where tracker_id=tr.id and user_id=p_actor::text) then return jsonb_build_object('error','You are already a member of this team.','status',409); end if;
  select * into req from public.doweo_robotics_join_requests where tracker_id=tr.id and applicant_id=p_actor for update;
  if found then
   if req.status='pending' then return jsonb_build_object('ok',true,'already_pending',true); end if;
   if req.updated_at>now()-interval '24 hours' then return jsonb_build_object('error','A request was recently handled. Try again after 24 hours.','status',429); end if;
   update public.doweo_robotics_join_requests set status='pending',applicant_name=left(coalesce(nullif(p_name,''),'DoWeo member'),120),applicant_email=left(coalesce(p_email,''),320),created_at=now(),updated_at=now(),owner_read_at=null,applicant_read_at=null where id=req.id;
  else
   if (select count(*) from public.doweo_robotics_join_requests where applicant_id=p_actor and created_at>now()-interval '1 hour')>=10 then return jsonb_build_object('error','Too many requests. Try again later.','status',429); end if;
   insert into public.doweo_robotics_join_requests(tracker_id,applicant_id,applicant_name,applicant_email) values(tr.id,p_actor,left(coalesce(nullif(p_name,''),'DoWeo member'),120),left(coalesce(p_email,''),320));
  end if;
  return jsonb_build_object('ok',true);
 elsif p_action in ('approve','decline') then
  select t.* into tr from public.trackers t join public.doweo_robotics_join_requests r on r.tracker_id=t.id where r.id=p_request and t.owner_id=p_actor::text and t.name ~ '^(FTC|FRC|FLL) #[0-9]{1,7} · .+ · [0-9]{4}–[0-9]{2}$' for update of t;
  if not found then return jsonb_build_object('error','Request not found.','status',404); end if;
  select * into req from public.doweo_robotics_join_requests where id=p_request and tracker_id=tr.id for update;
  if not found or req.status<>'pending' then return jsonb_build_object('error','Request is no longer pending.','status',409); end if;
  if p_action='approve' then
   insert into public.tracker_members(tracker_id,user_id,email,name,role) values(tr.id,req.applicant_id::text,req.applicant_email,req.applicant_name,'member') on conflict(tracker_id,user_id) do nothing;
  end if;
  update public.doweo_robotics_join_requests set status=case when p_action='approve' then 'approved' else 'declined' end,updated_at=now(),owner_read_at=now(),applicant_read_at=null where id=req.id;
  return jsonb_build_object('ok',true);
 end if;
 return jsonb_build_object('error','Invalid action.','status',400);
end; $$;
revoke all on function public.doweo_robotics_join(uuid,text,text,text,uuid,text,text) from public,anon,authenticated;
grant execute on function public.doweo_robotics_join(uuid,text,text,text,uuid,text,text) to service_role;
