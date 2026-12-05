# One in Four

A scroll-driven story about children in the United States with at least one immigrant parent. A town at dusk has 100 lit windows, and each window stands for one child in every hundred. The reader follows one window from the street into the room behind it, then steps back and changes the town to any state.

**[See the page](https://acorvin.github.io/immigrant-families-children/)**

The followed window is illustrative. It doesn't represent a real child, and the page says so.

## What is data and what is story

- Every number on the page comes from the sources below. Nothing is estimated, interpolated or invented. A state with too few sampled children is shown as missing.
- The room, the people in it, the cat and the survey form pinned to the wall are drawings. The form's boxes are blank, so the drawing doesn't give anyone an answer.
- The rose windows sit in a fixed shuffled order, so the drawing doesn't place any real child anywhere.
- A difference in insurance rates is not proof of its cause, and the page doesn't claim one.

## Sources and definitions

| Figure | Source | Year | Ages | Definition |
|---|---|---|---|---|
| 26% of children have an immigrant parent; 74 / 11 / 12 / 3 split by citizenship | KFF, [Children in Immigrant Families: Key Facts on Health Coverage and Care](https://www.kff.org/racial-equity-and-health-policy/children-of-immigrants-key-facts-on-health-coverage-and-care/), May 19, 2026 | 2024 ACS 1-year | 0 to 18 | Immigrant parent means a foreign-born parent. KFF splits children by their own citizenship and their parents' citizenship. |
| Uninsured: 5% (citizen children, citizen parents), 9% (citizen children, at least one noncitizen parent) | Same | 2024 ACS 1-year | 0 to 18 | Citizen parents include US-born and naturalized parents. KFF doesn't report them separately. |
| Share of children with a foreign-born parent, by state, and for children under 6 | U.S. Census Bureau, 2024 ACS 1-year Public Use Microdata Sample | 2024 | 0 to 17 (under 6 is 0 to 5) | Own children living with at least one parent, with at least one foreign-born parent in the home (variable `NOP`). |

We never mix the two sources in one comparison. The national story uses KFF. The state selector uses the Census microdata, including its own United States row (25.1%), which differs from KFF's 26% because the age range and the way parents are classified differ. The page explains this beside the selector.

KFF's brief reports state values only for the two extremes, about 3% in West Virginia and about 45% in California. The microdata give 3.1% and 42.8%. West Virginia agrees. California doesn't, and the two methods can't be reconciled from published material, so the page doesn't claim they agree.

## Method

1. `scripts/00_fetch.py` downloads the raw files into `data/raw/` (skipped if already there).
2. `scripts/01_compute_pums.py` reads each state's person file, keeps children ages 0 to 17 who live with a parent, and computes weighted shares with the person weight `PWGTP`. Margins of error come from the 80 replicate weights (`PWGTP1` to `PWGTP80`) using the Census Bureau's successive-difference formula, reported at 90 percent confidence.
3. `scripts/02_figures_register.py` writes `data/processed/figures_register.csv`, which lists every headline figure with its source, year, age range and definition.
4. `scripts/03_build_site_data.py` writes the data the page imports (`src/lib/states.json`) and the downloadable table (`public/data/one-in-four-state-table.csv`).
5. `npm run build` builds the page into `docs/`.
6. `scripts/04_verify.py` checks every number in the page's copy, code and data against the raw KFF files and the processed table, and that `docs/` has been built.

Run `npm install` once, then rebuild everything with one command. It needs Python 3 and Node 20 or newer.

```bash
python3 scripts/build.py
```

The raw Census files are about 600 MB. They are kept in `data/raw/pums-2024/` and are not part of the published page.

## Reliability rules

- A state is shown as missing if fewer than 100 children were sampled for that measure.
- A state is marked "less certain" if its 90 percent margin of error is wider than 3 percentage points. On the main measure that applies to the District of Columbia, Delaware and Rhode Island.
- State insurance rates are not shown. Several states have too few sampled children, and many have wide margins.

## Limits

- The data can't show what any one family's life is like, why a family came, or how a child feels. They count birthplace, citizenship and insurance.
- The state figures count only children who live with a parent, and ages 0 to 17.
- KFF classifies by parents' citizenship. The microdata give parents' birthplace, not citizenship, so state insurance by parents' citizenship can't be computed from them.
- Puerto Rico and other territories aren't included.
- No under-6 breakdown exists in the KFF brief. The one on the page comes from the Census microdata and is noisier in small states.

## Running the page

The page is a Svelte app that draws its scenes with D3, built with Vite. The source is in `src/`, and the built page is in `docs/`, published with GitHub Pages. To work on it locally:

```bash
npm run dev
```

To look at the built page instead, run `npm run preview`.

It works at 375 pixels and 1440 pixels wide, you can use it with a keyboard, and it turns off its animation when you've asked your device for reduced motion. A text description of the town updates as the story moves, and the state table can be downloaded from the page.

## Credits and terms

Typography is Geist and Geist Mono, used under the SIL Open Font License. Figures from KFF are quoted with attribution and linked to the brief; check KFF's terms of use before reusing them. Census Bureau microdata are public. This is independent work with public data and isn't affiliated with or endorsed by KFF or the Census Bureau.

## Copyright

Copyright 2026 Alex Corvin. All rights reserved. No license is granted to copy, adapt or redistribute the code, text or illustrations. Third-party data stay under their owners' terms.
