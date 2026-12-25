"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MenuIcon, PlusIcon } from "@ui/icons";
import { BottomBar, type BottomBarItem } from "@ui/mobile/bottomBar";
import { useAuth } from "@/context/AuthContext";
import { useHomeSummary } from "@/hooks/useHomeSummary";
import { homeCounts } from "@/components/mobileDashboard/mobileDashboard.utils";
import type { UserRole } from "@/lib/routePermissions";
import { CREATE_ITEMS, CreateSheet, createItemsFor } from "../createSheet";
import { matchNavItem } from "../navConfig";
import { bottomNavItems } from "./mobileBottomNav.constants";
import type { MobileBottomNavProps } from "./mobileBottomNav.types";

/**
 * Phone navigation: Home, Trips, the raised "+" (Add new), Attendance and
 * More, on a navy bar at the bottom. A tab is current on its own page and on
 * pages under it (a trip's detail lights Trips); More is current while the
 * More screen is open. The "+" opens the Add new sheet; a role with a single
 * form (a driver) has no "+", as Home carries that form's button.
 */
export function MobileBottomNav({ menuOpen, onOpenMenu, onCloseMenu, counts: givenCounts, path }: MobileBottomNavProps) {
  const currentPath = usePathname();
  const pathname = path ?? currentPath;
  const { userRole } = useAuth();
  const role = userRole as UserRole | null;
  const [createOpen, setCreateOpen] = useState(false);
  const { summary } = useHomeSummary();
  const counts = givenCounts ?? (summary ? homeCounts(summary.needs_you) : undefined);
  const currentHref = pathname === "/admin" ? "/admin" : matchNavItem(pathname)?.item.href;

  // A page change (from the sheet or anywhere else) closes the sheet.
  useEffect(() => {
    const t = setTimeout(() => setCreateOpen(false), 0);
    return () => clearTimeout(t);
  }, [currentPath]);

  const tabs: BottomBarItem[] = bottomNavItems(role).map(
    ({ name, href, icon: Icon }) => ({
      id: href,
      label: name,
      icon: <Icon />,
      href,
      onClick: onCloseMenu,
      active: !menuOpen && !createOpen && currentHref === href,
      count: counts?.[href],
      testId: `bottom-nav-${name.toLowerCase()}`,
    }),
  );
  // More carries what is waiting on the modules that have no tab of their own.
  const tabHrefs = new Set(tabs.map((t) => t.href));
  const moreCount = Object.entries(counts ?? {})
    .filter(([href]) => href !== "more" && !tabHrefs.has(href))
    .reduce((sum, [, n]) => sum + n, counts?.more ?? 0);
  tabs.push({
    id: "more",
    label: "More",
    icon: <MenuIcon />,
    onClick: menuOpen ? onCloseMenu : onOpenMenu,
    active: menuOpen,
    expanded: menuOpen,
    count: moreCount,
    testId: "bottom-nav-menu",
  });
  const canCreate = createItemsFor(CREATE_ITEMS, role).length > 1;

  return (
    <>
      <BottomBar
        items={tabs}
        linkAs={Link}
        testId="admin-bottom-nav"
        centreAction={
          canCreate
            ? {
                label: "Add new",
                icon: <PlusIcon />,
                expanded: createOpen,
                onClick: () => {
                  onCloseMenu();
                  setCreateOpen((o) => !o);
                },
                testId: "bottom-nav-create",
              }
            : undefined
        }
      />
      <CreateSheet open={createOpen} onClose={() => setCreateOpen(false)} />
    </>
  );
}
