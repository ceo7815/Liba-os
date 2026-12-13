import { surenseOfficeReadEnabled } from "@/lib/office/flags";
import { IntegrationDisabled, officeCall, readJson } from "@/lib/office/integrations/gate";

const API_BASE = "https://api.surense.com/api/v1";

export type SurenseCustomer = { id: string; name: string };
export type SurenseLead = { id: string; name: string };
export type SurensePolicy = { id: string; company: string; kind: string };

export type SurenseReadSnapshot = {
  customers: SurenseCustomer[];
  leads: SurenseLead[];
  policies: SurensePolicy[];
  mode: "sandbox" | "live";
};

function token(): string {
  return process.env.SURENSE_ACCESS_TOKEN?.trim() || process.env.SURENSE_CLIENT_SECRET?.trim() || "";
}

function configured(): boolean {
  return surenseOfficeReadEnabled() && Boolean(process.env.SURENSE_CLIENT_ID?.trim()) && token().length > 0;
}

function asList(payload: unknown): Array<Record<string, unknown>> {
  if (Array.isArray(payload)) return payload as Array<Record<string, unknown>>;
  if (payload && typeof payload === "object") {
    const record = payload as { results?: unknown; data?: unknown; items?: unknown };
    const list = record.results ?? record.data ?? record.items;
    if (Array.isArray(list)) return list as Array<Record<string, unknown>>;
  }
  return [];
}

function nameOf(row: Record<string, unknown>): string {
  const first = typeof row.firstName === "string" ? row.firstName : "";
  const last = typeof row.lastName === "string" ? row.lastName : "";
  const joined = `${first} ${last}`.trim();
  if (joined) return joined;
  return typeof row.name === "string" ? row.name : "ללא שם";
}

export async function readSurenseOffice(input: {
  idempotencyKey: string;
  fetchImpl?: typeof fetch;
  allowLive?: boolean;
  sleep?: (ms: number) => Promise<void>;
}) {
  return officeCall<SurenseReadSnapshot>({
    integration: "surense",
    operation: "read",
    enabled: configured(),
    allowLive: input.allowLive ?? false,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
    sleep: input.sleep,
    sandbox: () => ({
      customers: [{ id: "sandbox-customer", name: "לקוח לדוגמה" }],
      leads: [{ id: "sandbox-lead", name: "ליד לדוגמה" }],
      policies: [],
      mode: "sandbox",
    }),
    live: async ({ fetch: doFetch, signal, idempotencyKey }) => {
      const headers = {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token()}`,
        "Idempotency-Key": idempotencyKey,
      };
      const search = JSON.stringify({ startRow: 0, endRow: 20 });
      const [customersResponse, leadsResponse] = await Promise.all([
        doFetch(`${API_BASE}/customers/search`, { method: "POST", signal, headers, body: search, cache: "no-store" }),
        doFetch(`${API_BASE}/leads/search`, { method: "POST", signal, headers, body: search, cache: "no-store" }),
      ]);
      const customers = asList(await readJson(customersResponse)).map((row) => ({
        id: String(row.id ?? row.uuid ?? ""),
        name: nameOf(row),
      }));
      const leads = asList(await readJson(leadsResponse)).map((row) => ({
        id: String(row.id ?? row.uuid ?? ""),
        name: nameOf(row),
      }));
      let policies: SurensePolicy[] = [];
      const first = customers[0];
      if (first?.id) {
        const portfolio = await doFetch(`${API_BASE}/customers/${first.id}/portfolio`, {
          method: "POST",
          signal,
          headers,
          body: JSON.stringify({ mode: { code: 2 } }),
          cache: "no-store",
        });
        const body = (await readJson(portfolio)) as { products?: Array<Record<string, unknown>> };
        policies = (body.products ?? []).slice(0, 20).map((product) => ({
          id: String(product.id ?? ""),
          company: String(product.companyName ?? product.company ?? ""),
          kind: String(product.productTypeName ?? product.type ?? ""),
        }));
      }
      return { status: customersResponse.status, value: { customers, leads, policies, mode: "live" } };
    },
  });
}

/** Writes stay closed even when the read flag is on. */
export function surenseWrite(): never {
  throw new IntegrationDisabled("כתיבה לסורנס חסומה. אין מתאם כתיבה.");
}
