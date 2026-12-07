"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useTheme } from "@wrksz/themes/client";
import { MoonIcon } from "@ui/icons";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { SignOutButton } from "@/components/signOutButton";
import { InstallAppCard } from "@/components/installApp";
import { AppVersion } from "@/components/appVersion";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { filterNavSections, matchNavItem, phoneName } from "../navConfig";
import { BOTTOM_NAV_ITEMS } from "../mobileBottomNav/mobileBottomNav.constants";
import type { MobileDrawerProps } from "./mobileDrawer.types";
import {
  Avatar,
  Hint,
  ItemIcon,
  ItemLink,
  ItemText,
  List,
  ListItem,
  MenuBar,
  MenuBody,
  MenuTitle,
  Panel,
  ProfileCard,
  ProfileName,
  ProfileRole,
  ProfileText,
  SectionLabel,
  ThemeLabel,
  ThemeRow,
} from "./mobileDrawer.styled";

const ROLE_LABEL: Record<string, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  staff: "Staff",
  driver: "Driver",
};

const THEME_OPTIONS = [
  { key: "system", label: "Auto" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
];

const BOTTOM_HREFS = new Set<string>(BOTTOM_NAV_ITEMS.map((i) => i.href));

/**
 * The phone Menu screen, opened from the bottom bar's Menu tab. It covers
 * the page (the bottom bar stays below it) and lists everything not on the
 * bottom bar, the signed-in person, the theme (Auto follows the phone) and
 * sign out.
 */
export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { user, userRole } = useAuth();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !mounted) return;
    panelRef.current?.focus({ preventScroll: true });
  }, [open, mounted]);

  if (!open || !mounted) return null;

  const items = filterNavSections(userRole as UserRole | null)
    .flatMap((s) => s.items)
    .filter((i) => i.enabled && i.href !== "/admin" && !BOTTOM_HREFS.has(i.href));
  const activeHref = matchNavItem(pathname)?.item.href;
  const name = user?.displayName || user?.email || "User";

  return createPortal(
    <Panel
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-labelledby="mobile-menu-title"
      tabIndex={-1}
      data-testid="admin-mobile-menu"
    >
      <MenuBar forwardedAs="header">
        <MenuTitle level={1} id="mobile-menu-title">
          Menu
        </MenuTitle>
      </MenuBar>
      <MenuBody>
        <ProfileCard>
          <Avatar aria-hidden="true">{name.charAt(0).toUpperCase()}</Avatar>
          <ProfileText>
            <ProfileName>{name}</ProfileName>
            {userRole && <ProfileRole>{ROLE_LABEL[userRole] ?? userRole} · signed in on this phone</ProfileRole>}
          </ProfileText>
        </ProfileCard>

        {items.length > 0 && (
          <>
            <SectionLabel>Everything else</SectionLabel>
            <List>
              {items.map((item) => (
                <ListItem key={item.href}>
                  <ItemLink
                    href={item.href}
                    onClick={onClose}
                    aria-current={item.href === activeHref ? "page" : undefined}
                  >
                    <ItemIcon as={item.icon} size={20} />
                    <ItemText>{phoneName(item)}</ItemText>
                  </ItemLink>
                </ListItem>
              ))}
            </List>
            <Hint>Every module is also on Home.</Hint>
          </>
        )}

        <InstallAppCard />

        <ThemeRow>
          <MoonIcon size={20} />
          <ThemeLabel aria-hidden="true">Theme</ThemeLabel>
          <SegmentedControl
            aria-label="Theme"
            idPrefix="mobile-menu-theme"
            value={theme ?? "system"}
            onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}
            items={THEME_OPTIONS}
          />
        </ThemeRow>

        <SignOutButton variant="drawer" />

        <AppVersion />
      </MenuBody>
    </Panel>,
    document.body,
  );
}
