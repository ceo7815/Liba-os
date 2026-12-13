export type OutboundChannel = "whatsapp" | "sms" | "sumit-email";

export type OutboundDraft = {
  id: string;
  channel: OutboundChannel;
  text: string;
  shai: boolean;
  nadav: boolean;
};

export function draftOutbound(channel: OutboundChannel, id: string, text: string): OutboundDraft {
  return { id, channel, text, shai: false, nadav: false };
}

export function approveOutbound(draft: OutboundDraft, who: "shai" | "nadav"): OutboundDraft {
  return { ...draft, [who]: true };
}

/** A send is possible only after both approvals and only when that channel's flag is on. SMS has no public API, so it never sends. */
export function sendAllowed(draft: OutboundDraft, flagOn: boolean): { ok: boolean; reason: string } {
  if (!draft.shai || !draft.nadav) return { ok: false, reason: "צריך את האישור של שי ושל נדב." };
  if (draft.channel === "sms") return { ok: false, reason: "אין ממשק SMS פומבי. הטיוטה נשארת בתור." };
  if (!flagOn) return { ok: false, reason: "הדגל כבוי. לא נשלח דבר." };
  return { ok: true, reason: "הדגל דולק ושני האישורים קיימים." };
}
