import type { Metadata } from "next";
import { LeadsScreen } from "@/components/office/ops-screens";

export const metadata: Metadata = { title: "מקורות ליד" };

export default function LeadsPage() {
  return <LeadsScreen />;
}
