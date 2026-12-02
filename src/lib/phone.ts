/** A phone field's text kept to what it can hold: digits only, at most 10 (Indian mobile numbers). */
export function phoneDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}
