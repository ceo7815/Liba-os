import { isBlockedDay } from "@/lib/office/holidays";
import { canSeeRep, type OfficePersona } from "@/lib/office/roles";
import type { Entity, RepKey } from "@/lib/office/types";

export const DIAL_START_MINUTES = 10 * 60;
export const DIAL_END_MINUTES = 18 * 60;
export const MAX_ATTEMPTS = 3;
export const CALLBACK_MINUTES = 120;
export const BREAK_ALERT_MINUTES = 80;

export type DialOutcome = "answered" | "no_answer" | "other";
export type QueueAction = "dial" | "wait" | "done" | "closed_hours";

export type QueueItem = {
  id: string;
  entity: Entity;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  attemptsToday: number;
  nextAtMinutes: number;
  note: string;
};

export type LiveStatus = "dialer" | "call" | "break" | "documents" | "available" | "away";

export type RepPresence = {
  repKey: RepKey;
  name: string;
  status: LiveStatus;
  minutes: number;
  calls: number;
  answers: number;
};

export function withinDialHours(minutes: number): boolean {
  return minutes >= DIAL_START_MINUTES && minutes < DIAL_END_MINUTES;
}

export function queueAction(item: QueueItem, nowMinutes: number, onDate?: string): { action: QueueAction; reason: string } {
  if (onDate) {
    const block = isBlockedDay(onDate);
    if (block.blocked) return { action: "closed_hours", reason: block.reason };
  }
  if (!withinDialHours(nowMinutes)) {
    return { action: "closed_hours", reason: "מחוץ לשעות 10:00–18:00" };
  }
  if (item.attemptsToday >= MAX_ATTEMPTS) {
    return { action: "done", reason: "שלושה ניסיונות היום. חוזר מחר" };
  }
  if (item.nextAtMinutes > nowMinutes) {
    return { action: "wait", reason: "חזרה אחרי שעתיים מהניסיון הקודם" };
  }
  return { action: "dial", reason: "אפשר לחייג עכשיו" };
}

export function afterAttempt(item: QueueItem, outcome: DialOutcome, nowMinutes: number): QueueItem {
  const attemptsToday = item.attemptsToday + 1;
  return {
    ...item,
    attemptsToday,
    nextAtMinutes: outcome === "answered" ? nowMinutes : nowMinutes + CALLBACK_MINUTES,
    note: outcome === "answered" ? "ענה. הכרטיס נפתח" : outcome === "no_answer" ? "אין מענה" : "תוצאה אחרת מהספק",
  };
}

export function breakAlert(minutesOnBreak: number): boolean {
  return minutesOnBreak > BREAK_ALERT_MINUTES;
}

export function visibleQueue(items: QueueItem[], persona: OfficePersona, entity: Entity): QueueItem[] {
  return items.filter((item) => item.entity === entity && canSeeRep(persona, item.repKey));
}

export function visiblePresence(rows: RepPresence[], persona: OfficePersona): RepPresence[] {
  return rows.filter((row) => canSeeRep(persona, row.repKey));
}

export const DEMO_NOW_MINUTES = 11 * 60 + 30;

const DIAL_STATUS_HE: Record<string, string> = {
  NOTCALLED: "טרם חויג",
  sandbox: "ארגז חול",
  live: "שידור",
};

/** Hebrew label for a demo dial status. Vendor codes stay as returned when unknown. */
export function dialStatusLabel(status: string): string {
  return DIAL_STATUS_HE[status] ?? status;
}

export const QUEUE: QueueItem[] = [
  {
    id: "q1",
    entity: "liba",
    repKey: "shalev",
    customer: "נועה ברק",
    idLast4: "1234",
    attemptsToday: 0,
    nextAtMinutes: 11 * 60,
    note: "ליד פתוח",
  },
  {
    id: "q2",
    entity: "liba",
    repKey: "yoed",
    customer: "יוסי חדד",
    idLast4: "5678",
    attemptsToday: 1,
    nextAtMinutes: 13 * 60,
    note: "ניסיון ראשון ב־11:00",
  },
  {
    id: "q3",
    entity: "liba",
    repKey: "doron",
    customer: "אורי מזרחי",
    idLast4: "4400",
    attemptsToday: 3,
    nextAtMinutes: 9 * 60,
    note: "מוצה להיום",
  },
  {
    id: "q4",
    entity: "shemesh",
    repKey: "doron",
    customer: "דנה לוי",
    idLast4: "4401",
    attemptsToday: 0,
    nextAtMinutes: 11 * 60,
    note: "פדיון לטיפול",
  },
];

export const PRESENCE: RepPresence[] = [
  { repKey: "shalev", name: "שלו צפניה", status: "break", minutes: 85, calls: 12, answers: 4 },
  { repKey: "yoed", name: "יועד", status: "call", minutes: 6, calls: 9, answers: 5 },
  { repKey: "doron", name: "דורון שושני", status: "dialer", minutes: 40, calls: 7, answers: 3 },
];

export const STATUS_LABEL: Record<LiveStatus, string> = {
  dialer: "בחייגן",
  call: "בשיחה",
  break: "הפסקה",
  documents: "מסמכים",
  available: "זמין",
  away: "לא זמין",
};
