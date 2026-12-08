"use client";

import { usePathname, useRouter } from "next/navigation";
import { ChevronLeftIcon } from "@ui/icons";
import { PHONE_BAR_ACTIONS_ID } from "@ui/components/floatingActionButton";
import { matchNavItem, phoneName } from "../navConfig";
import type { MobileTopBarProps } from "./mobileTopBar.types";
import { Actions, BackButton, Bar, BackLabel, BarHeading, Title } from "./mobileTopBar.styled";

/** Phone pages that are not in the sidebar, and their titles. */
const PHONE_ONLY_PAGES: Record<string, string> = {
  "/admin/search": "Search",
  "/admin/notifications": "Notifications",
};

/**
 * Phone top bar. On a list page: the page name, with the page's main action
 * on the right ("+ New booking", placed there by the page's
 * FloatingActionButton). On a detail page: a back button and the short name
 * of the list it came from; the record's full name is the page's own heading,
 * where it can wrap. Navigation between modules is the bottom bar.
 */
export function MobileTopBar({ className, path, pending = false }: MobileTopBarProps) {
  const currentPath = usePathname();
  const pathname = path ?? currentPath;
  const router = useRouter();
  const match = matchNavItem(pathname);
  const extra = PHONE_ONLY_PAGES[pathname];
  const name = extra ?? (match ? phoneName(match.item) : "Home");
  // A phone-only page (Search, Notifications) is reached from Home, so it
  // has a way back like a record page.
  const isDetail = !!extra || !!match?.isDetail;

  const handleBack = () => {
    // A deep link opened fresh has no in-app history to go back to.
    if (window.history.length > 1) router.back();
    else router.push(extra ? "/admin" : (match?.item.href ?? "/admin"));
  };

  return (
    <Bar forwardedAs="header" className={className} $detail={isDetail} data-testid="admin-mobile-topbar">
      {isDetail && (
        <BackButton type="button" onClick={handleBack} aria-label={extra ? "Back" : `Back to ${name}`}>
          <ChevronLeftIcon size={24} />
        </BackButton>
      )}
      {extra ? (
        <BarHeading level={1}>{name}</BarHeading>
      ) : isDetail ? (
        <BackLabel aria-hidden="true">{name}</BackLabel>
      ) : (
        <Title level={1}>{name}</Title>
      )}
      <Actions id={PHONE_BAR_ACTIONS_ID} $hidden={pending} />
    </Bar>
  );
}
