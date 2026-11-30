# One globe: the reveal, then the scope behind every chart

- Issue: none yet
- Branch: `feat/background`, rebased on `main` at `2df6999` (checks below rerun after the rebase)
- Status: implemented and checked locally; committed on `feat/background`, not pushed

## Goal

The reveal's globe should show every reader their own country clearly, read as a sphere, and carry the reveal's number. After the reveal the same globe stays on the stage, quietly, as the country every chart is scoped to, and rises again at the end. The charts always lead: the globe is loud only when nothing is being read.

## What was wrong with the first globe

Measured on `main` at `db2bec0` (`data/globe_2025.json`, the reveal at `t = 27.8`):

| Problem | Evidence |
| --- | --- |
| Small countries barely show | Dots lit per country: Canada 317, United States 302, India 100, Germany 10, United Kingdom 6. The UK is about 50px on an 800px globe. |
| It reads as a flat disc | Every dot has the same size up to the edge and there is no light, so the rim is a grey fringe. |
| A dense ring near the poles | The builder caps the longitude step at 6.4° above 76° latitude; rows there are 1.3–1.9 times too dense. |
| The number is not on the globe | The page says "366 developers like you"; the globe only shows the country. |
| It stops at the reveal | At 30.6 the globe fades out and the crowd's marker starts from a fixed point. |

## Decisions

| Topic | Decision |
| --- | --- |
| One globe | `js/globe.js` draws one canvas, the first child of `#stage`, under every scene. It replaces the reveal's own canvas, so the globe the reader's row lands on is the one that stays. Being inside the stage, it takes the display settings' filters like the rest of the page. |
| Look | The same language as before: dots on a lit sphere, a 10° graticule, the page's own colour variables, so the light and dark themes and the colour-vision modes apply. New: dots shrink and fade toward the edge, light from the upper left dims the far side, a faint rim. (Flattened, rotated dots were tried and cost about 20 times as much to draw.) |
| Your country | Turned to as before (from 70° east, the country a little above centre). Countries smaller than about a fifth of the visible disc get a dolly-in (UK and Germany about 2×), with a finer lattice of dots there so the zoomed map is as dense as the globe. A pulse marks where your row landed. |
| The number | One pin stands on the reader's own country, with the count of developers like them there (same role, same years: the reveal's big number) in a pill shaped like the page's HEAD tag, in the locked blue. Its stem has a halo so it reads over the dots, and the lit country's dots step back while it stands. "Somewhere else" has no country, so no pin. (A first version also pinned the other four countries with their counts; it was dropped as noise next to the reveal's own number.) |
| Colours | The reader's colour on the globe is **#3388BB, locked** (the globe owner's decision, 2026-11-29): your country, its outline, your pin and pill, your dot and pulse. It is a frozen constant in `js/globe.js`, not a page variable, so the light/dark theme or a stylesheet cannot change it. Accessibility still applies, through a fixed table in the same constant: standard and red-green keep #3388BB (red-green readers tell this blue apart); blue-yellow uses #1F5F8B, because those readers see #3388BB as a grey about as light as the land dots, and the darker blue reads by lightness, as the page's HEAD does; greyscale is the page's own filter on `#stage`. Pill text is white, 19px bold: 3.9:1 on #3388BB (above the 3:1 for large text), 6.8:1 on #1F5F8B. When the charts are scoped to another country, that country is drawn in the same blue as an outline with light dots, and the reader's country keeps its blue dot. "Somewhere else": all the land is in the locked blue and the globe turns slowly (4°/s); there is no pin; when the charts are scoped to a country after the reveal it stops turning and that country is drawn as a blue outline with light dots, and "All respondents" brings the turning blue world back. |
| After the reveal | The globe zooms back out and sinks to the bottom-right corner, where the scope country turns onto its visible rim (1.6s turn when the scope changes). It stays at about a third of full strength behind the charts and a little stronger in the pause before each chapter. |
| The end | The globe rises as a horizon below the credits; nothing is drawn behind the title, the names or the data credit. |
| Motion | No spin of its own while a chart is read, except for "somewhere else" readers, whose all-blue globe turns slowly. Always animated: the OS reduced-motion preference is not read (the globe owner's decision, 2026-11-30). |
| Data | `scripts/build_globe.mjs` keeps Natural Earth 1:110m and the five outlines; the lattice is even up to the poles, and a finer lattice is added around each country that gets a dolly-in. |
| Timing | Read from the scenes' own `data-a` / `data-b` (`#sR`, `#s4`, the chapter scenes, `#s13`), not copied into the module. |

## Acceptance

1. Each of the five countries is clearly lit at the reveal, the UK and Germany included; "somewhere else" lights none.
2. The reader's row lands on their country, and the pulse stays on it.
3. The pin shows the reader's like-you count on their own country and nothing for the other countries; changing the answers (edit panel) updates it; "somewhere else" shows no pin.
4. The globe continues from the reveal into the corner without a jump, and does not cover any chart, label, the country menu or the display buttons.
5. Switching the country turns the globe to it within 2 seconds; "All respondents" lights none.
6. Light, dark and the colour-vision modes all draw correctly and switch at once.
7. At the end, the title, names and data credit stay clear.
8. "Somewhere else": the whole land is blue and the globe turns; scoping the charts to a country stops it on that country (blue outline, light dots); "All respondents" turns it again.
9. No console errors, every data request returns 200, and a frame draws in under 4 ms while moving.

## Checked

In headless Edge at 1920×1080 on the local server, after answering the survey (`window.__seek` to each moment):

- The reveal for all five countries and "somewhere else". Lit dots now: Canada 310, United States 304, India 102 on the whole globe; at the dolly-in Germany 54 and the United Kingdom 37 at 0.73° (before: 10 and 6). "Somewhere else" lights none and shows no pulse.
- The pin, at the reveal of each country: one upright pin with the reveal's number on the reader's country only (United Kingdom, United States, Canada, light and dark); no pin for "somewhere else". Earlier versions pinned all five countries; their stems and labels crowded (Canada and the United States sit on one meridian) and were dropped.
- The hand-over at 30.9 and the corner at 34 (the crowd), 47.6 (chapter 1's pause), 64, 88 and 100: the globe stays clear of the charts, their labels, the country menu and the display buttons.
- Switching the scope to Germany turns the globe to it and outlines it in blue, with the reader's blue dot left on India; "All respondents" lights none. A scope country that isn't the reader's is a blue outline with light dots (Germany, Canada, light and dark). The globe animates the same with the OS reduced-motion preference on.
- The end at 141.5 in light and dark: a horizon below the credits; nothing is drawn above y 975, so the title, the names and the data credit stay clear.
- Display settings: the reader's blue is #3388BB in light, dark and red-green (`?theme=dark`, `?cvd=rg`), #1F5F8B in blue-yellow (`?cvd=by`, light and dark), and grey with the rest of the page in greyscale (`?cvd=mono`); everything else on the globe uses the page's colours.
- No exceptions or console errors; every request returned 200 except the site's missing `favicon.ico` (also missing on `main`).
- Draw time of one frame on the main thread, headless Edge without a GPU: best of three interleaved rounds of 40-frame medians, after the teal-theme merge: turning to the country 2.1 ms, moving in on the United Kingdom 2.8 ms, the corner 1.6 ms, all under the 4 ms target. An earlier single run gave 4.3 / 5.5 / 2.9 ms while other work was running on the machine. This times the drawing calls, not the GPU's rasterising of them, which this method cannot see. Flattened, rotated dots took 132 ms during the dolly-in and were replaced by circles.

Not checked: Safari and Firefox, a phone or touch screen, a screen reader, a real GPU.
