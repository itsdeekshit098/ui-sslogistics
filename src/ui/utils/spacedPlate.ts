/** "TS10UF2209" → "TS 10 UF 2209": a space wherever letters meet digits, as on the plate itself. */
export function spacedPlate(number: string): string {
  return number
    .replace(/\s+/g, "")
    .replace(/([A-Za-z])(\d)|(\d)([A-Za-z])/g, (_, a, b, c, d) => (a ? `${a} ${b}` : `${c} ${d}`))
    .toUpperCase();
}

/** The same, for a number inside a sentence or a table: it never breaks across two lines. */
export function plateText(number: string): string {
  return spacedPlate(number).replace(/ /g, "\u00a0");
}
