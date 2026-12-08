import { coveragePortfolio } from "@/lib/office/coverage";
import type { CompanyId } from "@/lib/office/types";

export type AdapterMode = "mock";

export type CardFill = {
  mode: AdapterMode;
  wrote: false;
  fields: string[];
  message: string;
};

export type ExistingCover = {
  mode: AdapterMode;
  authorized: boolean;
  source: "har_habituah" | "customer";
  covers: { company: string; kind: string; sum: number; monthlyPremium: number }[];
  message: string;
};

export type SignTicket = {
  mode: AdapterMode;
  id: string;
  channel: "remote-sign" | "frontal";
  status: "sent" | "opened" | "signed";
  message: string;
};

export type DialerStatus = {
  mode: AdapterMode;
  connected: false;
  message: string;
};

export interface Sms2010Adapter {
  fillCustomerCard(fields: string[]): CardFill;
}

export interface HarHabituahAdapter {
  existingCovers(authorized: boolean): ExistingCover;
}

export interface RemoteSigningAdapter {
  sendKit(input: { customerLast4: string; channel: "remote-sign" | "frontal" }): SignTicket;
}

export interface InsurerPricingAdapter {
  sourceLabel(): string;
  observedCompanies(): CompanyId[];
}

export interface VoicenterAdapter {
  status(): DialerStatus;
  simulate(outcome: "answered" | "no_answer" | "other"): { connected: false; outcome: string; message: string };
}

export const sms2010: Sms2010Adapter = {
  fillCustomerCard(fields) {
    return {
      mode: "mock",
      wrote: false,
      fields,
      message: "מתאם מדומה. כרטיס הלקוח לא נכתב ב־SMS2010",
    };
  },
};

export const harHabituah: HarHabituahAdapter = {
  existingCovers(authorized) {
    const portfolio = coveragePortfolio(authorized);
    return {
      mode: "mock",
      authorized: portfolio.authorized,
      source: portfolio.source,
      covers: portfolio.policies.map((policy) => ({
        company: policy.company,
        kind: policy.kind,
        sum: policy.sum,
        monthlyPremium: policy.monthlyPremium,
      })),
      message: portfolio.message,
    };
  },
};

export const remoteSigning: RemoteSigningAdapter = {
  sendKit(input) {
    return {
      mode: "mock",
      id: `sign-${input.customerLast4}`,
      channel: input.channel,
      status: "sent",
      message: "הדמיה של החתמה מרחוק. לא נשלח קישור ולא נעשה שימוש ב־VSign",
    };
  },
};

export const insurerPricing: InsurerPricingAdapter = {
  sourceLabel: () => "תעריפון מהיר SMS2010, 7.12.2026, נתוני דוגמה",
  observedCompanies: () => ["ayalon", "hachshara", "harel", "clal", "phoenix", "migdal", "menora", "shlomo"],
};

export const voicenter: VoicenterAdapter = {
  status: () => ({
    mode: "mock",
    connected: false,
    message: "ממתין לאישור IP ולקוד API. אין חיוג ואין משיכת הקלטות",
  }),
  simulate: (outcome) => ({
    connected: false,
    outcome,
    message: "סימולציה מקומית. לא יצאה שיחה ל־Voicenter",
  }),
};

export const VSIGN_USED = 8;
export const VSIGN_LIMIT = 50;
