# Directed playback: the page settles on whole frames, at the story's tempo

- Issue: none yet (proposed in the pull request for this branch)
- Branch: `feat/scroll-snap`, on `main` after #23 and #25. Split from #17, with dropping "Your turn" (#21) and editing "you" from anywhere (#23), both merged.
- Status: implemented and checked locally in headless Edge; not merged

## Goal

Scrolling often stops half way through a transition: a chart half drawn, or half way into the next page. The first version of this branch finished the move with a smooth scroll, which made the motion itself unwatchable: the browser's smooth scroll takes 0.5–0.8 s, and the playhead follows the scroll position, so the rest of the transition played 7–10× too fast. Measured on the first version:

| Let go at | Motion left | Played in | Speed |
| --- | --- | --- | --- |
| 48.5 s (ch1) | 5.5 s | 0.79 s | 7× |
| 78 s (ch3) | 7.6 s | 0.88 s | 8.7× |
| 108.5 s (ch5) | 10.5 s | 1.0 s | 10.5× |

In this page scroll position is story time, so anything that moves by scrolling inherits the scroll's speed. The fix separates the two: the reader says where to go, and the story decides how fast it plays.

## Decisions

| Topic | Decision |
| --- | --- |
| Two clocks | While the reader scrolls, the picture follows the scroll bar as before (scrubbing). When they let go between rests, a trip takes over: the playhead plays the rest of the way and the scroll bar follows the playhead, not the other way round. |
| Rests | The composed frames are the existing `HOLDS`. A rest starts where its frame has finished drawing: some fades run on into a hold (the roadmap's "→ Where do you stand?" fades in a second into it), so the landing point is taken from the motion map, not the hold's first instant. |
| Motion map | Every animated value goes through `P(t, a, d)`. After load, a pass over the timeline in idle time records each `(a, d)`, which marks the stretches where something moves. What is drawn depends on the scope (no pay chart for "All respondents"), so the map is redrawn after a scope change; the old one is used until the new one is done. Nothing is hand-listed, so retiming a scene keeps it right. |
| Tempo | Motion plays at 1× (`TEMPO`), the tempo it was written for. Still stretches between cues pass at up to 6× (`DEAD`). Letting go while scrolling up rewinds at 2× (`REWIND`). |
| Jumps | j/k, rail clicks, palette commits, roadmap stops, the ending's log and the survey's submit all go through the same trip. Forward: the chapters in between fly past (warp, sized so that part takes about a second), then the last transition plays at 1.5× (`SEEK_TEMPO`): at 1× a far rail click took as long as the chapter's whole opening build (11 s for the roadmap), long for navigation. Back: the whole way flies. Speed changes brake smoothly into slower stretches and into the stop. |
| Feedback | While flying, the moving story blurs a little (up to 3.5 px), HEAD leaves a short wake on the rail and reads `replay 2/4` or `rewind 1/3`. On landing, HEAD clicks into its rest tick (the pulse from the first version). |
| Taking over | Any wheel, touch, scrollbar drag or scrolling key stops the trip where the picture is; the scroll bar is already there, so nothing jumps. A scroll the page made itself is told apart by position. |
| When it lets go | 120 ms after the last scroll event, once no finger or mouse button is down. Stopped between rests: down goes on to the next rest, up back to the end of the previous one. Stopped in a rest but the picture still on its way there: the picture arrives at its tempo. |
| Presenting | Space or Page Down: the next rest. Shift+Space or Page Up: back one. `p`: autoplay, rest after rest, each held as long as the story holds it (2.5–6 s); from the ending it starts again at your row. Any key, scroll or click stops it; `p` or Esc too. A small "autoplay" line shows at the bottom right while it runs. |
| Not when | `?t=` stills (no trips, no motion map), before the survey is submitted, and while the palette, "Explore others" or the config panel is open. Reduced motion: every trip is a jump. |
| The ending | Its rest starts at 141.45 s, once its credits have faded in (140.7 + 0.6, plus the 0.15 s render offset). |
| Codex review (P2) | Clicking a commit in the ending's log used to aim 0.2 s after the commit, between rests, and snapping then pulled the reader back into the previous chapter. It now lands on the commit's first composed frame. |

## Acceptance

1. Letting go part way through a transition plays the rest at 1× where something moves; scrolling up rewinds at 2×.
2. A jump flies through the chapters in between and plays its last transition at 1×; a jump back flies all the way.
3. Any wheel, touch, scrollbar drag or key during a trip hands control back without a jump.
4. j/k, rail, palette, roadmap stops and the ending's log land on composed frames and stay there.
5. Space, Shift+Space, `p` and Esc work as above; reduced motion jumps; `?t=` stills do not move.
6. No console errors; data requests return 200.

## Verification

Headless Edge (DevTools protocol), 1440×900, Canada scope after the survey. Speeds are story seconds per second, measured frame by frame and split by the motion map:

| Trip | Time | Motion (p10 / median / p90) | Still stretches (median / max) |
| --- | --- | --- | --- |
| Let go at 48.5 (ch1) | 5.5 s | 0.95 / 1.00 / 1.05 | 3.8 / 5.7 |
| Let go at 78 (ch3) | 7.2 s | 0.95 / 1.00 / 1.05 | 2.9 / 5.4 |
| Let go at 108.5 (ch5) | 8.4 s | 1.00 (median) | 4.1 / 6.1 |
| Let go at 117, scrolling up | 4.5 s | 1.94 / 2.00 / 2.07 | 3.9 / 8.7 |
| j j from ch1 roles to ch3 | 6.5 s | 1.45 / 1.50 / 1.61 (jump tempo) | 6.2 / 41 |
| Rail: roadmap → ch1 | 1.1 s | ~100 (warp) | — |
| Rail: ch1 → roadmap | 8.1 s | 1.47 / 1.50 / 1.58 (last transition) | warp before it |
| Survey's submit → your row | 2.3 s | 1.48 / 1.50 / 1.55 | — |
| Ending log → ch4 | 1.1 s | lands on 98.05 and is still there 2 s later | — |
| Space / Shift+Space | 1.0 s / 0.5 s | 1.00 / 2.00 | — |

- A wheel event mid-trip stopped it at 48.890; two frames later the playhead was at 48.887.
- Autoplay: the HUD showed, four rests in 14 s, Esc stopped it.
- Reduced motion: the survey's submit, a snap and space all land within one frame.
- `?t=64`: space and j leave the page at 64; no motion map is built.
- No console errors or failed requests in any run.

## Recovery

Branch `feat/scroll-snap`. Page: `python -m http.server 8000`; take the survey, then scroll and stop mid-transition, or press space, j/k or `p`. `window.__pb()` returns the playhead, the trip's target and the motion map for checks.
