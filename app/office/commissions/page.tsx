import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = { title: "מסך אימות" };

const CommissionsScreen = dynamic(
  () => import("@/components/office/commissions-screen").then((mod) => mod.CommissionsScreen),
  { loading: () => <p className="p-6 text-sm">טוען את מסך העמלות…</p> },
);

export default function CommissionsPage() {
  return <CommissionsScreen />;
}
