# Build status

Checked on 27 and 28 December 2026 with Node 22.24 on Linux.

## Passing

| | Pulse | Velora | Namma Trichy |
| --- | --- | --- | --- |
| Lint, type check, production build | Yes | Yes | Yes |
| Unit tests | 8 | 19 | 7 |
| Database access rules on real Postgres | 30 checks | n/a | n/a |
| Browser run against the production build | Two people chatting and sharing, reload, stopping from a second tab | Six dials at five window sizes, shop, forged webhook, admin | Map, search, day plan, both languages |

The browser runs were one-off scripts and aren't in the repo. The unit tests and Pulse's database checks are.

## Not tested, because no accounts or keys were available

- **Pulse on a hosted Supabase project.** It passed 17 browser and API checks on the full Supabase stack run locally: accounts, realtime chat, presence, location, two devices, and an outsider being refused. Not tried: the hosted service, confirmation emails, and Realtime with public access turned off.
- **Velora with real Stripe.** No Checkout page has been opened. Webhook handling was tested with locally signed events.
- **Hosting for Pulse and Velora.** Neither is deployed. Namma Trichy is live at https://three-websites.vercel.app, where its browser run also passed.

## Before going public

- **Velora** stores orders in a SQLite file, so it needs a persistent disk. It won't keep orders on Vercel. It refuses live Stripe keys by design.
- **Namma Trichy** needs a fluent Tamil reader to check the text, and relies mostly on Wikipedia.
- **Pulse** needs a decision about sign-up email (see its README). It has no password reset, message deletion, blocking, reporting or rate limiting beyond Supabase's defaults.
