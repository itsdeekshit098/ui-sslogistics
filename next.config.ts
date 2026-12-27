import type { NextConfig } from "next";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { withSentryConfig } from "@sentry/nextjs";

function git(args: string): string {
  try {
    return execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
}

// Which code this build is, stamped in at build time so /version, /api/system/build
// and the phone Menu can say exactly what is running (src/lib/buildInfo.ts).
// On Vercel the commit and branch come from its build variables; locally from git.
const onVercel = Boolean(process.env.VERCEL_GIT_COMMIT_SHA);
const buildEnv = {
  NEXT_PUBLIC_APP_VERSION: JSON.parse(readFileSync("package.json", "utf8")).version as string,
  NEXT_PUBLIC_BUILD_COMMIT: process.env.VERCEL_GIT_COMMIT_SHA || git("rev-parse HEAD") || "unknown",
  NEXT_PUBLIC_BUILD_BRANCH: process.env.VERCEL_GIT_COMMIT_REF || git("rev-parse --abbrev-ref HEAD") || "unknown",
  NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
  NEXT_PUBLIC_BUILD_ENV:
    process.env.VERCEL_ENV || (process.env.NODE_ENV === "production" ? "local build" : "local dev"),
  // A local build of a working tree with uncommitted edits is not the commit it names.
  NEXT_PUBLIC_BUILD_LOCAL_CHANGES: !onVercel && git("status --porcelain") !== "" ? "1" : "",
};

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  // Only the parts that can't break a page: who may frame it, where forms may
  // post, no plug-ins. Scripts are not limited here; that needs a per-request
  // nonce, and every page rendered on demand.
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: buildEnv,
  // Otherwise `next dev` appends its own block to agents.md on every start.
  agentRules: false,
  distDir: process.env.NEXT_DIST_DIR || ".next",

  // Lets the SWC compiler name styled-components classes and keep SSR class
  // names stable between server and client (the in-house UI library in
  // src/ui styles itself with styled-components).
  compiler: {
    styledComponents: true,
  },

  // Pages that are still unfinished (sample data, or nothing at all) are not
  // reachable by address either. Delete an entry here to open its page.
  async redirects() {
    return ["/admin/trip-sheets/:path*", "/admin/reports/:path*"].map((source) => ({
      source,
      destination: "/admin",
      permanent: false,
    }));
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

// withSentryConfig wraps the Next.js build (not the runtime) to upload
// source maps to Sentry after `next build`, so production stack traces
// show real file/line numbers instead of minified code. It also injects
// the /monitoring rewrite (see tunnelRoute below).
export default withSentryConfig(nextConfig, {
  // Identify which Sentry org/project to upload to, and authenticate the
  // upload. All three live in .env.local; see SENTRY_ORG etc. there.
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,

  // If org/project/authToken are missing (e.g. a teammate's machine, or
  // CI without the secret), upload is skipped gracefully — the build
  // still succeeds, it just won't have readable stack traces in Sentry.
  widenClientFileUpload: true,
  sourcemaps: {
    // Source maps are uploaded straight to Sentry; delete the on-disk
    // copies afterward so they don't ship to the browser (they'd expose
    // original source, which we don't want public).
    deleteSourcemapsAfterUpload: true,
  },

  // Browser extensions/ad-blockers commonly block requests to
  // ingest.sentry.io. tunnelRoute makes the browser send error reports to
  // our own domain (/monitoring) instead, which withSentryConfig then
  // proxies to Sentry server-side. Because /monitoring isn't under /api
  // or /admin, it's already outside the auth gate in
  // src/utils/supabase/middleware.ts — it's also explicitly added to
  // that file's MAINTENANCE_EXEMPT_PATHS so it stays reachable even when
  // maintenance mode is on.
  tunnelRoute: "/monitoring",

  // Sentry's own build-time console logging / telemetry — noise we don't
  // need in our build output.
  disableLogger: true,
  telemetry: false,
});
