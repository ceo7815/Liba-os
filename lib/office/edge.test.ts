import assert from "node:assert/strict";
import test from "node:test";
import { buildMonthReport, marginal, presentReport } from "@/lib/office/commission";
import { PERSONAS } from "@/lib/office/roles";
import { SOURCE_ROWS } from "@/lib/office/seed";
import type { SourceRow } from "@/lib/office/types";

const DORON = [
  { upTo: 50_000, rate: 0.13 },
  { upTo: 60_000, rate: 0.14 },
  { upTo: null, rate: 0.15 },
];

const OVERRIDE = [
  { upTo: 40_000, rate: 0.04 },
  { upTo: 55_000, rate: 0.05 },
  { upTo: null, rate: 0.06 },
];

test("tier edges and a single crossing deal match the split deals", () => {
  assert.equal(marginal(0, DORON).total, 0);
  assert.equal(marginal(-100, DORON).total, 0);
  assert.equal(marginal(50_000, DORON).slices.length, 1);
  assert.equal(marginal(50_000, DORON).total, 5508.47);
  assert.equal(marginal(60_000, DORON).total, 6694.91);
  assert.equal(marginal(40_000, OVERRIDE).total, 1355.93);
  assert.equal(marginal(55_000, OVERRIDE).total, 1991.52);
  assert.equal(marginal(59_000, DORON).total, 6576.27);

  const one: SourceRow = {
    ...SOURCE_ROWS.find((row) => row.id === "sh-doron-a")!,
    id: "one",
    grossInclVat: 59_000,
    excelCommission: null,
  };
  const report = buildMonthReport([one], "shemesh", "2026-12");
  assert.equal(report.lines[0].commission, 6576.27);
  assert.equal(report.lines[0].slices.length, 2);
});

test("books stay apart and an approved clawback still is not deducted", () => {
  const liba = buildMonthReport(SOURCE_ROWS, "liba", "2026-12");
  assert.equal(liba.lines.some((line) => line.rowId.startsWith("sh-")), false);
  assert.equal(liba.override, null);
  const empty = buildMonthReport([], "liba", "2026-11");
  assert.equal(empty.lines.length, 0);
  assert.equal(empty.personalTotal, 0);

  const claw = SOURCE_ROWS.find((row) => row.id === "lb-claw")!;
  const approved = buildMonthReport([{ ...claw, clawbackApproved: true }], "liba", "2026-12");
  assert.equal(approved.lines[0].commission, 0);
  assert.equal(approved.lines[0].countsInTotal, false);
  assert.match(approved.lines[0].reason, /אושר/);
});

test("every persona sees only the commission rows the spec allows", () => {
  const full = buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12");
  for (const persona of PERSONAS) {
    const view = presentReport(full, persona);
    if (persona.role === "rep") {
      assert.equal(view.showOverride, false);
      assert.equal(view.override, null);
      assert.equal(view.canApprove, false);
      assert.equal(view.lines.every((line) => line.repKey === persona.repKey), true);
      assert.equal(JSON.stringify(view).includes("עמלת על"), false);
    }
    if (persona.id === "doron") {
      assert.equal(view.override?.total, 1661.01);
      assert.equal(view.lines.every((line) => line.repKey === "doron"), true);
      assert.equal(view.canApprove, false);
    }
    if (persona.id === "reut") {
      assert.equal(view.showOverride, true);
      assert.equal(view.canApprove, false);
      assert.equal(view.lines.length, full.lines.length);
    }
    if (persona.id === "shai" || persona.id === "nadav") {
      assert.equal(view.canApprove, true);
      assert.equal(view.override?.total, 1661.01);
    }
  }
});
