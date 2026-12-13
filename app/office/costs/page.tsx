import type { Metadata } from "next";
import { CostsScreen } from "@/components/office/reports-screens";

export const metadata: Metadata = { title: "עלות מעביד" };

export default function CostsPage() {
  return <CostsScreen />;
}
