# Directed playback: the page settles on whole frames, along one eased curve

- Issue: none yet (proposed in the pull request for this branch)
- Branch: `feat/scroll-snap`, with `main` merged in after #40 (the film-style opening and closing). Split from #17, with dropping "Your turn" (#21) and editing "you" from anywhere (#23), both merged.
- Status: implemented and checked locally in headless Chrome; not merged

## Goal

Scrolling often stops half way through a transition: a chart half drawn, or half way into the next page. The first version of this branch finished the move with a smooth scroll, which made the motion itself unwatchable: the browser's smooth scroll takes 0.5–0.8 s, and the playhead follows the scroll position, so the rest of the transition played 7–10× too fast. Measured on the first version:

| Let go at | Motion left | Played in | Speed |
| --- | --- | --- | --- |
| 48.5 s (roles) | 5.5 s | 0.79 s | 7× |
| 78 s (pay) | 7.6 s | 0.88 s | 8.7× |
| 108.5 s (AI) | 10.5 s | 1.0 s | 10.5× |

In this page scroll position is story time, so anything that moves by scrolling inherits the scroll's speed. The fix separates the two: the reader says where to go, and the story decides how it gets there.

The second version played the rest of the way at one constant speed. That fixed the length of a trip, but the motion started and stopped at full speed. This version keeps the length and spends it along a cubic Bézier curve, so every trip starts gently and slows into the frame it lands on.

## Decisions

