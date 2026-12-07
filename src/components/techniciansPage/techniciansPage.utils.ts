/** A technician's trades as one line: "Brakes, tyres, electrical". */
export function specialtiesLine(specializations: string[]): string | null {
  const list = specializations.map((s) => s.trim()).filter(Boolean);
  if (list.length === 0) return null;
  return list.map((s, i) => (i === 0 ? s : s.toLowerCase())).join(", ");
}
