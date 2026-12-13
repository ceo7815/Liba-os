import type { Metadata } from "next";
import { CoachScreen } from "@/components/office/coach-screen";

export const metadata: Metadata = { title: "מאמן" };

export default function CoachPage() {
  return <CoachScreen />;
}
