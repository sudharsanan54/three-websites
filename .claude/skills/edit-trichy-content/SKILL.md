---
name: edit-trichy-content
description: Add or change a place, fact, date, coordinate or Tamil text in namma-trichy. Use for any content change to the Trichy city guide.
---

# Edit Namma Trichy content

Content is typed data in `namma-trichy/src/data`. Pages, map pins and the timeline are generated from it.

1. **Open the source and read it.** Never add a fact, date or coordinate from memory or from a search snippet. If you can't open the page, leave the fact out and say so.
2. **Add the page to `sources.ts`** if it isn't there. Tests fail on sources that nothing uses.
3. **Add the entry** to `places.ts` or `timeline.ts`. Each claim needs `text.en`, `text.ta`, `source` and `certainty`:
   - `stated`: the source says it plainly
   - `tradition`: legend or religious story
   - `disputed`: sources conflict, or one contradicts itself. Say what each version is.
4. **Check the coordinates** on a map. Published positions can be wrong: the Nadir Shah mosque's Wikipedia position is about 35 km out, which is why it isn't listed. A test rejects places more than 20 km from the Rockfort.
5. **Keep `summary` within the claims.** It must not say anything they don't.
6. A new `kind` also needs a label in `ui.kinds` in `src/lib/i18n.ts`.
7. A new place needs an entry in `ART` in `src/components/art.tsx`: a colour, the text colour that reads on it, and a 400 by 320 drawing. Draw only what the claims support, and give loops a class from `src/app/motion.css` so they can be paused.

Then run the `check-apps` skill for `namma-trichy`. Tell the user that new Tamil text needs a fluent reader.
