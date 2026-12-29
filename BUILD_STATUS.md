# Build status

Checked from 27 to 29 December 2026 with Node 22.24 on Linux.

## Passing

| | Pulse | Velora | Namma Trichy |
| --- | --- | --- | --- |
| Lint, type check, production build | Yes | Yes | Yes |
| Unit tests | 8 | 20 | 8 |
| Database access rules on real Postgres | 30 checks | n/a | n/a |
| Browser run against the production build | Two people chatting and sharing, reload, Back button, stopping from a second tab | Six dials at five window sizes, shop, forged webhook, admin | Map, search, day plan, both languages, three skies, pause and reduced motion, 320 to 1360 px |

The browser runs were one-off scripts and aren't in the repo. The unit tests and Pulse's database checks are.

## Live

All three are on Vercel (addresses in the README). Namma Trichy and Pulse passed their browser runs there, Pulse in demo mode.

## Not tested, because no accounts or keys were available

- **Pulse on a hosted Supabase project.** It passed 17 browser and API checks on the full Supabase stack run locally: accounts, realtime chat, presence, location, two devices, and an outsider being refused. Not tried: the hosted service, confirmation emails, and Realtime with public access turned off.
- **Velora with real Stripe.** No Checkout page has been opened. Webhook handling was tested with locally signed events.
- **Velora on hosted Turso.** It passed 25 browser checks against Turso's server software run locally, and against a local file.

## Before going public

- **Velora** needs a Turso database connected on Vercel before it can take orders. It refuses live Stripe keys by design.
- **Namma Trichy** needs a fluent Tamil reader to check the text, and relies mostly on Wikipedia.
- **Pulse** needs a decision about sign-up email (see its README). It has no password reset, message deletion, blocking, reporting or rate limiting beyond Supabase's defaults.
