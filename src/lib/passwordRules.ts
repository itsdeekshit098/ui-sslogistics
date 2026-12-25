/** The rules for a password someone chooses; the form and the server share them. */
export const PASSWORD_MIN_LENGTH = 8;
/** What the sign-in service can hash. */
export const PASSWORD_MAX_BYTES = 72;

/** What is wrong with a new password, or null. */
export function newPasswordProblem(password: unknown): string | null {
  if (typeof password !== "string" || password === "") return "Enter a new password";
  if (password.length < PASSWORD_MIN_LENGTH) return `Use at least ${PASSWORD_MIN_LENGTH} characters`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return "This password is too long";
  return null;
}
