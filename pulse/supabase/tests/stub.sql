-- Minimal stand-in for the parts of Supabase the migration depends on.
-- For testing against plain Postgres only. Never run this on a Supabase project.
create role anon nologin; create role authenticated nologin;
create schema auth; create schema realtime;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table realtime.messages (id bigserial, topic text, extension text);
alter table realtime.messages enable row level security;
create function realtime.topic() returns text language sql stable as
  $$ select current_setting('realtime.topic', true) $$;
create publication supabase_realtime;
grant usage on schema auth, realtime, public to anon, authenticated;
grant select, insert on realtime.messages to authenticated;
grant usage on all sequences in schema realtime to authenticated;
-- Supabase grants everything on public by default; the migration must undo that.
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;
