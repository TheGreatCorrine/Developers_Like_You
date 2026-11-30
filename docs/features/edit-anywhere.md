# Edit "you" from anywhere

- Issue: none yet (proposed in the pull request for this branch)
- Branch: `feat/edit-anywhere`, on `main` after #20. Split from #17, one of three independent pull requests (with dropping "Your turn" and scroll snapping).
- Status: implemented and checked locally; not merged

## Goal

Readers want to see what would change on a chart if their answers were different. Let them change their answers at any point in the story and see the result at once, on the chart they are looking at.

## Decisions

| Topic | Decision |
| --- | --- |
| Opening | ✎ next to `you` in the branch list (it faces `you`; a second click closes the panel, and it shows orange while the panel is open); a click on any `HEAD → …` tag on a chart or in a section's commit line; `e`; the palette (`git config --edit`); `$ git config --edit` and the "you" lines in the ending's log. |
| The panel | `$ git config --edit` with the survey's three answers: years of work (a slider, 0–55, with a tick where each heatmap band starts), role (five chips) and country. It replaces the old popover. "Your turn"'s own card stays and keeps in sync with it. |
| Page | No backdrop; it does not stop the story: scroll on with it open, and keys other than Esc keep working. It is drawn at the column's 84% scale in the right gutter, lower down on the roles bars, the pay and AI sections, the roadmap, "Your turn" page 1 and the ending, so the marker's range and the charts' own labels stay in view. Drag its top line to move it; it stays whole on screen. |
| Live result | Every change amends `you` and checks it out. The markers glide to their new place for one second instead of jumping (crowd group, roles bar, heatmap cell, pay position, roadmap stop), and a grey copy of each visible marker stays at the old place and fades. #20's role line and the peers section's last beat follow. |
| The diff | `git diff · <commit>` for the section on screen: − your number when the panel opened, + now, each in the scope the chart showed (the country switch refreshes it). Per section: your row; your crowd group; your role's share; your heatmap cell; median pay at your band(s); AI use for your experience group; your roadmap stop. Skills is the same for everyone and says so. |

## Acceptance

1. Every way of opening works; ✎ opens and closes; Esc closes.
2. Changing years, role or country moves the marker on the section on screen, leaves a fading ghost, updates the diff, and matches the charts and tables.
3. "Your turn"'s card and the panel stay in sync both ways.
4. No console errors; the panel never runs off screen.

## Verification

See the pull request.

## Recovery

Branch `feat/edit-anywhere`. Page: `python -m http.server 8000`; take the survey, then press `e` anywhere.
