"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "@wrksz/themes/client";
import { MoonIcon } from "@ui/icons";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { TileGrid } from "@ui/mobile/tileGrid";
import { IconTile } from "@ui/mobile/iconTile";
import { SignOutButton } from "@/components/signOutButton";
import { InstallAppCard } from "@/components/installApp";
import { AppVersion } from "@/components/appVersion";
import { useAuth } from "@/context/AuthContext";
import { useHomeSummary } from "@/hooks/useHomeSummary";
import { homeCounts } from "@/components/mobileDashboard/mobileDashboard.utils";
import type { UserRole } from "@/lib/routePermissions";
import { filterNavSections, matchNavItem, phoneName } from "../navConfig";
import type { MobileDrawerProps } from "./mobileDrawer.types";
import { MenuBar, MenuBody, MenuTitle, Panel, SettingLabel, SettingRow } from "./mobileDrawer.styled";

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

/** The phone's short names for the desktop sections. */
const SECTION_LABEL: Record<string, string> = { Administration: "Admin" };

/**
 * The phone More screen, opened from the bottom bar's More tab. It covers the
 * page (the bottom bar stays over its foot): the signed-in person, every
 * module as tiles grouped as on the desktop sidebar (same source, same role
 * filter), install, the theme (Auto follows the phone), sign out and the
 * version line.
 */
export function MobileDrawer({ open, onClose, counts: givenCounts }: MobileDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { user, userRole } = useAuth();
  const { theme, setTheme } = useTheme();
  const { summary } = useHomeSummary();
  const counts = givenCounts ?? (summary ? homeCounts(summary.needs_you) : undefined);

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

  const sections = filterNavSections(userRole as UserRole | null)
    .map((s) => ({ ...s, items: s.items.filter((i) => i.enabled && i.href !== "/admin") }))
    .filter((s) => s.items.length > 0);
  const activeHref = matchNavItem(pathname)?.item.href;
  const name = user?.displayName || user?.email || "User";
  const roleLine = userRole ? (ROLE_LABEL[userRole] ?? userRole) : undefined;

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
          More
        </MenuTitle>
      </MenuBar>
      <MenuBody>
        <SectionCard variant="inset" testId="mobile-menu-profile">
          <ListRow
            variant="bare"
            lead={<IconTile round size="lg" initials={name} tone="primary" variant="filled" />}
            title={name}
            lines={[roleLine, user?.email && user.email !== name ? user.email : null]}
          />
        </SectionCard>

        {sections.map((section) => (
          <SectionCard key={section.label} title={SECTION_LABEL[section.label] ?? section.label} titleSize="group" variant="inset">
            <TileGrid
              linkAs={Link}
              currentId={activeHref}
              items={section.items.map((item) => ({
                id: item.href,
                label: item.phoneTitle ?? phoneName(item),
                icon: <item.icon />,
                tone: item.tone ?? "primary",
                href: item.href,
                onClick: onClose,
                count: counts?.[item.href],
                testId: `mobile-menu-${item.href.split("/").pop()}`,
              }))}
            />
          </SectionCard>
        ))}

        <InstallAppCard />

        <SectionCard variant="inset">
          <SettingRow>
            <IconTile icon={<MoonIcon />} tone="neutral" />
            <SettingLabel aria-hidden="true">Theme</SettingLabel>
            <SegmentedControl
              aria-label="Theme"
              idPrefix="mobile-menu-theme"
              value={theme ?? "system"}
              onValueChange={(v) => setTheme(v as "light" | "dark" | "system")}
              items={THEME_OPTIONS}
            />
          </SettingRow>
        </SectionCard>

        <SignOutButton variant="drawer" />

        <AppVersion />
      </MenuBody>
    </Panel>,
    document.body,
  );
}
