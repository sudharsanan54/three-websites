---
name: check-apps
description: Run every check for pulse, velora or namma-trichy before committing, pushing or saying a change works. Use after editing code in any of the three apps.
---

# Check the apps

Each app is independent. Run the checks only in the folders you changed.

```sh
cd <app>
[ -d node_modules ] || npm install
npm run lint && npm run typecheck && npm test && npm run build
```

Also:

- **pulse**, if anything in `supabase/` changed: `npm run test:rls`. It needs the Postgres server binaries (`initdb`, `pg_ctl`), not Docker.
- **Anything visible**: run the production build with `npx next start -p <port>` and look at it in a browser, at desktop width and at 390 px. Restart the server after each rebuild, or it serves broken assets.

What to look for in the browser:

| App | Flow |
| --- | --- |
| pulse | Two tabs in one browser: send a message, share a location, stop. The location must be off until someone clicks Share. |
| velora | Add a watch, place a demo order, confirm stock fell. |
| namma-trichy | Pick a pin, switch language, open a place and the timeline. |

Report what you ran and what failed. Don't claim Supabase or Stripe works unless it ran against a real project; `BUILD_STATUS.md` lists what is untested, so update it when that changes.
