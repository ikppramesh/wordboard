// Boundary tests for the 6:00 PM IST day change. Run: node --test scripts/course.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { courseDateAt, courseIndexAt, dayStartMs, nextChangeAt } from "../lib/course.ts";

const START = "2026-12-05";
const ist = (s: string) => Date.parse(s + "+05:30"); // a wall-clock time in India

test("6:00 PM IST is 12:30 UTC", () => {
  assert.equal(dayStartMs("2026-12-05"), Date.parse("2026-12-05T12:30:00Z"));
});

test("right now (5 Dec, 21:51 IST) is still Day 1", () => {
  assert.equal(courseDateAt(ist("2026-12-05T21:51:00"), START), "2026-12-05");
});

test("Day 1 is shown until 17:59:59.999 IST on 6 Dec, then Day 2 starts at 18:00", () => {
  assert.equal(courseDateAt(ist("2026-12-06T17:59:59.999"), START), "2026-12-05");
  assert.equal(courseDateAt(ist("2026-12-06T18:00:00"), START), "2026-12-06");
  assert.equal(courseIndexAt(ist("2026-12-06T17:59:59.999"), START), 0);
  assert.equal(courseIndexAt(ist("2026-12-06T18:00:00"), START), 1);
});

test("Day 1 starts at 18:00 IST on 5 Dec; before that Day 1 is still shown (course not yet started)", () => {
  assert.equal(courseDateAt(ist("2026-12-05T17:59:59.999"), START), "2026-12-05");
  assert.equal(courseDateAt(ist("2026-12-05T18:00:00"), START), "2026-12-05");
  assert.equal(courseDateAt(ist("2026-12-01T09:00:00"), START), "2026-12-05");
});

test("each day lasts exactly 24 hours, from 6 PM to 6 PM", () => {
  for (let d = 0; d < 3; d++) {
    const start = dayStartMs(addDays(START, d));
    assert.equal(courseDateAt(start - 1, START), addDays(START, d - 1 < 0 ? 0 : d - 1));
    assert.equal(courseDateAt(start, START), addDays(START, d));
    assert.equal(courseDateAt(start + 86_400_000 - 1, START), addDays(START, d));
    assert.equal(courseDateAt(start + 86_400_000, START), addDays(START, d + 1));
  }
});

test("the next change is the next 6 PM IST, and exactly at 6 PM it moves on", () => {
  assert.equal(nextChangeAt(ist("2026-12-05T17:59:59")), ist("2026-12-05T18:00:00"));
  assert.equal(nextChangeAt(ist("2026-12-05T18:00:00")), ist("2026-12-06T18:00:00"));
  assert.equal(nextChangeAt(ist("2026-12-05T21:51:00")), ist("2026-12-06T18:00:00"));
});

test("the course ends after 366 days", () => {
  // Day 366 is index 365; the day after is index 366 (no word then).
  assert.equal(courseIndexAt(dayStartMs(addDays(START, 365)), START), 365);
});

function addDays(d: string, n: number) {
  const t = new Date(d + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
