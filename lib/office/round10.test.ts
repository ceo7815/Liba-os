import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { previewOfficeCsv, previewOfficeWorkbook } from "@/lib/office/import-rows";
import { officeHealth, officeLogLine } from "@/lib/office/log";
import { officeReadiness } from "@/lib/office/readiness";

const OFFICE_TABLES = [
  "mgmt_memberships",
  "mgmt_view_log",
  "mgmt_mfa_factors",
  "comm_months",
  "comm_source_rows",
  "comm_lock_snapshots",
  "comm_open_balances",
  "sales_cases",
  "sales_sign_events",
  "office_dial_queue",
  "office_rep_status",
  "office_touchpoints",
  "office_sumit_packages",
];

function sql(path: string): string {
  return readFileSync(path, "utf8");
}

test("office migrations apply twice on a local profiles mirror, then roll back", async () => {
  const db = new PGlite();
  await db.exec(`
    CREATE ROLE authenticated NOLOGIN;
    CREATE ROLE anon NOLOGIN;
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE TABLE auth.users (
      id uuid PRIMARY KEY,
      email text,
      raw_user_meta_data jsonb
    );
    CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE AS $$
      SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    CREATE OR REPLACE FUNCTION auth.role() RETURNS text
    LANGUAGE sql STABLE AS $$
      SELECT NULLIF(current_setting('request.jwt.claim.role', true), '');
    $$;
  `);
  await db.exec(sql("supabase/migrations/20260813203100_create_profiles.sql"));
  const first = sql("supabase/migrations/20261208140000_office_mgmt_comm_sales.sql");
  const second = sql("supabase/migrations/20261208170000_office_later_stages.sql");
  await db.exec(first);
  await db.exec(second);
  await db.exec(first);
  await db.exec(second);

  const checks = await db.query<{ kind: string; object_name: string; present: boolean; row_count: number | null }>(
    sql("supabase/verify/office_schema.sql"),
  );
  const tables = checks.rows.filter((row) => row.kind === "table");
  const policies = checks.rows.filter((row) => row.kind === "policy");
  const counts = checks.rows.filter((row) => row.kind === "count");
  assert.equal(tables.length, OFFICE_TABLES.length);
  assert.ok(tables.every((row) => row.present));
  assert.equal(policies.length, 27);
  assert.ok(policies.every((row) => row.present));
  assert.ok(counts.every((row) => Number(row.row_count) === 0));

  await db.exec(sql("supabase/rollbacks/20261208170000_office_later_stages.sql"));
  await db.exec(sql("supabase/rollbacks/20261208140000_office_mgmt_comm_sales.sql"));
  const left = await db.query<{ name: string }>(
    `select relname as name from pg_class where relkind = 'r' and relnamespace = 'public'::regnamespace and relname = any($1)`,
    [OFFICE_TABLES],
  );
  assert.equal(left.rows.length, 0);
  const profiles = await db.query<{ name: string }>(`select relname as name from pg_class where relname = 'profiles'`);
  assert.equal(profiles.rows.length, 1);
});

test("readiness names missing variables and never prints a value", () => {
  const secret = "office-round10-secret-value";
  const previous = process.env.VOICENTER_API_CODE;
  process.env.VOICENTER_API_CODE = secret;
  delete process.env.OFFICE_VOICENTER_DIAL;
  try {
    const checks = officeReadiness();
    const dial = checks.find((item) => item.id === "voicenter");
    assert.equal(dial?.credentials[0]?.present, true);
    assert.equal(dial?.flagOn, false);
    assert.equal(JSON.stringify(checks).includes(secret), false);
  } finally {
    if (previous === undefined) delete process.env.VOICENTER_API_CODE;
    else process.env.VOICENTER_API_CODE = previous;
  }
});

test("the office importer previews, rejects a card, and drops a duplicate", async () => {
  const preview = previewOfficeCsv(
    `ישות,חודש,נציג,לקוח,תעודת זהות,סוג,תאריך,סכום כולל מע״מ,פרמיה חודשית,מקור,מערכת,סטטוס חשבונית
שמש,2026-12,שלו,נועה ברק,010041234,פדיון,2026-12-03,11800,,מערכת,ייבוא,תואם
שמש,2026-12,שלו,נועה ברק,010041234,פדיון,2026-12-03,11800,,מערכת,ייבוא,תואם
ליבה,2026-12,שלו,לקוח,4111111111111111,ביטוח,2026-12-04,100,100,מערכת,ייבוא,תואם
ליבה,דצמבר,שלו,,12,אחר,12/13,לא,,מערכת,ייבוא,אולי`,
    `ישות,נציג,לקוח,תעודת זהות,תאריך פתיחה,סכום,נגבה,סומן שולם
ליבה,שלו,יעל דהן,6060,20/07/2026,3200,2800,כן`,
  );
  assert.equal(preview.deals.length, 1);
  assert.equal(preview.deals[0]?.idLast4, "1234");
  assert.equal(JSON.stringify(preview).includes("010041234"), false);
  assert.equal(JSON.stringify(preview).includes("4111111111111111"), false);
  assert.equal(preview.duplicateDeals, 1);
  assert.equal(preview.balances.length, 1);
  assert.equal(preview.balances[0]?.openedOn, "2026-07-20");
  assert.ok(preview.issues.some((issue) => issue.message.includes("כרטיס")));
  assert.ok(preview.issues.some((issue) => issue.message.includes("החודש")));

  const XLSX = await import("xlsx");
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(
    book,
    XLSX.utils.aoa_to_sheet([
      ["ישות", "חודש", "נציג", "לקוח", "תעודת זהות", "סוג", "תאריך", "סכום כולל מע״מ", "פרמיה חודשית", "מקור", "מערכת", "סטטוס חשבונית"],
      ["ליבה", "2026-12", "יועד", "רועי שמש", "3344", "ביטוח", "2026-12-05", "0", "1200", "מערכת", "ייבוא", "תואם"],
    ]),
    "עסקאות",
  );
  const bytes = XLSX.write(book, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  const fromBook = await previewOfficeWorkbook(bytes);
  assert.equal(fromBook.deals.length, 1);
  assert.equal(fromBook.deals[0]?.monthlyPremium, 1200);
});

test("office health and error lines stay free of secrets", () => {
  assert.deepEqual(officeHealth(), { ok: true, service: "office" });
  const line = officeLogLine("error", "route", { message: "failed", api_code: "hidden-value", token: "hidden" });
  assert.equal(line.includes("hidden"), false);
  assert.equal(line.includes("\"scope\":\"office\""), true);
});
