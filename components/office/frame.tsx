"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  ClipboardCheck,
  Landmark,
  LockKeyhole,
  MessageCircle,
  Phone,
  Receipt,
  Scale,
  Shield,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  Users,
  WalletCards,
  Send,
} from "lucide-react";
import { Aurora } from "@/components/brand/aurora";
import { LogoBadge } from "@/components/brand/logo-badge";
import { loadEntity, recordOfficeView, saveEntity } from "@/components/office/session";
import { can, isKnownPersona, PERSONAS, personaById, type OfficePersonaId } from "@/lib/office/roles";
import type { Entity } from "@/lib/office/types";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/office", label: "בית", icon: Landmark, audit: false, group: "היום" },
  { href: "/office/dialer", label: "תור החיוג", icon: Phone, audit: false, group: "היום" },
  { href: "/office/touchpoints", label: "תור אישור הודעות", icon: MessageCircle, audit: false, group: "היום" },
  { href: "/office/coach", label: "מאמן מכירות", icon: Sparkles, audit: false, group: "היום" },
  { href: "/office/sales", label: "דף המכירה", icon: ClipboardCheck, audit: false, group: "עבודה" },
  { href: "/office/tariffs", label: "השוואת חברות", icon: Scale, audit: false, group: "עבודה" },
  { href: "/office/coverage", label: "הר הביטוח", icon: Shield, audit: false, group: "עבודה" },
  { href: "/office/redemptions", label: "פדיונות", icon: Receipt, audit: false, group: "עבודה" },
  { href: "/office/commissions", label: "עמלות", icon: Scale, audit: false, group: "כסף" },
  { href: "/office/collections", label: "דוח יתרות", icon: WalletCards, audit: false, group: "כסף" },
  { href: "/office/sumit", label: "חבילות לרו״ח", icon: Send, audit: false, group: "כסף" },
  { href: "/office/team", label: "דף צוות", icon: Users, audit: false, group: "היום" },
  { href: "/office/numbers", label: "מספר עסקי", icon: Phone, audit: false, group: "היום" },
  { href: "/office/actions", label: "הפעולה הבאה", icon: ClipboardCheck, audit: false, group: "עבודה" },
  { href: "/office/leads", label: "לידים", icon: MessageCircle, audit: false, group: "עבודה" },
  { href: "/office/backup", label: "שחזור מגיבוי", icon: Shield, audit: false, group: "מערכת" },
  { href: "/office/weekly", label: "דוח שבועי", icon: Send, audit: false, group: "כסף" },
  { href: "/office/costs", label: "עלות מעביד", icon: WalletCards, audit: false, group: "כסף" },
  { href: "/office/holidays", label: "חגים", icon: CalendarDays, audit: false, group: "היום" },
  { href: "/office/roles", label: "משתמשים והרשאות", icon: Users, audit: false, group: "מערכת" },
  { href: "/office/readiness", label: "מוכנות דגלים", icon: ShieldCheck, audit: false, principal: true, group: "מערכת" },
  { href: "/office/import", label: "ייבוא יבש", icon: FileSpreadsheet, audit: false, principal: true, group: "מערכת" },
  { href: "/office/audit", label: "יומן ביקורת", icon: ShieldCheck, audit: true, group: "מערכת" },
  { href: "/office/security", label: "אימות", icon: LockKeyhole, audit: false, group: "מערכת" },
] as const;

