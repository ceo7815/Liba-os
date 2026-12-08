import { canSeeRep, type OfficePersona } from "@/lib/office/roles";
import type { Entity, RepKey } from "@/lib/office/types";

export const SIGN_REMINDER_MINUTES = 45;

export function reminderDue(sentAtIso: string, nowIso: string, minutes = SIGN_REMINDER_MINUTES): boolean {
  const sent = Date.parse(sentAtIso);
  const now = Date.parse(nowIso);
  if (!Number.isFinite(sent) || !Number.isFinite(now)) return false;
  return now - sent >= minutes * 60_000;
}

export type Funnel = {
  repKey: RepKey;
  name: string;
  dials: number;
  answers: number;
  meetings: number;
  documents: number;
  sales: number;
  stuck: string;
  badge: string | null;
};

export const FUNNEL: Funnel[] = [
  {
    repKey: "shalev",
    name: "שלו צפניה",
    dials: 42,
    answers: 11,
    meetings: 4,
    documents: 2,
    sales: 1,
    stuck: "מעט מסמכים אחרי פגישה. הצעד להיום: לסגור ערכה אחת שנשארה פתוחה.",
    badge: "סגירה השבוע",
  },
  {
    repKey: "yoed",
    name: "יועד",
    dials: 38,
    answers: 14,
    meetings: 6,
    documents: 5,
    sales: 3,
    stuck: "המשפך זז. אין צוואר בקבוק בולט מול עצמו בשבוע שעבר.",
    badge: "רצף מענים",
  },
  {
    repKey: "doron",
    name: "דורון שושני",
    dials: 20,
    answers: 9,
    meetings: 3,
    documents: 2,
    sales: 2,
    stuck: "זמן במסמכים לא נספר כהפסקה. אין חסימה במשפך.",
    badge: null,
  },
];

export function visibleFunnel(persona: OfficePersona): Funnel[] {
  return FUNNEL.filter((row) => canSeeRep(persona, row.repKey));
}

export function morningBrief(persona: OfficePersona): string[] {
  const rows = visibleFunnel(persona);
  if (rows.length === 0) return ["אין תדריך לתפקיד הזה."];
  return rows.map((row) => `${row.name}: ${row.dials} חיוגים, ${row.answers} מענים. ${row.stuck}`);
}

export type CompanyNumber = {
  repKey: RepKey;
  name: string;
  phone: string;
  whatsapp: boolean;
  recordings: number;
};

export const NUMBERS: CompanyNumber[] = [
  { repKey: "shalev", name: "שלו צפניה", phone: "050-000-1101", whatsapp: true, recordings: 4 },
  { repKey: "yoed", name: "יועד", phone: "050-000-1102", whatsapp: true, recordings: 6 },
  { repKey: "doron", name: "דורון שושני", phone: "050-000-1103", whatsapp: false, recordings: 2 },
];

export const LEAVER_CHECKS = [
  "המספר נשאר על החברה",
  "הכניסה של הנציג בוטלה",
  "יומן השיחות וההקלטות נשארו",
  "וואטסאפ העסקי לא עבר לטלפון פרטי",
];

export type NextAction = {
  id: string;
  entity: Entity;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  action: string;
  due: string;
};

export const ACTIONS: NextAction[] = [
  { id: "n1", entity: "liba", repKey: "shalev", customer: "לקוח לדוגמה", idLast4: "1234", action: "להציג את הפער בריסק מול הכיסוי הקיים", due: "2026-12-08" },
  { id: "n2", entity: "liba", repKey: "yoed", customer: "לקוח לדוגמה ב", idLast4: "5678", action: "לחזור אחרי אין מענה", due: "2026-12-08" },
  { id: "n3", entity: "shemesh", repKey: "doron", customer: "לקוח לדוגמה ד", idLast4: "4401", action: "לסיים ערכת פדיון ולשלוח לחתימה", due: "2026-12-09" },
];

export function visibleActions(persona: OfficePersona, entity: Entity): NextAction[] {
  return ACTIONS.filter((item) => item.entity === entity && canSeeRep(persona, item.repKey));
}

export type LeadSource = { id: string; label: string; leads: number; entity: Entity };

export const LEAD_SOURCES: LeadSource[] = [
  { id: "fb", label: "פייסבוק ואינסטגרם", leads: 18, entity: "liba" },
  { id: "google", label: "שיחה נכנסת מגוגל", leads: 4, entity: "liba" },
  { id: "referral", label: "המלצת לקוח", leads: 3, entity: "liba" },
  { id: "manual", label: "הקלדה ידנית", leads: 2, entity: "liba" },
  { id: "wa", label: "וואטסאפ", leads: 6, entity: "shemesh" },
];

export function distribute(leads: number, capacities: number[]): number[] {
  const total = capacities.reduce((sum, value) => sum + value, 0);
  if (total <= 0 || leads <= 0) return capacities.map(() => 0);
  const raw = capacities.map((capacity) => (leads * capacity) / total);
  const floors = raw.map((value) => Math.floor(value));
  let left = leads - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - floors[index] }))
    .sort((a, b) => b.fraction - a.fraction);
  for (const item of order) {
    if (left <= 0) break;
    floors[item.index] += 1;
    left -= 1;
  }
  return floors;
}

export type BackupPoint = { id: string; at: string; kind: "continuous" | "daily" };

export const BACKUPS: BackupPoint[] = [
  { id: "b1", at: "2026-12-08T08:00:00.000Z", kind: "daily" },
  { id: "b2", at: "2026-12-08T10:15:00.000Z", kind: "continuous" },
];

export function canRestore(persona: OfficePersona): boolean {
  return persona.role === "principal";
}
