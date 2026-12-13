import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = { title: "דף המכירה" };

const SalesScreen = dynamic(
  () => import("@/components/office/sales-screen").then((mod) => mod.SalesScreen),
  { loading: () => <p className="p-6 text-sm">טוען את דף המכירה…</p> },
);

export default function SalesPage() {
  return <SalesScreen />;
}
