import { voicenterDialEnabled } from "@/lib/office/flags";
import { HttpStatusError, officeCall, readJson } from "@/lib/office/integrations/gate";

const CLICK_URL = "https://api.voicenter.com/ForwardDialer/click2call.aspx";
const CDR_URL = "https://api.voicenter.com/hub/cdr/";

export type ClickToCallRequest = {
  extension: string;
  target: string;
  idempotencyKey: string;
};

export type ClickToCallResponse = {
  errorCode: number;
  message: string;
  callId: string;
  mode: "sandbox" | "live";
};

export type CallStatusResponse = {
  callId: string;
  dialStatus: string;
  recordExpected: boolean;
  recordUrl: string;
  mode: "sandbox" | "live";
};

const SANDBOX_CALL = "sandbox-call-0001";

function code(): string {
  return process.env.VOICENTER_API_CODE?.trim() ?? "";
}

export async function placeVoicenterCall(
  input: ClickToCallRequest & { fetchImpl?: typeof fetch; allowLive?: boolean; sleep?: (ms: number) => Promise<void> },
) {
  const enabled = voicenterDialEnabled() && code().length > 0;
  return officeCall<ClickToCallResponse>({
    integration: "voicenter",
    operation: "click2call",
    enabled,
    allowLive: input.allowLive ?? false,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
    sleep: input.sleep,
    sandbox: () => ({
      errorCode: 0,
      message: "ארגז חול. לא יצאה שיחה.",
      callId: SANDBOX_CALL,
      mode: "sandbox",
    }),
    live: async ({ fetch: doFetch, signal, idempotencyKey }) => {
      const response = await doFetch(CLICK_URL, {
        method: "POST",
        signal,
        headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({
          code: code(),
          phone: input.extension,
          target: input.target,
          action: "call",
          format: "json",
          record: "true",
          var_officeKey: idempotencyKey,
        }),
        cache: "no-store",
      });
      const payload = (await readJson(response)) as { ERRORCODE?: number; ERRORMESSAGE?: string; CALLID?: string };
      if (payload.ERRORCODE !== 0) throw new HttpStatusError(payload.ERRORMESSAGE || "Voicenter סירב", 422);
      return {
        status: response.status,
        value: {
          errorCode: 0,
          message: payload.ERRORMESSAGE || "OK",
          callId: String(payload.CALLID ?? ""),
          mode: "live" as const,
        },
      };
    },
  });
}

export async function voicenterCallStatus(
  input: { callId: string; fromDate: string; toDate: string; idempotencyKey: string; fetchImpl?: typeof fetch; allowLive?: boolean; sleep?: (ms: number) => Promise<void> },
) {
  const enabled = voicenterDialEnabled() && code().length > 0;
  return officeCall<CallStatusResponse>({
    integration: "voicenter",
    operation: "cdr",
    enabled,
    allowLive: input.allowLive ?? false,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
    sleep: input.sleep,
    sandbox: () => ({
      callId: input.callId || SANDBOX_CALL,
      dialStatus: "NOTCALLED",
      recordExpected: false,
      recordUrl: "",
      mode: "sandbox",
    }),
    live: async ({ fetch: doFetch, signal, idempotencyKey }) => {
      const response = await doFetch(CDR_URL, {
        method: "POST",
        signal,
        headers: { Accept: "application/json", "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
        body: JSON.stringify({
          code: code(),
          fromdate: input.fromDate,
          todate: input.toDate,
          callID: input.callId,
          fields: ["CallID", "DialStatus", "RecordURL", "RecordExpect"],
        }),
        cache: "no-store",
      });
      const payload = (await readJson(response)) as { CDR?: Array<{ CallID?: string; DialStatus?: string; RecordURL?: string; RecordExpect?: boolean }> };
      const row = payload.CDR?.[0];
      return {
        status: response.status,
        value: {
          callId: String(row?.CallID ?? input.callId),
          dialStatus: String(row?.DialStatus ?? ""),
          recordExpected: row?.RecordExpect === true,
          recordUrl: String(row?.RecordURL ?? ""),
          mode: "live" as const,
        },
      };
    },
  });
}

/** The recording is the CDR RecordURL. This does not download the audio file. */
export function recordingAvailable(status: CallStatusResponse): boolean {
  return status.recordExpected && status.recordUrl.startsWith("https://");
}
