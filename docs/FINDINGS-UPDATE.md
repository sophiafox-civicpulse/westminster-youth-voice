# Publishing findings

The ward grid on Home and on /findings is already wired for results. Right now
every tile shows the hatched "no data yet" state. When you add data, the same
tiles fill with colour and the grid becomes a heatmap. Nothing about the
layout changes.

## Where the data goes

One file: **`src/data/findings.csv`**

It currently holds just the header line. Add one row per ward per dimension.

## The format

The columns must be in this order, with this exact header line:

```
ward_id,dimension_id,score,n,period
```

| Column         | What it holds                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| `ward_id`      | The ward's id (see the list below)                                                                     |
| `dimension_id` | `political-knowledge`, `participation`, `efficacy`, `institutional-trust` or `access-to-opportunity`   |
| `score`        | A number from 0 to 100 (decimals are fine)                                                             |
| `n`            | How many people answered, for that ward and dimension (a whole number)                                 |
| `period`       | A label for when the data was collected, e.g. `Spring 2027`. Put it in double quotes if it has a comma |

Example:

```
ward_id,dimension_id,score,n,period
marylebone,efficacy,62.5,24,Spring 2027
queens-park,efficacy,48,31,Spring 2027
```

### Ward ids

`abbey-road`, `bayswater`, `church-street`, `harrow-road`, `hyde-park`,
`knightsbridge-and-belgravia`, `lancaster-gate`, `little-venice`,
`maida-vale`, `marylebone`, `pimlico-north`, `pimlico-south`, `queens-park`,
`regents-park`, `st-jamess`, `vincent-square`, `west-end`, `westbourne`

You can prepare the file in Google Sheets or Excel and export it as CSV. Keep
the header row and the column order.

## The 10-respondent minimum

If `n` is **below 10** for a ward on a dimension, that tile shows **"Not
enough responses yet"** instead of a score.

This is deliberate. A score based on a handful of people can mislead, and a
very small group can make it possible to work out who answered. The threshold
is one number, `MIN_RESPONDENTS` in `src/lib/findings.ts`, if you ever need to
change it. Raising it is always safe; lowering it is not recommended.

## What gets rejected

When the site builds, every row is checked. A row is **dropped** (and noted in
the build log) if:

- the ward id isn't one of the 18 above,
- the dimension id isn't one of the five,
- the score is missing or outside 0-100,
- `n` is missing or not a whole number,
- it repeats a ward and dimension already listed.

A dropped row never appears on the site as a blank or "NaN" tile. That ward
simply shows "no data yet" for that dimension.

## What the heatmap then shows

- Each tile is shaded on a five-step scale from pale grey-blue (low) to navy
  (high), with the score printed in the tile.
- On /findings, a row of five buttons appears above the grid so visitors can
  switch between dimensions. Dimensions with no data can't be selected. The
  chosen dimension is kept in the page address (for example
  `/findings?dimension=efficacy`), so you can link straight to one.
- The Home grid shows the first dimension that has data.
- The switcher stays hidden until there is at least one valid row.

Before publishing real figures, also update /methodology ("How the index is
built", "Limitations") and the findings page text.

## Maps later

If you later want true ward-boundary maps, the official boundaries are
published by the ONS Open Geography Portal
(<https://geoportal.statistics.gov.uk>) under the Open Government Licence.
Credit the source as the licence requires. No map is built yet.
