function ok(test, message) {
  if (!test) throw new Error(message);
}
function label(value, field) {
  ok(
    typeof value === "string" &&
      value.trim() === value &&
      value.length > 0 &&
      value.length <= 120 &&
      !/[|\u0000-\u001f]/.test(value),
    field + " must be a nonblank label of at most 120 characters, without edge spaces or pipes",
  );
}
function whole(value, field, min = 0, max = 1000000) {
  ok(
    Number.isSafeInteger(value) && value >= min && value <= max,
    field + " must be a whole number between " + min + " and " + max,
  );
}
function rows(data, table, fields, max, min = 0) {
  ok(
    Array.isArray(data) && data.length >= min && data.length <= max,
    table + " requires " + min + " to " + max + " rows",
  );
  let seen = new Set();
  for (const line of data) {
    for (const name of fields) label(line[name], table + "." + name);
    const id = fields.map((f) => line[f]).join("|");
    ok(!seen.has(id), "Duplicate " + table + " key " + id);
    seen.add(id);
  }
}
function list(text, field, optional = false, max = 100) {
  if (optional && text === "") return [];
  ok(typeof text === "string" && text.length <= max * 124, field + " list is too long");
  const tokens = text.split("|").map((x) => x.trim());
  ok(tokens.length <= max, field + " allows " + max + " entries");
  for (const token of tokens) label(token, field);
  ok(new Set(tokens).size === tokens.length, "Duplicate entry in " + field);
  return tokens;
}
function single(data, name = "settings") {
  ok(Array.isArray(data) && data.length === 1, "Provide exactly one row in " + name);
  return data[0];
}
function bool(value, field) {
  ok(typeof value === "boolean", field + " must be true or false");
}

export const example = {
  settings: [{ closing: 50 }],
  volunteers: [
    { volunteer: "Val", categories: "Textiles|Bags", from: 0, until: 70, extra: false },
    { volunteer: "Kim", categories: "Textiles", from: 0, until: 60, extra: true },
  ],
  visitors: [
    { ticket: "T01", category: "Textiles", arrival: 0, duration: 20 },
    { ticket: "T02", category: "Textiles", arrival: 0, duration: 20 },
    { ticket: "T03", category: "Textiles", arrival: 0, duration: 20 },
    { ticket: "T04", category: "Ceramics", arrival: 15, duration: 10 },
  ],
};
export function analyze({ settings, volunteers, visitors }) {
  const { closing } = single(settings);
  whole(closing, "closing", 1);
  rows(volunteers, "volunteers", ["volunteer"], 250);
  rows(visitors, "visitors", ["ticket"], 1000, 1);
  const team = volunteers.map((v) => {
    bool(v.extra, "extra");
    whole(v.from, "from");
    whole(v.until, "until", v.from + 1);
    return { ...v, skills: new Set(list(v.categories, "categories")) };
  });
  for (const v of visitors) {
    label(v.category, "category");
    whole(v.arrival, "arrival");
    whole(v.duration, "duration", 1);
  }
  const tickets = [...visitors].sort((a, b) => a.arrival - b.arrival);
  function simulate(strict) {
    const queue = [],
      unserved = [],
      summary = [];
    for (const include of [false, true]) {
      const scenario = include ? "With proposed helpers" : "Existing team";
      const staff = team.filter((v) => include || !v.extra).map((v) => ({ ...v, next: v.from }));
      let served = 0,
        waiting = 0,
        overruns = 0;
      for (const ticket of tickets) {
        let helper,
          start = Infinity,
          matched = false;
        for (const v of staff) {
          if (!v.skills.has(ticket.category)) continue;
          matched = true;
          const time = Math.max(v.next, ticket.arrival);
          if (
            time < closing &&
            time + ticket.duration <= (strict ? Math.min(closing, v.until) : v.until) &&
            time < start
          ) {
            helper = v;
            start = time;
          }
        }
        if (!helper) {
          unserved.push({
            scenario,
            ...ticket,
            reason:
              ticket.arrival >= closing
                ? "Arrived at or after closing"
                : !matched
                  ? "No volunteer for category"
                  : strict
                    ? "No full consultation could finish by closing within a volunteer shift"
                    : "No full consultation could start before closing within a volunteer shift",
          });
          continue;
        }
        const finish = start + ticket.duration,
          wait = start - ticket.arrival;
        helper.next = finish;
        waiting += wait;
        served++;
        if (finish > closing) overruns++;
        queue.push({
          scenario,
          ...ticket,
          volunteer: helper.volunteer,
          start,
          wait,
          finish,
          overrun: Math.max(0, finish - closing),
        });
      }
      summary.push({
        scenario,
        served,
        unserved: tickets.length - served,
        meanWait: served ? Math.round((waiting * 100) / served) / 100 : "No visits",
        overruns,
      });
    }

    return { summary, queue, unserved };
  }
  const original = simulate(false),
    firm = simulate(true);
  const finishByClosing = [],
    closingComparison = [];
  for (const [i, s] of firm.summary.entries()) {
    const scenario = s.scenario;
    const records = (run) =>
      new Map(
        [...run.queue, ...run.unserved].filter((r) => r.scenario === scenario).map((r) => [r.ticket, r]),
      );
    const before = records(original),
      after = records(firm);
    let gained = 0,
      lost = 0,
      previousMinutes = 0,
      firmMinutes = 0,
      minutesPastClosing = 0;
    for (const t of tickets) {
      const old = before.get(t.ticket),
        next = after.get(t.ticket);
      const was = !!old.volunteer,
        now = !!next.volunteer;
      if (was) {
        previousMinutes += t.duration;
        minutesPastClosing += old.overrun;
      }
      if (now) firmMinutes += t.duration;
      if (was && !now) lost++;
      if (!was && now) gained++;
      finishByClosing.push({
        scenario,
        ticket: t.ticket,
        category: t.category,
        arrival: t.arrival,
        duration: t.duration,
        change:
          was && !now
            ? "Lost"
            : !was && now
              ? "Gained"
              : !now
                ? "Still unserved"
                : old.start !== next.start || old.volunteer !== next.volunteer
                  ? "Rescheduled"
                  : "Kept",
        previousVolunteer: old.volunteer ?? "",
        previousWait: old.wait ?? "",
        volunteer: next.volunteer ?? "",
        start: next.start ?? "",
        finish: next.finish ?? "",
        wait: next.wait ?? "",
        reason: next.reason ?? "",
      });
    }
    closingComparison.push({
      scenario,
      closing,
      previousServed: original.summary[i].served,
      servedByClosing: s.served,
      previousMinutes,
      minutesPastClosing,
      firmMinutes,
      minuteChange: firmMinutes - previousMinutes,
      gained,
      lost,
      unserved: s.unserved,
      meanWait: s.meanWait,
    });
  }
  return { ...original, closingComparison, finishByClosing };
}
