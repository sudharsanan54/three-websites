-- Pulse schema. Every table has RLS on; the browser only ever holds the anon key.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 40),
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 60),
  invite_code text not null unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index conversation_members_user_idx on public.conversation_members (user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index messages_conversation_idx on public.messages (conversation_id, created_at desc);

-- No row means sharing has never been on. Stopping nulls the coordinates rather
-- than deleting the row, because Realtime does not apply RLS to DELETE events.
create table public.location_shares (
  conversation_id uuid not null,
  user_id uuid not null,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  accuracy real check (accuracy >= 0),
  expires_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (conversation_id, user_id),
  -- Leaving a conversation removes the share with the membership.
  foreign key (conversation_id, user_id)
    references public.conversation_members (conversation_id, user_id) on delete cascade,
  constraint location_all_or_nothing check (
    (lat is null and lng is null and accuracy is null and expires_at is null)
    or (lat is not null and lng is not null and expires_at is not null)
  )
);

-- ---------------------------------------------------------------- functions

create function public.is_member(conv uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversation_members m
    where m.conversation_id = conv and m.user_id = auth.uid()
  );
$$;

create function public.shares_conversation(other uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversation_members a
    join public.conversation_members b using (conversation_id)
    where a.user_id = auth.uid() and b.user_id = other
  );
$$;

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(
    nullif(left(btrim(new.raw_user_meta_data ->> 'display_name'), 40), ''), 'New member'));
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- The server, not the client, owns the timestamp and the maximum duration.
create function public.stamp_location() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if new.expires_at > now() + interval '8 hours 5 minutes' then
    raise exception 'Location can be shared for at most 8 hours';
  end if;
  return new;
end $$;

create trigger stamp_location before insert or update on public.location_shares
  for each row execute function public.stamp_location();

create function public.create_conversation(title text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare conv uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  insert into public.conversations (title, invite_code, created_by)
  values (btrim(create_conversation.title),
          -- 80 random bits
          upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)
             || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
          auth.uid())
  returning id into conv;
  insert into public.conversation_members (conversation_id, user_id) values (conv, auth.uid());
  return conv;
end $$;

create function public.join_conversation(code text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare conv uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select id into conv from public.conversations where invite_code = upper(btrim(code));
  if conv is null then raise exception 'That invite code does not match a conversation'; end if;
  insert into public.conversation_members (conversation_id, user_id)
  values (conv, auth.uid()) on conflict do nothing;
  return conv;
end $$;

-- RLS already hides expired coordinates. Schedule this (pg_cron) to erase them too.
create function public.purge_expired_locations() returns void
language sql security definer set search_path = '' as $$
  update public.location_shares
  set lat = null, lng = null, accuracy = null, expires_at = null
  where expires_at <= now();
$$;

-- ---------------------------------------------------------------- privileges

revoke all on public.profiles, public.conversations, public.conversation_members,
  public.messages, public.location_shares from anon, authenticated;
grant select on public.profiles, public.conversations, public.conversation_members,
  public.messages, public.location_shares to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant delete on public.conversation_members to authenticated;
-- created_at is deliberately not writable, so messages cannot be back-dated.
grant insert (id, conversation_id, sender_id, body) on public.messages to authenticated;
grant insert (conversation_id, user_id, lat, lng, accuracy, expires_at),
      update (conversation_id, user_id, lat, lng, accuracy, expires_at)
  on public.location_shares to authenticated;

-- Supabase grants execute to authenticated by default, so revoke from it as well.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.is_member(uuid), public.shares_conversation(uuid),
  public.create_conversation(text), public.join_conversation(text) to authenticated;

-- ---------------------------------------------------------------- policies

alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages enable row level security;
alter table public.location_shares enable row level security;

create policy "read self and co-members" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.shares_conversation(id));
create policy "edit self" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "members read conversation" on public.conversations for select to authenticated
  using (public.is_member(id));

create policy "members read membership" on public.conversation_members for select to authenticated
  using (public.is_member(conversation_id));
create policy "leave conversation" on public.conversation_members for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "members read messages" on public.messages for select to authenticated
  using (public.is_member(conversation_id));
create policy "members send as themselves" on public.messages for insert to authenticated
  with check (sender_id = (select auth.uid()) and public.is_member(conversation_id));

create policy "members read unexpired locations" on public.location_shares for select to authenticated
  using (public.is_member(conversation_id)
         and (user_id = (select auth.uid()) or expires_at is null or expires_at > now()));
create policy "share own location" on public.location_shares for insert to authenticated
  with check (user_id = (select auth.uid()) and public.is_member(conversation_id));
create policy "update own location" on public.location_shares for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()) and public.is_member(conversation_id));

-- ---------------------------------------------------------------- realtime

alter publication supabase_realtime add table public.messages, public.location_shares;

-- Presence and typing use a private channel named after the conversation id.
create policy "members use conversation channel (read)" on realtime.messages for select to authenticated
  using (exists (select 1 from public.conversation_members m
    where m.user_id = (select auth.uid()) and m.conversation_id::text = (select realtime.topic())));
create policy "members use conversation channel (write)" on realtime.messages for insert to authenticated
  with check (exists (select 1 from public.conversation_members m
    where m.user_id = (select auth.uid()) and m.conversation_id::text = (select realtime.topic())));
