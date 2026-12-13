import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = { title: "טופס תפעול חדש שמש" };

const RedemptionsScreen = dynamic(
  () => import("@/components/office/redemptions-screen").then((mod) => mod.RedemptionsScreen),
  { loading: () => <p className="p-6 text-sm">טוען את טופס התפעול…</p> },
);

export default function RedemptionsPage() {
  return <RedemptionsScreen />;
}
