# Developers Like You

CSC316 Final Project, Fall 2026 · Corrine Xiang · Andy Chen · Clovis Zhu

- **Website:** https://thegreatcorrine.github.io/Developers_Like_You/
- **Video:** included in our submission ZIP
- **Process book:** included in our submission ZIP (PDF)

A scroll-driven data story on the 2025 Stack Overflow Developer Survey: answer three survey questions and see where you stand among 49,191 developers.

## Run

```bash
python -m http.server 8000   # then open http://localhost:8000
```

A local server is needed because the page loads CSVs with `d3.csv`.

To rebuild `data/` from the raw survey (optional):

```bash
python scripts/download_raw.py && python scripts/build_data.py
```

## Libraries

- **D3.js v7.9.0**: all visualizations (bundled in `js/vendor/`)
- **pandas, NumPy**: data pipeline
- **world-atlas, topojson-client, d3-geo** (npm): globe data only

## Data

Source: [Stack Overflow Developer Survey](https://github.com/StackExchange/Survey) 2023–2025 (ODbL 1.0). Full definitions and caveats: [data/PROVENANCE.md](data/PROVENANCE.md).

Shared fields: `country` is `All respondents` or one of five countries; `*_order` is display order; percentages are 0–100; `displayed = False` means fewer than 30 answers.

**role_share_2025.csv**: `year`; `role`; `n` respondents with the role; `answered_n` respondents who gave a role; `respondents_n` all respondents; `pct_of_answered`, `pct_of_all`.

**role_experience_2025.csv**: `role`; `band` years of work experience; `n` respondents in the cell; `role_n` respondents in the role; `pct` = n / role_n.

**pay_by_experience_2025.csv**: `band` years of work experience; `n`; `q1`, `median`, `q3` yearly pay in USD.

**languages_2025.csv**: `language`; `used_n` / `want_n` respondents who use / want it; `used_pct`, `want_pct`; `denominator_n` respondents who answered both.

**ai_trends.csv**: `year`; `respondents_n`; `use_answered_n` answered the AI-use question; `users_n` use AI; `adoption_pct`; `trust_answered_n`; `trust_pct` users who somewhat/highly trust AI; `trust_field` survey column used.

**ai_use_by_experience_2025.csv**: `group` 1–5 or 6+ years; `n`; `use_pct`; `gap_pts` difference between groups; `gap_lo`, `gap_hi` 95% interval.

**story_cards_2025.csv**: one real respondent per row. `slot` card position; `pool` 0 = Alex, 1 = random pool; `name` (added by us); `response_id`; `candidates_n` respondents fitting the card rule; survey answers `main_branch`, `dev_type`, `work_exp`, `years_code`, `ed_level`, `country`, `languages`; `learn_featured`, `learn_selected_n` learning sources; `heat_role`, `heat_band`, `pay_band` the person's spot in the charts.

**globe_2025.json**: `countries`; `outlines` (GeoJSON); `centers`; `zoom`; `step` dot spacing; `dots` [lon, lat, country index]; `focus` finer dots for small countries.

**ai_trust_by_frequency_2025.csv**, **languages_wanted_by_experience_2025.csv**: process-book drafts, not on the page.
