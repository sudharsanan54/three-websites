# Velora

A shop for a fictional watch house. Every watch is drawn in SVG from its catalogue entry.

```sh
npm install
npm run dev          # http://localhost:3000
npm run lint && npm run typecheck && npm test
npx vitest run -t "oversell"    # one test
```

Needs Node 22.13 or later for the built-in `node:sqlite`, which Node still marks as experimental.

## Two modes

- **Demo** (no `STRIPE_SECRET_KEY`): checkout records an order labelled "demo". No card, no payment.
- **Stripe test mode**: copy `.env.example` to `.env.local` and add a `sk_test_` key. Live keys are refused.

```sh
stripe listen --forward-to localhost:3000/api/stripe/webhook   # prints STRIPE_WEBHOOK_SECRET
```

Subscribe a deployed endpoint to `checkout.session.completed`, `.expired`, `.async_payment_succeeded` and `.async_payment_failed`.

## How an order works

1. `POST /api/checkout` validates the bag, prices it from `src/lib/catalogue.ts`, and reserves stock in one transaction.
2. The buyer pays on Stripe's page.
3. Only a signed webhook marks the order paid. Returning to the site proves nothing, so the order page waits.
4. An expired session returns the stock. A payment that doesn't match goes to "review".

If webhooks aren't reaching the app, orders stay pending and their stock stays reserved. Correct it under Stock in `/admin`.

## Admin

`/admin` stays closed until `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` are set. There is one shared password and no lockout, only a short delay per attempt, so use a long random one.

## Deploying

Orders live in a SQLite file, so this needs a host with a persistent disk. On serverless hosts such as Vercel, orders would be lost; swap `src/lib/orders.ts` for a hosted database first.
