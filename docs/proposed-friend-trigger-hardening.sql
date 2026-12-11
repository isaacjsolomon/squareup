-- Proposed maintenance change. Apply via a reviewed Supabase migration in staging first.
-- Trigger functions need not be directly executable by Data API users.
-- Existing trigger, owner, service_role privileges and function body remain unchanged.
begin;
do $$
begin
  if not exists (
    select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    join pg_trigger t on t.tgfoid=p.oid
    where n.nspname='public' and p.proname='sq_friend_notify_trigger'
      and p.pronargs=0 and p.prorettype='trigger'::regtype
      and t.tgrelid='public.sq_friendships'::regclass and not t.tgisinternal
  ) then raise exception 'Expected notification trigger is absent; stop and review'; end if;
end $$;
revoke execute on function public.sq_friend_notify_trigger() from public, anon, authenticated;
do $$
begin
  if has_function_privilege('anon','public.sq_friend_notify_trigger()','EXECUTE')
     or has_function_privilege('authenticated','public.sq_friend_notify_trigger()','EXECUTE')
  then raise exception 'Unexpected inherited execute privileges'; end if;
  if not has_function_privilege('service_role','public.sq_friend_notify_trigger()','EXECUTE')
  then raise exception 'Expected service role privilege missing'; end if;
end $$;
commit;
-- After migration: test friend request and acceptance notifications in staging.
-- Rollback if necessary (restores the verified original grants):
-- grant execute on function public.sq_friend_notify_trigger() to public, anon, authenticated;
