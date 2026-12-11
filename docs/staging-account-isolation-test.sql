-- Run ONLY in DoWeo Development; fixture accounts are synthetic and rolled back.
begin;
insert into auth.users(id,email,aud,role,created_at,updated_at) values
('11111111-1111-4111-8111-111111111111','qa-a@example.invalid','authenticated','authenticated',now(),now()),
('22222222-2222-4222-8222-222222222222','qa-b@example.invalid','authenticated','authenticated',now(),now()),
('33333333-3333-4333-8333-333333333333','qa-c@example.invalid','authenticated','authenticated',now(),now());
insert into public.profiles(user_id,username,display_name) values
('11111111-1111-4111-8111-111111111111','qa_person_a','QA A'),
('22222222-2222-4222-8222-222222222222','qa_person_b','QA B'),
('33333333-3333-4333-8333-333333333333','qa_person_c','QA C');
insert into public.sq_friendships(user_low,user_high,requested_by,status) values
('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111','accepted');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
insert into public.dw_private_messages(recipient_id,body) values ('22222222-2222-4222-8222-222222222222','Synthetic QA message');
insert into public.squareup_personal_transactions(user_id,kind,description,category,amount) values ('11111111-1111-4111-8111-111111111111','expense','QA transaction','other',12.50);
insert into public.squareup_currency_favorites(user_id,favorites) values ('11111111-1111-4111-8111-111111111111',array['USD','EUR']);
do $$begin
if (select count(*) from public.dw_dm_contacts())<>1 then raise exception 'Unexpected chat contacts';end if;
if (select count(*) from public.dw_dm_directory_layout() where preview='Synthetic QA message')<>1 then raise exception 'Sender cannot access own message';end if;
if (select count(*) from public.squareup_personal_transactions)<>1 then raise exception 'Owner cannot see own transaction';end if;
end$$;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$begin
if (select count(*) from public.dw_private_messages where body='Synthetic QA message')<>1 then raise exception 'Recipient cannot read message';end if;
if (select count(*) from public.dw_dm_directory() where preview='Synthetic QA message')<>1 then raise exception 'Recipient cannot see chat preview';end if;
if (select count(*) from public.squareup_personal_transactions)<>0 then raise exception 'Other account can see transaction';end if;
if (select count(*) from public.squareup_currency_favorites)<>0 then raise exception 'Other account can see favorites';end if;
end$$;
select set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',true);
do $$begin
if (select count(*) from public.dw_private_messages)<>0 then raise exception 'Unrelated account can read messages';end if;
if (select count(*) from public.dw_dm_directory())<>0 then raise exception 'Unrelated account can read chat previews';end if;
if (select count(*) from public.dw_dm_contacts())<>0 then raise exception 'Unrelated account has contacts';end if;
if (select count(*) from public.sq_list_friends())<>0 then raise exception 'Unrelated account has friends';end if;
begin
insert into public.dw_private_messages(recipient_id,body) values ('11111111-1111-4111-8111-111111111111','Must be denied');
raise exception 'Unauthorized DM insert succeeded';
exception when insufficient_privilege then null;
end;
begin
insert into public.dw_private_messages(sender_id,recipient_id,body) values ('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','Must be denied');
raise exception 'Sender spoof succeeded';
exception when insufficient_privilege then null;
end;
begin
insert into public.squareup_personal_transactions(user_id,kind,description,category,amount) values ('11111111-1111-4111-8111-111111111111','expense','Must be denied','other',1);
raise exception 'Unauthorized transaction insert succeeded';
exception when insufficient_privilege then null;
end;
end$$;
reset role;
select 'Three-identity messaging, transaction and favorites isolation tests passed' as result;
rollback;
