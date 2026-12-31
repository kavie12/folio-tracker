# Folio Tracker

Firefox extension (Manifest V3, Firefox 128+) that logs what you watch to Folio. Plain JavaScript modules bundled by esbuild, with no framework and no runtime dependencies. Setup, behaviour and releases: @README.md

The web app and its backend are a separate repository, normally checked out next to this one as `../folio`.

## Commands

```bash
npm test                               # unit and DOM tests (node:test, jsdom)
npm run lint:code                      # ESLint on the source
npm run build && npm run lint          # build dist/, then Mozilla's validator on it
node --test test/continue.test.js      # one test file
```

Run all four checks (`lint:code`, `test`, `build`, `lint`) before every commit, as CI does. The build needs `.env` (see `.env.example`).

## Layout

- `src/sites/`: one module per streaming site. The build generates the content scripts, permissions and Sites list from them.
- `src/content/tracker.js`: runs in the page and reports what is open and how far it has played.
- `src/background/`: tab state, automatic marking, undo, sign-in, and calls to Supabase and the Worker.
- `src/popup/`: the toolbar popup. It only displays state and sends messages (`src/shared/messages.js`); the background does the work.
- `src/shared/media.js`: the pure rules (progress, next episode, thresholds). New rules go here, with tests in `test/media.test.js`.

## Rules that are easy to break

- **The background page is unloaded when idle.** Anything that must survive goes in `browser.storage`; don't rely on module variables or long timers.
- **Folio owns the schema.** The tables, triggers and Worker routes this extension needs are listed under "Folio backend" in the README. They change in `../folio/supabase/migrations/` and `../folio/worker/`, and must be live before a release that needs them.
- **The Up next list is called `continue` in the code, the settings and the database.** Only the interface text says "Up next".
- **The database can refuse a write.** Triggers decide which automatic entries may be in Up next. Handle a refusal instead of working around it.
- **A progress with a season and no episode means that season is finished.** `nextEpisodeAfter` follows the same rule as `nextEpisode` in `../folio/src/lib/episodes.ts`; change both together.
- **Automatic progress never moves backwards.** Only an action by the user can lower it.
- **A TMDB id is only unique per type.** Always match on id and media type.
- **Site modules fail quietly.** `extract` returns `null` for any page that isn't a watch page. Test it with real addresses and titles.
- **Privacy:** read only the address, title and `<video>` position of a page. Don't add permissions or hosts unless a feature needs them.
- **The logo is drawn in three places:** `src/icons/icon.svg` here, and `public/favicon.svg` and `src/components/Logo.tsx` in `../folio`. Change them together, then recreate each PNG: `rsvg-convert -w 48 -h 48 src/icons/icon.svg -o src/icons/icon-48.png`.
- Don't edit `dist/` or `artifacts/`; both are generated.

## Releases

`npm run release` tests, bumps the version, signs with Mozilla, commits and tags. Run it only when asked: a signed version number can't be reused. Never bump `version` by hand, and never print, log or store the signing credentials.
