# Reading flow: snap to whole frames, edit "you" from anywhere, no second-to-last section

- Issue: none yet (proposed in the pull request for this branch)
- Branch: `feat/ux-snap-edit`, on top of `fix/survey-followups` (#15) with `feat/survey-opening` (#16) merged in
- Status: implemented and checked locally; not merged

## Goal

Three changes to how the page reads, with the charts, the numbers and the story unchanged:

1. The survey opening makes "you" the main line from the first commit, so the "Your turn" section (two pages before the ending) repeats what every chapter already shows. Remove it.
2. Scrolling often stops halfway through a transition: a chart half drawn, or half way into the next page. Settle on whole frames.
3. Readers want to see what changes on a chart if their answers change. Let them edit "you" at any point and see the result at once.

## Decisions

| Topic | Decision |
| --- | --- |
| "Your turn" | Both pages go. What they showed is still there: the heatmap cell in chapter 2 (with its hover card), the reader's numbers on the tip commit of the ending's log (cell share, role share, median pay), and the edit panel below. One thing is lost: the five-role bar chart (chapter 1 has three bars). A front-end, architect or enterprise reader sees their role's share in the log and in the edit panel, not as a bar. |
| Timeline | The ending moves up 19.8 s (it starts at 137.1; `END` is 143.2). The roadmap's arrow reads `git checkout v1.0`. The log no longer has a "you: see where you are" commit; your answers and numbers sit under the tip commit. |
| Snapping | The story rests on its composed frames (`HOLDS`). When scrolling stops (170 ms after the last scroll event, which covers wheel, trackpad glide and touch) between two of them, the page goes on to the next rest in the direction of the scroll: down completes the transition, up returns to the end of the previous frame. Nothing happens on a rest, on `?t=` stills, before the survey, or while the palette or "Explore others" is open. A new wheel or touch cancels a snap. Reduced motion jumps instead of scrolling. |
| Rail detents | Each rest has a small tick on the rail; when a snap lands, HEAD gives one short pulse there. |
| Opening the editor | ✎ next to `you` in the branch list; a click on any `HEAD → …` tag on a chart or in a chapter's commit line; `e`; the palette (`git config --edit`); `$ git config --edit` and the "you" lines in the ending's log. |
| The editor | A panel titled `$ git config --edit` with the survey's three answers: years of work (a slider, 0–55, with a tick where each heatmap band starts), role (five chips) and country. It has no backdrop and does not stop the story: the reader can scroll on with it open, and keys other than Esc keep working. It sits top right, or bottom right on the chapter 1 bars, chapter 5, the roadmap and the ending so the marker's range stays in view, always whole on screen; drag its top line to move it (it then stays where it was put). |
| Live result | Every change amends `you` and checks it out (from an explored branch too). The markers glide to their new place for one second instead of jumping (crowd group, chapter 1 bar, heatmap cell, pay position, roadmap stop), a grey copy of each visible marker stays at the old place and fades, and the country scope follows the location. |
| The diff | The panel shows `git diff · <commit>` for the chapter on screen: − the reader's number there when the panel opened, + the number now. Per chapter: your row; your crowd group and its size; your role's share of respondents; your heatmap cell; median pay at your band(s); AI use for your experience group (1–5 or 6+ years, professional developers); your roadmap stop. Chapter 4 is the same for everyone and says so. Numbers come from the same tables as the charts and from the country on screen (the − line from the one on screen when the panel opened); switching the country refreshes the diff. |

## Acceptance

1. The page goes from the roadmap straight to the ending; `?t=` stills, `j`/`k`, the rail and the palette work with eleven commits.
2. Stopping mid-transition while scrolling down lands on the next frame; scrolling up lands on the end of the previous one; stopping on a frame does nothing.
3. Each way of opening the editor works; changing years, role or country moves the marker in the chapter on screen, leaves a fading ghost, and updates the diff, the row page and the ending's log.
4. Diff numbers match the charts and tables for the chosen country.
5. No console errors; the panel never runs off screen.

## Verification (2026-11-29)

Page (local server, built-in browser at 1920×1080)
- After the survey (Front-end, 3 years, Canada), the roadmap is followed by the ending at `?t=137.1`; `?t=135.8` still shows the roadmap with its scope lines; `j` from chapter 1 lands on the next composed frame; the rail has eleven commits.
- Snapping (scroll calls logged): stopping at 64 s after scrolling up from 67.5 s settles at 59.95 s (end of the previous frame); stopping at 62 s after scrolling down settles at 66.25 s; stopping at 67 s (on a frame) does nothing.
- Editor: opened with `e`, ✎, a HEAD tag and a chapter's commit line. On chapter 2, dragging years from 0 to 18 glides the marker from 1–5 to 16–20 with a grey ghost at 1–5; choosing Architect moves it to that row; the diff reads "− 30% of full-stack developers have 1–5 years / + 20% of architects have 16–20 years" (all respondents).
- Diff lines for Front-end · 3 years → Architect · 25 years in Canada: row WorkExp 3 → 25; crowd front-end group (20 dots) → other / not stated (253); 3.8% → 4.8% of respondents; 27% → 31% in the cell; median pay $55K / $66K → $101K; AI use 80% → 76%; roadmap stop 1 → 4; chapter 4 "the same for everyone". All match the charts.
- The ending's log after the edit lists "you: Architect · 21–30 years · Canada", "31% of architects in Canada are at your stage; 4.8% of respondents are architects" and "median pay at 21+ years in Canada: $101K".
- Panel placement: top right on chapter 3, bottom right on the roadmap and the ending, bottom edge at 1068 px.
- No console errors.
- After review: stopping at 138 s while scrolling down settles at 141.55 s, where every element of the ending is fully shown; with the panel open, switching from Canada to India turns the diff into "− 27% … in Canada / + 52% … in India", matching the heatmap; dragging the panel down stops with its bottom edge at 1072 px.

Not checked
- Snapping and gliding at full speed in a visible window: the browser pane was in the background, which throttles animation frames and timers; snap targets were checked by logging the scroll calls.
- Touch devices and phone width.

## Recovery

Branch `feat/ux-snap-edit`. Page: `python -m http.server 8000`; take the survey, then press `e` anywhere. `window.__seek(t)` scrolls to a story time.
