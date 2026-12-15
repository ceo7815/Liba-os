import assert from "node:assert/strict";
import test from "node:test";
import { comparisonHtml } from "@/lib/office/comparison-doc";
import { checksFor } from "@/lib/office/completeness";
import { costFromPayrollRow, SAMPLE_PAYROLL_ROWS } from "@/lib/office/employer-cost";
import { holidayOn, HOLIDAY_APPROVAL, isBlockedDay } from "@/lib/office/holidays";
import { meckano } from "@/lib/office/meckano";
import { queueAction, DEMO_NOW_MINUTES, QUEUE } from "@/lib/office/dialer";
import { demoExtras, formIssues, priceAfter } from "@/lib/office/sale-form";
import { sendDecision, TOUCHPOINTS } from "@/lib/office/touchpoints";
import { personaById } from "@/lib/office/roles";
import { weeklyHtml } from "@/lib/office/weekly";

const base = {
  saleDate: "2026-12-08",
  startDate: "2027-01-01",
  portfolioManager: "רעות",
  leadSource: "פייסבוק",
  sellerName: "שלו",
  insurer: "migdal" as const,
  agentNumber: "1001",
  primaryName: "לקוח לדוגמה",
  primaryId: "010041234",
  dob: "1991-06-15",
  sex: "male" as const,
  smoker: false,
  occupationId: "office",
  heightCm: "180",
  weightKg: "80",
  mobile: "052-1234567",
  email: "demo@example.invalid",
  address: "רחוב הדוגמה 1",
  marital: "נשוי",
  healthFund: "כללית",
  shaban: "מושלם",
  product: "life" as const,
  sum: "1000000",
  oldMonthly: "180",
  cancelling: false,
  appointing: false,
  paymentMethod: "card" as const,
  cardLast4: "1111",
  cardValid: true,
  accountLast4: "",
  selectedQuoteId: "life-migdal",
  selectedPremium: 54,
  healthAnswers: ["no", "no", "no", "no", "no"] as Array<"no">,
  decision: "פוליסה חדשה",
};

test("the paper form accepts the demo rows and rejects a bad child, benefit split, and missing cancel", () => {
  const extras = demoExtras();
  assert.equal(formIssues(extras).length, 0);
  assert.equal(priceAfter("60", "10"), 54);
  const tooMany = formIssues({
    ...extras,
    insureds: Array.from({ length: 6 }, () => ({ ...extras.insureds[1] })),
  });
  assert.ok(tooMany.some((issue) => issue.id === "child-cap"));
  const benefits = formIssues({ ...extras, beneficiaries: [{ name: "א", relation: "ילד", percent: "40" }] });
  assert.ok(benefits.some((issue) => issue.id === "benefit-sum"));
  const cancelled = formIssues({
    ...extras,
    oldCovers: [{ ...extras.oldCovers[0], cancel: true }],
    cancels: [],
  });
  assert.ok(cancelled.some((issue) => issue.id.startsWith("cancel-link")));
  const ready = checksFor({ ...base, extras });
  assert.equal(ready.every((check) => check.ok), true);
});

test("holidays and Shabbat block dialing and messages, and are still pending approval", () => {
  const pesach = holidayOn("2026-04-02");
  assert.ok(pesach);
  assert.equal(pesach?.approval, HOLIDAY_APPROVAL);
  assert.equal(queueAction(QUEUE[0], DEMO_NOW_MINUTES, "2026-04-02").action, "closed_hours");
  assert.equal(queueAction(QUEUE[0], DEMO_NOW_MINUTES, "2026-12-08").action, "dial");
  assert.equal(isBlockedDay("2026-12-12").blocked, true);
  assert.equal(holidayOn("2026-12-10")?.name, "חג הבנות");
  assert.equal(isBlockedDay("2026-12-10").blocked, true);
  assert.equal(holidayOn("2026-12-08"), null);
  const item = { ...TOUCHPOINTS[0], on: "2026-04-02" };
  assert.equal(sendDecision(item, personaById("shai")).ok, false);
});

test("weekly html and employer cost never invent national insurance", () => {
  const html = weeklyHtml();
  assert.match(html, /לא שולחת/);
  assert.doesNotMatch(html, /mailto:/);
  const line = costFromPayrollRow(SAMPLE_PAYROLL_ROWS[0]);
  assert.equal(line.nationalInsurance, null);
  assert.ok(line.unexplained !== 0);
  assert.match(line.flags.join(" "), /ביטוח לאומי/);
  assert.equal(meckano.attendance("shalev").source, "meckano-mock");
});

test("the comparison document is a local preview", () => {
  const html = comparisonHtml({ ...base, extras: demoExtras() });
  assert.match(html, /אין קובץ דוגמה של הדס/);
  assert.match(html, /מגדל/);
  assert.doesNotMatch(html, /mailto:/);
});
