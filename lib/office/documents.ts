import type { CompanyId } from "@/lib/office/types";

export type KitDocument = {
  id: string;
  title: string;
  required: boolean;
  included: boolean;
  regulatory: boolean;
  note: string;
};

const REGULATORY = [
  ["disclosure", "גילוי נאות"],
  ["suitability", "מסמך התאמה"],
  ["call-summary", "סיכום שיחה"],
  ["har-auth", "הרשאה להר הביטוח"],
  ["premium-path", "הצעה והתפתחות פרמיה"],
  ["ops-form", "טופס תפעול ליבה"],
] as const;

export function documentKit(input: {
  companyId: CompanyId | null;
  product: "life" | "critical";
  cancelling: boolean;
  appointing: boolean;
}): KitDocument[] {
  const docs: KitDocument[] = [
    {
      id: "proposal",
      title: "טופס הצעה",
      required: true,
      included: true,
      regulatory: false,
      note: "נבחר לפי חברה ומוצר. בלי הצהרת בריאות",
    },
  ];

  for (const [id, title] of REGULATORY) {
    docs.push({
      id,
      title,
      required: true,
      included: true,
      regulatory: true,
      note: "פריט רגולטורי",
    });
  }

  if (input.companyId === "phoenix" && input.product === "critical") {
    docs.push({
      id: "phoenix-ci",
      title: "מסמך מחלות קשות, הפניקס",
      required: true,
      included: true,
      regulatory: false,
      note: "נצפה בערכה לדוגמה",
    });
  }

  if (input.companyId === "migdal") {
    docs.push({
      id: "migdal-health",
      title: "בריאות 170 ומזור",
      required: input.product === "critical",
      included: input.product === "critical",
      regulatory: false,
      note: "נצפה בערכת מזור. לא הצהרת בריאות",
    });
  }

  if (input.cancelling) {
    docs.push({
      id: "cancel",
      title: "ביטול או נספח ג׳",
      required: true,
      included: true,
      regulatory: true,
      note: "כיסוי שמבוטל",
    });
  }

  if (input.appointing) {
    docs.push({
      id: "appointment",
      title: "מינוי סוכן",
      required: true,
      included: true,
      regulatory: false,
      note: input.companyId === "harel" ? "נצפה בערכת הראל" : "לכל מבוטח",
    });
  }

  docs.push({
    id: "health-declaration",
    title: "הצהרת בריאות",
    required: false,
    included: false,
    regulatory: false,
    note: "לא נכללת. נחתמת בתהליך של חברת הביטוח",
  });

  return docs;
}

export function kitReady(docs: KitDocument[]): boolean {
  return docs.every((doc) => !doc.required || doc.included) && docs.some((doc) => doc.id === "health-declaration" && !doc.included);
}
