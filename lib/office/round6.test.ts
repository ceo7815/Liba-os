import assert from "node:assert/strict";
import test from "node:test";
import { marketQuotes } from "@/lib/office/pricing";
import { redemptionActions, redemptionChecks } from "@/lib/office/redemptions";
import { demoExtras, formIssues } from "@/lib/office/sale-form";
import { missingTariffLines, NEEDS_TARIFF, observedBook } from "@/lib/office/tariff";

const quoteInput = {
  age: 35,
  sex: "male" as const,
  smoker: false,
  occupationId: "office",
  product: "life" as const,
  sum: 1_000_000,
  specialDiscount: 0,
  specialApprover: "",
  specialUntil: "",
};

test("sale pages keep one row per product and the cancellation cross-check", () => {
  const extras = demoExtras();
  assert.equal(formIssues(extras).length, 0);
  assert.deepEqual(extras.newCovers.map((row) => row.kind), ["בריאות", "תאונות", "סיעוד", "אחר"]);
  assert.equal(extras.critical.length, 2);
  assert.equal(extras.risk.length, 3);
  assert.equal(extras.risk[0].magen, true);
  assert.equal(extras.oldCovers[0].exclusions, "אין");
  const mismatch = formIssues({
    ...extras,
    critical: [{ ...extras.critical[0], discountPct: "15" }, extras.critical[1]],
  });
  assert.ok(mismatch.some((issue) => issue.id === "critical-price-0"));
  const bare = formIssues({
    ...extras,
    cancelWithoutSimilar: true,
    sellerApproved: false,
    customerApproved: false,
  });
  assert.ok(bare.some((issue) => issue.id === "cancel-without"));
});

test("the tariff keeps observed life cells and does not invent the rest", () => {
  const book = observedBook();
  const life = book.rows.filter((row) => row.family === "life");
  assert.equal(life.length, 8);
  assert.equal(life.find((row) => row.companyId === "migdal")?.cells.age35Nonsmoker, 60);
  const critical = book.rows.find((row) => row.product === "בשביל החוסן");
  assert.equal(critical?.cells.age35Nonsmoker, null);
  assert.ok(missingTariffLines(book).some((line) => line.includes("בשביל החוסן")));
  const exact = marketQuotes(quoteInput, []);
  assert.equal(exact.find((quote) => quote.companyId === "migdal")?.missing, false);
  const gap = marketQuotes({ ...quoteInput, age: 40 }, []);
  assert.ok(gap.every((quote) => quote.missing && quote.base === 0));
  assert.equal(gap[0].note, NEEDS_TARIFF);
  const female = marketQuotes({ ...quoteInput, sex: "female" }, []);
  assert.ok(female.every((quote) => quote.missing));
});

test("a Shemesh redemption has six actions and seven employers on each", () => {
  const actions = redemptionActions({ insurer: "מגדל", product: "קופת גמל" });
  assert.equal(actions.length, 6);
  assert.ok(actions.every((action) => action.employers.length === 7 && action.funds.length === 4));
  const checks = redemptionChecks({
    date: "2026-12-08",
    repName: "דורון שושני",
    firstName: "לקוח",
    lastName: "לדוגמה",
    idNumber: "010041234",
    dob: "1984-02-02",
    mobile: "052-1234567",
    email: "demo@example.invalid",
    city: "חיפה",
    totalAmount: "40000",
    fundKind: "גמל להשקעה",
    fundNumber: "100200",
    insurer: "מגדל",
    idFront: true,
    idBack: true,
    bankProof: true,
    feeAgreement: true,
    taxNeeded: false,
    taxForm: false,
    bituahDebt: "no",
    bituahSequence: "no",
    notes: "",
    actions,
  });
  assert.equal(checks.every((check) => check.ok), true);
});
