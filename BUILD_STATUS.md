# Build status

Checked on 27 December 2026 with Node 22.24 on Linux.

## Passing

| | Pulse | Velora | Namma Trichy |
| --- | --- | --- | --- |
| Lint, type check, production build | Yes | Yes | Yes |
| Unit tests | 8 | 19 | 7 |
| Database access rules on real Postgres | 30 checks | n/a | n/a |
| Browser run against the production build | Two people chatting and sharing, reload, stopping from a second tab | Six dials at five window sizes, shop, forged webhook, admin | Map, search, day plan, both languages |

The browser runs were one-off scripts and aren't in the repo. The unit tests and Pulse's database checks are.

## Not tested, because no accounts or keys were available

- **Pulse with a real Supabase project.** Sign-up, realtime messages, presence and location over Supabase have never run. The access rules were tested on plain Postgres with a small stand-in for Supabase's own tables.
- **Velora with real Stripe.** No Checkout page has been opened. Webhook handling was tested with locally signed events.
- **Hosting for Pulse and Velora.** Neither is deployed. Namma Trichy is live at https://three-websites.vercel.app, where its browser run also passed.

## Before going public

- **Velora** stores orders in a SQLite file, so it needs a persistent disk. It won't keep orders on Vercel. It refuses live Stripe keys by design.
- **Namma Trichy** needs a fluent Tamil reader to check the text, and relies mostly on Wikipedia.
- **Pulse** has no message deletion, blocking, reporting or rate limiting beyond Supabase's defaults.
