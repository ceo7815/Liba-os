import type { Entity, RepKey } from "@/lib/office/types";

export type SumitDoc = {
  id: string;
  name: string;
  amount: number;
  matched: boolean;
};

export type SumitPackage = {
  id: string;
  entity: Entity;
  title: string;
  kind: "income" | "payroll";
  documents: SumitDoc[];
  shai: boolean;
  nadav: boolean;
  status: "draft" | "approved" | "ready";
};

export type FeeItem = {
  id: string;
  entity: Entity;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  agreed: number;
  collected: number;
  reminded: boolean;
};

export function approvePackage(pkg: SumitPackage, who: "shai" | "nadav"): SumitPackage {
  if (pkg.status !== "draft") return pkg;
  const next = { ...pkg, [who]: true };
  return { ...next, status: next.shai && next.nadav ? "approved" : "draft" };
}

/** Marks the package ready for a person to send. Does not send mail. */
export function preparePackage(pkg: SumitPackage): SumitPackage {
  if (pkg.status !== "approved") return pkg;
  return { ...pkg, status: "ready" };
}

export const PACKAGES: SumitPackage[] = [
  {
    id: "income-liba-12",
    entity: "liba",
    title: "חבילת הכנסות דצמבר 2026",
    kind: "income",
    shai: false,
    nadav: false,
    status: "draft",
    documents: [
      { id: "d1", name: "חשבונית דוגמה 104", amount: 2400, matched: true },
      { id: "d2", name: "קבלה דוגמה 88", amount: 1800, matched: false },
    ],
  },
  {
    id: "pay-liba-12",
    entity: "liba",
    title: "חבילת שכר דצמבר 2026",
    kind: "payroll",
    shai: false,
    nadav: false,
    status: "draft",
    documents: [{ id: "d3", name: "דוח שכר לדוגמה", amount: 0, matched: true }],
  },
  {
    id: "income-shemesh-12",
    entity: "shemesh",
    title: "חבילת הכנסות שמש דצמבר 2026",
    kind: "income",
    shai: false,
    nadav: false,
    status: "draft",
    documents: [{ id: "d4", name: "קבלה דוגמה 12", amount: 4000, matched: true }],
  },
];

export const FEES: FeeItem[] = [
  {
    id: "f1",
    entity: "shemesh",
    repKey: "doron",
    customer: "לקוח לדוגמה ד",
    idLast4: "4401",
    agreed: 4000,
    collected: 0,
    reminded: false,
  },
  {
    id: "f2",
    entity: "shemesh",
    repKey: "shalev",
    customer: "לקוח לדוגמה",
    idLast4: "1234",
    agreed: 2500,
    collected: 2500,
    reminded: true,
  },
];
