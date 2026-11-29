# Scroll snapping: the page settles on whole frames

- Issue: none yet (proposed in the pull request for this branch)
- Branch: `feat/scroll-snap`, on `main` after #20. Split from #17, one of three independent pull requests (with dropping "Your turn" and editing "you" from anywhere).
- Status: implemented and checked locally; not merged

## Goal

Scrolling often stops half way through a transition: a chart half drawn, or half way into the next page, and the reader has to nudge the wheel back and forth. Settle on whole frames instead.

## Decisions

| Topic | Decision |
| --- | --- |
| Rests | The story's composed frames are the existing `HOLDS` (everything drawn, nothing moving). Nothing new is defined. |
| When | 170 ms after the last scroll event, which covers a wheel notch, a trackpad's glide and touch. A new scroll cancels a snap. |
| Where | Stopped inside a rest: nothing happens. Stopped between two rests: down goes on to the next rest (the transition completes), up returns to the end of the previous rest. |
| Not when | `?t=` stills, before the survey is submitted, and while the palette or "Explore others" is open. |
| Motion | A smooth scroll; with reduced motion, a jump. |
| The ending | Its rest started before its title and credits had faded in, so a snap could stop on a half-empty ending. It now starts at 161.3 s, after the last fade (160.5 + 0.6, plus the 0.15 s render offset). |
| Rail | Every rest has a small tick on the rail; HEAD gives one short pulse where a snap lands. |

## Acceptance

1. Stopping mid-transition while scrolling down lands on the next frame; scrolling up lands on the end of the previous one; stopping on a frame does nothing.
2. Entering the ending lands where it is fully shown.
3. `j`/`k`, rail clicks and the palette still land where they did (they already target rests).
4. No console errors.

## Verification

See the pull request.

## Recovery

Branch `feat/scroll-snap`. Page: `python -m http.server 8000`; take the survey, then scroll and stop mid-transition.
