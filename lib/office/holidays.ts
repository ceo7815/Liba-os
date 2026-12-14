export const HOLIDAY_APPROVAL = "pending-shai" as const;

export type Holiday = { date: string; name: string; approval: typeof HOLIDAY_APPROVAL };

/**
 * Major yom-tov days in Israel for 2026–2027, plus חג הבנות on 2026-12-10
 * (the date the touchpoint queue treats as a holiday).
 * Seeded from @hebcal/core (IL) on 8.12.2026.
 * Not approved by Shai. Other Chanukah days and memorial days are not in this list.
 */
export const HOLIDAYS: Holiday[] = [
  ["2026-04-02", "פסח א׳"],
  ["2026-04-08", "פסח ז׳"],
  ["2026-05-22", "שבועות"],
  ["2026-09-12", "ראש השנה"],
  ["2026-09-13", "ראש השנה ב׳"],
  ["2026-09-21", "יום כיפור"],
  ["2026-09-26", "סוכות א׳"],
  ["2026-10-03", "שמיני עצרת"],
  ["2026-12-10", "חג הבנות"],
  ["2027-04-22", "פסח א׳"],
  ["2027-04-28", "פסח ז׳"],
  ["2027-06-11", "שבועות"],
  ["2027-10-02", "ראש השנה"],
  ["2027-10-03", "ראש השנה ב׳"],
  ["2027-10-11", "יום כיפור"],
  ["2027-10-16", "סוכות א׳"],
  ["2027-10-23", "שמיני עצרת"],
].map(([date, name]) => ({ date, name, approval: HOLIDAY_APPROVAL }));

const BY_DATE = new Map(HOLIDAYS.map((row) => [row.date, row]));

export function holidayOn(iso: string): Holiday | null {
  return BY_DATE.get(iso) ?? null;
}

export function isShabbat(iso: string): boolean {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return false;
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 6;
}

export function isBlockedDay(iso: string): { blocked: boolean; reason: string } {
  if (isShabbat(iso)) return { blocked: true, reason: "שבת" };
  const holiday = holidayOn(iso);
  if (holiday) return { blocked: true, reason: `חג (${holiday.name}) · ממתין לאישור שי` };
  return { blocked: false, reason: "" };
}
