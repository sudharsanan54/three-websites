\set ON_ERROR_STOP 1
\set QUIET 1
create function pg_temp.ok(cond boolean, label text) returns void language plpgsql as $$
begin
  if cond is distinct from true then raise exception 'FAIL: %', label; end if;
  raise notice 'ok - %', label;
end $$;
create function pg_temp.denied(stmt text, label text) returns void language plpgsql as $$
begin
  begin execute stmt;
  exception when others then raise notice 'ok - % (%)', label, sqlerrm; return; end;
  raise exception 'FAIL (was allowed): %', label;
end $$;
create function pg_temp.act_as(u text) returns void language sql as
  $$ select set_config('request.jwt.claim.sub', u, false) $$;

insert into auth.users values
  ('00000000-0000-0000-0000-00000000000a', '{"display_name":"Ana"}'),
  ('00000000-0000-0000-0000-00000000000b', '{"display_name":"Ben"}'),
  ('00000000-0000-0000-0000-00000000000c', '{}');
\o /dev/null
select pg_temp.ok((select count(*) = 3 from profiles), 'signup creates a profile');

set role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select create_conversation('Trip') as conv \gset
select invite_code as code from conversations \gset
select pg_temp.ok((select count(*) = 0 from location_shares), 'location is off by default');
insert into messages (conversation_id, sender_id, body) values (:'conv', auth.uid(), 'hello');
select pg_temp.ok((select count(*) = 1 from profiles), 'strangers'' profiles are hidden');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
select pg_temp.ok((select count(*) = 0 from conversations), 'outsider cannot see conversation');
select pg_temp.ok((select count(*) = 0 from messages), 'outsider cannot read messages');
select pg_temp.denied(format('insert into messages (conversation_id, sender_id, body) values (%L, auth.uid(), ''x'')', :'conv'), 'outsider cannot send');
select pg_temp.denied(format('insert into conversation_members values (%L, auth.uid())', :'conv'), 'outsider cannot add self');
select pg_temp.denied('select join_conversation(''NOPE'')', 'wrong invite code rejected');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
select join_conversation(lower(:'code'));
select pg_temp.ok((select count(*) = 1 from messages), 'member reads history after joining');
select pg_temp.denied(format('insert into messages (conversation_id, sender_id, body) values (%L, %L, ''x'')', :'conv', '00000000-0000-0000-0000-00000000000a'), 'cannot send as someone else');
select pg_temp.denied(format('insert into messages (conversation_id, sender_id, body, created_at) values (%L, auth.uid(), ''x'', now())', :'conv'), 'cannot back-date a message');
select pg_temp.denied(format('insert into location_shares (conversation_id, user_id, lat, lng, expires_at) values (%L, %L, 1, 1, now() + interval ''1 hour'')', :'conv', '00000000-0000-0000-0000-00000000000a'), 'cannot share someone else''s location');
select pg_temp.denied(format('insert into location_shares (conversation_id, user_id, lat, lng, expires_at) values (%L, auth.uid(), 1, 1, now() + interval ''2 days'')', :'conv'), 'cannot share for longer than 8 hours');
select pg_temp.denied(format('insert into location_shares (conversation_id, user_id, lat, lng) values (%L, auth.uid(), 1, 1)', :'conv'), 'cannot share without an expiry');
select pg_temp.denied('select purge_expired_locations()', 'clients cannot run the purge');
select now() + interval '1 hour' as expiry \gset
insert into location_shares (conversation_id, user_id, lat, lng, expires_at)
  values (:'conv', auth.uid(), 10.8, 78.7, :'expiry');
with u as (update location_shares set lat = 10.8 where user_id = auth.uid() and expires_at = :'expiry' returning 1)
  select pg_temp.ok((select count(*) = 1 from u), 'owner can renew a running share');
with u as (update location_shares set lat = 9 where user_id = auth.uid() and expires_at = :'expiry'::timestamptz + interval '1 second' returning 1)
  select pg_temp.ok((select count(*) = 0 from u), 'a stopped or replaced share cannot be renewed');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select pg_temp.ok((select lat = 10.8 from location_shares), 'member sees a live share');
with u as (update location_shares set lat = 0, lng = 0 returning 1)
  select pg_temp.ok((select count(*) = 0 from u), 'cannot edit someone else''s share');
set realtime.topic = :'conv';
insert into realtime.messages (topic) values (:'conv');
select pg_temp.ok(true, 'member may use the presence channel');

select pg_temp.act_as('00000000-0000-0000-0000-00000000000c');
select pg_temp.ok((select count(*) = 0 from location_shares), 'outsider cannot see locations');
select pg_temp.ok((select count(*) = 0 from realtime.messages), 'outsider cannot read the presence channel');
select pg_temp.denied(format('insert into realtime.messages (topic) values (%L)', :'conv'), 'outsider cannot write to the presence channel');

reset role;
update location_shares set expires_at = now() - interval '1 second';
set role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000a');
select pg_temp.ok((select count(*) = 0 from location_shares), 'expired share is hidden from others');
reset role;
select purge_expired_locations();
select pg_temp.ok((select lat is null and lng is null from location_shares), 'purge erases expired coordinates');

set role authenticated;
select pg_temp.act_as('00000000-0000-0000-0000-00000000000b');
delete from conversation_members where user_id = auth.uid();
select pg_temp.ok((select count(*) = 0 from messages), 'leaving removes access');
with d as (delete from conversation_members returning 1)
  select pg_temp.ok((select count(*) = 0 from d), 'cannot remove other members');
reset role;
select pg_temp.ok((select count(*) = 0 from location_shares), 'leaving removes the location share');

set role anon;
select pg_temp.act_as('');
select pg_temp.denied('select * from messages', 'anon cannot read messages');
select pg_temp.denied('select create_conversation(''x'')', 'anon cannot call RPCs');
