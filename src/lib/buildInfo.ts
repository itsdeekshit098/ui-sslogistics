/**
 * Which code is running: stamped in at build time by next.config.ts, so the
 * server's copy says what is deployed and the browser's copy says what this
 * screen loaded. In the home-screen app the two can differ until the app is
 * reloaded, which is what the phone Menu's version line checks.
 */
export interface BuildInfo {
  /** package.json version. */
  version: string;
  /** Full git commit the build was made from. */
  commit: string;
  branch: string;
  /** ISO time of the build (for `next dev`, when the server started). */
  builtAt: string;
  /** production, preview, local build or local dev. */
  environment: string;
  /** A local build with uncommitted edits, so not exactly `commit`. */
  localChanges: boolean;
}

// Each variable is read by its full name so Next can write the value in at build time.
export const BUILD_INFO: BuildInfo = {
  version: process.env.NEXT_PUBLIC_APP_VERSION || "0.0.0",
  commit: process.env.NEXT_PUBLIC_BUILD_COMMIT || "unknown",
  branch: process.env.NEXT_PUBLIC_BUILD_BRANCH || "unknown",
  builtAt: process.env.NEXT_PUBLIC_BUILD_TIME || "",
  environment: process.env.NEXT_PUBLIC_BUILD_ENV || "unknown",
  localChanges: process.env.NEXT_PUBLIC_BUILD_LOCAL_CHANGES === "1",
};

/** The first 7 characters of a git hash, the way git and Vercel show it. */
export function shortCommit(commit: string): string {
  return /^[0-9a-f]{7,40}$/i.test(commit) ? commit.slice(0, 7) : commit;
}

/** `v0.1.0 (869ecc8)`, with a `+` for uncommitted local edits; like the Flutter app's `v1.0.0 (12)`. */
export function versionLabel(info: BuildInfo = BUILD_INFO): string {
  return `v${info.version} (${shortCommit(info.commit)}${info.localChanges ? "+" : ""})`;
}

/** The build time in India, e.g. `7 Dec 2026, 4:58 pm`, or a dash when unknown. */
export function builtAtLabel(builtAt: string): string {
  const date = new Date(builtAt);
  if (!builtAt || Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
