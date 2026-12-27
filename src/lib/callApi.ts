import { fileNameFrom, saveBlob } from "@/lib/saveFile";

/**
 * The one place that talks to our `/api/*` routes from the browser.
 *
 * Every route replies in the same shape:
 *   success: { success: true,  data: ..., message?: "..." }
 *   failure: { success: false, error: "message", code?: "SOME_CODE", ...extra }
 *
 * `callApi` reads that shape once, so screens don't repeat `fetch`, `res.json()`
 * and `try/catch`. It is a plain function, not a hook, so it works anywhere
 * (a Redux thunk, a service file). Screens normally use the hooks built on it:
 * `useLoadData` (reading) and `useChangeData` (adding, editing, deleting).
 *
 * `downloadFile` (below) is the same idea for CSV exports and other files.
 */

/**
 * What `callApi` gives back. Check `ok` first:
 * - `ok: true`  → `data` holds what the server sent; `message` its note, if any.
 * - `ok: false` → `error` holds a message that can be shown to the user.
 *   `status` is the HTTP status, or `null` when the server was never reached.
 *   `code` is a machine-readable reason (e.g. `SIMILAR_DRIVER_EXISTS`), and
 *   `details` the whole reply, for routes that send more (e.g. `similar`).
 */
export type ApiResult<T> =
  | { ok: true; data: T; status: number; message?: string }
  | { ok: false; error: string; status: number | null; code?: string; details?: Record<string, unknown> };

export interface CallApiOptions {
  /** What to do. Leave out for reading (`GET`). */
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /**
   * The values to send. A normal object is sent as JSON. A `FormData` (a file
   * upload) is sent as it is, and the browser sets its own header.
   */
  body?: unknown;
  /** Lets the caller cancel the request (see `AbortController`). */
  signal?: AbortSignal;
  /** The message to show if the server doesn't send one of its own. */
  fallbackError?: string;
}

/**
 * Sent on `window` the first time an API call answers 401 `SESSION_INVALID`
 * (the session expired or was ended elsewhere while the page was open).
 * `AuthProvider` listens, so the admin area leaves for sign-in at once and
 * smoothly, instead of each screen first drawing its own error.
 */
export const SESSION_ENDED_EVENT = "ss:session-ended";

/** Tells the app the session is gone, for a 401 `SESSION_INVALID` from any route but sign-in's own. */
function noteSessionEnded(url: string, status: number, code: unknown) {
  if (status !== 401 || code !== "SESSION_INVALID" || typeof window === "undefined") return;
  if (new URL(url, window.location.href).pathname.startsWith("/api/auth/")) return;
  window.dispatchEvent(new Event(SESSION_ENDED_EVENT));
}

/**
 * Sent on `window` after a write (anything but a GET) that the server accepted;
 * `detail` is the route's path. For figures shown outside the screen that saved,
 * such as the red counts on the phone's bottom bar (`useHomeSummary`).
 */
export const DATA_SAVED_EVENT = "ss:data-saved";

function noteDataSaved(url: string, method: string) {
  if (method === "GET" || typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(DATA_SAVED_EVENT, { detail: new URL(url, window.location.href).pathname }));
}

const isForm = (body: unknown): body is FormData => typeof FormData !== "undefined" && body instanceof FormData;

/** The `fetch` settings for a body: JSON for an object, as-is for a file upload. */
function bodySettings(body: unknown): RequestInit {
  if (body === undefined) return {};
  if (isForm(body)) return { body };
  return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

/**
 * Calls one API route. It never throws: every outcome, including "no network",
 * comes back as an `ApiResult`.
 *
 * @example
 * const result = await callApi<Driver[]>("/api/drivers");
 * if (result.ok) console.log(result.data);
 * else console.log(result.error);
 */
export function callApi<T>(url: string, options: CallApiOptions = {}): Promise<ApiResult<T>> {
  const { method = "GET", body, signal } = options;
  if (method === "GET" || signal || isForm(body)) return send<T>(url, options);

  // Two presses in the same instant, before the button could lock, would save
  // the same thing twice. The second one gets the first one's answer.
  const key = `${method} ${url} ${JSON.stringify(body)}`;
  const running = savesRunning.get(key);
  if (running) return running as Promise<ApiResult<T>>;
  const sent = send<T>(url, options).finally(() => savesRunning.delete(key));
  savesRunning.set(key, sent);
  return sent;
}

/** Saves sent and not yet answered, by what they send. */
const savesRunning = new Map<string, Promise<ApiResult<unknown>>>();

async function send<T>(url: string, options: CallApiOptions): Promise<ApiResult<T>> {
  const { method = "GET", body, signal, fallbackError = "Something went wrong" } = options;

  // Step 1: send the request. `fetch` only throws when there is no reply at all
  // (offline, server down, or the request was cancelled).
  let res: Response;
  try {
    res = await fetch(url, { method, signal, ...bodySettings(body) });
  } catch {
    return { ok: false, error: "Network error", status: null };
  }

  // Step 2: read the reply. An error page or an empty reply is not JSON, so
  // fall back to `null` instead of crashing.
  const json = await res.json().catch(() => null);

  // Step 3: `fetch` does not throw for 400 or 500, so check here. Any 2xx
  // status (200, 201, ...) counts as success; so does a 2xx with no body.
  if (res.ok && (json === null || json.success)) {
    noteDataSaved(url, method);
    return { ok: true, data: json?.data as T, status: res.status, message: json?.message };
  }
  noteSessionEnded(url, res.status, json?.code);
  return {
    ok: false,
    error: json?.error || fallbackError,
    status: res.status,
    code: json?.code,
    details: json ?? undefined,
  };
}

/**
 * Downloads a file from an API route (a CSV export) and asks the browser to
 * save it under `fileName`. Like `callApi`, it never throws; on failure the
 * result holds the server's message, if it sent one.
 *
 * @example
 * const result = await downloadFile(`/api/driver-salaries/export?month=${month}`, "salaries.csv");
 * if (!result.ok) setExportError(result.error);
 */
export async function downloadFile(
  url: string,
  /** `null` takes the name the server gave the file. */
  fileName: string | null,
  { fallbackError = "Couldn't download the file. Try again." }: { fallbackError?: string } = {},
): Promise<ApiResult<null>> {
  let res: Response;
  try {
    res = await fetch(url);
  } catch {
    return { ok: false, error: "Network error", status: null };
  }
  if (!res.ok) {
    const json = await res.json().catch(() => null);
    noteSessionEnded(url, res.status, json?.code);
    return { ok: false, error: json?.error || fallbackError, status: res.status, code: json?.code };
  }

  // A download in a browser tab; the share sheet in the iPhone home-screen app.
  const name =
    fileName ||
    fileNameFrom(res.headers.get("Content-Disposition")) ||
    decodeURIComponent(new URL(url, window.location.href).pathname.split("/").pop() || "download");
  await saveBlob(await res.blob(), name);
  return { ok: true, data: null, status: res.status };
}
