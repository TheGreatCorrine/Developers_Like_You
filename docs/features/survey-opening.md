# Survey opening and "+ explore others"

Branch: `feat/survey-opening`, built on `feat/git-story-polish`. (Later: "Your turn" was removed and the git config card became an edit panel available anywhere; see `ux-snap-edit.md`.) Only the flow changes; colours, type, charts and the
git-repository framing stay as they were. No landscape.

## New opening (replaces inbox → pick a card → meet Alex → "every file is a person")

| Time | Scene | What happens |
|---|---|---|
| 0–2.2 | Survey (`#s1`) | Three questions from the 2025 survey, one per page: years of working experience (WorkExp), role (the five heatmap roles; "pick the closest, or the job you want"), country (the five scoped countries, or "somewhere else" → All respondents). The story waits at `GATE = 1.0` until **Add my row**. |
| 7.7–27.2 | Your row (`#s2`) | "Your answers are now one row." Seven real rows from the card pool (ResponseId, WorkExp, DevType, Country), "… more rows", then your row in orange. At 24.9 your row shrinks into the orange point. |
| 25.3–31 | (no page) | The point goes straight on to the crowd; the rings page is removed and its time gets a light hold. |
| 31.1– | Join (`#s4`) | "You just joined 49,191 others who answered the survey." (`DATA.respondents`). Everything after is unchanged. |

Empty stretches of the timeline get a lighter hold (`HOLDS` entries take an optional third number, the scroll weight).

## Branches

* `you` is the main line from the first commit. HEAD starts on it; every orange marker (crowd, bars, heatmap cell,
  pay band, roadmap stop) shows the survey answers. The git config card in "Your turn" is prefilled from the survey;
  editing it amends `you` and checks it out.
* The branch list (top left, from "You just joined" on) shows `* you`, a **+** with an `n/3` count, and each explored
  branch with **×**.
* **+** opens "Explore others": six real respondents (`DATA.drawPeople(seed)`, whole card pool including Alex,
  "Draw 6 more" moves the seed). Picking one runs `git checkout -b <name>` at the current commit: a grey lane on the
  rail (orange while HEAD is on it), the charts switch to that person's country, and the markers follow them.
* Three branches at most; at 3/3 the **+** is disabled and the panel explains to delete one first (no auto-replace).
* The ending log (`git log --oneline --graph --all`) shows `you` as the main line with your numbers on the
  "you" commit, and each explored person as a side branch (`| * (name) …` then `|/`) at the commit where they were
  opened, with their number from the same tables. Nothing merges.

## Checking

`?t=` still frames work without the survey (HEAD = default answers: full-stack, 1–5 years, all respondents);
`window.__seek(t)` scrolls to a story time.
