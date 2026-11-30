"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeftIcon, MenuIcon } from "@ui/icons";
import { NotificationBell } from "@/components/notificationBell";
import { matchNavItem } from "../navConfig";
import type { MobileTopBarProps } from "./mobileTopBar.types";
import { AdminMobileAvatarBtn, AdminMobileTopbar, Heading2, Row, Row2 } from "./mobileTopBar.styled";

/**
 * Phone-width app bar, matching the Flutter app's: back arrow, page title,
 * then notifications and the menu that opens the drawer. A list page's back
 * arrow goes to the dashboard; a detail page's (/admin/loans/123) goes back
 * to where the user came from. The dashboard has its own header instead.
 */
export function MobileTopBar({ onOpenMenu, className }: MobileTopBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const match = matchNavItem(pathname);
  const title = match?.item.name ?? "Dashboard";

  const handleBack = () => {
    if (!match?.isDetail) {
      router.push("/admin");
      return;
    }
    // A deep link opened fresh has no in-app history to go back to.
    if (window.history.length > 1) router.back();
    else router.push(match.item.href);
  };

  return (
    <AdminMobileTopbar forwardedAs="header"
      className={className}
      data-testid="admin-mobile-topbar"
    >
      <Row>
        <Row2
          type="button"
          onClick={handleBack}
          aria-label={match?.isDetail ? `Back to ${title}` : "Back to dashboard"}
        >
          <ArrowLeftIcon size={22} />
        </Row2>
        <Heading2 level={1}>{title}</Heading2>
        <NotificationBell variant="ghost" />
        <AdminMobileAvatarBtn
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          aria-haspopup="dialog"
          data-testid="admin-mobile-avatar-btn"
        >
          <MenuIcon size={22} />
        </AdminMobileAvatarBtn>
      </Row>
    </AdminMobileTopbar>
  );
}
