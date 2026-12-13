import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";

const SHAI = "11111111-1111-4111-8111-111111111111";
const SHALEV = "22222222-2222-4222-8222-222222222222";

function migration(name: string): string {
  return readFileSync(`supabase/migrations/${name}`, "utf8");
}

async function asUser(db: PGlite, userId: string, sql: string) {
  await db.exec("RESET ROLE");
  await db.exec(`SELECT set_config('request.jwt.claim.sub', '${userId}', false)`);
  await db.exec("SET ROLE office_reader");
  try {
    return await db.query(sql);
  } finally {
    await db.exec("RESET ROLE");
  }
}

test("office RLS keeps a Liba rep out of Shemesh and out of the audit log", async () => {
  const db = new PGlite();
  await db.exec(`
    CREATE ROLE authenticated NOLOGIN;
    CREATE ROLE anon NOLOGIN;
    CREATE ROLE office_reader NOLOGIN;
    GRANT authenticated TO office_reader;
    CREATE SCHEMA IF NOT EXISTS auth;
    CREATE OR REPLACE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE AS $$
      SELECT NULLIF(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    GRANT USAGE ON SCHEMA auth, public TO office_reader;
    GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated;
    CREATE TABLE public.profiles (
      id uuid PRIMARY KEY,
      email text,
      full_name text,
      role text,
      is_active boolean NOT NULL DEFAULT true,
      created_at timestamptz NOT NULL DEFAULT now()
    );
  `);
  await db.exec(migration("20261208140000_office_mgmt_comm_sales.sql"));
  await db.exec(migration("20261208170000_office_later_stages.sql"));
  await db.exec(`
    GRANT SELECT, INSERT ON ALL TABLES IN SCHEMA public TO office_reader;
    ALTER TABLE public.comm_source_rows FORCE ROW LEVEL SECURITY;
    ALTER TABLE public.mgmt_view_log FORCE ROW LEVEL SECURITY;
    ALTER TABLE public.office_touchpoints FORCE ROW LEVEL SECURITY;
    INSERT INTO public.profiles (id, full_name) VALUES
      ('${SHAI}', 'שי'),
      ('${SHALEV}', 'שלו');
    INSERT INTO public.mgmt_memberships (profile_id, entity, office_role, rep_key) VALUES
      ('${SHAI}', 'liba', 'principal', null),
      ('${SHAI}', 'shemesh', 'principal', null),
      ('${SHALEV}', 'liba', 'rep', 'shalev');
    INSERT INTO public.comm_source_rows (
      entity, month_key, rep_key, customer_label, id_last4, kind, occurred_on, gross_incl_vat, source_ref, source_system, invoice_status
    ) VALUES
      ('liba', '2026-12', 'shalev', 'לקוח לדוגמה', '1234', 'insurance', '2026-12-05', 0, 'שורה', 'דוגמה', 'matched'),
      ('shemesh', '2026-12', 'shalev', 'לקוח לדוגמה', '1234', 'redemption', '2026-12-03', 11800, 'שורה', 'דוגמה', 'matched');
    INSERT INTO public.mgmt_view_log (entity, actor_id, screen) VALUES
      ('liba', '${SHAI}', 'עמלות');
    INSERT INTO public.office_touchpoints (
      entity, rep_key, customer_label, id_last4, kind, occurs_on, draft, consent, state
    ) VALUES
      ('shemesh', 'doron', 'לקוח לדוגמה', '4401', 'claim', '2026-12-09', 'טיוטה', true, 'draft');
  `);

  const shalevRows = await asUser(db, SHALEV, "SELECT entity FROM public.comm_source_rows ORDER BY entity");
  assert.deepEqual(shalevRows.rows.map((row) => String((row as { entity: string }).entity)), ["liba"]);

  const shalevAudit = await asUser(db, SHALEV, "SELECT count(*)::int AS n FROM public.mgmt_view_log");
  assert.equal(Number((shalevAudit.rows[0] as { n: number }).n), 0);

  const shalevTouch = await asUser(db, SHALEV, "SELECT count(*)::int AS n FROM public.office_touchpoints");
  assert.equal(Number((shalevTouch.rows[0] as { n: number }).n), 0);

  const shaiRows = await asUser(db, SHAI, "SELECT entity FROM public.comm_source_rows ORDER BY entity");
  assert.deepEqual(shaiRows.rows.map((row) => String((row as { entity: string }).entity)), ["liba", "shemesh"]);

  const shaiAudit = await asUser(db, SHAI, "SELECT count(*)::int AS n FROM public.mgmt_view_log");
  assert.equal(Number((shaiAudit.rows[0] as { n: number }).n), 1);

  await db.close();
});
