import assert from "node:assert/strict";
import test from "node:test";
import { applyApproval, withdrawApproval } from "@/lib/office/commission";
import { weeklyHtml } from "@/lib/office/weekly";
import { collectedInMonth, managerBooked, monthCollection } from "@/lib/office/tieout";

test("home, commissions, balances and the Sunday report share one collection", () => {
  for (const entity of ["liba", "shemesh"] as const) {
    const booked = monthCollection(entity);
    assert.equal(booked, collectedInMonth(entity));
    assert.equal(booked, managerBooked(entity));
    assert.ok(booked > 0);
  }
  assert.equal(monthCollection("liba"), 7200);
  assert.equal(monthCollection("shemesh"), 106200);
  const html = weeklyHtml();
  assert.match(html, /7,200/);
  assert.match(html, /106,200/);
  assert.doesNotMatch(html, /mailto:/);
});

test("an approval can be withdrawn until the month locks", () => {
  const one = applyApproval({ shai: false, nadav: false, locked: false }, "shai");
  assert.equal(one.shai, true);
  assert.equal(one.locked, false);
  const back = withdrawApproval(one, "shai");
  assert.equal(back.shai, false);
  const locked = applyApproval(applyApproval({ shai: false, nadav: false, locked: false }, "shai"), "nadav");
  assert.equal(locked.locked, true);
  assert.deepEqual(withdrawApproval(locked, "shai"), locked);
});
