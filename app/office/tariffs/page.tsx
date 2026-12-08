import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = { title: "השוואת חברות" };

const TariffScreen = dynamic(
  () => import("@/components/office/tariff-screen").then((mod) => mod.TariffScreen),
  { loading: () => <p className="p-6 text-sm">טוען את השוואת החברות…</p> },
);

export default function TariffsPage() {
  return <TariffScreen />;
}
