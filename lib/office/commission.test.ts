import assert from "node:assert/strict";
import test from "node:test";
import { applyApproval, buildMonthReport, insuranceCommission, marginal, presentReport } from "@/lib/office/commission";
import { personaById } from "@/lib/office/roles";
import { SOURCE_ROWS } from "@/lib/office/seed";

test("the spec example: Doron 6,576.27 and override 1,661.01", () => {
  const single = marginal(59_000, [
    { upTo: 50_000, rate: 0.13 },
    { upTo: 60_000, rate: 0.14 },
    { upTo: null, rate: 0.15 },
  ]);
  assert.equal(single.total, 6576.27);
  const override = marginal(47_200, [
    { upTo: 40_000, rate: 0.04 },
    { upTo: 55_000, rate: 0.05 },
    { upTo: null, rate: 0.06 },
  ]);
  assert.equal(override.total, 1661.01);

  const report = buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12");
  assert.equal(report.specPersonalMatch, true);
  assert.equal(report.specOverrideMatch, true);
  const shalev = report.lines.find((line) => line.rowId === "sh-shalev");
  assert.equal(shalev?.commission, 1200);
  assert.equal(shalev?.netExVat, 10000);
});

test("Doron rows before 1.12 do not get the new schedule", () => {
  const report = buildMonthReport(SOURCE_ROWS, "shemesh", "2026-11");
  assert.equal(report.lines.length, 1);
  assert.equal(report.lines[0].commission, 0);
  assert.equal(report.lines[0].countsInTotal, false);
  assert.equal(report.override?.baseGross, 0);
});

test("insurance multiplier, appointment and clawback stay on the Liba book", () => {
  assert.equal(insuranceCommission(1500), 2250);
  assert.equal(insuranceCommission(1501), 3002);
  assert.equal(insuranceCommission(3500), 7000);
  assert.equal(insuranceCommission(3501), 10503);
  const report = buildMonthReport(SOURCE_ROWS, "liba", "2026-12");
  assert.equal(report.override, null);
  assert.equal(report.lines.find((line) => line.rowId === "lb-shalev")?.commission, 4000);
  assert.equal(report.lines.find((line) => line.rowId === "lb-yoed")?.gap, -100);
  assert.equal(report.lines.find((line) => line.rowId === "lb-appoint")?.commission, 0);
  assert.equal(report.lines.find((line) => line.rowId === "lb-claw")?.countsInTotal, false);
  const counted = report.lines.filter((line) => line.countsInTotal).reduce((sum, line) => sum + line.commission, 0);
  assert.equal(report.personalTotal, counted);
  assert.equal(report.personalTotal, 17800);
  assert.equal(buildMonthReport(SOURCE_ROWS, "liba", "2026-12").personalTotal, report.personalTotal);
});

test("a rep presentation has no override and no other people's rows", () => {
  const report = presentReport(buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12"), personaById("shalev"));
  assert.equal(report.override, null);
  assert.equal(report.showOverride, false);
  assert.equal(report.lines.every((line) => line.repKey === "shalev"), true);
  assert.equal(JSON.stringify(report).includes("עמלת על"), false);
});

test("Doron sees his override total and not the reps' customers", () => {
  const report = presentReport(buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12"), personaById("doron"));
  assert.equal(report.override?.total, 1661.01);
  assert.equal(report.lines.every((line) => line.repKey === "doron"), true);
});

test("the month locks only after both Shai and Nadav approve", () => {
  const open = { shai: false, nadav: false, locked: false };
  const afterShai = applyApproval(open, "shai");
  assert.equal(afterShai.locked, false);
  const locked = applyApproval(afterShai, "nadav");
  assert.equal(locked.locked, true);
  assert.deepEqual(applyApproval(locked, "shai"), locked);
  assert.equal(presentReport(buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12"), personaById("reut")).canApprove, false);
  assert.equal(presentReport(buildMonthReport(SOURCE_ROWS, "shemesh", "2026-12"), personaById("shai")).canApprove, true);
});
