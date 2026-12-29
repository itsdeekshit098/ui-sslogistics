"use client";

import { usePathname, useRouter } from "next/navigation";
import { ChevronLeftIcon } from "@ui/icons";
import { PHONE_BAR_ACTIONS_ID } from "@ui/components/floatingActionButton";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { bottomNavItems } from "../mobileBottomNav/mobileBottomNav.constants";
import { matchNavItem, phoneName } from "../navConfig";
import type { MobileTopBarProps } from "./mobileTopBar.types";
import { Actions, BackButton, Bar, BarHeading, BarSub, BarTitles, Title } from "./mobileTopBar.styled";

/** Phone pages that are not in the sidebar, and their titles. */
const PHONE_ONLY_PAGES: Record<string, string> = {
  "/admin/search": "Search",
  "/admin/notifications": "Notifications",
  "/admin/notifications/settings": "Alerts on this phone",
};

/**
 * Phone top bar, three shapes (v2 design):
 * - a bottom-bar tab of the role (Trips, Attendance; Diesel for a driver): a large title, the page's main
 *   action as a solid pill and any icon button as a white circle before it;
 * - a module opened from More (Vehicles, Loans, …): a back chevron, an 18px
 *   title (and a quiet line under it), the main action as a soft "+ Add" pill;
 * - a record (a vehicle, a loan): a back chevron and the record's actions;
 *   the record's own name is the page's heading, where it can wrap.
 */
export function MobileTopBar({ className, path, pending = false }: MobileTopBarProps) {
  const currentPath = usePathname();
  const pathname = path ?? currentPath;
  const router = useRouter();
  const { userRole } = useAuth();
  const match = matchNavItem(pathname);
  const extra = PHONE_ONLY_PAGES[pathname];
  const name = extra ?? (match ? phoneName(match.item) : "Home");
  const isRecord = !extra && !!match?.isDetail;
  const isTab = !extra && !isRecord && bottomNavItems(userRole as UserRole | null).some((item) => item.href === (match?.item.href ?? "/admin"));
  const shape = isTab ? "tab" : isRecord ? "record" : "module";
  const title = extra ?? match?.item.phoneTitle ?? name;
  const sub = !extra && !isRecord ? match?.item.phoneSub : undefined;

  const handleBack = () => {
    // A deep link opened fresh has no in-app history to go back to.
    if (window.history.length > 1) router.back();
    else router.push(isRecord ? (match?.item.href ?? "/admin") : "/admin");
  };

  return (
    <Bar forwardedAs="header" className={className} $shape={shape} data-shape={shape} data-testid="admin-mobile-topbar">
      {!isTab && (
        <BackButton type="button" onClick={handleBack} aria-label={isRecord ? `Back to ${name}` : "Back"}>
          <ChevronLeftIcon size={24} />
        </BackButton>
      )}
      {isTab ? (
        <Title level={1}>{name}</Title>
      ) : isRecord ? (
        <BarTitles aria-hidden="true" />
      ) : (
        <BarTitles>
          <BarHeading level={1}>{title}</BarHeading>
          {sub && <BarSub>{sub}</BarSub>}
        </BarTitles>
      )}
      <Actions id={PHONE_BAR_ACTIONS_ID} $hidden={pending} $shape={shape} />
    </Bar>
  );
}
