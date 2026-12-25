import type { NextRequest } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { AuthUnavailableError, isAuthOutage } from "@/lib/authOutage";

// getUser() revalidates the session against Supabase's auth server on every
// call — necessary for security (unlike getSession(), which just trusts the
// cookie), but too expensive to pay on every navigation when the same
// session was already verified moments ago. Cache the result briefly per
// session, same accepted-staleness tradeoff as getMaintenanceStatus()
// (systemSettings.ts): a stale read for up to TTL just delays when a role
// change/ban takes effect, it doesn't bypass it — the next request past the
// TTL (or the next token refresh, which changes the cache key) gets a real
// check.
const AUTH_USER_CACHE_TTL_MS = 5_000;
const MAX_ENTRIES = 2_000; // sized for admin web + all active mobile sessions

// Bounds a stalled connection (e.g. a cold function's first reach to
// Supabase) so a single request can't hang forever in middleware — every
// page/API request pays this await. getUser() revalidates against Supabase's
// auth server, so on timeout we genuinely don't know the user's identity.
// That is reported as AuthUnavailableError, not as "not logged in": the caller
// still refuses the request, but doesn't tell the client its session is dead.
const AUTH_TIMEOUT_MS = 3_000;

type CacheEntry = { promise: Promise<User | null>; fetchedAt: number };
const cache = new Map<string, CacheEntry>();

// Keyed by the session's own cookies, sorted for stable ordering, so the key
// changes exactly when the session does: login, logout, and token refresh
// all produce a different key and therefore force a fresh check. Anonymous
// requests collapse to the same ("") key, which is correct — there's no
// per-user data at that key, and null is the right cached answer for all of
// them. No hashing needed: exact string keys have no collision risk (a weak
// hash could theoretically leak one session's cached identity onto another).
function sessionCacheKey(request: NextRequest): string {
  return request.cookies
    .getAll()
    .filter((c) => c.name.startsWith("sb-"))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((c) => `${c.name}=${c.value}`)
    .join(";");
}

export function getCachedUser(
  request: NextRequest,
  supabase: SupabaseClient,
): Promise<User | null> {
  // Rejects with AuthUnavailableError when Supabase couldn't answer.
  const key = sessionCacheKey(request);
  const hit = cache.get(key);
  if (hit && Date.now() - hit.fetchedAt < AUTH_USER_CACHE_TTL_MS) {
    return hit.promise;
  }

  // Bound cache size with cheap FIFO eviction (Map preserves insertion
  // order) instead of a timer sweep — no background work, and an
  // expired-but-not-evicted entry is inert anyway since staleness is
  // checked at read time above.
  if (cache.size >= MAX_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }

  // Store the in-flight promise (not the awaited value) and insert before
  // awaiting, so concurrent requests for the same session (Next.js
  // prefetch/RSC fetches commonly fire in bursts) piggyback onto one
  // Supabase call instead of firing duplicates.
  const promise = supabase.auth
    .getUser()
    .then(({ data, error }) => {
      if (!data.user && isAuthOutage(error)) throw new AuthUnavailableError();
      return data.user;
    })
    .catch(() => {
      // Don't keep a failed check: the next request should ask again.
      if (cache.get(key)?.promise === promise) cache.delete(key);
      throw new AuthUnavailableError();
    });
  cache.set(key, { promise, fetchedAt: Date.now() });

  // Race only this call's wait, not the underlying request: a slow-but-live
  // getUser() still resolves and lands in the cache for the next request,
  // it just can't hold this one open indefinitely. If it later rejects after
  // losing the race, Promise.race has already handled that rejection.
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new AuthUnavailableError()), AUTH_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
