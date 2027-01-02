import { createServerClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { canRoleAccessPage, isAdmin, isValidRole } from "@/lib/routePermissions";
import { AUTH_UNAVAILABLE, AUTH_UNAVAILABLE_MESSAGE, AuthUnavailableError } from "@/lib/authOutage";
import { getMaintenanceStatus } from "@/lib/systemSettings";
import { safeReturnPath } from "@/lib/returnPath";
import { SESSION_COOKIE_OPTIONS } from "@/utils/supabase/cookieOptions";
import { getCachedUser } from "@/utils/supabase/userCache";

// Routes that must stay reachable even while maintenance mode is on, so
// admins can still log in and turn it back off, and clients can still find
// out maintenance mode changed.
const MAINTENANCE_EXEMPT_PATHS = new Set([
  "/login",
  "/maintenance",
  // Play Store links to this from the Store Listing; must always resolve.
  "/privacy",
  "/api/auth/login",
  "/api/auth/session",
  "/api/auth/signout",
  "/api/system/maintenance-stream",
  "/api/system/app-version",
  // Which build is deployed (/version and its JSON); worth knowing most during maintenance.
  "/version",
  "/api/system/build",
  // Sentry's tunnel route (next.config.ts tunnelRoute) — must stay reachable
  // so client-side error reports aren't redirected to /maintenance.
  "/monitoring",
  // The home-screen app's manifest (app/manifest.ts); the phone fetches it
  // in the background and a redirect to /maintenance would break the icon.
  "/manifest.webmanifest",
  // The background file that shows push notifications (public/sw.js); the
  // browser re-checks it by itself, and a redirect would break the update.
  "/sw.js",
  // The two files it is made of.
  "/opening.js",
  "/openingLogo.js",
]);

// API routes reachable without a session at all (no auth gate below).
const PUBLIC_API_PATHS = new Set([
  "/api/auth/login",
  // Force-update check must work pre-login — a user stuck on a build too
  // old to log in at all still needs to find out they must update.
  "/api/system/app-version",
  // Signed-out people on /login and /maintenance listen to this to learn when
  // maintenance starts or ends; it carries only a flag and a message.
  "/api/system/maintenance-stream",
  // Which build is deployed: version, commit, branch, build time. Nothing secret.
  "/api/system/build",
]);

/** Where someone still on the first password an admin gave them chooses their own. */
const CHANGE_PASSWORD_PATH = "/change-password";

/** All that a first password opens, besides that page. */
const FIRST_PASSWORD_API_PATHS = new Set([
  "/api/auth/change-password",
  "/api/auth/session",
  "/api/auth/signout",
]);

/** Someone signed in without a role may still see who they are and sign out; /unauthorized needs both. */
const NO_ROLE_API_PATHS = new Set(["/api/auth/session", "/api/auth/signout"]);

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Missing Supabase environment variables! Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.",
    );
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookieOptions: SESSION_COOKIE_OPTIONS,
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Asked at the same time as who is signed in, so the page waits for the
  // slower of the two and not for both. It never rejects.
  const maintenance = MAINTENANCE_EXEMPT_PATHS.has(request.nextUrl.pathname) ? null : getMaintenanceStatus();

  // Automatically refresh the session
  let user: User | null = null;
  let authUnavailable = false;
  try {
    user = await getCachedUser(request, supabase);
  } catch (err) {
    if (!(err instanceof AuthUnavailableError)) throw err;
    authUnavailable = true;
  }

  // If hitting a protected route
  const isApiRoute = request.nextUrl.pathname.startsWith("/api");
  const isAdminRoute = request.nextUrl.pathname.startsWith("/admin");
  const isPublicAuthRoute = PUBLIC_API_PATHS.has(request.nextUrl.pathname);

  // Supabase couldn't say who this is. Refuse the call, but not as
  // SESSION_INVALID, which would sign a signed-in person out of both clients.
  if (authUnavailable && isApiRoute && !isPublicAuthRoute) {
    return NextResponse.json(
      { success: false, error: AUTH_UNAVAILABLE_MESSAGE, code: AUTH_UNAVAILABLE },
      { status: 503 },
    );
  }

  // ── Maintenance mode ──────────────────────────────────────
  // Blocks everyone except admins the moment it's turned on. This runs
  // ahead of the normal auth/role gate below so it also blocks logged-in
  // non-admin users, not just anonymous ones. Already-open sessions are
  // pushed to the maintenance screen near-instantly via the SSE stream at
  // /api/system/maintenance-stream; this check is what catches every
  // *new* request (page load, API call) in the meantime.
  if (maintenance) {
    const { maintenanceMode, message } = await maintenance;
    const role = user?.app_metadata?.role;
    if (maintenanceMode && !isAdmin(role)) {
      if (isApiRoute) {
        return NextResponse.json(
          {
            success: false,
            error: message || "The app is under maintenance. Please try again shortly.",
            code: "MAINTENANCE_MODE",
          },
          { status: 503 },
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = "/maintenance";
      return NextResponse.redirect(url);
    }
  }

  if ((isAdminRoute || isApiRoute) && !isPublicAuthRoute) {
    if (!user) {
      if (isApiRoute) {
        // code SESSION_INVALID lets clients (mobile app) distinguish a
        // revoked/expired session from other errors and force a re-login
        return NextResponse.json(
          { success: false, error: "Unauthorized", code: "SESSION_INVALID" },
          { status: 401 },
        );
      }
      // Not logged in -> Redirect to /login. A leftover sign-in cookie means
      // the session expired or was ended elsewhere, so sign-in says so.
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      if (!authUnavailable && request.cookies.getAll().some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"))) {
        url.searchParams.set("reason", "session_expired");
      }
      // Signing in then comes back to this page (Home needs no reminder).
      const next = safeReturnPath(request.nextUrl.pathname + request.nextUrl.search);
      if (next) url.searchParams.set("next", next);
      return NextResponse.redirect(url);
    }

    // Role check logic — MUST use app_metadata (server-only, tamper-proof)
    // Never use user_metadata for RBAC — users can modify it themselves via SDK
    const role = user.app_metadata?.role;
    if (!isValidRole(role)) {
      if (NO_ROLE_API_PATHS.has(request.nextUrl.pathname)) return supabaseResponse;
      if (isApiRoute) {
        return NextResponse.json(
          { success: false, error: "Forbidden - Insufficient permissions" },
          { status: 403 },
        );
      }
      // Logged in but not the right role -> Redirect to /unauthorized
      const url = request.nextUrl.clone();
      url.pathname = "/unauthorized";
      // The page asks who is signed in; an email in the address would end up in logs and history.
      url.search = "";
      return NextResponse.redirect(url);
    }

    // ── First password ──
    // Someone else knows it (the admin who read it out), so it opens nothing
    // until the person has chosen their own.
    if (user.app_metadata?.must_change_password === true && !FIRST_PASSWORD_API_PATHS.has(request.nextUrl.pathname)) {
      if (isApiRoute) {
        return NextResponse.json(
          {
            success: false,
            error: "Choose your own password on the website first.",
            code: "PASSWORD_CHANGE_REQUIRED",
          },
          { status: 403 },
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = CHANGE_PASSWORD_PATH;
      url.search = "";
      return NextResponse.redirect(url);
    }

    // ── Page-level RBAC for /admin/* routes ──────────────────
    // Even though the user has a valid role, they may not be
    // allowed to view this specific page. Redirect to Home, naming the
    // page so desktop can say why (AccessGate).
    if (
      isAdminRoute &&
      !canRoleAccessPage(request.nextUrl.pathname, role)
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      url.searchParams.set("denied", request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }

  // Choosing a first password is for people who are signed in and still on one.
  if (request.nextUrl.pathname === CHANGE_PASSWORD_PATH && !authUnavailable) {
    if (user?.app_metadata?.must_change_password !== true) {
      const url = request.nextUrl.clone();
      url.pathname = user ? "/admin" : "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  // If they are logged in and trying to hit the login page, redirect to admin
  if (user && request.nextUrl.pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
