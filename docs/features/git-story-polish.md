# Git story polish: the story as a repository, and every chart answers back

- Issue: none yet (proposed in the pull request for this branch)
- Branch: `feat/git-story-polish`, on `main` after #11; includes the work of #7, #8 and #9
- Status: implemented and checked locally and on a preview; not merged
- Later: "Your turn" and its fill-in card were replaced by an edit panel available anywhere (`docs/features/ux-snap-edit.md`)

## Goal

Answer the two comments on Prototype 1, that the page looks AI-made and that it is almost all scrolling, without changing the story, the charts or the numbers.

## What stays

The story and its timeline, the data, every chart and its values, the crowd of 492 dots (1 dot ≈ 100 respondents), the card pool (#5), the country switch (#4) and the two-page last section (#6).

## Decisions (agreed with the team, 2026-11-28)

| Topic | Decision |
| --- | --- |
| Identity | Draft 3, option A: the story is a Git repository. Each chapter is a commit with a short hash derived from its message; the reader is HEAD; the ending is `git log --graph` with the numbers of the scope on screen. |
| Type and colour | Mona Sans for text, monospace for code-like labels. One meaning per colour: orange = HEAD (the picked person, or you), blue = use and the heatmap scale, green / red = more / fewer (chapter 4), purple = trust (chapter 5). |
| Charts | The same charts. Heatmap cells read as a contribution graph, with a 0–60%+ legend; chapter 4 is coloured as a diff (+ green when more people want a language than use it, − red when fewer); the cards carry identicons drawn from their file id. |
| Hover | One card for every mark, on hover or keyboard focus: the value, its base and the count, in the current scope. |
| Chart interactions | Heatmap crosshair; a pay scrubber; click a language for "want next year" by years of work (all respondents: that table has no country breakdown); roadmap stops show their evidence and open the chapter behind them; in "Your turn", click a bar or a cell to move yourself. |
| Navigation | A commit rail on the left (click a commit to go there); `j`/`k` or `←`/`→` step through chapters and land on a composed frame; `Ctrl/⌘ K` or `/` opens a command palette (chapters, countries, branch commands); the cards can be picked with the keyboard. |
| Fill-in | "Your turn", page 1, has one card for role, experience and country (the earlier "Make your own career plan" peer locator), written as `git config`. Page 2 keeps its experience menu. Every menu stays in sync with the others and with the country switch. |
| Your branch | The first edit creates branch `you` at the commit the reader is on, drawn as a second lane on the rail. While HEAD is on `you`, the orange marker in every chapter shows the reader: crowd group, chapter 1 bar (only full-stack and back-end have one), heatmap cell, pay band and roadmap stop. A branch list on the rail, the palette, or "+ you" (a popover from any chapter) moves HEAD or edits the config. The story's sentences keep the picked person's name. |
| Mappings | Pay bands differ from heatmap bands: 1–5 years sits between the 1–2 and 3–5 bands, 11–15 and 16–20 map to 11–20, and 21+ bands to 21+. Roadmap stop by years of work: 1–5 start, 6–10 build experience, 11–20 develop expertise, 21+ advanced role. This mapping is our reading of the roadmap; the stop's card names the years. |
| Merge | The ending merges branch `you`. Its commit lists the reader's config and numbers from the same tables: their cell's share, their role's share and the median pay at their band. Without a branch, the log ends with `git checkout -b you`, which opens the card. |

## Acceptance

1. Every chart shows the same values as before in every scope; `scripts/` and `data/` are unchanged beyond #7–#9.
2. Every mark answers hover and keyboard focus; the interactions above work with mouse and keyboard.
3. Filling in the card creates `you`; the markers in chapters 1–5 and on the roadmap follow HEAD; switching back restores the picked person; the ending shows the merge and the reader's numbers.
4. No console errors; all `data/*.csv` requests return 200; Mona Sans loads.

## Verification (2026-11-28)

Page (local server and a GitHub Pages preview on cloviszhu/Developers_Like_You, built-in browser at 1920×1080)
- The identity renders at `?t=11.5`, `55`, `67`, `88`, `106`, `120`, `135`, `145`, `150` and `162`: commit headers, the rail with HEAD, the contribution-style heatmap and legend, the diff colours of chapter 4 and the `git log` ending.
- Hover cards on bars, heatmap cells (with the crosshair), pay bands, languages, AI points and roadmap stops. The language detail opens on click; a roadmap stop opens its chapter; the palette filters and switches the country (India); a card can be picked with Enter; the `j`/`k` targets land on composed frames (checked by script, t ≈ 28.35 → 42.05).
- Your branch: editing the card (Architect, 16–20, Canada) shows "HEAD → you", the Architect bar and a second lane. Created from chapter 2 with "+ you", the marker sits on Architect · 16–20. Chapter 1 highlights the back-end bar for a back-end reader; the pay marker sits between 1–2 and 3–5 for 1–5 years (t = 82.9); an architect lands in the "Other" crowd group; the roadmap marker stops at "Develop expertise" and the stop's card says why. Checking out the picked person restores their markers. The ending shows `Merge branch 'you'` and, for Front-end · 1–5 · Canada, 27% at that stage, 3.8% of respondents, and median pay $55K / $66K at 1–2 / 3–5 years.
- No console errors; `data/*.csv` requests 200; the Mona Sans font file loads (200).

Data
- No change to `scripts/` or `data/` beyond #7–#9.

Not checked
- Scrolling and smooth scrolling at full speed: the browser pane was in the background, which throttles animation frames, so positions were checked at fixed moments.
- Phone-width layout (the stage is still 1920×1080 scaled to fit).

## Recovery

Branch `feat/git-story-polish`: the same page as `polish/prototype-plus` on cloviszhu/Developers_Like_You (commit 7868357), plus the Pages workflow from `main`. Page: `python -m http.server 8000`, then for example `?t=67`, `?t=145` or `?t=162`.
