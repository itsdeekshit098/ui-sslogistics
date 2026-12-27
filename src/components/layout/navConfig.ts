import type { ComponentIcon } from "@ui/icons";
import { MODULE_ICON } from "@/lib/moduleIcons";
import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";
import type { Tone } from "@ui/styles/tone";

export type NavItem = {
  name: string;
  href: string;
  icon: ComponentIcon;
  enabled: boolean;
  /** The desktop menu's name for it, when that differs from `name` (which also makes the link's test id). */
  menuName?: string;
  /** Shorter name for the phone top bar and Menu, where space is tight. */
  short?: string;
  /** The phone top bar's title when it differs from `short` ("Mechanics"). */
  phoneTitle?: string;
  /** A quiet line under the phone top bar's title ("Super admin only"). */
  phoneSub?: string;
  /** Phone "+" button colour — the Flutter app's module colour. */
  accent?: string;
  /** The tint of its tile on the phone's More screen and Home. */
  tone?: Tone;
  /** Other route roots that belong to this item (e.g. funding detail pages
   * are reached from Loans, so they light up Loans in the nav). */
  alsoMatches?: string[];
};

export type NavSection = { label: string; items: NavItem[] };

// Single source for both the desktop Sidebar and the phone drawer, so a
// new page only has to be added once and role filtering can't drift between
// the two.
// Grouped rather than one flat 17-item list — now that Loans/Clients/Firms
// & Owners sit alongside fleet operations, giving them their own labeled
// section makes that distinction visible instead of just another row.
export const navSections: NavSection[] = [
  {
    label: "Operations",
    items: [
      { name: "Dashboard", menuName: "Home", href: "/admin", icon: MODULE_ICON.home, enabled: true },
      { name: "Trips", href: "/admin/trip-bookings", tone: "info", accent: "#d97706", icon: MODULE_ICON.trips, enabled: true },
      { name: "Attendance", href: "/admin/attendance", tone: "success", accent: "#0d9488", icon: MODULE_ICON.attendance, enabled: true },
      { name: "Vehicles", href: "/admin/vehicles", tone: "primary", accent: "#2563eb", icon: MODULE_ICON.vehicles, enabled: true },
      { name: "Diesel Records", menuName: "Diesel", short: "Diesel", href: "/admin/diesel-records", tone: "orange", accent: "#ea580c", icon: MODULE_ICON.diesel, enabled: true },
      { name: "Repair Records", menuName: "Repairs", short: "Repairs", href: "/admin/repair-records", tone: "violet", accent: "#dc2626", icon: MODULE_ICON.repairs, enabled: true },
      { name: "Warranty", phoneSub: "Parts bought with a warranty", href: "/admin/warranty", tone: "violet", accent: "#e11d48", icon: MODULE_ICON.warranty, enabled: true },
      { name: "Drivers", href: "/admin/drivers", tone: "violet", accent: "#16a34a", icon: MODULE_ICON.drivers, enabled: true },
      { name: "Technicians", menuName: "Mechanics", phoneTitle: "Mechanics", href: "/admin/technicians", tone: "teal", accent: "#059669", icon: MODULE_ICON.technicians, enabled: true },
    ],
  },
  {
    label: "Money",
    items: [
      {
        name: "Loans",
        href: "/admin/loans", tone: "primary",
        icon: MODULE_ICON.loans,
        enabled: true,
        accent: "#1e40af",
        alsoMatches: ["/admin/fundings"],
      },
      { name: "Clients", href: "/admin/clients", tone: "violet", accent: "#9333ea", icon: MODULE_ICON.clients, enabled: true },
      { name: "Salaries", href: "/admin/salaries", tone: "success", accent: "#059669", icon: MODULE_ICON.salaries, enabled: true },
      { name: "Firms & Owners", menuName: "Firms & owners", short: "Firms", phoneTitle: "Firms and owners", href: "/admin/entities", tone: "orange", accent: "#7c3aed", icon: MODULE_ICON.entities, enabled: true },
      { name: "Bank Accounts", menuName: "Bank accounts", short: "Banks", phoneTitle: "Bank accounts", href: "/admin/bank-accounts", tone: "teal", accent: "#0f766e", icon: MODULE_ICON.bankAccounts, enabled: true },
    ],
  },
  {
    label: "Administration",
    items: [
      { name: "Activity Log", menuName: "Activity log", short: "Activity", href: "/admin/activity-log", tone: "neutral", accent: "#0d9488", icon: MODULE_ICON.activity, enabled: true },
      { name: "Sessions", phoneSub: "Super admin only", href: "/admin/sessions", tone: "neutral", accent: "#0d9488", icon: MODULE_ICON.sessions, enabled: true },
      { name: "Settings", phoneSub: "Super admin only", href: "/admin/settings", tone: "neutral", accent: "#64748b", icon: MODULE_ICON.settings, enabled: true },
    ],
  },
];

