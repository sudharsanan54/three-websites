# Three websites

> [!IMPORTANT]
> **These websites have moved.** Each one now has its own repository, and this one is no longer updated.
>
> | Site | Live | Repository |
> | --- | --- | --- |
> | Namma Trichy | https://namma-trichy.vercel.app | [namma-trichy](https://github.com/sudharsanan54/namma-trichy) |
> | Pulse | https://pulse-group-chat.vercel.app | [pulse](https://github.com/sudharsanan54/pulse) |
> | Velora | https://velora-watch-shop.vercel.app | [velora](https://github.com/sudharsanan54/velora) |
>
> The new repositories are private, so their links only open for people with access.

Everything below describes the last version kept here.

Three independent web apps in one repository, built with Next.js 16, React 19, TypeScript and Tailwind CSS 4.

| App | What it is | Works without any keys? |
| --- | --- | --- |
| [Pulse](#pulse) | Group chat with live location that is off by default | Yes, in demo mode |
| [Velora](#velora) | Shop for a fictional watch brand, with an admin area | Yes, with demo orders |
| [Namma Trichy](#namma-trichy) | City guide to Tiruchirappalli in English and Tamil | Yes, fully |

[BUILD_STATUS.md](BUILD_STATUS.md) lists what has and hasn't been tested.

## Quick start

You need [Node.js](https://nodejs.org) 22.13 or later and npm.

```sh
git clone https://github.com/sudharsanan54/three-websites.git
cd three-websites/namma-trichy     # or pulse, or velora
npm install
npm run dev
```

Open http://localhost:3000. To run a second app at the same time, give it another port: `npm run dev -- -p 3001`.

There is no root package, so run every command inside an app folder.

## The apps

### Pulse

![Pulse: the whole frame turns orange while your location is shared, with a chat beside a street map](docs/images/pulse.jpg)

- A home screen with each chat's last message and who is on the map
- Conversations you join with an invite code, with online status and typing indicators
- Location sharing for 15 minutes, 1 hour or 8 hours, with an orange frame and a Stop button in view the whole time
- Supabase for accounts, messages and realtime, with row-level security on every table

Without keys it runs in **demo mode**: data stays in your browser, and two tabs act as two people.

[Pulse README](pulse/README.md): connecting Supabase, and how location privacy is enforced.

### Velora

![Velora home page: a large green watch on a page of the same green](docs/images/velora.jpg)

- Six watches drawn in code and set to your time; the page takes the colour of the dial you pick
- A true-to-scale comparison, a choice of straps, a bag and stock limits
- Stripe Checkout in test mode; only a signed webhook can mark an order paid
- Admin area for orders and stock

Without a Stripe key it places **demo orders**, labelled as such, and takes no payment. It refuses live Stripe keys.

[Velora README](velora/README.md): connecting Stripe, how orders work, and the admin area.

### Namma Trichy

![Namma Trichy: a drawn riverside with the Srirangam tower, the Rockfort and a train crossing the Kaveri](docs/images/namma-trichy.jpg)

- An animated riverside whose sky follows the time in Trichy, with a button to pause all motion
- A drawing and a colour for every place, on every page, in English and Tamil
- Nine places on a map, with search and filters
- A timeline from the 3rd century BCE to 1994, drawn along the Kaveri
- A day planner that puts nearby stops together
- A source link on every fact, with labels for traditions and disagreements

[Namma Trichy README](namma-trichy/README.md): editing the content, and its known limits.

## Settings

Copy `.env.example` to `.env.local` inside the app folder and fill in what you need. Git ignores `.env.local`; never commit it. Restart after any change, and rebuild for the Pulse values because they are built into the page.

| App | Variable | Purpose |
| --- | --- | --- |
| Pulse | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project address |
| Pulse | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public (anon) key. Never use the `service_role` key here. |
| Velora | `STRIPE_SECRET_KEY` | Test key, starting `sk_test_` or `rk_test_` |
| Velora | `STRIPE_WEBHOOK_SECRET` | Verifies messages from Stripe |
| Velora | `SITE_URL` | Public address, for returning from Stripe |
| Velora | `ADMIN_PASSWORD` | 12 characters or more; admin stays closed without it |
| Velora | `ADMIN_SESSION_SECRET` | 32 random characters or more |
| Velora | `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Hosted order database. Needed on Vercel |
| Velora | `DATABASE_PATH` | Order file when there is no hosted database. Default `.data/velora.db` |

Namma Trichy has no settings.

## Commands

The same in every app folder:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Make a production build |
| `npm start` | Serve the production build |
| `npm run lint` | Check code style and common mistakes |
| `npm run typecheck` | Check types |
| `npm test` | Run the unit tests |
| `npm run test:rls` | Pulse only: check database access rules on a temporary Postgres. Needs the Postgres server programs; tested on Linux only. |

## Folder guide

```text
three-websites/
├── pulse/
│   ├── src/components/        screens and map
│   ├── src/lib/               Supabase and demo backends, location sharing
│   └── supabase/              database migration and access tests
├── velora/
│   ├── src/app/               pages, checkout and webhook routes, admin
│   ├── src/components/        watch drawing, bag
│   └── src/lib/               catalogue, orders, Stripe
├── namma-trichy/
│   ├── src/app/[lang]/        pages in English and Tamil
│   ├── src/components/        map, planner, drawings
│   └── src/data/              places, timeline and sources
├── docs/images/               screenshots for this page
├── .claude/skills/            instructions for Claude Code
├── BUILD_STATUS.md            what is and isn't tested
└── CLAUDE.md                  project notes for Claude Code
```

## Deploying

These are the old addresses. See the top of this page for the current ones.

| Site | Address | Still needed |
| --- | --- | --- |
| Namma Trichy | https://three-websites.vercel.app | Nothing |
| Pulse | https://trichy-pulse.vercel.app | A Supabase project. Until then it runs in demo mode. |
| Velora | https://velora-watches.vercel.app | A Turso database. Until then it can't take orders. |

The [Pulse](pulse/README.md) and [Velora](velora/README.md) READMEs have the steps.

In all three, set the app's folder as the project root on the host.

## Working with Claude Code

Claude Code picks these skills up automatically. You can also run one by typing its name.

Written for this project:

| Skill | Use it to |
| --- | --- |
| [`/check-apps`](.claude/skills/check-apps/SKILL.md) | Run every check before committing |
| [`/edit-trichy-content`](.claude/skills/edit-trichy-content/SKILL.md) | Add or change places, facts and Tamil text |
| [`/change-pulse-database`](.claude/skills/change-pulse-database/SKILL.md) | Change Pulse's tables or access rules safely |
| [`/edit-velora-catalogue`](.claude/skills/edit-velora-catalogue/SKILL.md) | Add or change watches, prices and stock |

From well-known public repositories ([sources, versions and licences](.claude/skills/THIRD_PARTY.md)):

| Skill | Use it to |
| --- | --- |
| [`/ponytail`](.claude/skills/ponytail/SKILL.md) | Keep code changes as small as possible. Say "normal mode" to turn it off |
| [`/ponytail-review`](.claude/skills/ponytail-review/SKILL.md) | Review a change for bugs, risk and unneeded code |
| [`/ui-ux-pro-max`](.claude/skills/ui-ux-pro-max/SKILL.md) | Look up UI and UX guidance, colours and fonts. Needs Python 3 |
| [`/frontend-design`](.claude/skills/frontend-design/SKILL.md) | Plan a distinctive look for new pages |
| [`/web-design-guidelines`](.claude/skills/web-design-guidelines/SKILL.md) | Check pages for accessibility and interface problems |
| [`/vercel-react-best-practices`](.claude/skills/vercel-react-best-practices/SKILL.md) | Keep React and Next.js code fast |
| [`/supabase`](.claude/skills/supabase/SKILL.md) | Work with Supabase safely (Pulse) |
| [`/supabase-postgres-best-practices`](.claude/skills/supabase-postgres-best-practices/SKILL.md) | Write good Postgres tables, queries and access rules (Pulse) |
| [`/stripe-best-practices`](.claude/skills/stripe-best-practices/SKILL.md) | Follow Stripe's current advice (Velora) |
| [`/systematic-debugging`](.claude/skills/systematic-debugging/SKILL.md) | Find the cause of a bug before fixing it |
| [`/verification-before-completion`](.claude/skills/verification-before-completion/SKILL.md) | Run the checks before saying something works |

## Troubleshooting

- **The map is blank or says it's unavailable:** street tiles come from `tiles.openfreemap.org`, so check that your network allows it. Pins still show without them.
- **The map area stays empty after an install with `--ignore-scripts`:** run `node scripts/copy-maplibre.mjs` in the app folder.
- **Velora says it can't take orders:** its database isn't connected. See [its README](velora/README.md#deploying).
- **Velora orders stay on "Waiting for Stripe":** the webhook isn't arriving. Run `stripe listen` as described in its README.
- **Pulse still says demo mode after adding keys:** both variables must be set, then restart or rebuild.

## Credits and licence

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, served by [OpenFreeMap](https://openfreemap.org) and drawn with [MapLibre](https://maplibre.org). City facts come from Wikipedia and the Tiruchirappalli City Corporation, linked on each page.

No licence has been chosen for this code, so others don't have permission to reuse it by default. The third-party skills keep [their own licences](.claude/skills/THIRD_PARTY.md).
