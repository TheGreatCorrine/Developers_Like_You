# Where Do We Stand? — Prototype 1 (CSC316, Fall 2026)

Corrine Xiang · Andy Chen · Clovis Zhu

A scroll-driven data story that starts with you: answer three of the 2025 survey's questions, watch your answers become one row of the results file, join the 49,191 other respondents, and follow your place through every chart to a career roadmap.

## Run it
The page loads its data with `d3.csv`, which browsers block on `file://`. From this folder:

    python -m http.server 8000
    # open http://localhost:8000

Add `?t=64` to the URL to jump to a moment on the story timeline (in seconds), and `&country=India` to start with one scope (`All`, `Canada`, `United States`, `United Kingdom`, `Germany`, `India`).

On the page: hover or focus any mark for its value and base; `j`/`k` step through commits; `Space`/`Shift+Space` (or Page Down/Up) step through frames one at a time, and `p` plays the story by itself, for presenting; `Ctrl/⌘ K` opens a command palette; every chart marks where you stand from your survey answers (edit them with "git config" in the command palette, or click your lines in the ending's log); press `+` in the branch list at the top left to explore up to three other real respondents as branches; the two buttons at the top right switch between a light and a dark page and open colours for red-green, blue-yellow and greyscale colour blindness (`docs/features/display-settings.md`).

## Folder layout
    index.html                 story page (layout, scroll timeline, all scenes)
    js/data.js                 loads data/*.csv with d3.csv and shapes it for the scenes
    js/vendor/d3.v7.9.0.min.js D3 v7.9.0 (bundled so the page works offline)
    data/*.csv                 aggregated, chart-ready tables (output of the pipeline)
    data/PROVENANCE.md         where each number comes from: source, base, caveats
    data/raw/                  raw survey results (not included in the zip; see below)
    scripts/download_raw.py    downloads the 2023–2025 raw results and checks SHA-256
    scripts/build_data.py      cleans the raw results and writes data/*.csv

## Data pipeline
    python scripts/download_raw.py   # ~460 MB, official StackExchange/Survey archive
    python scripts/build_data.py     # needs pandas + numpy

Year rule: the AI trend uses 2023–2025. Every other table uses 2025, the most recent complete year.

Scope rule: the chart tables have one block for all respondents and one each for Canada, United States, United Kingdom, Germany and India. A switch at the top right of the page picks the scope for every chart; it starts at the picked person's country. Pay has countries only (USD is not comparable across countries), and the crowd of dots always shows all respondents.

| Output | Used by | Definition |
| --- | --- | --- |
| role_share_2025.csv | Roles bars, dot crowd | DevType, 2025; bars are % of respondents who reported a role, dots are counts (1 dot per 100 respondents, all respondents); all respondents plus 5 countries |
| role_experience_2025.csv | Peers heatmap (D3), peer locator | Within-role % by WorkExp band, 5 roles, 2025; all respondents plus 5 countries |
| pay_by_experience_2025.csv | Pay chart (D3) | ConvertedCompYearly Q1/median/Q3 by WorkExp band; professional developers; 5 countries |
| languages_2025.csv | Skills dumbbell | % using / wanting each language among respondents who answered both language questions; all respondents plus 5 countries |
| ai_trends.csv | AI lines | Adoption = "Yes" in AISelect / answered; trust = Somewhat+Highly trust among current users (AIBen 2023, AIAcc 2024–25); all respondents plus 5 countries |
| ai_use_by_experience_2025.csv | AI bars | AI adoption, professional developers, WorkExp 1–5 vs 6+, with the gap and its 95% interval; all respondents plus 5 countries |
| story_cards_2025.csv | "Your row" table and "+ explore others" | Alex plus a pool of 100 real 2025 respondents (5 roles × 5 countries × the 4 lowest ResponseIds); the row page shows seven of them, and each "+" draw shows six (`?seed=` fixes the first draw) |
| ai_trust_by_frequency_2025.csv | draft A (process book) | Trust distribution by AI-use frequency, 2025 |
| languages_wanted_by_experience_2025.csv | draft B (process book) | Wanted languages, professional developers, WorkExp 1–5 vs 6+ |

Sources, question wording, bases, sample sizes and caveats for each table are in [data/PROVENANCE.md](data/PROVENANCE.md).

Data: Stack Overflow Annual Developer Survey, Stack Exchange Inc., ODbL 1.0 / DbCL 1.0.
