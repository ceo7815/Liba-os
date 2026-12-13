/** Agorot rounding used by the new office commission engine. */
export const VAT_DIVISOR = 1.18;

export function agorot(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function exVat(grossInclVat: number): number {
  return grossInclVat / VAT_DIVISOR;
}
