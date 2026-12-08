import type { Metadata } from "next";
import { SecurityScreen } from "@/components/office/security-screen";

export const metadata: Metadata = { title: "אימות דו־שלבי" };

export default function SecurityPage() {
  return <SecurityScreen />;
}