/** The name the desktop menu shows for a page. */
export function menuName(item: NavItem): string {
  return item.menuName ?? item.name;
}

/** Sections with only the items this role may open; empty sections dropped.
 * "Coming soon" items sink to the end of their own section. */
export function filterNavSections(role: UserRole | null): NavSection[] {
  if (!role) return [];
  return navSections
    .map((section) => ({
      label: section.label,
      items: section.items
        .filter((item) => canRoleAccessPage(item.href, role))
        .sort((a, b) => Number(b.enabled) - Number(a.enabled)),
    }))
    .filter((section) => section.items.length > 0);
}

/**
 * The phone More screen's own groups (decision 0036): by what the page is
 * about, in the order it is used. The desktop sidebar keeps `navSections`.
 */
const PHONE_GROUPS: { label: string; items: { href: string; label: string }[] }[] = [
  {
    label: "Vehicles",
    items: [
      { href: "/admin/trip-bookings", label: "Trips" },
      { href: "/admin/vehicles", label: "All vehicles" },
      { href: "/admin/diesel-records", label: "Diesel" },
      { href: "/admin/repair-records", label: "Repairs" },
      { href: "/admin/warranty", label: "Warranty" },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/drivers", label: "Drivers" },
      { href: "/admin/attendance", label: "Attendance" },
      { href: "/admin/salaries", label: "Salaries" },
      { href: "/admin/technicians", label: "Mechanics" },
    ],
  },
  {
    label: "Money",
    items: [
      { href: "/admin/loans", label: "Loans" },
      { href: "/admin/clients", label: "Clients" },
      { href: "/admin/entities", label: "Firms" },
      { href: "/admin/bank-accounts", label: "Banks" },
    ],
  },
  {
    label: "Admin",
    items: [
      { href: "/admin/activity-log", label: "Activity" },
      { href: "/admin/sessions", label: "Sessions" },
      { href: "/admin/settings", label: "Settings" },
    ],
  },
];

export type PhoneNavTile = { item: NavItem; label: string };

/**
 * The More screen's tiles for a role: only pages it can open, empty groups
 * dropped. `tabs` are the role's bottom-bar pages; Trips is left out when it
 * is one of them, since it is always one tap away.
 */
export function phoneNavSections(role: UserRole | null, tabs: readonly string[]): { label: string; tiles: PhoneNavTile[] }[] {
  if (!role) return [];
  return PHONE_GROUPS.map((group) => ({
    label: group.label,
    tiles: group.items.flatMap(({ href, label }): PhoneNavTile[] => {
      if (href === "/admin/trip-bookings" && tabs.includes(href)) return [];
      const item = allItems.find((i) => i.href === href);
      return item?.enabled && canRoleAccessPage(href, role) ? [{ item, label }] : [];
    }),
  })).filter((group) => group.tiles.length > 0);
}

/** The name a phone screen shows for a page. */
export function phoneName(item: NavItem): string {
  return item.short ?? item.name;
}

const allItems = navSections.flatMap((s) => s.items);

function itemRoots(item: NavItem): string[] {
  return [item.href, ...(item.alsoMatches ?? [])];
}

/** The nav item a pathname belongs to (longest matching root wins), and
 * whether the path is deeper than that item's own list page. */
export function matchNavItem(
  pathname: string,
): { item: NavItem; isDetail: boolean } | null {
  let best: { item: NavItem; root: string } | null = null;
  for (const item of allItems) {
    for (const root of itemRoots(item)) {
      const hit = pathname === root || pathname.startsWith(root + "/");
      if (hit && (!best || root.length > best.root.length)) best = { item, root };
    }
  }
  if (!best) return null;
  return { item: best.item, isDetail: pathname !== best.item.href };
}
