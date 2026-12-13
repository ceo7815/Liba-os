import { officeCall } from "@/lib/office/integrations/gate";

export type Sms2010CardRequest = { customerLast4: string; fields: string[] };
export type Sms2010CardResponse = { wrote: false; mode: "sandbox"; message: string };
export type Sms2010SignResponse = { ticketId: string; status: "sent" | "opened" | "signed"; mode: "sandbox"; message: string };

/** No public SMS2010 API was found. These calls stay in the sandbox and never open a socket. */
export async function sms2010FillCard(input: Sms2010CardRequest & { idempotencyKey: string }) {
  return officeCall<Sms2010CardResponse>({
    integration: "sms2010",
    operation: "fill-card",
    enabled: false,
    idempotencyKey: input.idempotencyKey,
    sandbox: () => ({
      wrote: false,
      mode: "sandbox",
      message: "מתאם מדומה. כרטיס הלקוח לא נכתב ב־SMS2010.",
    }),
  });
}

export async function sms2010SignStatus(input: { ticketId: string; idempotencyKey: string }) {
  return officeCall<Sms2010SignResponse>({
    integration: "sms2010",
    operation: "sign-status",
    enabled: false,
    idempotencyKey: input.idempotencyKey,
    sandbox: () => ({
      ticketId: input.ticketId,
      status: "sent",
      mode: "sandbox",
      message: "סטטוס החתמה מדומה. לא נבדק מול SMS2010.",
    }),
  });
}
