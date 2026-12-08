import type { Metadata } from "next";
import { RedemptionsScreen } from "@/components/office/redemptions-screen";

export const metadata: Metadata = { title: "פדיונות" };

export default function RedemptionsPage() {
  return <RedemptionsScreen />;
}
