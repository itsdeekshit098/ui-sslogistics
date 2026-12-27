import type { CookieOptions } from "@supabase/ssr";

/**
 * How the sign-in cookies are set, in the middleware and in the routes alike.
 * Nothing in the browser reads them (sign-in goes through our own API), so
 * scripts on the page are not allowed to either. Secure only on a real build:
 * local development runs on plain http.
 */
export const SESSION_COOKIE_OPTIONS: CookieOptions = {
  path: "/",
  sameSite: "lax",
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
};
