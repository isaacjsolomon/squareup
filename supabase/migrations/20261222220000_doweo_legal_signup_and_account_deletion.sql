-- Review/staging only. Apply with production signups paused after staging tests.
begin;

create table if not exists public.doweo_legal_acceptances (
  user_id uuid primary key references auth.users(id) on delete cascade,
  age_band text not null check (age_band in ('13-17','18+')),
  legal_version text not null,
  accepted_at timestamptz not null default now()
);
alter table public.doweo_legal_acceptances enable row level security;
revoke all on public.doweo_legal_acceptances from anon, authenticated, public;
grant select, insert, delete on public.doweo_legal_acceptances to service_role;

-- User metadata here is only a self-reported signup attestation, not authorization.
-- New OAuth accounts cannot supply the email-signup attestation. Existing Google
-- accounts continue to sign in; no new account is created on that path.
create or replace function public.doweo_before_user_created(event jsonb)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare m jsonb := event->'user'->'user_metadata';
begin
  if coalesce(event->'user'->'app_metadata'->>'provider','') <> 'email'
     or coalesce(m->>'doweo_age_band','') not in ('13-17','18+')
     or coalesce(m->>'doweo_legal_version','') <> '2026-12-22'
     or coalesce(m->'doweo_legal_accepted','false'::jsonb) <> 'true'::jsonb then
    return jsonb_build_object('error',jsonb_build_object('http_code',400,'message','Create new accounts by email and complete eligibility and legal acceptance.'));
  end if;
  return '{}'::jsonb;
end;
$$;
revoke execute on function public.doweo_before_user_created(jsonb) from public, anon, authenticated;
grant execute on function public.doweo_before_user_created(jsonb) to supabase_auth_admin;

create schema if not exists doweo_private;
revoke all on schema doweo_private from public, anon, authenticated;

create or replace function doweo_private.record_signup_acceptance()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.raw_user_meta_data->>'doweo_age_band' in ('13-17','18+')
     and new.raw_user_meta_data->>'doweo_legal_version'='2026-12-22'
     and new.raw_user_meta_data->'doweo_legal_accepted'='true'::jsonb
     and new.raw_app_meta_data->>'provider'='email' then
    insert into public.doweo_legal_acceptances(user_id,age_band,legal_version)
      values(new.id,new.raw_user_meta_data->>'doweo_age_band',new.raw_user_meta_data->>'doweo_legal_version');
  end if;
  return new;
end;
$$;
revoke execute on function doweo_private.record_signup_acceptance() from public, anon, authenticated;
drop trigger if exists doweo_signup_acceptance on auth.users;
create trigger doweo_signup_acceptance after insert on auth.users
  for each row execute function doweo_private.record_signup_acceptance();

-- Transactional cleanup for direct user references without an auth.users FK.
-- Other existing user FKs cascade during Auth deletion. Shared records are
-- retained where practical, with creator/assignee references removed.
create or replace function doweo_private.cleanup_deleted_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare uid uuid:=old.id;
        former uuid:='00000000-0000-0000-0000-000000000000';
begin
  -- Refuse to destroy or orphan an owned group; also catches ownership changes
  -- between the API preflight and the actual auth deletion.
  if exists(select 1 from public.trackers where owner_id=uid::text) then
    raise exception 'Resolve tracker ownership before deleting the account.';
  end if;

  delete from public.sq_chat_pins where message_id in
    (select id::text from public.squareup_chat_messages where sender_id=uid);
  update public.squareup_chat_messages set photo_id=null where photo_id in
    (select id from public.squareup_chat_photos where uploaded_by=uid);
  delete from public.squareup_chat_photos where uploaded_by=uid;
  delete from public.squareup_chat_reactions where user_id=uid;
  delete from public.squareup_expense_attachments where user_id=uid;
  delete from public.squareup_expense_comments where user_id=uid;
  delete from public.squareup_expense_reactions where user_id=uid;
  delete from public.squareup_goal_contributions where user_id=uid;
  delete from public.squareup_event_invites where user_id=uid or invited_by=uid;
  delete from public.squareup_event_rsvps where user_id=uid;
  delete from public.squareup_poll_votes where user_id=uid;
  delete from public.squareup_wishlist_votes where user_id=uid;
  delete from public.squareup_tracker_permissions where user_id=uid;

  -- Retain shared ledger and team records while removing direct creator IDs.
  update public.tracker_entries set created_by=null where created_by=uid::text;
  update public.squareup_group_profiles set updated_by=null where updated_by=uid;
  update public.squareup_event_tasks set assigned_to=null where assigned_to=uid;
  update public.squareup_bills set payer_id=null where payer_id=uid;
  update public.squareup_events set created_by=former where created_by=uid;
  update public.squareup_polls set created_by=former where created_by=uid;
  update public.squareup_savings_goals set created_by=former where created_by=uid;
  update public.squareup_wishlist_items set created_by=former where created_by=uid;
  update public.squareup_dispute_resolutions set opened_by=former where opened_by=uid;
  update public.squareup_dispute_resolutions set participant_from_id=null where participant_from_id=uid;
  update public.squareup_dispute_resolutions set participant_to_id=null where participant_to_id=uid;
  update public.doweo_robotics_operations set created_by=former where created_by=uid;
  update public.doweo_robotics_records set created_by=former::text where created_by=uid::text;
  delete from public.tracker_members where user_id=uid::text;
  delete from public.profiles where user_id=uid::text;
  if old.email_confirmed_at is not null and old.email is not null then
    delete from public.doweo_beta_applications where lower(email)=lower(old.email);
  end if;
  return old;
end;
$$;
revoke execute on function doweo_private.cleanup_deleted_user() from public, anon, authenticated;
drop trigger if exists doweo_cleanup_deleted_user on auth.users;
create trigger doweo_cleanup_deleted_user before delete on auth.users
  for each row execute function doweo_private.cleanup_deleted_user();

-- The server must check this after the migration, before Storage operations.
create or replace function public.doweo_account_deletion_ready()
returns boolean language sql stable security invoker set search_path = '' as $$
  select exists(select 1 from pg_catalog.pg_trigger where tgname='doweo_cleanup_deleted_user'
    and tgrelid='auth.users'::regclass and tgenabled in ('O','A'));
$$;
revoke execute on function public.doweo_account_deletion_ready() from public, anon, authenticated;
grant execute on function public.doweo_account_deletion_ready() to service_role;
commit;

-- Dashboard action (not automated): Authentication > Hooks > Before User Created,
-- select public.doweo_before_user_created. Test new email and existing Google logins.
