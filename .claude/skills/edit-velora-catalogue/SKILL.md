---
name: edit-velora-catalogue
description: Add, remove or change a watch, price, strap or stock level in Velora. Use for any catalogue change to the watch shop.
---

# Edit Velora's catalogue

Watches are entries in `velora/src/lib/catalogue.ts`. The drawing, page, checkout and admin row all come from the entry, so no image is needed.

- **Prices are in paise.** ₹1,85,000 is `18_500_000`. The server charges this figure and ignores prices sent by the browser. One order can't exceed `MAX_TOTAL` in `cart.ts`.
- **`slug` is permanent.** Stock and past orders refer to it.
- **`initialStock` applies once**, when the watch is first added to a database. After that, change stock in `/admin`.
- **Straps:** `straps[0]` is the default. A new colour goes in `STRAPS`.
- **Dial colour:** it also fills the home and product pages. A test fails if text on it would be hard to read.
- **New metal, marker or complication:** extend the types in `catalogue.ts` and draw it in `src/components/watch-face.tsx`. Look at it both large and small.
- **Number of watches:** the text says "six" in `layout.tsx`, `stage.tsx` and `not-found.tsx`. Update it if the count changes.
- Some tests use real prices and stock, so update `velora.test.ts` when those change.

Velora is a fictional brand. Keep the footer notice, and don't add invented reviews, awards or history.

Then run the `check-apps` skill for `velora`.
