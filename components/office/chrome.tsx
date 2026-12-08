"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function IconBadge({
  icon: Icon,
  tone = "sun",
}: {
  icon: LucideIcon;
  tone?: "sun" | "teal" | "violet" | "green" | "coral";
}) {
  const toneClass = {
    sun: "bg-[#fff4cc] text-[#c48400]",
    teal: "bg-[#e5f7f8] text-[#0e8f9c]",
    violet: "bg-[#ece9ff] text-[#5b4de0]",
    green: "bg-[#e7f8ef] text-[#128a52]",
    coral: "bg-[#ffe8ee] text-[#e4455d]",
  }[tone];
  return (
    <span className={cn("grid size-11 shrink-0 place-items-center rounded-2xl", toneClass)}>
      <Icon className="size-5" aria-hidden />
    </span>
  );
}

export function ScreenTitle({
  icon,
  tone = "sun",
  kicker,
  title,
  detail,
}: {
  icon: LucideIcon;
  tone?: "sun" | "teal" | "violet" | "green" | "coral";
  kicker?: string;
  title: React.ReactNode;
  detail?: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <IconBadge icon={icon} tone={tone} />
      <div className="min-w-0">
        {kicker ? <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">{kicker}</p> : null}
        <h1 className="mt-1 text-[1.65rem] font-semibold leading-tight tracking-tight sm:text-2xl">{title}</h1>
        {detail ? <div className="mt-2 max-w-2xl text-sm text-muted-foreground">{detail}</div> : null}
      </div>
    </div>
  );
}

export function Glass({
  children,
  className,
  index = 0,
}: {
  children: React.ReactNode;
  className?: string;
  index?: number;
}) {
  return (
    <section
      className={cn("glass glass-noise enter p-4 sm:p-5", className)}
      style={{ ["--i" as string]: index }}
    >
      {children}
    </section>
  );
}

export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium text-foreground">
        {label}
        {required ? <span className="text-[#e4455d]"> *</span> : null}
      </span>
      <div className="mt-1.5">{children}</div>
      {hint ? <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span> : null}
    </label>
  );
}

export const fieldClass =
  "h-11 w-full rounded-2xl border border-black/10 bg-white/80 px-3 text-sm outline-none transition focus:border-[#e0a000] focus:ring-2 focus:ring-[#ffd60a]/40";

export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn" | "bad" | "sun";
}) {
  const toneClass = {
    neutral: "bg-[#f2f2f4] text-[#1d1d1f]",
    ok: "bg-[#e7f8ef] text-[#0d7a45]",
    warn: "bg-[#fff4cc] text-[#8a5a00]",
    bad: "bg-[#ffe8ee] text-[#c2263d]",
    sun: "bg-[#fff4cc] text-[#1a1204]",
  }[tone];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold", toneClass)}>
      {children}
    </span>
  );
}
