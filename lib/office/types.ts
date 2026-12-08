export type Entity = "liba" | "shemesh";

export type RepKey = "doron" | "shalev" | "yoed";

export type SourceKind = "redemption" | "insurance" | "appointment" | "clawback";

export type InvoiceStatus = "matched" | "mismatch" | "none";

/** A source row from a sample import. Not a customer of either company. */
export type SourceRow = {
  id: string;
  entity: Entity;
  month: string;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  kind: SourceKind;
  occurredOn: string;
  grossInclVat: number;
  monthlyPremium: number | null;
  sourceRef: string;
  sourceSystem: string;
  invoiceStatus: InvoiceStatus;
  invoiceNote: string;
  excelCommission: number | null;
  clawbackApproved: boolean;
};

export type BalanceRow = {
  id: string;
  entity: Entity;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  openedOn: string;
  amount: number;
  collected: number;
  markedPaid: boolean;
};

export type CompanyId =
  | "ayalon"
  | "hachshara"
  | "harel"
  | "clal"
  | "phoenix"
  | "migdal"
  | "menora"
  | "shlomo";

export const DEMO_TODAY = "2026-12-08";

export const COMPANY_LABEL: Record<CompanyId, string> = {
  ayalon: "איילון",
  hachshara: "הכשרה",
  harel: "הראל",
  clal: "כלל",
  phoenix: "הפניקס",
  migdal: "מגדל",
  menora: "מנורה",
  shlomo: "שלמה",
};
