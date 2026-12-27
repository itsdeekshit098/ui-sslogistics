/**
 * Where to go back to after signing in again: a page of the app itself, never
 * an address someone put in a link to `/login`. Null for Home or anything else.
 */
export function safeReturnPath(value: string | null | undefined): string | null {
  if (!value || value.length > 500 || !/^\/admin\/[^/\\]/.test(value)) return null;
  try {
    const url = new URL(value, "https://app.invalid");
    if (url.origin !== "https://app.invalid" || !url.pathname.startsWith("/admin/")) return null;
    return url.pathname + url.search;
  } catch {
    return null;
  }
}

/** `/login` with why, and the page to come back to. */
export function signInHref(reason: string, from: string | null | undefined): string {
  const params = new URLSearchParams({ reason });
  const next = safeReturnPath(from);
  if (next) params.set("next", next);
  return `/login?${params.toString()}`;
}
