import type { Metadata } from "next";
import { DialerScreen } from "@/components/office/dialer-screen";

export const metadata: Metadata = { title: "חייגן" };

export default function DialerPage() {
  return <DialerScreen />;
}
