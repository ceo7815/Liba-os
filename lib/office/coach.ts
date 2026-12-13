export type CoachContext = {
  customerLast4: string;
  moment: "during" | "after";
  outcome?: string;
};

export type CoachNote = {
  title: string;
  body: string;
  provider: string;
};

/** A coach implementation. The demo provider does not call a network or read a key. */
export interface CoachProvider {
  id: string;
  label: string;
  advise(context: CoachContext): CoachNote;
}

export const mockCoach: CoachProvider = {
  id: "mock",
  label: "מאמן הדגמה",
  advise(context) {
    if (context.moment === "during") {
      return {
        provider: this.label,
        title: "בזמן השיחה",
        body: `עם לקוח ****${context.customerLast4}: סכם את מה שביקש, הצג את הקיים בלי להמעיט בו, וסמן שהמחיר הוא אומדן עד אישור החברה.`,
      };
    }
    return {
      provider: this.label,
      title: "אחרי השיחה",
      body: `התוצאה שנרשמה: ${context.outcome || "לא עודכנה"}. קבע מועד המשך או סטטוס לפני סגירת הכרטיס. זו טיוטת אימון, לא ניתוח של שיחה אמיתית.`,
    };
  },
};

const PROVIDERS: Record<string, CoachProvider> = {
  mock: mockCoach,
};

export function coachProvider(id: string): CoachProvider | null {
  return PROVIDERS[id] ?? null;
}

export function listCoachProviders(): CoachProvider[] {
  return Object.values(PROVIDERS);
}
