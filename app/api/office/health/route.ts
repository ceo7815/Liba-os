import { logOffice, officeHealth } from "@/lib/office/log";

export const dynamic = "force-dynamic";

/** Local status only. No database, no secrets, no outbound call. */
export function GET() {
  const body = officeHealth();
  logOffice("info", "health", body);
  return Response.json(body);
}
