import assert from "node:assert/strict";
import { test } from "node:test";
import { classWindow, countsAsPresent, joinPhase, parseClock, parseDuration } from "@/lib/class-time";

test("reads clock times, and only clear ones", () => {
  assert.deepEqual(["8:30 PM", "8.30pm", "8 pm", "12:00 AM", "12:15 p.m.", "20:30", "9:00 PM PKT"].map(parseClock), [1230, 1230, 1200, 0, 735, 1230, 1260]);
  assert.deepEqual(["After Isha", "8:30", "8", "25:00", "13:00 PM", "8:75 PM", ""].map(parseClock), Array(7).fill(null));
});

test("reads durations", () => {
  assert.deepEqual(["60 min", "1 hour", "1.5 hours", "1h 30m", "90", "?"].map(parseDuration), [60, 60, 90, 90, 90, 60]);
});

test("opens 10 minutes before the class time in Pakistan, counts attendance until the end, closes later", () => {
  const w = classWindow("2027-01-01", "8:30 PM", "60 min")!;
  const at = (t: string) => Date.parse(`2027-01-01T${t}:00Z`);
  assert.equal(w.opensAt, at("15:20"));
  assert.deepEqual(["15:19", "15:20", "16:29", "16:30", "16:59", "17:00"].map((t) => [joinPhase(w, at(t)), countsAsPresent(w, at(t))]), [
    ["early", false], ["open", true], ["open", true], ["open", false], ["open", false], ["over", false],
  ]);
  assert.equal(joinPhase(null, 0), "open");
  assert.equal(countsAsPresent(null, 0), false);
});
