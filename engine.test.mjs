import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";

test("a second specialist halves the last wait and prevents a late finish", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.queue.filter((v) => v.ticket === "T03").map((v) => v.wait),
    [40, 20],
  );
  assert.deepEqual(
    r.summary.map((s) => s.overruns),
    [1, 0],
  );
  assert.equal(r.summary[0].meanWait, 20);
  assert.equal(r.unserved[0].ticket, "T04");
});
test("shorter volunteer availability prevents a full visit", () => {
  const x = structuredClone(example);
  x.volunteers[0].until = 55;
  assert.equal(analyze(x).summary[0].served, 2);
});
test("closing time itself forbids new starts", () => {
  const x = structuredClone(example);
  x.visitors = [{ ...x.visitors[0], arrival: 50 }];
  assert.equal(analyze(x).queue.length, 0);
});
test("zero length visit rejected", () => {
  const x = structuredClone(example);
  x.visitors[0].duration = 0;
  assert.throws(() => analyze(x), /duration/);
});

test("replaying an exported workspace preserves the original rows and result", () => {
  const copy = structuredClone(example);
  const first = analyze(copy);
  assert.deepEqual(copy, example);
  assert.deepEqual(analyze(JSON.parse(JSON.stringify(copy))), JSON.parse(JSON.stringify(first)));
});

test("A closing-time arrival differs from a timely arrival with no available slot", () => {
  const x = structuredClone(example);
  x.visitors = [
    { ...x.visitors[0], arrival: 49, duration: 30 },
    { ...x.visitors[1], arrival: 50 },
  ];
  const r = analyze(x);
  assert.match(r.unserved[0].reason, /start before closing/);
  assert.match(r.unserved[1].reason, /at or after closing/);
});

test("Firm closing loses the third textile visit unless Kim is available", () => {
  const r = analyze(example);
  assert.deepEqual(
    r.closingComparison.map((s) => [s.servedByClosing, s.lost]),
    [
      [2, 1],
      [3, 0],
    ],
  );
  assert.deepEqual(
    r.finishByClosing.filter((t) => t.ticket === "T03").map((t) => t.change),
    ["Lost", "Kept"],
  );
});
test("A short visit can use the time released by an overrun and finish on the boundary", () => {
  const x = structuredClone(example);
  x.volunteers[0].until = 65;
  x.visitors.push({ ticket: "T05", category: "Textiles", arrival: 40, duration: 10 });
  const r = analyze(x);
  const t = r.finishByClosing.find((t) => t.ticket === "T05");
  assert.deepEqual([t.change, t.start, t.finish, t.wait], ["Gained", 40, 50, 0]);
  assert.deepEqual([r.closingComparison[0].gained, r.closingComparison[0].lost], [1, 1]);
});
test("Replayed consultations fit the volunteer and room and respect earlier closing", () => {
  for (const closing of [1, 20, 39, 40, 59, 80]) {
    const r = analyze({ ...example, settings: [{ closing }] });
    for (const t of r.finishByClosing)
      if (t.volunteer) {
        const v = example.volunteers.find((v) => v.volunteer === t.volunteer);
        assert.ok(t.start >= t.arrival && t.finish <= Math.min(v.until, closing));
        assert.equal(t.finish - t.start, t.duration);
      }
    for (const row of r.closingComparison)
      assert.equal(row.previousServed + row.gained - row.lost, row.servedByClosing);
  }
});

test("More finished visits can still mean fewer consultation minutes", () => {
  const settings = [{ closing: 10 }];
  const volunteers = [{ volunteer: "A", categories: "X", from: 0, until: 20, extra: false }];
  const visitors = [20, 5, 5].map((duration, i) => ({
    ticket: "T" + i,
    category: "X",
    arrival: 0,
    duration,
  }));
  const r = analyze({ settings, volunteers, visitors });
  const row = r.closingComparison[0];
  assert.deepEqual(
    [
      row.previousServed,
      row.servedByClosing,
      row.previousMinutes,
      row.minutesPastClosing,
      row.firmMinutes,
      row.minuteChange,
    ],
    [1, 2, 20, 10, 10, -10],
  );
  assert.equal(analyze({ settings, volunteers: [], visitors }).closingComparison[0].firmMinutes, 0);
});
