import { logOffice } from "@/lib/office/log";
import { isRetryableError, isRetryableHttpStatus, retryDelayMs } from "@/lib/sync-retry";

export type OfficeMode = "sandbox" | "live";

export type OfficeAudit = {
  integration: string;
  operation: string;
  idempotencyKey: string;
  mode: OfficeMode;
  ok: boolean;
  status: number | null;
};

export class IntegrationDisabled extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IntegrationDisabled";
  }
}

type LiveResult<T> = { value: T; status: number };

/**
 * One audited call. The default path is the sandbox and does not touch the network.
 * A live call needs the flag, allowLive, and either an injected fetch or the platform fetch.
 */
export async function officeCall<T>(input: {
  integration: string;
  operation: string;
  enabled: boolean;
  idempotencyKey: string;
  sandbox: () => T;
  live?: (tools: { fetch: typeof fetch; signal: AbortSignal; idempotencyKey: string }) => Promise<LiveResult<T>>;
  fetchImpl?: typeof fetch;
  allowLive?: boolean;
  timeoutMs?: number;
  attempts?: number;
  sleep?: (ms: number) => Promise<void>;
}): Promise<{ value: T; audit: OfficeAudit }> {
  const base = {
    integration: input.integration,
    operation: input.operation,
    idempotencyKey: input.idempotencyKey,
  };
  if (!input.enabled || !input.allowLive || !input.live) {
    const audit: OfficeAudit = { ...base, mode: "sandbox", ok: true, status: null };
    logOffice("info", "integration", audit);
    return { value: input.sandbox(), audit };
  }

  const fetcher = input.fetchImpl ?? fetch;
  const attempts = input.attempts ?? 3;
  const sleep = input.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), input.timeoutMs ?? 8000);
    try {
      const result = await input.live({ fetch: fetcher, signal: controller.signal, idempotencyKey: input.idempotencyKey });
      const audit: OfficeAudit = { ...base, mode: "live", ok: true, status: result.status };
      logOffice("info", "integration", audit);
      return { value: result.value, audit };
    } catch (error) {
      lastError = error;
      const retry = isRetryableError(error) || (error instanceof HttpStatusError && isRetryableHttpStatus(error.status));
      if (!retry || attempt === attempts - 1) break;
      await sleep(retryDelayMs(attempt, 20));
    } finally {
      clearTimeout(timer);
    }
  }
  const status = lastError instanceof HttpStatusError ? lastError.status : null;
  const audit: OfficeAudit = { ...base, mode: "live", ok: false, status };
  logOffice("error", "integration", { ...audit, message: lastError instanceof Error ? lastError.message.slice(0, 180) : "failed" });
  throw lastError instanceof Error ? lastError : new Error("הקריאה נכשלה");
}

export class HttpStatusError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "HttpStatusError";
  }
}

export async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!response.ok) throw new HttpStatusError(`HTTP ${response.status}`, response.status);
  if (!text) return {};
  return JSON.parse(text) as unknown;
}
