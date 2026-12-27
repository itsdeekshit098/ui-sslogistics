/**
 * "Couldn't check who this is" is not "signed out". When Supabase can't be
 * reached, its client returns no user plus an error, which used to be read as
 * a dead session and signed people out. Routes answer 503 AUTH_UNAVAILABLE
 * instead: still no access, but both clients keep the person signed in.
 */
export const AUTH_UNAVAILABLE = "AUTH_UNAVAILABLE";
export const AUTH_UNAVAILABLE_MESSAGE = "Couldn't check your sign-in just now. Please try again.";

/** True when the auth service failed to answer, false when it answered "no". */
export function isAuthOutage(error: unknown): boolean {
  const e = error as { name?: unknown; status?: unknown } | null | undefined;
  if (!e) return false;
  if (e.name === "AuthRetryableFetchError") return true;
  return typeof e.status === "number" && (e.status >= 500 || e.status === 429);
}

/** Thrown when the check couldn't be made; `handleApiError` maps it to the 503. */
export class AuthUnavailableError extends Error {
  constructor() {
    super(`${AUTH_UNAVAILABLE}: the auth service did not answer`);
    this.name = "AuthUnavailableError";
  }
}
