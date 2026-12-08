import type { Metadata } from "next";
import { BackupScreen } from "@/components/office/ops-screens";

export const metadata: Metadata = { title: "גיבוי" };

export default function BackupPage() {
  return <BackupScreen />;
}