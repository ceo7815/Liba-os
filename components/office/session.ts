"use client";

import type { AuditEvent } from "@/lib/office/seed";
import type { Entity } from "@/lib/office/types";
import type { LockState } from "@/lib/office/commission";

const AUDIT_KEY = "office-audit-v1";
const LOCK_KEY = "office-lock-v1";
const MFA_KEY = "office-mfa-v1";
const MONTH_KEY = "office-month-v1";
const ENTITY_KEY = "office-entity-v1";

export function loadExtraAudit(): AuditEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(AUDIT_KEY);
    const parsed = raw ? (JSON.parse(raw) as AuditEvent[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordOfficeView(event: AuditEvent) {
  const events = loadExtraAudit();
  const stamp = event.at.slice(0, 16);
  if (events.some((item) => item.actor === event.actor && item.screen === event.screen && item.at.slice(0, 16) === stamp)) {
    return;
  }
  sessionStorage.setItem(AUDIT_KEY, JSON.stringify([event, ...events].slice(0, 40)));
  window.dispatchEvent(new Event("office-audit"));
}

function lockMap(): Record<string, LockState> {
  if (typeof window === "undefined") return {};
  try {
    const raw = sessionStorage.getItem(LOCK_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LockState>) : {};
  } catch {
    return {};
  }
}

export function lockKey(entity: Entity, month: string) {
  return `${entity}:${month}`;
}

export function loadLock(entity: Entity, month: string): LockState {
  return lockMap()[lockKey(entity, month)] ?? { shai: false, nadav: false, locked: false };
}

export function saveLock(entity: Entity, month: string, state: LockState) {
  const map = lockMap();
  map[lockKey(entity, month)] = state;
  sessionStorage.setItem(LOCK_KEY, JSON.stringify(map));
}

export function loadMfaOk(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(MFA_KEY) === "1";
}

export function saveMfaOk() {
  sessionStorage.setItem(MFA_KEY, "1");
}

export function loadMonth(): string {
  if (typeof window === "undefined") return "2026-12";
  const saved = sessionStorage.getItem(MONTH_KEY);
  return saved === "2026-11" || saved === "2026-12" ? saved : "2026-12";
}

export function saveMonth(month: string) {
  sessionStorage.setItem(MONTH_KEY, month);
}

export function loadEntity(personaId: string): "liba" | "shemesh" | null {
  if (typeof window === "undefined") return null;
  const saved = sessionStorage.getItem(`${ENTITY_KEY}:${personaId}`);
  return saved === "shemesh" || saved === "liba" ? saved : null;
}

export function saveEntity(personaId: string, entity: "liba" | "shemesh") {
  sessionStorage.setItem(`${ENTITY_KEY}:${personaId}`, entity);
}
