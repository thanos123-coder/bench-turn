# Bench Turn

Estimate when each Repair Café visitor can see a suitable volunteer and show the effect of adding another specialist.

At a Repair Café, you need to decide whether to invite another textile volunteer. Three visitors arriving together for 20-minute consultations wait 0, 20 and 40 minutes with one specialist. A second specialist cuts the last wait to 20 minutes.

## Compare firm and flexible closing

Added a second simulation that frees time from overrunning bookings for later shorter consultations. At minute 50 the existing team can finish two textile consultations by closing. Adding Kim allows all three to finish in time.

Added consultation minutes delivered under both closing policies and the time volunteers would spend past closing.

![Bench Turn offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `closingComparison` in Results. Compare servedByClosing with previousServed, then inspect gained and lost appointments separately. The finishByClosing table shows the revised volunteer and wait for every ticket.

Compare previousMinutes and firmMinutes in closingComparison alongside the number served. Check minutesPastClosing before deciding whether to allow late finishes.

The finish deadline is applied to estimated consultation times and does not account for setup or unexpected delays. These are summed volunteer minutes. Simultaneous consultations count separately and waiting time is excluded.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Kim can also handle ceramics** — Add Ceramics to Kim’s skills. With Kim present all four tickets are served, and T04 waits five minutes for a consultation starting at minute 20.

Choose **Compare examples** to load the second case and inspect `summary`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Consultations must start before closing and finish within the volunteer’s shift. A visit starting just before closing can still run past the public cutoff.

## Input reference

- **`settings`** · One row with closing as the event ending minute measured from opening. Starts must precede closing.
  
  Headers — `closing`
- **`volunteers`** · Use a unique volunteer alias, categories separated by |, from and until as availability boundaries in minutes, and extra as a boolean marking a proposed helper.
  
  Headers — `volunteer`, `categories`, `from`, `until`, `extra`
- **`visitors`** · Use a unique ticket, one category, arrival in minutes from opening and duration as positive whole consultation minutes.
  
  Headers — `ticket`, `category`, `arrival`, `duration`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `summary` · 2 sample rows
- `queue` · 6 sample rows
- `unserved` · 2 sample rows
- `closingComparison` · 2 sample rows
- `finishByClosing` · 8 sample rows

First row of `closingComparison` from the included example

```json
{
  "scenario": "Existing team",
  "closing": 50,
  "previousServed": 3,
  "servedByClosing": 2,
  "previousMinutes": 60,
  "minutesPastClosing": 10,
  "firmMinutes": 40,
  "minuteChange": -20,
  "gained": 0,
  "lost": 1,
  "unserved": 2,
  "meanWait": 10
}
```

Review queue for assigned starts, finishes and overruns. Inspect unserved by category and summary for mean wait and coverage in both scenarios. Lengthen uncertain visits before seeking another volunteer.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv closingComparison
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace settings=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `bench-turn --demo`. Remove it with `npm uninstall --global bench-turn`.

## Method and limits

Simulate the existing team and a second run including proposed helpers. In arrival order, breaking ties by input order, reserve the eligible volunteer offering the earliest start. The visit must finish within that person’s availability. Mark finishes after closing. Keep uncovered tickets separate from wait averages.

A reservation can delay a later visitor. Estimates describe consultations only. Repair outcomes and actual attendance are unknown.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
