# Pulse

Group chat with live location that stays off until you turn it on.

```sh
npm install
npm run dev          # http://localhost:3000
npm run lint && npm run typecheck && npm test
npm run test:rls     # needs Postgres server binaries (initdb, pg_ctl)
npx vitest run -t "throttles"   # one test
```

## Two modes

- **Demo** (no env vars): data stays in this browser and tabs talk to each other. Two tabs act as two people. A banner says so.
- **Live**: copy `.env.example` to `.env.local`, fill in both values, and rebuild.

### Connecting Supabase

1. Create a project. In the SQL editor, run `supabase/migrations/20261227000000_init.sql` once. Don't run anything in `supabase/tests`.
2. In the SQL editor, run this so expired coordinates are erased every five minutes, not only hidden:

   ```sql
   create extension if not exists pg_cron;
   select cron.schedule('purge-locations', '*/5 * * * *', 'select public.purge_expired_locations()');
   ```
3. Realtime > Settings: turn off "Allow public access", so only private channels are accepted.
4. Sign-up email. Supabase's built-in email only reaches your own Supabase team, at 2 messages an hour, so other people can't confirm an account. Either:
   - turn off "Confirm email" for the Email provider. Fine for a private group, but anyone can then sign up with an address they don't own; or
   - connect your own email service (custom SMTP) and keep confirmation on.
5. Authentication > URL Configuration: set the site URL to the deployed address.

Free Supabase projects are paused after a week without activity; restore them from the dashboard.

### Deploying on Vercel

Import the repository as a new project, set **Root Directory** to `pulse`, and add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` before the first deploy. If the "Demo mode" banner shows, the values were missing at build time: add them and redeploy.

There is no password reset yet. It would need the custom email service.

## How it fits together

`src/lib/types.ts` defines one `Backend` interface. `supabase-backend.ts` and `demo-backend.ts` implement it, and the components don't know which is in use.

Location privacy is enforced in three places:

- **Browser:** `location-sharer.ts` owns the only geolocation watch. It starts on a click, stops on a timer, and queues writes so a late reading can't switch sharing back on.
- **Database:** members see only unexpired shares, a share needs an expiry of at most 8 hours, and leaving a conversation deletes it.
- **Realtime:** stopping blanks the row instead of deleting it, because Supabase doesn't apply RLS to DELETE events.

Reloading the page ends updates, but the last position stays visible until it expires or you press Stop. The orange bar tells you when that is the case. Pressing Stop in one tab or device also ends sharing in the others, at their next position update.

Map tiles come from OpenFreeMap, so its servers see which area is being viewed.