| Topic | Decision |
| --- | --- |
| Two clocks | While the reader scrolls, the picture follows the scroll bar as before (scrubbing). When they let go between rests, a trip takes over: the playhead plays the rest of the way and the scroll bar follows the playhead, not the other way round. |
| Rests | The composed frames are the existing `HOLDS`. A rest starts where its frame has finished drawing: some fades run on into a hold (the roadmap's "→ Where do you stand?" fades in a second into it), so the landing point is taken from the motion map, not the hold's first instant. |
| Motion map | Every animated value goes through `P(t, a, d)`. After load, a pass over the timeline in idle time records each `(a, d)`, which marks the stretches where something moves. What is drawn depends on the scope (no pay chart for "All respondents"), so the map is redrawn after a scope change; the old one is used until the new one is done. Nothing is hand-listed, so retiming a scene keeps it right. |
| How long a trip takes | As long as its written motion would at 1× (`TEMPO`), the tempo it was written for. Still stretches between cues count at 6× (`DEAD`), and letting go while scrolling up counts at 2× (`REWIND`). The shortest trip is 0.4 s (`MIN_TRIP`). |
| Easing | That time is spent along one cubic Bézier curve, `cubic-bezier(.3, 0, .5, 1)` (`EASE`, the same four numbers CSS takes). Nothing plays at one constant speed: from a standstill the picture starts at zero, is fastest about a third of the way through the trip's time (1.7× the trip's average), and slows down until it stops on the frame. `bezier()` in `index.html` evaluates the curve; `stepPlay()` reads the playhead off it each frame. |
| Hand-over | If the picture is still moving when the story takes over, the curve starts at that speed instead of at zero, so there is no step in speed. A Bézier curve leaves its start along the line to its first handle, so the handle is put on that line; it is kept short when the picture is fast (`START_Y`). A let-go trip also waits until the picture, still catching up with the scroll bar, has slowed to 1.5 story seconds per second (`CAUGHT_UP`). |
| Pace between stretches | The pace changes gradually between a still stretch and a moving one (`GEAR`), and the slower one wins, so written motion never plays faster than the curve says. |
| Jumps | j/k, rail clicks, palette commits, roadmap stops, the ending's log and the survey's submit all go through the same trip, on the same curve. Forward: the sections in between fly past (sized so that part would take 1.4 s if all of it moved, `FLY`; still stretches pass 4 times faster), then the last transition counts at 1.5× (`SEEK_TEMPO`): at 1× a far rail click took as long as the section's whole opening build (11 s for the roadmap), long for navigation. Back: the whole way flies, in about a second. |
| Feedback | While flying, the moving story blurs a little (up to 3.5 px), HEAD leaves a short wake on the rail and reads `replay 2/4` or `rewind 1/3`. On landing, HEAD clicks into its rest tick (the pulse from the first version). The ticks, the pulse and the wake use the theme's colour variables. |
| Taking over | Any wheel, touch, scrollbar drag or scrolling key stops the trip where the picture is; the scroll bar is already there, so nothing jumps. A scroll the page made itself is told apart by position. |
| When it lets go | 120 ms after the last scroll event, once no finger or mouse button is down and the picture has nearly caught up. Stopped between rests: down goes on to the next rest, up back to the end of the previous one. Stopped in a rest but the picture still on its way there: the picture arrives on the curve. A move of under 40 px from a rest goes back to it. |
| Presenting | Space or Page Down: the next rest. Shift+Space or Page Up: back one. `p`: autoplay, rest after rest, each held as long as the story holds it (2.5–6 s); from the ending it starts again at your row. Any key, scroll or click stops it; `p` or Esc too. A small "autoplay" line shows at the bottom right while it runs. |
| Not when | `?t=` stills (no trips, no motion map), before the survey is submitted, and while the palette, "Explore others" or the config panel is open. Reduced motion: every trip is a jump. |
| The ending | The log's rest starts at 141.45 s, once its lines and the "scroll to roll credits" hint are drawn (the hint: 140.6 + 0.5, plus the 0.15 s render offset). |
| The opening and closing films (#40) | Both play on their own clock, not on the playhead. The motion map waits until the opening film is over, so its pass over the timeline cannot make the film stutter. The closing starts when the reader scrolls past the log, as on `main`: the short stretch between the log and the closing looks like the log and is not a rest, so nothing snaps there. From the closing, a move of under 40 px returns to it, and a larger scroll up settles on the log. "Back to the log" goes through the same trip to the log's composed frame; it used to scroll to 141.2, which is between two rests, and the page would then have settled on the roadmap. Space and autoplay stop at the log: they do not roll the credits. |
| Codex review (P2) | Clicking a commit in the ending's log used to aim 0.2 s after the commit, between rests, and snapping then pulled the reader back into the previous section. It now lands on the commit's first composed frame. |

## Acceptance

1. Letting go part way through a transition plays the rest along the curve: no step in speed at the hand-over or on the way, and the speed falls to zero on the frame. The trip lasts as long as the written motion at 1× (2× going up).
2. A jump flies through the sections in between and eases into its target; a jump back flies all the way in about a second.
3. Any wheel, touch, scrollbar drag or key during a trip hands control back without a jump.
4. j/k, rail, palette, roadmap stops and the ending's log land on composed frames and stay there.
5. Space, Shift+Space, `p` and Esc work as above; reduced motion jumps; `?t=` stills do not move.
6. No console errors; data requests return 200.

## Verification

Headless Chrome (Playwright), 1440×900, Canada scope after the survey, on this branch with `main` merged in. The playhead was recorded every frame. Speeds are story seconds per second, for the frames where something moves (from the motion map). "Largest step" is the biggest change in that speed between two frames in a row.

| Trip | Time | Motion speed (p10 / median / p90 / max) | Largest step | Speed in the last 4 frames |
| --- | --- | --- | --- | --- |
| Let go at 48.5 (roles) | 5.5 s | 0.35 / 1.23 / 1.70 / 1.73 | 0.06 | 0.03 → 0.01 |
| Let go at 78 (pay) | 6.8 s | 0.64 / 1.28 / 1.63 / 1.64 | 0.10 | 0.12 → 0.03 |
| Let go at 108.5 (AI) | 8.8 s | 0.48 / 1.22 / 1.60 / 1.61 | 0.11 | 0.04 → 0.01 |
| Let go at 117, scrolling up | 4.3 s | 0.93 / 2.41 / 3.18 / 3.20 | 0.27 | 0.16 → 0.05 |
| A scroll that slows down and stops at 50.4 | 3.5 s | 0.42 / 1.22 / 1.59 / 1.60 | 0.09 | 0.05 → 0.01 |
| Space (roles, to the next frame) | 2.3 s | 0.49 / 1.15 / 1.69 / 1.84 | 0.11 | 0.09 → 0.02 |
| Shift+Space | 0.5 s | flies back over a still frame | — | 1.66 → 0.42 |
| j j from roles to pay | 6.6 s | jump: flies, then eases in | — | 0.16 → 0.05 |
| k, back one commit | 1.0 s | flies the whole way | — | 9.5 → 1.4 |
| Rail: peers → roadmap | 7.7 s | jump: flies, then eases in | — | 0.05 → 0.01 |
| Rail: roadmap → roles | 1.0 s | flies the whole way | — | 38 → 7 |
| Survey's submit → your row | 2.1 s | jump: flies, then eases in | — | 0.16 → 0.04 |
| Ending log → skills | 1.1 s | lands on 98.05 and is still there 2 s later | — | — |

- The curve: for the five let-go trips and Space, the speed of written motion in each frame was divided by the speed the trip's Bézier curve gives for that moment. Median 1.000; 5th to 95th percentile 1.00 to 1.08 (the 8% is the one step where a moving stretch meets a still one).
- Before the easing, on the same merged code: written motion ran at a flat 1.00 (p10 0.98, p90 1.02; 2.00 going up) and the largest step was 1.65, at the start and at the stop. The trips took 5.6 s, 7.0 s, 8.1 s and 4.3 s, so the easing changes how the time is spent, not how long a trip takes.
- Hand-over: in the three frames before the story took over the picture moved at 1.3 to 1.5 story seconds per second, and in the first frame of the trip at 1.5 (let go at 48.5); 0.65 to 0.79 and then 0.80 for the scroll that slows down.
- A wheel event mid-trip stopped it at 50.387; two frames later the playhead was at 50.388.
- From a rest: 20 px up returns to it (0.4 s, eased); 20 px down inside the same frame stays; 110 px down goes to the next frame.
- Autoplay from 43.4: the line showed, the story was two frames on (59.45) after 14 s, Esc stopped it and hid the line.
- The edit panel open (`e`): scrolling mid-transition starts no trip.
- The closing: 120 px down from the log stops at 143.7 with no trip and no closing; at the end the closing is on; 20 px up returns to the end; 100 px up settles on the log (143.15) and the closing lifts; "Back to the log" lands on 141.5 in 0.4 s and is still there 2 s later, with the closing lifted; Space on the log starts no trip.
- The opening film: 2.5 s in, the film is playing and the motion map has not been built; after the film the map is built and the story is still at 0.
- Reduced motion: the survey's submit and Space each land within one frame.
- `?t=64`: Space and j leave the page at 64; no motion map is built.
- No console errors or failed requests in any run.

Not checked: a real trackpad, mouse wheel or touch screen (the scrolls and keys were synthetic); Safari and Firefox.

## Tuning

Each of these is one constant near the top of "directed playback" in `index.html`.

| To change | Constant | Now |
| --- | --- | --- |
| The shape of every trip | `EASE` | `[.3, 0, .5, 1]`. A larger first number starts more slowly; a smaller third number makes the landing longer and the middle faster. |
| How long trips take | `TEMPO`, `SEEK_TEMPO`, `REWIND`, `DEAD` | 1, 1.5, 2, 6. Raising `TEMPO` shortens every let-go trip by the same share. |
| How long a jump flies | `FLY` | 1.4 s |

## Recovery

Branch `feat/scroll-snap`. Page: `python -m http.server 8000`; take the survey, then scroll and stop mid-transition, or press space, j/k or `p`. `window.__pb()` returns the playhead, the trip's target, the motion map and, during a trip, its curve and length, for checks.
