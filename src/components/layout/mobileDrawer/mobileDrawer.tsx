"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useTheme } from "@wrksz/themes/client";
import { SignOutButton } from "@/components/signOutButton";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { filterNavSections, matchNavItem } from "../navConfig";
import type { MobileDrawerProps } from "./mobileDrawer.types";
import { Box2, Box3, Box4, Box5, Box6, Box7, Box8, Box9, MobileDrawerThemeToggle, Paragraph2, Paragraph3, Paragraph4, Paragraph5, Paragraph6, Row, Row2, Row3, Row4, Row5, Stack, StyledImage, StyledLockIcon, StyledMoonIcon, StyledSunIcon, Text2, Text3, Text4, Text5, DrawerIcon, StyledAdminMobileMenu } from "./mobileDrawer.styled";

/**
 * Phone navigation: the Flutter app's navy glass drawer, sliding in from the
 * left. One flat list of the pages the role can open (same filtering as the
 * desktop Sidebar), pages not built yet under "More modules", and the
 * account card with theme and sign-out at the foot.
 */
export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { user, userRole } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab") return;
      // aria-modal says the page behind is inert; keep Tab inside the panel
      // so it actually is for keyboard and switch users.
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (!panel.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !mounted) return;
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => opener?.focus?.({ preventScroll: true });
  }, [open, mounted]);

  if (!open || !mounted) return null;

  const items = filterNavSections(userRole as UserRole | null).flatMap((s) => s.items);
  const enabled = items.filter((i) => i.enabled);
  const locked = items.filter((i) => !i.enabled);
  const activeHref = matchNavItem(pathname)?.item.href;
  const name = user?.displayName || user?.email || "User";

  return createPortal(
    <>
      <Box2
        aria-hidden="true"
        onClick={onClose}
      />
      <StyledAdminMobileMenu
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        tabIndex={-1}
        data-testid="admin-mobile-menu"
      >
        <Text2
          aria-hidden="true"
        />
        <Text3
          aria-hidden="true"
        />

        <Stack>
          <Row>
            <StyledImage
              src="/favicon.png"
              alt=""
              width={38}
              height={38}
            />
            <Box3>
              <Paragraph2>SS Logistics</Paragraph2>
              <Paragraph3>Operations Platform</Paragraph3>
            </Box3>
          </Row>
          <Box4 />

          <Box5 forwardedAs="nav" aria-label="Primary">
            {enabled.map((item) => {
              const active = item.href === activeHref;
              return (
                <Row2
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  $active={Boolean(active)}
                >
                  <DrawerIcon as={item.icon} size={18} />
                  <Text4>{item.name}</Text4>
                </Row2>
              );
            })}

            {locked.length > 0 && (
              <>
                <Paragraph4>
                  More modules
                </Paragraph4>
                {locked.map((item) => (
                  <Row3
                    key={item.href}
                    aria-disabled="true"
                  >
                    <DrawerIcon as={item.icon} size={18} />
                    <Text5>{item.name}</Text5>
                    <StyledLockIcon size={13} />
                  </Row3>
                ))}
              </>
            )}
          </Box5>

          <Box4 />
          <Box6>
            <Box7>
              <Row4>
                <Row5>
                  {name.charAt(0).toUpperCase()}
                </Row5>
                <Box8>
                  <Paragraph5>{name}</Paragraph5>
                  {userRole && (
                    <Paragraph6>{userRole}</Paragraph6>
                  )}
                </Box8>
                <MobileDrawerThemeToggle
                  type="button"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  aria-label="Toggle theme"
                  data-testid="mobile-drawer-theme-toggle"
                >
                  <StyledSunIcon size={17} />
                  <StyledMoonIcon size={17} />
                </MobileDrawerThemeToggle>
              </Row4>
              <Box9>
                <SignOutButton variant="drawer" />
              </Box9>
            </Box7>
          </Box6>
        </Stack>
      </StyledAdminMobileMenu>
    </>,
    document.body,
  );
}
