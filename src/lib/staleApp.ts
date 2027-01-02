const KEY = "ss-reloaded-at";
/** Reloading again sooner than this would go round in circles. */
const ONCE_PER_MS = 60_000;

/**
 * True when a piece of the app's own code could not be fetched: almost always
 * a page left open while a new version went live, whose old files are gone.
 * Only a reload cures it; drawing the page again asks for the same file.
 */
export function isMissingCode(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "ChunkLoadError" ||
    /loading (css )?chunk|failed to load chunk|dynamically imported module|importing a module script failed/i.test(error.message)
  );
}

/** Reloads the page by itself, once a minute at most and never without internet. Says whether it did. */
export function reloadForNewVersion(): boolean {
  if (navigator.onLine === false) return false;
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY)) < ONCE_PER_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    return false; // Without the note it could reload for ever.
  }
  window.location.reload();
  return true;
}
