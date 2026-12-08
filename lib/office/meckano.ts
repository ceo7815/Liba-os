import type { RepKey } from "@/lib/office/types";

export type Attendance = {
  repKey: RepKey;
  hours: number;
  source: "meckano-mock";
  note: string;
};

export interface MeckanoAdapter {
  attendance(repKey: RepKey): Attendance;
}

/** No Meckano credentials. Hours are sample figures for the status board. */
export const meckano: MeckanoAdapter = {
  attendance(repKey) {
    const hours = repKey === "shalev" ? 6.5 : repKey === "yoed" ? 7.25 : 5;
    return {
      repKey,
      hours,
      source: "meckano-mock",
      note: "נוכחות מדומה. לא נמשכו שעות מ־Meckano.",
    };
  },
};
