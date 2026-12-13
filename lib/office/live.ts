import { officeLiveReadEnabled } from "@/lib/office/flags";

export type LiveOfficeSlice = {
  enabled: true;
  calls: number;
  latestCall: string | null;
  cdrReceipts: number;
  surenseItems: number | null;
  salesRows: number | null;
  note: string;
};

/** Counts only. No customer names, phones, or recordings leave this function. */
export async function readOfficeLiveSlice(): Promise<LiveOfficeSlice | null> {
  if (!officeLiveReadEnabled()) return null;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return {
      enabled: true,
      calls: 0,
      latestCall: null,
      cdrReceipts: 0,
      surenseItems: null,
      salesRows: null,
      note: "הדגל דולק, אבל אין חיבור לקריאה במסד.",
    };
  }

  const { createAdminClient } = await import("@/lib/supabase/admin");
  const admin = createAdminClient();
  const [calls, cdr, leads, workbook] = await Promise.all([
    admin.from("calls").select("id, call_date", { count: "exact" }).order("call_date", { ascending: false }).limit(1),
    admin.from("voicenter_cdr_receipts").select("id", { count: "exact", head: true }),
    admin.from("lead_control_snapshots").select("items").eq("id", 1).maybeSingle(),
    loadSalesCount(),
  ]);

  const items = Array.isArray(leads.data?.items) ? leads.data.items.length : null;
  const latest = calls.data?.[0]?.call_date;
  const failed = [calls.error, cdr.error, leads.error].some(Boolean);
  return {
    enabled: true,
    calls: calls.count ?? 0,
    latestCall: typeof latest === "string" ? latest : null,
    cdrReceipts: cdr.count ?? 0,
    surenseItems: items,
    salesRows: workbook,
    note: failed ? "חלק מהקריאות נכשלו. לא נכתבה שורה." : "קריאה בלבד. לא נכתבה שורה.",
  };
}

async function loadSalesCount(): Promise<number | null> {
  try {
    const { loadSalesExcelWorkbook, workbookStats } = await import("@/lib/sales-dashboard/workbook-store");
    const payload = await loadSalesExcelWorkbook();
    return payload ? workbookStats(payload.sheets).rowCount : null;
  } catch {
    return null;
  }
}
