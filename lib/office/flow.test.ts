import assert from "node:assert/strict";
import test from "node:test";
import { checksFor, healthLight } from "@/lib/office/completeness";
import { documentKit } from "@/lib/office/documents";
import { isIsraeliId, retainCardLast4 } from "@/lib/office/mask";
import { marketQuotes, recommend } from "@/lib/office/pricing";
import { redemptionChecks } from "@/lib/office/redemptions";
import type { SaleDraft } from "@/lib/office/completeness";

const draft: SaleDraft = {
  saleDate: "2026-12-08",
  startDate: "2027-01-01",
  portfolioManager: "רעות",
  leadSource: "פייסבוק",
  sellerName: "שלו צפניה",
  insurer: "migdal",
  agentNumber: "1001",
  primaryName: "לקוח לדוגמה",
  primaryId: "010041234",
  dob: "1991-06-15",
  sex: "male",
  smoker: false,
  occupationId: "office",
  heightCm: "180",
  weightKg: "80",
  mobile: "052-1234567",
  email: "demo@example.invalid",
  address: "רחוב הדוגמה 1, תל אביב",
  marital: "נשוי",
  healthFund: "כללית",
  shaban: "מושלם",
  product: "life",
  sum: "1000000",
  oldMonthly: "180",
  cancelling: false,
  appointing: false,
  paymentMethod: "card",
  cardLast4: "1111",
  cardValid: true,
  accountLast4: "",
  selectedQuoteId: "life-migdal",
  selectedPremium: 54,
  healthAnswers: ["no", "no", "no", "no", "no"],
  decision: "פוליסה חדשה לכיסוי הפער",
};

test("a complete demo sale passes and a missing phone blocks the kit", () => {
  assert.equal(isIsraeliId("010041234"), true);
  assert.equal(retainCardLast4("4111111111111111").last4, "1111");
  const ready = checksFor(draft);
  assert.equal(ready.every((check) => check.ok), true);
  const blocked = checksFor({ ...draft, mobile: "123", email: "" });
  assert.equal(blocked.find((check) => check.id === "mobile")?.ok, false);
  assert.equal(healthLight(["yes", "no", "no", "no", "no"]), "yellow");
  assert.equal(healthLight(["no", "no", "yes", "no", "no"]), "red");
});

test("the document kit never includes a health declaration", () => {
  const docs = documentKit({ companyId: "migdal", product: "life", cancelling: true, appointing: false });
  const health = docs.find((doc) => doc.id === "health-declaration");
  assert.equal(health?.included, false);
  assert.equal(docs.some((doc) => doc.id === "cancel" && doc.included), true);
});

test("observed male age 35 nonsmoker ranks Migdal after the demo discount", () => {
  const quotes = marketQuotes(
    {
      age: 35,
      sex: "male",
      smoker: false,
      occupationId: "office",
      product: "life",
      sum: 1_000_000,
      specialDiscount: 0,
      specialApprover: "",
      specialUntil: "",
    },
    ["shlomo"],
  );
  const migdal = quotes.find((quote) => quote.companyId === "migdal");
  assert.equal(migdal?.base, 60);
  assert.equal(migdal?.finalMonthly, 54);
  assert.equal(migdal?.estimate, false);
  const pick = recommend(quotes);
  assert.equal(pick.forCustomer?.companyId, "migdal");
  assert.equal(quotes.find((quote) => quote.companyId === "shlomo")?.repCanSell, false);
  const height = marketQuotes(
    {
      age: 35,
      sex: "male",
      smoker: false,
      occupationId: "height",
      product: "life",
      sum: 1_000_000,
      specialDiscount: 0,
      specialApprover: "",
      specialUntil: "",
    },
    [],
  );
  assert.equal(height.every((quote) => quote.underwriting), true);
});

test("a redemption kit blocks until the bank proof and fee agreement are on", () => {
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
    bankProof: false,
    feeAgreement: true,
    taxNeeded: false,
    taxForm: false,
    bituahDebt: "no",
    bituahSequence: "no",
    notes: "",
    actions: [],
  });
  assert.equal(checks.find((check) => check.id === "bank")?.ok, false);
});
