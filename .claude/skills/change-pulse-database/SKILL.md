---
name: change-pulse-database
description: Change Pulse's Supabase schema, row-level security, database functions or realtime setup. Use before editing anything in pulse/supabase or adding a stored field to Pulse.
---

# Change Pulse's database

The browser talks to the database directly, so the SQL policies are the only real access control.

1. **Add a new file** in `pulse/supabase/migrations`, named `YYYYMMDDHHMMSS_what_changed.sql`. Don't edit a migration that may already have been applied.
2. **Lock it down in the same file:**
   - New table: enable RLS, revoke from `anon` and `authenticated`, then grant only what is needed, by column for writes.
   - New function: revoke execute from `public`, `anon` **and** `authenticated`, then grant back what clients need. Supabase grants execute to signed-in users by default.
   - `security definer` functions: set `search_path = ''` and use full names such as `public.messages`.
3. **Add checks to `supabase/tests/rls.sql`** for who can and who can't. Always test an outsider.
4. If the migration uses a Supabase feature that plain Postgres lacks, extend `supabase/tests/stub.sql`. Never run that file on a real project.
5. **Update both backends**, `supabase-backend.ts` and `demo-backend.ts`, if the `Backend` interface changes.
6. Run `npm run test:rls`, then the `check-apps` skill for `pulse`.

Rules for location data:

- Sharing is off by default, needs an expiry, and lasts at most 8 hours.
- Stopping blanks the row and doesn't delete it. Realtime doesn't apply RLS to DELETE events.

Don't apply a migration to a live project unless the user asks.
