import type { UserRole } from "@/lib/routePermissions";
import { CREATE_ITEMS, createItemsFor } from "../createSheet";
import { scopesFor } from "@/components/searchPage";
import type { AddItem } from "./desktopHeader.types";

/**
 * The desktop's words and order for what the phone's "+" can start. The form,
 * the icon and who may open it come from the phone's list (`CREATE_ITEMS`);
 * `href` only where desktop has a closer page to land on.
 */
const ADD_WORDS: readonly { id: string; label: string; hint: string; href?: string }[] = [
  { id: "booking", label: "Book a trip", hint: "A trip that is coming up" },
  { id: "completed", label: "Record a completed trip", hint: "It already happened" },
  { id: "diesel", label: "Add diesel", hint: "Litres, price and odometer reading" },
  { id: "repair", label: "Log a repair", hint: "What was fixed and the cost" },
  { id: "attendance", label: "Mark attendance", hint: "Who drove today" },
  { id: "emi", label: "EMI payment", hint: "Pick the EMI that was paid", href: "/admin/loans?tab=calendar" },
  { id: "client", label: "Client payment or bill", hint: "Open the client first" },
  { id: "advance", label: "Salary advance", hint: "Money given before pay day" },
];

export function addItemsFor(role: UserRole | null): AddItem[] {
  const allowed = createItemsFor(CREATE_ITEMS, role);
  return ADD_WORDS.flatMap(({ id, label, hint, href }) => {
    const item = allowed.find((i) => i.id === id);
    return item ? [{ id, label, hint, href: href ?? item.href, icon: item.icon }] : [];
  });
}

/** Whether what was typed reads like a number plate: two letters, then a number ("TS09"). */
export function looksLikePlate(query: string): boolean {
  return /^[a-z]{2}\s*\d/i.test(query.trim());
}

/** The lists to offer for a search, the likeliest first: Vehicles for a plate, otherwise the usual order. */
export function searchChoices(role: UserRole | null, query: string) {
  const scopes = scopesFor(role);
  if (!looksLikePlate(query)) return scopes;
  return [...scopes].sort((a, b) => Number(b.id === "vehicles") - Number(a.id === "vehicles"));
}

/** Whether a "/" typed here belongs to the field it was typed in. */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || target.closest("input, textarea, select, [contenteditable='true'], [role='combobox']") !== null;
}

/** "just now", "5 minutes ago", "3 days ago". */
export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  const say = (n: number, unit: string) => `${n} ${unit}${n === 1 ? "" : "s"} ago`;
  if (minutes < 60) return say(minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return say(hours, "hour");
  return say(Math.floor(hours / 24), "day");
}
