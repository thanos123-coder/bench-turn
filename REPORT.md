# Bench Turn

Community operations · Product report · Version 0.2.0 · 15 December 2026

**Estimate when each Repair Café visitor can see a suitable volunteer and show the effect of adding another specialist.**

## Who would open it

At a Repair Café, you need to decide whether to invite another textile volunteer. Three visitors arriving together for 20-minute consultations wait 0, 20 and 40 minutes with one specialist. A second specialist cuts the last wait to 20 minutes.

## Compare firm and flexible closing

The sample café closes at minute 50. Its third textile consultation starts at 40 and finishes at 60. Bench Turn flags that overrun but a coordinator still has to work out who could be served if every consultation had to finish before the room closed. Simply deleting overruns can miss later, shorter tickets.

Added a second simulation that frees time from overrunning bookings for later shorter consultations.

Select `closingComparison` in **Results**. Compare servedByClosing with previousServed, then inspect gained and lost appointments separately. The finishByClosing table shows the revised volunteer and wait for every ticket.

**Worked example** — At minute 50 the existing team can finish two textile consultations by closing. Adding Kim allows all three to finish in time.

## Research and comparison

* [Woking Repair Café · Visitor questions](https://wokingenvironmentaction.org/wp-content/uploads/2024/02/wrc-faq-v2.pdf#page=2) — Visitors receive queue numbers but specialist availability can change the order in which people are seen. A replay must retain category matching as well as arrival order.

* [SIRCH Repair Café · Frequently asked questions](https://www.sirch.on.ca/pwhat-we-do/repaircafe/repair-cafe-frequently-asked-questions/) — The event ends registration an hour before closing. That illustrates a practical distinction between admitting visitors and ending work, although each event can choose its own cutoff.

* [SimPy · Shared resources](https://simpy.readthedocs.io/en/stable/topical_guides/resources.html) — A capacity-limited resource is held during use and released afterwards. Declining a booking must leave that volunteer’s time available for the next eligible visitor.

An early registration cutoff is easy to communicate. A duration-aware simulation lets organizers compare their current start rule with a finish deadline using the actual proposed shift lengths.

## Design and verification for version 0.2

Replay both teams with closing as a firm finish time. Provide the revised queue, changes in ticket status, revised waits and how many consultations fit, alongside the current schedules.

Reset each volunteer’s next available minute. In arrival order try each matching helper, retaining an appointment only when its finish is no later than either closing or shift end. Skip infeasible tickets without reserving any minutes. Compare by ticket code. Each pass takes work proportional to the number of tickets times the number of helpers.

**Check this case** — For the sample existing team, two textile consultations fit and the third no longer fits. With Kim all three fit. Add a ten-minute textile ticket arriving at 40. It should use Val’s freed time and end exactly at 50. A longer visit must stay unserved.

Durations are estimates. This compares two scheduling policies and does not model actual repairs, setup delays or visitor departures.

**Implementation limits** — The finish deadline is applied to estimated consultation times and does not account for setup or unexpected delays.

## Follow-up review

Added consultation minutes delivered under both closing policies and the time volunteers would spend past closing.

Compare previousMinutes and firmMinutes in closingComparison alongside the number served. Check minutesPastClosing before deciding whether to allow late finishes.

**Regression case** — A twenty-minute consultation replaced by two five-minute visits increases the number served from one to two while reducing total consultation time by ten minutes.

These are summed volunteer minutes. Simultaneous consultations count separately and waiting time is excluded.

## Alternate example · Kim can also handle ceramics

Add Ceramics to Kim’s skills. With Kim present all four tickets are served, and T04 waits five minutes for a consultation starting at minute 20.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `summary` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Consultations must start before closing and finish within the volunteer’s shift. A visit starting just before closing can still run past the public cutoff.

## Why build a separate tool

Simulate category-specific queues against individual availability and estimated visit lengths, compare waiting times with an extra volunteer and mark visits extending beyond closing.

Try that task with [Zesty0wl/circularity-repair-cafe-hub](https://github.com/Zesty0wl/circularity-repair-cafe-hub) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`repair cafe queue stars:>=1000`](https://github.com/search?type=repositories&q=repair+cafe+queue+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`repair cafe queue in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=repair+cafe+queue+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 0 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`settings`** — One row with closing as the event ending minute measured from opening. Starts must precede closing.

* **`volunteers`** — Use a unique volunteer alias, categories separated by |, from and until as availability boundaries in minutes, and extra as a boolean marking a proposed helper.

* **`visitors`** — Use a unique ticket, one category, arrival in minutes from opening and duration as positive whole consultation minutes.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Simulate the existing team and a second run including proposed helpers. In arrival order, breaking ties by input order, reserve the eligible volunteer offering the earliest start. The visit must finish within that person’s availability. Mark finishes after closing. Keep uncovered tickets separate from wait averages.

## What to do with the result

Review queue for assigned starts, finishes and overruns. Inspect unserved by category and summary for mean wait and coverage in both scenarios. Lengthen uncertain visits before seeking another volunteer.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`settings`** — `closing` (number)

* **`volunteers`** — `volunteer` (string), `categories` (string), `from` (number), `until` (number), `extra` (boolean)

* **`visitors`** — `ticket` (string), `category` (string), `arrival` (number), `duration` (number)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`summary`** · 2 → 2 rows. `scenario`, `served`, `unserved`, `meanWait`, `overruns`.

* **`queue`** · 6 → 7 rows. `scenario`, `ticket`, `category`, `arrival`, `duration`, `volunteer`, `start`, `wait`, `finish`, `overrun`.

* **`unserved`** · 2 → 1 rows. `scenario`, `ticket`, `category`, `arrival`, `duration`, `reason`.

* **`closingComparison`** · 2 → 2 rows. `scenario`, `closing`, `previousServed`, `servedByClosing`, `previousMinutes`, `minutesPastClosing`, `firmMinutes`, `minuteChange`, `gained`, `lost`, `unserved`, `meanWait`.

* **`finishByClosing`** · 8 → 8 rows. `scenario`, `ticket`, `category`, `arrival`, `duration`, `change`, `previousVolunteer`, `previousWait`, `volunteer`, `start`, `finish`, `wait`, `reason`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

A reservation can delay a later visitor. Estimates describe consultations only. Repair outcomes and actual attendance are unknown.

## Acceptance cases

The third simultaneous visit in the example starts at minute 20 with two helpers. A category without a matching helper has no start or wait estimate.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* A second specialist halves the last wait and prevents a late finish
* Shorter volunteer availability prevents a full visit
* Closing time itself forbids new starts
* Zero length visit rejected
* Replaying an exported workspace preserves the original rows and result
* A closing-time arrival differs from a timely arrival with no available slot
* Firm closing loses the third textile visit unless Kim is available
* A short visit can use the time released by an overrun and finish on the boundary
* Replayed consultations fit the volunteer and room and respect earlier closing
* More finished visits can still mean fewer consultation minutes

## Pilot before broader release

Compare estimated and actual start times at one session and count missed visitors and overruns separately.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
