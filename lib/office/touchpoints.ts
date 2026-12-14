import { isBlockedDay } from "@/lib/office/holidays";
import { can, canSeeRep, type OfficePersona } from "@/lib/office/roles";
import type { Entity, RepKey } from "@/lib/office/types";

export type TouchKind = "open_lead" | "birthday" | "holiday" | "service" | "claim";

export type Touchpoint = {
  id: string;
  entity: Entity;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  kind: TouchKind;
  on: string;
  draft: string;
  consent: boolean;
  state: "draft" | "approved" | "blocked";
};

const KIND_LABEL: Record<TouchKind, string> = {
  open_lead: "ליד פתוח",
  birthday: "יום הולדת",
  holiday: "חג",
  service: "עדכון שירות",
  claim: "תביעה",
};

export function touchKindLabel(kind: TouchKind): string {
  return KIND_LABEL[kind];
}

/** Saturday in the civil calendar of the ISO date. Holidays stay a manual list until Shai confirms a calendar. */
export function isShabbat(iso: string): boolean {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return false;
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 6;
}

export function sendDecision(item: Touchpoint, persona: OfficePersona): { ok: boolean; reason: string } {
  const block = isBlockedDay(item.on);
  if (block.blocked) return { ok: false, reason: block.reason === "שבת" ? "אין שליחה בשבת" : `אין שליחה. ${block.reason}` };
  if (!item.consent) return { ok: false, reason: "אין הסכמה" };
  if (!can(persona, "approve_outbound")) {
    return { ok: false, reason: "רק שי מאשר הודעה יוצאת" };
  }
  if (item.state === "blocked") return { ok: false, reason: "הפריט חסום" };
  return { ok: true, reason: "אפשר לאשר טיוטה. אין שליחה אמיתית" };
}

/** Joins the decision to the follow-up sentence with a full stop when one is missing. */
export function touchpointFollowup(reason: string): string {
  const trimmed = reason.trim();
  const stop = /[.!?]$/.test(trimmed) ? "" : ".";
  return `${trimmed}${stop} שליחה אמיתית מחכה גם לנדב וגם לדגל.`;
}

export function visibleTouchpoints(items: Touchpoint[], persona: OfficePersona, entity: Entity): Touchpoint[] {
  return items.filter((item) => item.entity === entity && canSeeRep(persona, item.repKey));
}

export const TOUCHPOINTS: Touchpoint[] = [
  {
    id: "t1",
    entity: "liba",
    repKey: "shalev",
    customer: "נועה ברק",
    idLast4: "1234",
    kind: "open_lead",
    on: "2026-12-08",
    draft: "שלום, רציתי להמשיך את השיחה מהשבוע ולוודא שהכיסוי שדיברנו עליו עדיין מתאים.",
    consent: true,
    state: "draft",
  },
  {
    id: "t2",
    entity: "liba",
    repKey: "shalev",
    customer: "נועה ברק",
    idLast4: "1234",
    kind: "birthday",
    on: "2026-12-08",
    draft: "מזל טוב. שיהיה יום שקט וטוב, ואם תרצה נעבור יחד על התיק בשבוע הבא.",
    consent: true,
    state: "draft",
  },
  {
    id: "t3",
    entity: "liba",
    repKey: "yoed",
    customer: "יוסי חדד",
    idLast4: "5678",
    kind: "service",
    on: "2026-12-12",
    draft: "עדכון שירות קצר על הפוליסה.",
    consent: true,
    state: "blocked",
  },
  {
    id: "t4",
    entity: "shemesh",
    repKey: "doron",
    customer: "דנה לוי",
    idLast4: "4401",
    kind: "claim",
    on: "2026-12-09",
    draft: "רציתי לעדכן שהבקשה התקבלה ואנחנו ממשיכים במעקב עד שחרור הכסף.",
    consent: true,
    state: "draft",
  },
  {
    id: "t5",
    entity: "liba",
    repKey: "doron",
    customer: "אורי מזרחי",
    idLast4: "4400",
    kind: "holiday",
    on: "2026-12-10",
    draft: "חג שמח. נחזור אחרי החג אם תרצה.",
    consent: false,
    state: "draft",
  },
];
