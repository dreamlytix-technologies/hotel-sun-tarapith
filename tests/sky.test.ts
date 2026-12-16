import test from "node:test";
import assert from "node:assert/strict";
import { addDays, eachNight, isDate, istDate, nightsBetween } from "../src/lib/dates.ts";
import { clock, fromTarapith, newMoonDates, sunAltitude, sunTimes } from "../src/lib/sky.ts";

test("dates are calendar days in IST", () => {
  assert.equal(istDate(new Date("2026-12-14T19:00:00Z")), "2026-12-15");
  assert.equal(isDate("2027-02-29"), false);
  assert.equal(isDate("2028-02-29"), true);
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(nightsBetween("2026-12-30", "2027-01-02"), 3);
  assert.deepEqual(eachNight("2026-12-31", "2027-01-02"), ["2026-12-31", "2027-01-01"]);
});

test("sunrise and sunset are right for Tarapith", () => {
  const dec = sunTimes("2026-12-21"), jun = sunTimes("2026-06-21");
  assert.ok(Math.abs(dec.rise - 6.28) < 0.12, clock(dec.rise));
  assert.ok(Math.abs(dec.set - 16.95) < 0.12, clock(dec.set));
  assert.ok(Math.abs(jun.rise - 4.87) < 0.12, clock(jun.rise));
  assert.ok(Math.abs(jun.set - 18.43) < 0.12, clock(jun.set));
  assert.ok(Math.abs(sunAltitude("2026-12-21", dec.rise) + 0.83) < 0.3);
  assert.ok(sunAltitude("2026-06-21", 11.7) > 88);
});

test("new moons match published dates (IST)", () => {
  // Published: 2024-04-08 18:21 UTC, 2024-10-02 18:49 UTC, 2025-08-23 06:06 UTC, 2026-08-12 17:37 UTC
  assert.deepEqual(newMoonDates("2024-04-01", 20), ["2024-04-08"]);
  assert.deepEqual(newMoonDates("2024-09-25", 20), ["2024-10-03"]);
  assert.deepEqual(newMoonDates("2025-08-15", 20), ["2025-08-23"]);
  assert.deepEqual(newMoonDates("2026-08-05", 20), ["2026-08-12"]);
  assert.equal(newMoonDates("2027-01-01", 365).length, 13); // 2027 has two in August
});

test("distance and bearing", () => {
  const rampurhat = fromTarapith(24.17916667, 87.78194444);
  assert.ok(Math.abs(rampurhat.km - 7.9) < 0.2);
  assert.ok(rampurhat.bearing > 340 && rampurhat.bearing < 350);
});
