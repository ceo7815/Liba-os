import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { previewForEntity, sampleOfficeCsv } from "@/lib/office/import-rows";
import { SEED_AUDIT } from "@/lib/office/seed";
import { PACKAGES } from "@/lib/office/sumit";
import { forEntity } from "@/lib/office/visibility";
import { COVER_GROUPS, MAX_AGENTS, demoSaleV2, saleV2Html, v2Missing } from "@/lib/office/sale-v2";

test("form v2 demo is complete and the printable twin keeps the four pages", () => {
  const form = demoSaleV2("שלו");
  assert.deepEqual(v2Missing(form), []);
  assert.equal(form.agents.length <= MAX_AGENTS, true);
  const html = saleV2Html(form);
  assert.match(html, /עמוד 1 מתוך 4/);
  assert.match(html, /עמוד 2 מתוך 4/);
  assert.match(html, /עמוד 3 מתוך 4/);
  assert.match(html, /עמוד 4 מתוך 4/);
  assert.match(html, /פייסבוק \/ אינסטגרם/);
  assert.match(html, /חוסן למחר|ריסק — חוסן למחר|בריאות/);
  assert.match(html, /1111/);
  assert.doesNotMatch(html, /4111111111111111/);
  assert.equal(COVER_GROUPS.flatMap(([, rows]) => rows.map(([, label]) => label)).includes("ריסק — מגן חודשי"), true);
  const broken = v2Missing({ ...form, discountCode: "", agents: [] });
  assert.ok(broken.some((item) => item.includes("קוד הנחה")));
  assert.ok(broken.some((item) => item.includes("3")));
});

test("a liba office view does not include shemesh rows", () => {
  const audit = forEntity(SEED_AUDIT, "liba");
  assert.equal(audit.every((event) => event.entity === "liba"), true);
  assert.equal(audit.some((event) => event.screen === "אימות עמלות"), false);
  assert.equal(forEntity(PACKAGES, "liba").every((row) => row.entity === "liba"), true);
  const sample = sampleOfficeCsv("liba");
  assert.doesNotMatch(sample.deals, /^שמש,/m);
  assert.doesNotMatch(sample.balances, /^שמש,/m);
  const preview = previewForEntity(`${sample.deals}\nשמש,2026-12,שלו,נועה ברק,1234,פדיון,2026-12-03,11800,,מערכת,ייבוא,תואם`, sample.balances, "liba");
  assert.equal(preview.deals.every((row) => row.entity === "liba"), true);
  assert.equal(preview.balances.every((row) => row.entity === "liba"), true);
  assert.equal(preview.deals.some((row) => row.customer === "נועה ברק"), false);
});

test("the security screen does not render a live TOTP", () => {
  const source = readFileSync(new URL("../../components/office/security-screen.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(source, /setLive|\{live\}|text-5xl/);
  assert.match(source, /הקוד לא מוצג כאן/);
});
