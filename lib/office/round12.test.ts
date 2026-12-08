import assert from "node:assert/strict";
import test from "node:test";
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
