const SECRET_KEY = /secret|token|password|api[_-]?code|authorization|cookie|key/i;

export type OfficeLogLevel = "info" | "error";

export type OfficeLogFields = Record<string, string | number | boolean | null>;

/** One JSON line. Drops anything that looks like a credential. */
export function officeLogLine(level: OfficeLogLevel, event: string, fields: OfficeLogFields = {}): string {
  const safe: OfficeLogFields = {};
  for (const [key, value] of Object.entries(fields)) {
    if (key !== "idempotencyKey" && SECRET_KEY.test(key)) continue;
    if (typeof value === "string" && value.length > 240) {
      safe[key] = value.slice(0, 240);
      continue;
    }
    safe[key] = value;
  }
  return JSON.stringify({
    ts: new Date().toISOString(),
    scope: "office",
    level,
    event,
    ...safe,
  });
}

export function logOffice(level: OfficeLogLevel, event: string, fields: OfficeLogFields = {}): void {
  const line = officeLogLine(level, event, fields);
  if (level === "error") console.error(line);
  else console.info(line);
}

export function officeHealth() {
  return { ok: true as const, service: "office" as const };
}
