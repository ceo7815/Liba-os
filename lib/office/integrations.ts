import { surenseOfficeReadEnabled, voicenterDialEnabled } from "@/lib/office/flags";
import { readSurenseOffice } from "@/lib/office/integrations/surense-read";
import { placeVoicenterCall } from "@/lib/office/integrations/voicenter-client";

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
export async function voicenterClickToCall(input: { phone: string; extension: string }): Promise<{ ok: true; mode: "sandbox" | "live" }> {
  if (!voicenterDialEnabled()) {
    throw new IntegrationDisabled("חיוג Voicenter כבוי. צריך OFFICE_VOICENTER_DIAL=1 אחרי אישור IP.");
  }
  const placed = await placeVoicenterCall({
    extension: input.extension,
    target: input.phone,
    idempotencyKey: `c2c-${input.extension}`,
    allowLive: false,
  });
  return { ok: true, mode: placed.value.mode };
}

/**
 * Read-only Surense sources list. Uses the existing client. No writes.
 * Disabled unless OFFICE_SURENSE_READ=1.
 */
export async function readSurenseSources(): Promise<{ count: number; mode: "sandbox" | "live" }> {
  if (!surenseOfficeReadEnabled()) {
    throw new IntegrationDisabled("קריאת סורנס מהמשרד כבויה. צריך OFFICE_SURENSE_READ=1.");
  }
  const snapshot = await readSurenseOffice({ idempotencyKey: "sources", allowLive: false });
  return { count: snapshot.value.customers.length, mode: snapshot.value.mode };
}
