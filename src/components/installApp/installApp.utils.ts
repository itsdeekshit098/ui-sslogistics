/**
 * Whether this phone can put the portal on its home screen, and how.
 *
 * Chrome (Android) fires `beforeinstallprompt` once, early in the first page
 * load, when the site can be installed; the event is kept here so the Menu
 * screen's Install button can call its `prompt()` later. Safari (iPhone) has
 * no such event: a site can only be added through Share → Add to Home Screen,
 * so on an iPhone the Menu explains those two taps instead.
 */

import type { InstallMode, InstallPromptEvent } from "./installApp.types";

interface PlatformInfo {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  /** Already opened from the home screen (display-mode standalone, or Safari's navigator.standalone). */
  standalone: boolean;
}

export function isIos({ userAgent, platform, maxTouchPoints }: Omit<PlatformInfo, "standalone">) {
  // iPadOS reports itself as a Mac; only a touch screen gives it away.
  return /iPhone|iPad|iPod/.test(userAgent) || (platform === "MacIntel" && maxTouchPoints > 1);
}

/** What to offer: nothing once it runs from the home screen, else Chrome's prompt, else the iPhone steps. */
export function installMode(info: PlatformInfo, hasPrompt: boolean): InstallMode {
  if (info.standalone) return null;
  if (hasPrompt) return "prompt";
  return isIos(info) ? "ios" : null;
}

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/**
 * Starts keeping Chrome's install event. Called when the root layout's
 * script first runs, before hydration, so the event is not missed.
 */
export function listenForInstallPrompt() {
  if (typeof window === "undefined" || (window as { __ssInstallListening?: boolean }).__ssInstallListening) return;
  (window as { __ssInstallListening?: boolean }).__ssInstallListening = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

export function subscribeInstall(onChange: () => void) {
  listeners.add(onChange);
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", onChange);
  return () => {
    listeners.delete(onChange);
    mq.removeEventListener("change", onChange);
  };
}

export function currentInstallMode(): InstallMode {
  return installMode(
    {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      maxTouchPoints: navigator.maxTouchPoints ?? 0,
      standalone:
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as { standalone?: boolean }).standalone === true,
    },
    deferred != null,
  );
}

/** Shows Chrome's install dialog. The event can be used once, so it is dropped either way. */
export async function promptInstall() {
  const event = deferred;
  if (!event) return;
  deferred = null;
  await event.prompt();
  await event.userChoice.catch(() => undefined);
  notify();
}
