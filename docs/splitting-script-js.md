# Splitting script.js, one piece at a time

`script.js` is over 32,000 lines. That is hard to read, hard to debug and easy to break.
The goal is to move it into smaller files **one section per commit**, checking each move with the tests.

The first piece is done: the food menus now live in [`data/menus.js`](../data/menus.js).
Use it as the worked example for the next ones.

## How the files share things

SRKR Go uses plain `<script>` tags, not modules. Every top-level `const`, `let` and `function`
in one script can be used by the scripts after it. So a split only has two rules:

1. **Order matters.** If `script.js` needs something *while it is loading*, that thing must be in a
   file loaded *before* `script.js`. Data almost always goes before.
2. **Names stay the same.** Don't rename anything while moving it. Move first, tidy later.

## The steps (what was done for the menus)

1. **Pick a section** with a clear start and end: the `/* ====  10. CAFETERIA MENU ==== */` headers
   mark them.
2. **Find who uses it.** In VS Code press `Ctrl+Shift+F` and search each name the section defines
   (for the menus: `cafeteriaMenu`, `porschSnacksMenu`). They were only used inside functions,
   which run after the page has loaded, so loading the file earlier is safe.
3. **Cut and paste** the whole section into the new file. Leave a one-line note in `script.js`
   saying where it went.
4. **Load the new file** in `index.html`, just before `<script src="script.js?v=…">`, with the
   same `?v=` number as the other files.
5. **Add it to `PAGE_FILES`** in `service-worker.js`, then run `npm run bump`. This raises the
   version in both places, so phones download every changed file together. **This step is not
   optional.** Skipping it is exactly what broke the app on two phones the first time: they
   got the new `data/menus.js` with an old cached `script.js`, and the browser refused to run
   it. The test in `tests/static.spec.js` now fails if the versions don't match.
6. **Test.** Run `npm test`. For a new data file, add a small test like
   [`tests/menus.spec.js`](../tests/menus.spec.js): it checks the data loads and the screen
   that uses it still works.
7. **Commit just this move**, with a message like `Move campus locations to data/locations.js`.
   If something breaks later, one small commit is easy to undo.

## Good next pieces (easiest first)

| Section in script.js | Moves to | Why it's easy |
|---|---|---|
| `9. S BLOCK INFORMATION`, `10. CIVIL BLOCK INFORMATION`, `SILVER JUBILEE BLOCK INFORMATION` and the other block-info objects | `data/blocks.js` | Pure data: rooms and floors |
| `1. CAMPUS LOCATIONS` (`const campusLocations`, ~1,000 lines) | `data/locations.js` | Pure data, the biggest easy win |
| `5. REAL SRKR ACCESS POINTS — MASTER DATA` | `data/access-points.js` | Pure data |
| `25. CAFETERIA MENU SYSTEM` (the functions that draw the menus) | `features/menus.js`, loaded **after** `script.js` | Only runs when someone opens a menu |

Leave the navigation sections (`16`–`34`, the road network, GPS) for last. They depend on
each other a lot, and the tests in `tests/navigation.spec.js` are what will tell you if a
move broke them.

## If a test fails after a move

- `X is not defined` → the new file loads too late. Move its `<script>` tag earlier.
- `Identifier 'X' has already been declared` → the section was copied, not cut. Remove the
  old copy from `script.js`.
- Works on your computer but not on your phone → you forgot step 5 (`npm run bump`).
- Check Supabase → Table Editor → `client_errors` after every deploy: crash reports show
  problems the tests can't see.
