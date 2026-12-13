import type { Metadata } from "next";
import dynamic from "next/dynamic";

export const metadata: Metadata = { title: "מסך תור החיוג" };

const DialerScreen = dynamic(
  () => import("@/components/office/dialer-screen").then((mod) => mod.DialerScreen),
  { loading: () => <p className="p-6 text-sm">טוען את תור החיוג…</p> },
);

export default function DialerPage() {
  return <DialerScreen />;
}
