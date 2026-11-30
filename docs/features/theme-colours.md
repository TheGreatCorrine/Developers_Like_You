# Theme colours: deep teal instead of orange

- Issue: none yet
- Branch: `feat/theme-deep-teal`, cut from `main` after #29, `main` merged in after #34
- Status: implemented and checked locally; not merged

## Goal

Replace the orange accent with a set of colours that a colour-blind reader can tell apart without switching anything on, in the light and the dark theme.

## Decisions

| Topic | Decision |
| --- | --- |
| Source | One Color Hunt palette: `142850 27496d 0c7b93 00a8cc` (colorhunt.co/palette/14285027496d0c7b9300a8cc). |
| Five roles from two hues | The palette has a teal and a navy; the page needs five colours. Teal `#0c7b93` is HEAD, used as it is. Navy is "now", the palette's `#142850` made a little lighter. Green and the two reds are the teal's hue turned in HSL: 90° back for green, 150° forward for red and wine. |
| Lightness | Hue and saturation fix each colour's family. Lightness was then chosen so that any two colours that share a chart stay apart under three colour-blindness simulations, and every mark has at least 3:1 against the page. |
| Dark theme | The same five hues, lighter. Two of them (blue and wine) are also label text, so they were made slightly lighter again to reach 4.5:1. |
| What stays | White, the greys, the dark surfaces, and yellow for commit ids. |
| Names | `--orange…` is now `--accent…` and `--purple` is now `--wine`, so a variable's name says what it holds. |
| Words on the page | Three sentences said "the orange markers". They now say "the HEAD markers", which is true in every theme and mode. |
| Text on colour | White on the accent is 4.9:1 (orange was 3.9:1). Green is too light to read as text on white, so `+` and added lines use a darker green (`--green-fg`). |
| Heatmap | Five steps of the navy's hue. Cell labels have at least 4.5:1 below 34% and at least 3.7:1 from 34% up (the old ramp fell to 2.4:1 just above 34%). |
| Pay | The middle-50% bars use the same navy as "now". Their old blue was too close to teal. |
| Colour-vision modes | Each mode now moves one pair only. See the table in [display-settings.md](display-settings.md). |

## The colours

| Role | Variable | Light | Dark | Made from |
| --- | --- | --- | --- | --- |
| HEAD: you, buttons, focus | `--accent` | `#0c7b93` | `#42d1f0` | palette `#0c7b93` |
| Now: worked with, use AI, heatmap, pay | `--blue` | `#1d3972` | `#4f7bd3` | palette `#142850`, lighter |
| + more want it | `--green` | `#48a81a` | `#abed8c` | teal − 90° |
| − fewer want it | `--red` | `#c21e53` | `#ea7b9f` | teal + 150° |
| Trust in AI output | `--wine` | `#841539` | `#e13d72` | teal + 150°, darker |

## How to change them again

All of it is in the first two blocks of the `<style>` in `index.html`: the `:root` block for light and `:root[data-theme="dark"]` for dark. The tints (`--accent-bg`, `--blue-bg` and so on) and the heatmap steps (`--heat0` to `--heat4`) sit next to the colours they come from.

## Acceptance

1. No orange is left on the page in either theme.
2. HEAD, "now", "more", "fewer" and "trust" use the colours in the table, in both themes.
3. Every pair of colours that shares a chart scores 8 or more for a red-blind, a green-blind and a blue-blind reader, with standard colours.
4. The three colour-vision modes still change the skills and AI sections, as the table in display-settings.md says.

## Checked

Colour difference is OKLab × 100 after a colour-blindness simulation (Machado 2009). 8 is the target; under 6 fails. The number is the closest pair among colours that share a chart.

| Seen with | Orange set, light | Teal set, light | Teal set, dark |
| --- | --- | --- | --- |
| Normal vision | 10.5 | 19.7 | 18.5 |
| Red-green colour blindness, standard colours | 1.9 | 10.2 | 11.4 |
| Blue-yellow colour blindness, standard colours | 5.6 | 10.0 | 10.5 |
| Red-green mode on | | 11.6 | 11.4 |
| Blue-yellow mode on | | 12.1 | 18.3 |
| Greyscale mode on | | 9.4 | 9.9 |

- Without its mode, greyscale is still not readable by colour alone (3.1 in light), as before. The greyscale mode is what makes it work.
- In greyscale the "more" grey was made darker (`#606060` to `#4b4b4b`). Teal turns into a grey very close to the old one.
- In Chrome: 104 screenshots, 13 moments of the story in both themes and all four colour settings, no page errors. The colours the browser reports for the HEAD tag and the five dots in the accessibility menu match the table. A held press still changes a button's colour.
- Not checked: Safari and Firefox, a touch screen, a screen reader. Press feedback was checked on one button, not on all 17 kinds again.
