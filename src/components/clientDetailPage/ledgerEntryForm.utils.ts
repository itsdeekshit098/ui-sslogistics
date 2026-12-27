interface Owed {
  amount: number;
  /** "They owe you now", or "Their advance now" once they have paid too much. */
  label: (when: string) => string;
}

const owed = (position: number): Owed =>
  position < -0.004
    ? { amount: -position, label: (when) => `Their advance ${when}` }
    : { amount: Math.max(position, 0), label: (when) => (when === "now" ? "They owe you now" : `They owe ${when}`) };

/**
 * What a client owes before and after a bill (+) or a payment (−). `owes` is
 * the server's figure, below zero when they already hold an advance.
 */
export function owedAfter(owes: number, change: number): { now: Owed; after: Owed; advance: number } {
  const after = owes + change;
  return { now: owed(owes), after: owed(after), advance: Math.max(-after, 0) };
}
