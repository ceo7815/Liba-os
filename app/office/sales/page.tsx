import type { Metadata } from "next";
import { SalesScreen } from "@/components/office/sales-screen";

export const metadata: Metadata = { title: "מכירה" };

export default function SalesPage() {
  return <SalesScreen />;
}
