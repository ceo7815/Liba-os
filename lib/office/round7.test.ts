import assert from "node:assert/strict";
import test from "node:test";
import { applyApproval, buildMonthReport, presentReport } from "@/lib/office/commission";
import { agorot } from "@/lib/office/money";
import { personaById } from "@/lib/office/roles";
import { balanceBucket, balanceDue, isOpenBalance, SOURCE_ROWS, BALANCES } from "@/lib/office/seed";
import { canSeePackages, forEntity, visibleBalances, visibleFees } from "@/lib/office/visibility";
import type { SourceRow } from "@/lib/office/types";

const shalev = personaById("shalev");
const yoed = personaById("yoed");
const doron = personaById("doron");

test("a rep never receives override, another rep, or the other book", () => {
  for (const persona of [shalev, yoed]) {
    for (const entity of ["liba", "shemesh"] as const) {
      const view = presentReport(buildMonthReport(SOURCE_ROWS, entity, "2026-12"), persona);
      assert.equal(view.showOverride, false);
      assert.equal(view.override, null);
      assert.equal(view.companyCost, 0);
      assert.equal(view.lines.every((line) => line.repKey === persona.repKey), true);
      assert.equal(JSON.stringify(view).includes("1661"), false);
      assert.equal(JSON.stringify(view).includes("עמלת על"), false);
    }
    const libaIds = new Set(presentReport(buildMonthReport(SOURCE_ROWS, "liba", "2026-12"), persona).lines.map((line) => line.rowId));
    const shemeshIds = new Set(presentReport(buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12"), persona).lines.map((line) => line.rowId));
    for (const id of libaIds) assert.equal(shemeshIds.has(id), false);
  }

  const doronView = presentReport(buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12"), doron);
  assert.equal(doronView.lines.every((line) => line.repKey === "doron"), true);
  assert.equal(doronView.lines.some((line) => line.customer.includes("צפניה") || line.idLast4 === "1234"), false);
  assert.equal(doronView.override?.total, 1661.01);

  const shalevLiba = visibleBalances(shalev, "liba").map((row) => row.id);
  assert.deepEqual(shalevLiba.every((id) => BALANCES.find((row) => row.id === id)?.entity === "liba"), true);
  assert.equal(visibleBalances(shalev, "liba").some((row) => row.repKey !== "shalev"), false);
  assert.equal(visibleBalances(shalev, "shemesh").some((row) => row.entity === "liba"), false);
  assert.equal(visibleBalances(shalev, "shemesh").some((row) => row.repKey === "yoed"), false);

  assert.equal(canSeePackages(shalev), false);
  assert.equal(canSeePackages(doron), false);
  assert.equal(canSeePackages(personaById("reut")), true);
  assert.equal(visibleFees(shalev, "liba").some((fee) => fee.repKey !== "shalev" || fee.entity !== "liba"), false);
  assert.equal(visibleFees(doron, "shemesh").every((fee) => fee.repKey === "doron"), true);
});

test("tiers ignore a non-positive collection and a lock does not reopen", () => {
  assert.equal(agorot(Number.NaN), 0);
  const base = SOURCE_ROWS.find((row) => row.id === "sh-shalev")!;
  const bad: SourceRow = { ...base, id: "bad", grossInclVat: -100, excelCommission: null };
  const report = buildMonthReport([bad], "shemesh", "2026-12");
  assert.equal(report.lines[0].commission, 0);
  assert.equal(report.lines[0].countsInTotal, false);
  assert.equal(report.personalTotal, 0);

  const locked = applyApproval(applyApproval({ shai: false, nadav: false, locked: false }, "shai"), "nadav");
  assert.equal(locked.locked, true);
  assert.deepEqual(applyApproval(locked, "shai"), locked);
  assert.equal(balanceBucket("2026-09-09"), "within");
  assert.equal(balanceBucket("2026-09-08"), "over");
  const marked = BALANCES.find((row) => row.id === "b4")!;
  assert.equal(isOpenBalance(marked), true);
  assert.equal(balanceBucket(marked.openedOn), "over");
  const over = visibleBalances(personaById("shai"), "liba").filter(
    (row) => isOpenBalance(row) && balanceBucket(row.openedOn) === "over",
  );
  const dues = over.map(balanceDue);
  assert.deepEqual(dues, [400, 6600]);
  assert.equal(dues.reduce((sum, due) => sum + due, 0), 7000);
  assert.equal(forEntity(BALANCES, "liba").some((row) => row.entity === "shemesh"), false);
});