export function OfficeFrame({
  demo,
  children,
}: {
  profile: Profile;
  demo: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const rawPersona = params.get("as") as OfficePersonaId | null;
  const persona = personaById(rawPersona);
  const personaKnown = isKnownPersona(rawPersona);
  const explicitEntity = params.get("entity");
  const [rememberedEntity, setRememberedEntity] = useState<Entity | null>(null);
  const entity: Entity =
    explicitEntity === "shemesh" || explicitEntity === "liba"
      ? explicitEntity
      : rememberedEntity ?? (persona.role === "team_lead" ? "shemesh" : "liba");
  const query = params.toString();

  const links = useMemo(
    () =>
      NAV.filter((item) => {
        if ("principal" in item && item.principal && persona.role !== "principal") return false;
        return item.audit ? can(persona, "audit") : true;
      }),
    [persona],
  );

  useEffect(() => {
    const screen = NAV.find((item) => item.href === pathname)?.label ?? pathname;
    recordOfficeView({
      id: `${persona.id}-${pathname}-${Date.now()}`,
      at: new Date().toISOString(),
      actor: persona.name,
      role: persona.roleLabel,
      entity,
      screen,
      subject: entity === "liba" ? "ליבה" : "שמש",
      retentionUntil: "2033-12-08",
    });
  }, [pathname, persona.id, persona.name, persona.roleLabel, entity]);

  useEffect(() => {
    if (explicitEntity === "shemesh" || explicitEntity === "liba") {
      saveEntity(persona.id, explicitEntity);
      return;
    }
    setRememberedEntity(loadEntity(persona.id));
  }, [explicitEntity, persona.id]);

  function pushQuery(next: { as?: string; entity?: Entity }) {
    const q = new URLSearchParams(params.toString());
    if (next.as) q.set("as", next.as);
    if (next.entity) q.set("entity", next.entity);
    router.replace(`${pathname}?${q.toString()}`);
  }

  function href(path: string) {
    return query ? `${path}?${query}` : path;
  }

  return (
    <div className="os-mesh flex h-dvh max-h-dvh min-h-0 overflow-hidden bg-background text-foreground">
      <Aurora />
      <aside className="hidden w-[18.5rem] shrink-0 flex-col bg-transparent p-4 pe-3 print:hidden lg:flex">
        <div className="side-glass flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-black/[0.06] bg-white/70 shadow-card backdrop-blur-xl">
          <div className="px-5 pb-4 pt-7">
            <LogoBadge centered href="/office" className="w-full" />
            <p className="mt-3 text-center text-[11px] font-semibold tracking-[0.14em] text-muted-foreground">
              ניהול ועמלות
            </p>
          </div>
          <nav className="flex flex-1 flex-col gap-4 overflow-y-auto px-3 pb-3">
            {["היום", "עבודה", "כסף", "מערכת"].map((group) => {
              const items = links.filter((item) => item.group === group);
              if (items.length === 0) return null;
              return (
                <div key={group}>
                  <p className="mb-1 px-3 text-[10px] font-semibold tracking-[0.16em] text-muted-foreground">{group}</p>
                  <div className="space-y-0.5">
                    {items.map((item) => {
                      const active = pathname === item.href;
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={href(item.href)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-2.5 rounded-full px-3 py-2 text-[13px] font-medium transition-colors",
                            active ? "nav-live" : "text-muted-foreground hover:bg-white/70 hover:text-foreground",
                          )}
                        >
                          <Icon className="size-4" aria-hidden="true" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </nav>
          <div className="space-y-3 border-t border-black/5 px-4 py-4">
            <PersonaSelect value={persona.id} onChange={(as) => pushQuery({ as })} />
            <EntitySwitch entity={entity} onChange={(value) => pushQuery({ entity: value })} />
          </div>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <a href="#office-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-2">
          דלג לתוכן
        </a>
        {!personaKnown ? (
          <p className="mx-4 rounded-2xl bg-[#ffe8ee] px-3 py-2 text-sm text-[#c2263d]" role="alert">
            התפקיד שבכתובת לא קיים. מוצג מסך של נציג, בלי הרשאות ניהול.
          </p>
        ) : null}
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 lg:px-8">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">
              {entity === "liba" ? "ליבה" : "שמש"} · {persona.roleLabel}
            </p>
            <p className="truncate text-sm font-semibold">{persona.name}</p>
          </div>
          <div className="flex items-center gap-2 print:hidden lg:hidden">
            <EntitySwitch entity={entity} onChange={(value) => pushQuery({ entity: value })} />
            <PersonaSelect value={persona.id} onChange={(as) => pushQuery({ as })} compact />
          </div>
          {demo ? (
            <p className="hidden rounded-full bg-white/70 px-3 py-1 text-[11px] font-medium text-muted-foreground sm:block">
              הדגמה על נתוני דוגמה
            </p>
          ) : null}
        </header>
        <main id="office-main" className="min-h-0 flex-1 overflow-x-clip overflow-y-auto px-4 pb-6 pt-1 sm:px-6 lg:px-8 lg:pb-10">
          <div key={`${pathname}-${persona.id}-${entity}`} className="enter mx-auto flex w-full max-w-6xl flex-col gap-4">
            {children}
          </div>
        </main>
        <nav className="z-30 shrink-0 overflow-x-auto border-t border-black/5 bg-white/90 px-2 py-2 backdrop-blur-xl print:hidden lg:hidden">
          <ul className="flex min-w-max gap-1 text-[11px] font-medium">
            {links.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link href={href(item.href)} className={cn("flex items-center gap-1.5 rounded-full px-3 py-2", active ? "bg-[#fff4cc]" : "text-muted-foreground")}>
                    <Icon className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function PersonaSelect({
  value,
  onChange,
  compact = false,
}: {
  value: string;
  onChange: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <label className="block text-[11px] font-medium text-muted-foreground">
      {compact ? null : "צופים בתור"}
      <select
        aria-label="בחירת תפקיד להדגמה"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "mt-1 w-full rounded-full border border-black/10 bg-white/80 px-3 py-2 text-sm font-semibold text-foreground",
          compact && "mt-0 max-w-40",
        )}
      >
        {PERSONAS.map((persona) => (
          <option key={persona.id} value={persona.id}>
            {persona.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function EntitySwitch({ entity, onChange }: { entity: Entity; onChange: (entity: Entity) => void }) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-full bg-[#f2f2f4] p-1 text-xs font-semibold">
      {(["liba", "shemesh"] as const).map((value) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          className={cn(
            "rounded-full px-2 py-1.5",
            entity === value ? "bg-white shadow-sm" : "text-muted-foreground",
          )}
        >
          {value === "liba" ? "ליבה" : "שמש"}
        </button>
      ))}
    </div>
  );
}
