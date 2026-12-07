/**
 * Saving a file the person asked to download.
 *
 * In a browser tab this is the usual download. In the home-screen app on an
 * iPhone it is not: there a download (a link with `download`, or a blob link)
 * opens the file over the whole app with no Back, Share or Done, and the
 * person is stuck. So on an iPhone home-screen app the file goes to the
 * share sheet instead, where it can be saved to Files, sent on WhatsApp or
 * opened, and closing the sheet comes back to the page (decision 0028).
 */

interface PlatformInfo {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
}

export function isIos({ userAgent, platform, maxTouchPoints }: PlatformInfo) {
  // iPadOS reports itself as a Mac; only a touch screen gives it away.
  return /iPhone|iPad|iPod/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
}

/** Opened from the home screen rather than in a browser tab. */
export function isStandalone() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches === true ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

/** The case where a plain download leaves the person stuck. */
export function isIosHomeScreenApp() {
  return (
    isIos({
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      maxTouchPoints: navigator.maxTouchPoints ?? 0,
    }) && isStandalone()
  );
}

function downloadBlob(blob: Blob, fileName: string) {
  const link = document.createElement("a");
  link.href = window.URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(link.href);
}

/** Hands a file to the person: the share sheet in the iPhone home-screen app, a download elsewhere. */
export async function saveBlob(blob: Blob, fileName: string) {
  if (isIosHomeScreenApp() && typeof navigator.share === "function") {
    const file = new File([blob], fileName, { type: blob.type || "application/octet-stream" });
    if (navigator.canShare?.({ files: [file] }) !== false) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (err) {
        // Closing the sheet without picking anything is an answer, not a failure.
        if ((err as { name?: string })?.name === "AbortError") return;
        // Otherwise (e.g. the tap's permission ran out on a slow file) fall
        // back to the download, which at least shows the file.
      }
    }
  }
  downloadBlob(blob, fileName);
}

/** The name a server gave a file (`Content-Disposition: attachment; filename="…"`), if any. */
export function fileNameFrom(disposition: string | null): string | null {
  if (!disposition) return null;
  const star = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(disposition);
  if (star) {
    try {
      return decodeURIComponent(star[1].trim().replace(/^"|"$/g, ""));
    } catch {
      /* fall through to the plain name */
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(disposition);
  return plain ? plain[1].trim() : null;
}

/**
 * In the iPhone home-screen app, turns every `<a download>` on the page into
 * a fetch and the share sheet, so no download link can strand the person.
 * Elsewhere links download as usual. Installed once, from the root layout.
 */
export function listenForDownloadLinks() {
  if (typeof window === "undefined") return;
  const w = window as { __ssDownloadLinks?: boolean };
  if (w.__ssDownloadLinks) return;
  w.__ssDownloadLinks = true;

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    const link = (event.target as Element | null)?.closest?.("a[download]") as HTMLAnchorElement | null;
    if (!link || !link.href || !isIosHomeScreenApp()) return;
    event.preventDefault();
    void (async () => {
      try {
        const res = await fetch(link.href);
        if (!res.ok) throw new Error(String(res.status));
        const name =
          link.getAttribute("download") ||
          fileNameFrom(res.headers.get("Content-Disposition")) ||
          decodeURIComponent(new URL(link.href).pathname.split("/").pop() || "download");
        await saveBlob(await res.blob(), name);
      } catch {
        window.alert("Couldn't download the file. Try again.");
      }
    })();
  });
}
