import { greenApiSendEnabled, meckanoReadEnabled, sumitEmailEnabled } from "@/lib/office/flags";
import { officeCall, readJson } from "@/lib/office/integrations/gate";

export type GreenSendRequest = { chatId: string; message: string; idempotencyKey: string };
export type GreenSendResponse = { idMessage: string; mode: "sandbox" | "live" };

function greenReady(): boolean {
  return greenApiSendEnabled() && Boolean(process.env.GREEN_API_URL?.trim() && process.env.GREEN_API_INSTANCE_ID?.trim() && process.env.GREEN_API_TOKEN?.trim());
}

export async function sendGreenMessage(
  input: GreenSendRequest & { fetchImpl?: typeof fetch; allowLive?: boolean; sleep?: (ms: number) => Promise<void> },
) {
  const base = process.env.GREEN_API_URL?.trim().replace(/\/$/, "") ?? "";
  const instance = process.env.GREEN_API_INSTANCE_ID?.trim() ?? "";
  const token = process.env.GREEN_API_TOKEN?.trim() ?? "";
  return officeCall<GreenSendResponse>({
    integration: "greenapi",
    operation: "sendMessage",
    enabled: greenReady(),
    allowLive: input.allowLive ?? false,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
    sleep: input.sleep,
    sandbox: () => ({ idMessage: "sandbox-message", mode: "sandbox" }),
    live: async ({ fetch: doFetch, signal, idempotencyKey }) => {
      const response = await doFetch(`${base}/waInstance${instance}/sendMessage/${token}`, {
        method: "POST",
        signal,
        headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({ chatId: input.chatId, message: input.message }),
        cache: "no-store",
      });
      const payload = (await readJson(response)) as { idMessage?: string };
      return { status: response.status, value: { idMessage: String(payload.idMessage ?? ""), mode: "live" } };
    },
  });
}

export type SumitEmailRequest = {
  customerName: string;
  email: string;
  description: string;
  amount: number;
  idempotencyKey: string;
  deliver?: boolean;
};

export type SumitEmailResponse = { documentId: number | null; mode: "sandbox" | "live"; sent: boolean };

export async function sendSumitEmail(
  input: SumitEmailRequest & { fetchImpl?: typeof fetch; allowLive?: boolean; sleep?: (ms: number) => Promise<void> },
) {
  const companyId = process.env.SUMIT_COMPANY_ID?.trim() ?? "";
  const apiKey = process.env.SUMIT_API_KEY?.trim() ?? "";
  return officeCall<SumitEmailResponse>({
    integration: "sumit",
    operation: "documents.create",
    enabled: sumitEmailEnabled() && companyId.length > 0 && apiKey.length > 0,
    allowLive: input.allowLive ?? false,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
    sleep: input.sleep,
    sandbox: () => ({ documentId: null, mode: "sandbox", sent: false }),
    live: async ({ fetch: doFetch, signal, idempotencyKey }) => {
      const response = await doFetch("https://api.sumit.co.il/accounting/documents/create/", {
        method: "POST",
        signal,
        headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({
          Credentials: { CompanyID: Number(companyId), APIKey: apiKey },
          Details: {
            Type: 0,
            IsDraft: input.deliver !== true,
            ExternalReference: idempotencyKey,
            Description: input.description,
            Customer: { Name: input.customerName, EmailAddress: input.email, SearchMode: 0 },
            ...(input.deliver ? { SendByEmail: { EmailAddress: input.email, Original: false } } : {}),
          },
          Items: [{ Quantity: 1, UnitPrice: input.amount, TotalPrice: input.amount, Item: { Name: input.description, SearchMode: 0 } }],
          VATIncluded: true,
        }),
        cache: "no-store",
      });
      const payload = (await readJson(response)) as { Data?: { DocumentID?: number } };
      return { status: response.status, value: { documentId: payload.Data?.DocumentID ?? null, mode: "live" as const, sent: input.deliver === true } };
    },
  });
}

export type MeckanoHours = { workerKey: string; hours: number; mode: "sandbox" | "live"; note: string };

const SAMPLE_HOURS: Record<string, number> = { shalev: 6.5, yoed: 7.25, doron: 5 };

export async function readMeckanoHours(
  input: { workerKey: string; from: string; to: string; idempotencyKey: string; fetchImpl?: typeof fetch; allowLive?: boolean; sleep?: (ms: number) => Promise<void> },
) {
  const endpoint = process.env.MECKANO_API_BASE?.trim() ?? "";
  const key = process.env.MECKANO_API_KEY?.trim() ?? "";
  return officeCall<MeckanoHours>({
    integration: "meckano",
    operation: "hours",
    enabled: meckanoReadEnabled() && endpoint.length > 0 && key.length > 0,
    allowLive: input.allowLive ?? false,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
    sleep: input.sleep,
    sandbox: () => ({
      workerKey: input.workerKey,
      hours: SAMPLE_HOURS[input.workerKey] ?? 0,
      mode: "sandbox",
      note: "ארגז חול. Meckano לא פרסמה כתובת, אז לא נשלחה קריאה.",
    }),
    live: async ({ fetch: doFetch, signal, idempotencyKey }) => {
      const url = new URL(endpoint);
      url.searchParams.set("worker", input.workerKey);
      url.searchParams.set("from", input.from);
      url.searchParams.set("to", input.to);
      const response = await doFetch(url, {
        method: "GET",
        signal,
        headers: { Accept: "application/json", "X-API-Key": key, "Idempotency-Key": idempotencyKey },
        cache: "no-store",
      });
      const payload = (await readJson(response)) as { hours?: number };
      return {
        status: response.status,
        value: { workerKey: input.workerKey, hours: Number(payload.hours ?? 0), mode: "live" as const, note: "נמשך מ־Meckano" },
      };
    },
  });
}
