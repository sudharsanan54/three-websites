# Namma Trichy

A map, place pages and timeline for Tiruchirappalli, in English and Tamil. No keys or accounts needed.

```sh
npm install
npm run dev          # http://localhost:3000
npm run lint && npm run typecheck && npm test
npx vitest run -t "nearest"     # one test
```

## Editing the content

Everything is in `src/data`:

- `sources.ts`: the pages facts came from
- `places.ts`: each place, its map position, and its claims
- `timeline.ts`: dated entries

Every place also needs a colour and a drawing in `src/components/art.tsx`. They are illustrations, and the footer says so.

Every claim needs English, Tamil, a source, and a certainty: `stated`, `tradition` or `disputed`. The last two are labelled on the page. Tests fail if a translation, source or drawing is missing, or if text would be hard to read on a colour.

## Known limits

- Most sources are Wikipedia articles, plus two Tiruchirappalli City Corporation pages. Check important claims against published histories before relying on them.
- The Tamil was written by an AI and hasn't been checked by a fluent reader.
- The Nadir Shah (Nathar Vali) mosque is missing on purpose: the position on its Wikipedia page is about 35 km from the city. Add it once you have a reliable one.

Map tiles come from OpenFreeMap (OpenStreetMap data). If they don't load, the pins still show.
