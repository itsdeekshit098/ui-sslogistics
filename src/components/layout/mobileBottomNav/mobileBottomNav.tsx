"use client";

import { usePathname } from "next/navigation";
import { MenuIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";
import { matchNavItem } from "../navConfig";
import { BOTTOM_NAV_ITEMS } from "./mobileBottomNav.constants";
import type { MobileBottomNavProps } from "./mobileBottomNav.types";
import { Bar, Count, IconBox, TabButton, TabLink } from "./mobileBottomNav.styled";

/**
 * Phone navigation: Home, the three everyday screens and Menu, on a navy bar
 * at the bottom. A tab is current on its own page and on pages under it
 * (a trip's detail lights Trips); Menu is current while the Menu screen is open.
 */
export function MobileBottomNav({ menuOpen, onOpenMenu, onCloseMenu, counts, path }: MobileBottomNavProps) {
  const currentPath = usePathname();
  const pathname = path ?? currentPath;
  const { userRole } = useAuth();
  const role = userRole as UserRole | null;
  const currentHref = pathname === "/admin" ? "/admin" : matchNavItem(pathname)?.item.href;
  const items = BOTTOM_NAV_ITEMS.filter((item) => role && canRoleAccessPage(item.href, role));

  return (
    <Bar forwardedAs="nav" aria-label="Main" data-testid="admin-bottom-nav">
      {items.map(({ name, href, icon: Icon }) => {
        const current = !menuOpen && currentHref === href;
        const count = counts?.[href] ?? 0;
        return (
          <TabLink
            key={href}
            href={href}
            onClick={onCloseMenu}
            aria-current={current ? "page" : undefined}
            $current={current}
            data-testid={`bottom-nav-${name.toLowerCase()}`}
          >
            <IconBox $current={current}>
              <Icon size={22} />
            </IconBox>
            {name}
            {count > 0 && <Count as="b" aria-label={`${count} need attention`}>{count}</Count>}
          </TabLink>
        );
      })}
      <TabButton
        type="button"
        onClick={menuOpen ? onCloseMenu : onOpenMenu}
        aria-expanded={menuOpen}
        aria-current={menuOpen ? "page" : undefined}
        $current={menuOpen}
        data-testid="bottom-nav-menu"
      >
        <IconBox $current={menuOpen}>
          <MenuIcon size={22} />
        </IconBox>
        Menu
      </TabButton>
    </Bar>
  );
}
