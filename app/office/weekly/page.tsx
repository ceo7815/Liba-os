import type { Metadata } from "next";
import { WeeklyScreen } from "@/components/office/reports-screens";

export const metadata: Metadata = { title: "דוח שבועי" };

export default function WeeklyPage() {
  return <WeeklyScreen />;
}
