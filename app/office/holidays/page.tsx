import type { Metadata } from "next";
import { HolidayScreen } from "@/components/office/reports-screens";

export const metadata: Metadata = { title: "חגים" };

export default function HolidaysPage() {
  return <HolidayScreen />;
}
