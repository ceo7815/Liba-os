import { surenseOfficeReadEnabled, voicenterDialEnabled } from "@/lib/office/flags";

export class IntegrationDisabled extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IntegrationDisabled";
  }
}

/**
 * Voicenter Click2Call. Public hub endpoint.
 * Disabled unless OFFICE_VOICENTER_DIAL=1 and VOICENTER_API_CODE is set outside the repo.
 * The office UI does not call this.
 */
export async function voicenterClickToCall(input: { phone: string; extension: string }): Promise<{ ok: true }> {
  if (!voicenterDialEnabled()) {
    throw new IntegrationDisabled("חיוג Voicenter כבוי. צריך OFFICE_VOICENTER_DIAL=1 אחרי אישור IP.");
  }
  const code = process.env.VOICENTER_API_CODE?.trim();
  if (!code) throw new IntegrationDisabled("חסר VOICENTER_API_CODE מחוץ לקוד.");
  const body = new URLSearchParams({
    code,
    phone: input.phone,
    target: input.extension,
    format: "json",
  });
  const response = await fetch("https://api.voicenter.com/hub/c2c", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Voicenter ${response.status}`);
  return { ok: true };
}

/**
 * Read-only Surense sources list. Uses the existing client. No writes.
 * Disabled unless OFFICE_SURENSE_READ=1.
 */
export async function readSurenseSources(): Promise<{ count: number }> {
  if (!surenseOfficeReadEnabled()) {
    throw new IntegrationDisabled("קריאת סורנס מהמשרד כבויה. צריך OFFICE_SURENSE_READ=1.");
  }
  const { surenseFetch } = await import("@/lib/surense/client");
  const response = await surenseFetch("/customers/sources");
  if (!response.ok) throw new Error(`Surense ${response.status}`);
  const payload = (await response.json()) as unknown[];
  return { count: Array.isArray(payload) ? payload.length : 0 };
}
