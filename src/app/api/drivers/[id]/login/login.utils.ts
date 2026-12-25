import { randomInt } from "node:crypto";

export const EMAIL_MAX_LENGTH = 254;
const EMAIL_REGEX = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

/** The email as stored (trimmed, lower case), or null when it isn't one. */
export function parseEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  return email.length <= EMAIL_MAX_LENGTH && EMAIL_REGEX.test(email) ? email : null;
}

// Read out over the phone and typed by hand, so nothing that looks like
// something else: no l, o, i, 0 or 1.
const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";

const pick = (from: string) => from[randomInt(from.length)];

/**
 * A first password such as "Kfm7-xq2p-9wtr": random, short enough to read
 * out, with a capital, a digit and a dash in case the sign-in service asks
 * for them.
 */
export function firstPassword(): string {
  const mixed = (n: number) => Array.from({ length: n }, () => pick(LETTERS + DIGITS)).join("");
  return [`${pick(LETTERS).toUpperCase()}${pick(LETTERS)}${mixed(1)}${pick(DIGITS)}`, mixed(4), mixed(4)].join("-");
}
