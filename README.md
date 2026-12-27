# Three websites

Three independent Next.js apps. Each has its own dependencies, tests and README.

| Folder | What it is | Runs without setup? |
| --- | --- | --- |
| [`pulse`](pulse) | Group chat with live location that is off by default | Yes, in demo mode. Real accounts need Supabase. |
| [`velora`](velora) | Watch shop with an admin area | Yes, with demo orders. Card checkout needs Stripe test keys. |
| [`namma-trichy`](namma-trichy) | City guide to Tiruchirappalli in English and Tamil | Yes, fully |

```sh
cd pulse            # or velora, or namma-trichy
npm install
npm run dev         # http://localhost:3000; add "-- -p 3001" to run a second app
```

Needs Node 22.13 or later. [BUILD_STATUS.md](BUILD_STATUS.md) says what has and hasn't been tested.
