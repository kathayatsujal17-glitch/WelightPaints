const test = require("node:test");
const assert = require("node:assert/strict");
const sale = require("../assets/christmas.js");

test("Christmas deadline is midnight starting December 24 in Toronto", () => {
  assert.equal(sale.END_DATE, "2026-12-24T00:00:00-05:00");
  assert.equal(Date.parse(sale.END_DATE), Date.parse("2026-12-24T05:00:00Z"));
  assert.deepEqual(sale.getCountdown("2026-12-23T00:00:00-05:00"), { days: 1, hours: 0, minutes: 0, seconds: 0 });
  assert.deepEqual(sale.getCountdown("2026-12-23T22:58:57-05:00"), { days: 0, hours: 1, minutes: 1, seconds: 3 });
});

test("Countdown expires once, never goes negative, and never advances the year", () => {
  assert.equal(sale.isActive("2026-12-23T23:59:59-05:00"), true);
  for (const now of ["2026-12-24T00:00:00-05:00", "2026-12-25T12:00:00-05:00", "2027-12-01T00:00:00-05:00"]) {
    assert.equal(sale.isActive(now), false);
    assert.deepEqual(sale.getCountdown(now), { days: 0, hours: 0, minutes: 0, seconds: 0 });
  }
});
