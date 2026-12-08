/** Israeli ID check digit. The office UI stores and shows the last four digits only. */
export function isIsraeliId(value: string): boolean {
  const digits = value.replace(/\D/g, "").padStart(9, "0");
  if (!/^\d{9}$/.test(digits) || digits === "000000000") return false;
  let sum = 0;
  for (let i = 0; i < 9; i += 1) {
    let n = Number(digits[i]) * ((i % 2) + 1);
    if (n > 9) n -= 9;
    sum += n;
  }
  return sum % 10 === 0;
}

export function last4(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits.slice(-4).padStart(4, "•");
}

export function maskId(lastFour: string): string {
  const digits = lastFour.replace(/\D/g, "").slice(-4);
  return `\u2066****${digits || "••••"}\u2069`;
}

export function isMobile(value: string): boolean {
  return /^05\d-?\d{7}$/.test(value.trim());
}

export function luhn(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 12 || digits.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
  }
  return sum % 10 === 0;
}

/** Accept a card only long enough to check it, then keep the last four. */
export function retainCardLast4(value: string): { ok: boolean; last4: string } {
  if (!luhn(value)) return { ok: false, last4: "" };
  return { ok: true, last4: value.replace(/\D/g, "").slice(-4) };
}
