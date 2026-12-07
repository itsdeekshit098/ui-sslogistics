export type PartKind = "electrical" | "engine" | "brakes" | "tyres" | "body" | "other";

const RULES: Array<[PartKind, RegExp]> = [
  ["brakes", /brake/i],
  ["tyres", /tyre|tire|wheel|puncture/i],
  ["electrical", /electric|battery|alternator|starter|wiring|light|horn|fuse/i],
  ["body", /body|paint|dent|glass|seat/i],
  ["engine", /engine|clutch|gear|service|servicing|oil|radiator|turbo|pump|mechanical|suspension/i],
];

/** Which kind of work a part, repair or trade is, from its words; "other" when nothing matches. */
export function partKind(text: string | null | undefined): PartKind {
  const t = text ?? "";
  return RULES.find(([, re]) => re.test(t))?.[0] ?? "other";
}
