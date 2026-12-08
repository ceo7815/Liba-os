"use server";

import { voicenterDialEnabled } from "@/lib/office/flags";
import { placeVoicenterCall, recordingAvailable, voicenterCallStatus } from "@/lib/office/integrations/voicenter-client";

/** Sandbox unless the dial flag is exactly "1". The browser never receives a credential. */
export async function officePlaceCall(idempotencyKey: string) {
  const live = voicenterDialEnabled();
  const placed = await placeVoicenterCall({
    extension: "101",
    target: "0500000000",
    idempotencyKey,
    allowLive: live,
  });
  const status = await voicenterCallStatus({
    callId: placed.value.callId,
    fromDate: "2026-12-08T00:00:00Z",
    toDate: "2026-12-09T00:00:00Z",
    idempotencyKey: `${idempotencyKey}-status`,
    allowLive: live,
  });
  return {
    mode: placed.audit.mode,
    callId: placed.value.callId,
    dialStatus: status.value.dialStatus,
    recording: recordingAvailable(status.value),
  };
}
