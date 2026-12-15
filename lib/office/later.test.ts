import assert from "node:assert/strict";
import test from "node:test";
import { coveragePortfolio } from "@/lib/office/coverage";
import { coachProvider, mockCoach } from "@/lib/office/coach";
import {
  afterAttempt,
  breakAlert,
  DEMO_NOW_MINUTES,
  queueAction,
  QUEUE,
  visiblePresence,
  visibleQueue,
  PRESENCE,
} from "@/lib/office/dialer";
import { personaById, visibleRepKeys } from "@/lib/office/roles";
import { approvePackage, PACKAGES, preparePackage } from "@/lib/office/sumit";
import { isShabbat, sendDecision, TOUCHPOINTS } from "@/lib/office/touchpoints";

test("the dialer respects hours, three attempts, and the two-hour gap", () => {
  const ready = QUEUE[0];
  assert.equal(queueAction(ready, DEMO_NOW_MINUTES).action, "dial");
  assert.equal(queueAction(ready, 19 * 60).action, "closed_hours");
  assert.equal(queueAction(QUEUE[1], DEMO_NOW_MINUTES).action, "wait");
  assert.equal(queueAction(QUEUE[2], DEMO_NOW_MINUTES).action, "done");
  const next = afterAttempt(ready, "no_answer", DEMO_NOW_MINUTES);
  assert.equal(next.attemptsToday, 1);
  assert.equal(next.nextAtMinutes, DEMO_NOW_MINUTES + 120);
  assert.equal(breakAlert(80), false);
  assert.equal(breakAlert(81), true);
  assert.deepEqual(visibleRepKeys(personaById("doron")), ["doron", "shalev", "yoed"]);
  assert.deepEqual(visibleRepKeys(personaById("shalev")), ["shalev"]);
  assert.equal(visibleQueue(QUEUE, personaById("shalev"), "liba").every((item) => item.repKey === "shalev"), true);
  assert.equal(visiblePresence(PRESENCE, personaById("yoed")).length, 1);
});

test("outbound touchpoints stay with Shai and stop on Saturday", () => {
  assert.equal(isShabbat("2026-12-12"), true);
  assert.equal(isShabbat("2026-12-08"), false);
  const saturday = TOUCHPOINTS.find((item) => item.id === "t3")!;
  assert.equal(sendDecision(saturday, personaById("shai")).ok, false);
  const draft = TOUCHPOINTS.find((item) => item.id === "t1")!;
  assert.equal(sendDecision(draft, personaById("shai")).ok, true);
  assert.equal(sendDecision(draft, personaById("nadav")).ok, false);
  assert.equal(sendDecision(draft, personaById("shalev")).ok, false);
  const holidayTouch = TOUCHPOINTS.find((item) => item.id === "t5")!;
  assert.match(sendDecision(holidayTouch, personaById("shai")).reason, /חג הבנות/);
  assert.match(sendDecision({ ...holidayTouch, on: "2026-12-09" }, personaById("shai")).reason, /הסכמה/);
});

test("coverage, coach, and SUMIT stay local", () => {
  const book = coveragePortfolio(true);
  assert.equal(book.policies.length, 4);
  assert.equal(book.duplicates.length, 1);
  assert.equal(coveragePortfolio(false).policies.length, 0);
  const note = mockCoach.advise({ customerLast4: "1234", moment: "during" });
  assert.match(note.body, /אומדן/);
  assert.equal(coachProvider("missing"), null);
  const pkg = approvePackage(approvePackage(PACKAGES[0], "shai"), "nadav");
  assert.equal(pkg.status, "approved");
  assert.equal(preparePackage(pkg).status, "ready");
  assert.equal(preparePackage(PACKAGES[0]).status, "draft");
});
