# Display settings: press feedback, light/dark, colour vision

- Issue: none yet
- Branch: `feat/theme-a11y`, cut from `main` after #23
- Status: merged in #28. The colours it names were changed later: see [theme-colours.md](theme-colours.md)

## Goal

A reader should see a button answer when they press it, be able to read the story on a dark page, and be able to read every chart when they cannot tell some colours apart.

## Decisions

| Topic | Decision |
| --- | --- |
| Where | Two buttons at the top right, the mirror of `+` at the top left: the same 28px box, 1.5px border and 6px radius, 72px from the top and from the edge. They are always there, also on the survey page and the ending. `+` shows after the survey and moves down as branches are added; the two buttons stay. |
| Light/dark | The left button. It wears the other theme's colours: dark with a moon on the light page, light with a sun on the dark page. The page opens light, whatever the computer's setting. |
| Colour vision | The right button opens a small menu under it: standard colours, red-green colour blindness, blue-yellow colour blindness, greyscale. One at a time, because each is a whole palette. `Esc`, `×`, the button or a click elsewhere closes it; it does not stop the story. A dot on the button shows that a mode is on. A row of five dots in the menu shows the colours in use. |
| Kept | Both choices are kept in the browser (`localStorage`: `dly-theme`, `dly-cvd`). `?theme=dark` and `?cvd=rg`, `by` or `mono` set them for one visit, for checking. |
| Press feedback | Every button changes colour the moment it is pressed and eases back over a quarter of a second, so a quick tap shows too. Outlined and text buttons go one grey past their hover; dark filled buttons mix toward the page; accent-coloured ones go a deeper shade. The HEAD tags, the commit line's `HEAD →` pill, the log lines, the palette's rows, the rail's commits, the language rows and the roadmap stops answer a press too. Marks that only show a hover card do not. |

## What a colour-vision mode changes

A mode changes colours only. Values, positions and text stay.

| Role on a chart | Standard | Red-green | Blue-yellow | Greyscale |
| --- | --- | --- | --- | --- |
| Worked with (skills) | navy blue | ink | ink | ink |
| Want it more than use it (+) | green | green | navy blue | dark grey |
| Want it less than use it (−) | red | red | red | light grey |
| Use AI (AI section) | navy blue | navy blue | navy blue | ink |
| Trust AI output | wine | yellow | wine | grey, dashed line |
| Middle 50% of pay | navy blue | navy blue | navy blue | ink |

HEAD stays teal and the heatmap stays a light-to-dark blue ramp in every mode: both read by lightness. Greyscale also takes the hue out of the whole page with a filter.

The standard colours already stay apart in all three simulations (see [theme-colours.md](theme-colours.md)), so a mode moves only the pair that is closest for that reader. For red-green that is wine beside the navy "use" line, so trust turns yellow. For blue-yellow it is green beside the teal HEAD, so "more" turns blue.

## How it works

- Every colour on the page is a CSS variable in the first `:root` block of `index.html`. The dark theme and the three modes are short blocks under it that give the same names other values.
- A setting is one attribute on `<html>`: `data-theme` (`light`, `dark`) and `data-cvd` (`std`, `rg`, `by`, `mono`). A small script in the `<head>` sets them before the first paint.
- Two things are drawn from values JS computes: the heatmap's colour scale and the crowd's dots. `readPalette()` reads those from the variables and runs again after each change.

## Acceptance

1. Pressing any button shows a colour change while it is held.
2. The theme button switches every scene between light and dark; the default light page looks as it did before.
3. Each colour-vision option changes the skills and AI sections as in the table, in both themes.
4. The two buttons line up with `+` and have its size and shape.
5. A choice survives a reload.

## Checked

- Colour pairs were measured with a colour-blindness simulation (Machado 2009) and a colour difference in OKLab × 100, where 8 is the target and under 6 fails. The numbers for today's colours are in [theme-colours.md](theme-colours.md).
- In greyscale the lightest mark (`−`) has 2.5:1 against the page, below 3:1. It keeps its `−` sign and its line.
- The default light page was compared with `main` at 13 moments. Outside the two buttons, at most 338 of about 2 million pixels differ by more than 12 of 255 (largest difference 33): the dashed pay line and some edge pixels, because a few nearly equal greys now share one variable.
- In Chrome: 17 kinds of button and clickable mark change colour while held; the buttons sit at the same height as `+` and the same distance from the edge, at 1920 and 1280 wide; `Esc` and a click elsewhere close the menu; a choice survives a reload; no console errors.
- Not checked: Safari and Firefox, a touch screen, a screen reader.
