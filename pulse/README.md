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

1. Create a project and run `supabase/migrations/20261227000000_init.sql` in the SQL editor (or `supabase db push`). Don't run anything in `supabase/tests`.
2. Realtime > Settings: turn off "Allow public access", so only private channels are accepted.
3. Authentication > URL Configuration: set the site URL.
4. Optional: with `pg_cron` enabled, erase expired coordinates every five minutes:
   `select cron.schedule('purge-locations', '*/5 * * * *', 'select public.purge_expired_locations()');`

## How it fits together

`src/lib/types.ts` defines one `Backend` interface. `supabase-backend.ts` and `demo-backend.ts` implement it, and the components don't know which is in use.

Location privacy is enforced in three places:

- **Browser:** `location-sharer.ts` owns the only geolocation watch. It starts on a click, stops on a timer, and queues writes so a late reading can't switch sharing back on.
- **Database:** members see only unexpired shares, a share needs an expiry of at most 8 hours, and leaving a conversation deletes it.
- **Realtime:** stopping blanks the row instead of deleting it, because Supabase doesn't apply RLS to DELETE events.

Reloading the page ends updates, but the last position stays visible until it expires or you press Stop. The orange bar tells you when that is the case. Pressing Stop in one tab or device also ends sharing in the others, at their next position update.

Map tiles come from OpenFreeMap, so its servers see which area is being viewed.
