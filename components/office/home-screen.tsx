"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpLeft, Phone, Scale, Shield, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import { Glass, IconBadge, Pill } from "@/components/office/chrome";
import { loadMfaOk } from "@/components/office/session";
import { CountUp } from "@/components/ui/count-up";
import { formatIls } from "@/lib/format/numbers";
import { voicenter, VSIGN_LIMIT, VSIGN_USED } from "@/lib/office/adapters";
import { buildMonthReport, presentReport } from "@/lib/office/commission";
import { can, personaById } from "@/lib/office/roles";
import { balanceBucket, isOpenBalance, SOURCE_ROWS, TARGETS } from "@/lib/office/seed";
import { bookedFromLines, collectionTarget, monthCollection, TIE_MONTH } from "@/lib/office/tieout";
import { visibleBalances } from "@/lib/office/visibility";
import type { Entity } from "@/lib/office/types";
import { useEffect, useState } from "react";

export function HomeScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const query = params.toString();
  const href = (path: string) => (query ? `${path}?${query}` : path);
  const companyCollection = monthCollection(entity, TIE_MONTH);
  const ownCollection = bookedFromLines(presentReport(buildMonthReport(SOURCE_ROWS, entity, TIE_MONTH), persona).lines);
  const collection = can(persona, "see_company_profit") ? companyCollection : ownCollection;
  const target = collectionTarget(entity);
  const ratio = target > 0 ? Math.min(100, Math.round((collection / target) * 100)) : 0;
  const quick = persona.id === "shai"
    ? [
        { path: "/office/commissions", label: "לאשר את דצמבר" },
        { path: "/office/touchpoints", label: "לאשר הודעות" },
        { path: "/office/sumit", label: "חבילה לרואה החשבון" },
      ]
    : persona.id === "nadav"
      ? [
          { path: "/office/commissions", label: "לאשר את דצמבר" },
          { path: "/office/sumit", label: "חבילה לרואה החשבון" },
        ]
      : persona.role === "team_lead"
        ? [
            { path: "/office/commissions", label: "העמלה ועמלת העל" },
            { path: "/office/dialer", label: "תור הצוות" },
          ]
        : persona.role === "controller"
          ? [
              { path: "/office/collections", label: "דוח יתרות" },
              { path: "/office/sumit", label: "מה יקבל הרואה חשבון" },
            ]
          : [
              { path: "/office/sales", label: "דף המכירה" },
              { path: "/office/dialer", label: "תור החיוג" },
              { path: "/office/commissions", label: "העמלה שלי" },
            ];
  const openOver = visibleBalances(persona, entity).filter(
    (row) => isOpenBalance(row) && balanceBucket(row.openedOn) === "over",
  ).length;
  const dialer = voicenter.status();
  const [mfa, setMfa] = useState(false);

  useEffect(() => {
    setMfa(loadMfaOk());
  }, []);

  return (
    <>
      <section className="kpi-hero kpi-cube enter grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <p className="text-[11px] font-semibold">{can(persona, "see_company_profit") ? "גבייה החודש מול היעד" : "הגבייה שלי החודש"}</p>
          <p className="mt-2 text-4xl">
            <CountUp value={collection} text={formatIls} />
          </p>
          <p className="mt-2 text-sm">
            {can(persona, "see_company_profit")
              ? `מתוך יעד ${formatIls(target)} · אותו מספר במסך האימות ובדוח של יום ראשון`
              : "רק העסקאות שלך. גביית החברה לא מוצגת כאן."}
          </p>
          {can(persona, "see_company_profit") ? (
            <div
              className="mt-4 h-2 overflow-hidden rounded-full bg-black/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={ratio}
              aria-label="גבייה החודש מול היעד"
            >
              <div className="h-full rounded-full bg-[#1a1204]" style={{ width: `${ratio}%` }} />
            </div>
          ) : null}
        </div>
        <div>
          <p className="text-[11px] font-semibold">רווח נקי של החודש</p>
          <p className="mt-2 text-4xl">
            <CountUp value={can(persona, "see_company_profit") ? TARGETS[entity].profit : 0} text={formatIls} />
          </p>
          <p className="mt-2 text-sm">
            {can(persona, "see_company_profit")
              ? "מספר הדגמה. זה לא דוח הרווח וההפסד הקיים"
              : "רווח החברה לא מוצג בתפקיד הזה"}
          </p>
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        {quick.map((item) => (
          <Link key={item.path} href={href(item.path)} className="inline-flex h-11 items-center rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Link href={href("/office/commissions")} className="block">
          <Glass index={1} className="h-full">
            <IconBadge icon={Scale} tone="sun" />
            <h2 className="mt-4 text-lg font-semibold">{can(persona, "see_all_rows") ? "מסך אימות" : "מסך עמלות"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">דצמבר 2026, מול שורות המקור, עם נעילה אחרי שי ונדב.</p>
          </Glass>
        </Link>
        <Link href={href("/office/collections")} className="block">
          <Glass index={2} className="h-full">
            <IconBadge icon={WalletCards} tone="coral" />
            <h2 className="mt-4 text-lg font-semibold">יתרות פתוחות</h2>
            <p className="mt-1 text-sm text-muted-foreground">{openOver} תיקים מעל 90 יום בישות הזו.</p>
          </Glass>
        </Link>
        <Link href={href(entity === "shemesh" ? "/office/redemptions" : "/office/sales")} className="block">
          <Glass index={3} className="h-full">
            <IconBadge icon={ArrowUpLeft} tone="teal" />
            <h2 className="mt-4 text-lg font-semibold">{entity === "shemesh" ? "טופס תפעול חדש שמש" : "דף המכירה"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {entity === "shemesh" ? "ערכת קופה בלי אמצעי תשלום בחתימה." : "השוואה מיידית, שלמות, ואז החתמה מדומה."}
            </p>
          </Glass>
        </Link>
        <Link href={href("/office/security")} className="block">
          <Glass index={4} className="h-full">
            <IconBadge icon={ShieldCheck} tone="violet" />
            <h2 className="mt-4 text-lg font-semibold">כניסה דו־שלבית</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {mfa ? "האימות המקומי אושר במכשיר הזה." : "TOTP מקומי. אין שליחת SMS."}
            </p>
          </Glass>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Link href={href("/office/dialer")} className="block">
          <Glass index={5} className="h-full">
            <IconBadge icon={Phone} tone="teal" />
            <h2 className="mt-4 text-lg font-semibold">תור החיוג</h2>
            <p className="mt-1 text-sm text-muted-foreground">תור, סטטוס חי, והתראת הפסקה. בלי חיוג אמיתי.</p>
          </Glass>
        </Link>
        <Link href={href("/office/coverage")} className="block">
          <Glass index={6} className="h-full">
            <IconBadge icon={Shield} tone="violet" />
            <h2 className="mt-4 text-lg font-semibold">הר הביטוח</h2>
            <p className="mt-1 text-sm text-muted-foreground">כיסוי קיים, פערים וכפל, מחובר להשוואה.</p>
          </Glass>
        </Link>
        <Link href={href("/office/coach")} className="block">
          <Glass index={7} className="h-full">
            <IconBadge icon={Sparkles} tone="sun" />
            <h2 className="mt-4 text-lg font-semibold">מאמן מכירות</h2>
            <p className="mt-1 text-sm text-muted-foreground">טיוטת טיפ מספק מקומי, בלי מפתח.</p>
          </Glass>
        </Link>
        <Link href={href("/office/sumit")} className="block">
          <Glass index={8} className="h-full">
            <IconBadge icon={WalletCards} tone="green" />
            <h2 className="mt-4 text-lg font-semibold">חבילות לרו״ח</h2>
            <p className="mt-1 text-sm text-muted-foreground">אישור שי ונדב. אין שליחה ל־SUMIT.</p>
          </Glass>
        </Link>
      </div>

      <Glass index={9}>
        <div className="flex flex-wrap items-center gap-2">
          <Pill tone="warn">החייגן על סימולציה</Pill>
          <Pill>{dialer.message}</Pill>
          <Pill tone="neutral">VSign {VSIGN_USED} מתוך {VSIGN_LIMIT} · רק תנאי חיתום</Pill>
        </div>
      </Glass>
    </>
  );
}
