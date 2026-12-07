// Boundary tests for the 6:00 AM IST day change. Run: node --test scripts/course.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { courseDateAt, courseIndexAt, dayStartMs, nextChangeAt } from "../lib/course.ts";

const START = "2026-12-05";
const ist = (s: string) => Date.parse(s + "+05:30"); // a wall-clock time in India

test("6:00 AM IST is 00:30 UTC", () => {
  assert.equal(dayStartMs("2026-12-05"), Date.parse("2026-12-05T00:30:00Z"));
});

test("right now (5 Dec, 21:51 IST) is Day 1", () => {
  assert.equal(courseDateAt(ist("2026-12-05T21:51:00"), START), "2026-12-05");
});

test("Day 1 is shown until 05:59:59.999 IST on 6 Dec, then Day 2 starts at 06:00", () => {
  assert.equal(courseDateAt(ist("2026-12-06T05:59:59.999"), START), "2026-12-05");
  assert.equal(courseDateAt(ist("2026-12-06T06:00:00"), START), "2026-12-06");
  assert.equal(courseIndexAt(ist("2026-12-06T05:59:59.999"), START), 0);
  assert.equal(courseIndexAt(ist("2026-12-06T06:00:00"), START), 1);
});

test("7 Dec 2026: before 6 AM shows the 6 Dec word, from 6 AM shows the 7 Dec word", () => {
  assert.equal(courseDateAt(ist("2026-12-07T05:59:59"), START), "2026-12-06");
  assert.equal(courseDateAt(ist("2026-12-07T06:00:00"), START), "2026-12-07");
  assert.equal(courseDateAt(ist("2026-12-07T18:30:00"), START), "2026-12-07"); // the old 6 PM is no longer a change
});

test("Day 1 starts at 06:00 IST on 5 Dec; before that Day 1 is still shown (course not yet started)", () => {
  assert.equal(courseDateAt(ist("2026-12-05T05:59:59.999"), START), "2026-12-05");
  assert.equal(courseDateAt(ist("2026-12-05T06:00:00"), START), "2026-12-05");
  assert.equal(courseDateAt(ist("2026-12-01T09:00:00"), START), "2026-12-05");
});

test("each day lasts exactly 24 hours, from 6 AM to 6 AM", () => {
  for (let d = 0; d < 3; d++) {
    const start = dayStartMs(addDays(START, d));
    assert.equal(courseDateAt(start - 1, START), addDays(START, d - 1 < 0 ? 0 : d - 1));
    assert.equal(courseDateAt(start, START), addDays(START, d));
    assert.equal(courseDateAt(start + 86_400_000 - 1, START), addDays(START, d));
    assert.equal(courseDateAt(start + 86_400_000, START), addDays(START, d + 1));
  }
});

test("the day number never goes back and never skips: it rises by exactly one per 24 hours", () => {
  const from = dayStartMs(START) - 2 * 86_400_000;
  let prev = courseIndexAt(from, START);
  for (let t = from; t < from + 5 * 86_400_000; t += 15 * 60_000) {
    const idx = courseIndexAt(t, START);
    assert.ok(idx === prev || idx === prev + 1, `index jumped from ${prev} to ${idx} at ${new Date(t).toISOString()}`);
    prev = idx;
  }
});

test("the next change is the next 6 AM IST, and exactly at 6 AM it moves on", () => {
  assert.equal(nextChangeAt(ist("2026-12-05T05:59:59")), ist("2026-12-05T06:00:00"));
  assert.equal(nextChangeAt(ist("2026-12-05T06:00:00")), ist("2026-12-06T06:00:00"));
  assert.equal(nextChangeAt(ist("2026-12-05T21:51:00")), ist("2026-12-06T06:00:00"));
  assert.equal(nextChangeAt(ist("2026-12-07T05:00:00")), ist("2026-12-07T06:00:00"));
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
