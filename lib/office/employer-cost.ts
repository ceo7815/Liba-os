import type { PayrollEmployeeRow } from "@/lib/employees/payroll";

export type CostLine = {
  name: string;
  wage: number;
  pension: number;
  otherKnown: number;
  payrollTotal: number;
  explained: number;
  unexplained: number;
  nationalInsurance: null;
  flags: string[];
};

type PayrollSlice = Pick<
  PayrollEmployeeRow,
  "fullName" | "agreementWage" | "volumeWage" | "settledWage" | "pensionWage" | "monthlyCosts" | "leadCosts" | "total"
>;

const FLAGS = [
  "ביטוח לאומי לא מופיע כשדה בפלט השכר הקיים",
  "הפרשות מעביד מעבר לפנסיה לא ניתנות לגזירה בלי רואה החשבון",
];

/** Reads a payroll row. Does not call the payroll engine. */
export function costFromPayrollRow(row: PayrollSlice): CostLine {
  const wage = round(row.agreementWage + row.volumeWage + row.settledWage);
  const otherKnown = round(row.monthlyCosts + row.leadCosts);
  const explained = round(wage + row.pensionWage + otherKnown);
  return {
    name: row.fullName,
    wage,
    pension: row.pensionWage,
    otherKnown,
    payrollTotal: row.total,
    explained,
    unexplained: round(row.total - explained),
    nationalInsurance: null,
    flags: FLAGS,
  };
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Sample payroll-shaped rows. Not produced by buildPayrollLedger. */
export const SAMPLE_PAYROLL_ROWS: PayrollSlice[] = [
  {
    fullName: "שלו צפניה",
    agreementWage: 8000,
    volumeWage: 1200,
    settledWage: 0,
    pensionWage: 600,
    monthlyCosts: 200,
    leadCosts: 150,
    total: 11000,
  },
  {
    fullName: "יועד",
    agreementWage: 7500,
    volumeWage: 2500,
    settledWage: 0,
    pensionWage: 700,
    monthlyCosts: 200,
    leadCosts: 100,
    total: 11000,
  },
];
