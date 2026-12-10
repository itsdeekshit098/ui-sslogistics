"use client";
import { ToastProvider } from "@ui/components/toast";
import { SignOutButton } from "@/components/signOutButton";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";
import { usePendingNavigation } from "@/hooks/usePendingNavigation";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { RouteAccent } from "@/components/layout/routeAccent";
import { MobileDrawer, MobileDrawerContext } from "@/components/layout/mobileDrawer";
import { MobileBottomNav } from "@/components/layout/mobileBottomNav";
import { HomeSummaryProvider } from "@/hooks/useHomeSummary";
import { useCallback, useEffect, useRef, useState } from "react";
import { callApi } from "@/lib/callApi";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ThemeToggle } from "@/components/themeToggle";
import { NotificationBell } from "@/components/notificationBell";
import { StoreProvider } from "@/components/storeProvider";
import { Spinner } from "@ui/components/spinner";
import { AdminBoot, AdminLayout2, AdminMain, PendingPage, Box2, Box3, Box4, Box5, Box6, Box7, Row, Row2, Stack, Stack2, StyledMobileTopBar, StyledSidebar, Text2, Text3 } from "./layout.styled";

/** 15 minutes idle → silent auto-logout */
const IDLE_MS = 15 * 60 * 1000;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Starts as the icon rail; stays as the user leaves it until the next load.
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, refreshSession } = useAuth();
  // Phone chrome is mounted only on phones (not just CSS-hidden), so desktop
  // has no hidden duplicate title, nav links or menu in the DOM.
  const isMobile = useIsMobile();
  // Phones: the page a tapped link is going to, until it arrives. The top
  // bar names it and the main area shows a skeleton at once, instead of the
  // old page staying put while the new one is fetched.
  const pendingPath = usePendingNavigation(isMobile);
  const shownPath = pendingPath ?? pathname;
  const idleTimeoutTriggeredRef = useRef(false);

  // If the session disappears while inside the admin area (revoked by a
  // login on another device, expired, etc.), route to /login immediately
  // instead of leaving an empty dashboard shell until the next hard reload.
  // Skip this when the idle timer already initiated its own redirect below,
  // otherwise this generic effect wins the race and mislabels idle logouts
  // as "signed in on another device".
  useEffect(() => {
    if (!loading && !user && !idleTimeoutTriggeredRef.current) {
      router.replace("/login?reason=session_expired");
    }
  }, [loading, user, router]);

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleUserMenuEnter = () => {
    if (userMenuTimeoutRef.current) {
      clearTimeout(userMenuTimeoutRef.current);
    }
    setIsUserMenuOpen(true);
  };

  const handleUserMenuLeave = () => {
    userMenuTimeoutRef.current = setTimeout(() => {
      setIsUserMenuOpen(false);
    }, 150);
  };

  // Close user menu on Escape key press
  useEffect(() => {
    if (!isUserMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isUserMenuOpen]);

  const openMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);

  // Close mobile menu on route change
  useEffect(() => {
    const t = setTimeout(() => setIsMobileMenuOpen(false), 0);
    return () => clearTimeout(t);
  }, [pathname]);

  // ── Idle Timeout — silent logout after 15 min ─────────
  const handleIdleTimeout = useCallback(async () => {
    idleTimeoutTriggeredRef.current = true;
    // Best-effort sign out: the user is sent to the login page either way.
    await callApi("/api/auth/signout", { method: "POST" });
    await refreshSession();
    router.push("/login?reason=idle_timeout");
    router.refresh();
  }, [router, refreshSession]);

  useIdleTimeout({
    idleMs: IDLE_MS,
    onTimeout: handleIdleTimeout,
  });

  // Until we know who is signed in, the menu and the page can't be drawn for
  // the right role, so the whole screen shows one spinner instead of a shell
  // of placeholder bars.
  if (loading) {
    return (
      <AdminBoot role="status" aria-label="Loading" data-testid="admin-boot">
        <Spinner size="lg" centered label="Loading…" />
      </AdminBoot>
    );
  }

  // Signed out while inside (expired, ended on another device, or the idle
  // timer): one calm screen while sign-in loads, instead of the shell
  // redrawing for nobody and each screen showing its own error.
  if (!user) {
    return (
      <AdminBoot role="status" aria-label="Signing you out" data-testid="admin-signing-out">
        <Spinner size="lg" centered label="Signing you out…" />
      </AdminBoot>
    );
  }

  // The UI library's phone frames draw one part alone, at a phone's width:
  // no sidebar, top bar or bottom bar around it.
  if (pathname?.startsWith("/admin/ui-library/frame")) {
    return (
      <StoreProvider>
        <ToastProvider>{children}</ToastProvider>
      </StoreProvider>
    );
  }

  return (
    <StoreProvider>
    <ToastProvider>
    <HomeSummaryProvider enabled={isMobile && !!user} path={pathname ?? ""}>
    <Stack>
        {/* Desktop Sidebar */}
        <StyledSidebar
          collapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        />

        <AdminLayout2
          data-testid="admin-layout"
        >
          {/* Phone top bar — replaces the desktop header below md. Home
              draws its own header. */}
          {isMobile && shownPath !== "/admin" && (
            <StyledMobileTopBar path={shownPath} pending={pendingPath !== null} />
          )}

          {/* Desktop Header */}
          <Row forwardedAs="header">
            <NotificationBell />
            <ThemeToggle />
            <Box2 />
            <Box3
              onMouseEnter={handleUserMenuEnter}
              onMouseLeave={handleUserMenuLeave}
            >
              <Row2
                variant="outline"
                type="button"
                onClick={() => setIsUserMenuOpen((prev) => !prev)}
                aria-expanded={isUserMenuOpen}
                aria-haspopup="true"
                aria-label="User Account Menu"
              >
                {(user?.displayName || user?.email)?.charAt(0).toUpperCase() || "U"}
              </Row2>

              {isUserMenuOpen && (
                <Box4>
                  {/* Custom Beak Arrow pointing to user icon */}
                  <Box5 />

                  <Stack2>
                    <Box6>
                      <Text2>
                        Account
                      </Text2>
                      <Text3>
                        {user?.displayName || user?.email || "User"}
                      </Text3>
                    </Box6>
                    <Box7></Box7>
                    <SignOutButton variant="mobile" />
                  </Stack2>
                </Box4>
              )}
            </Box3>
          </Row>

          <AdminMain forwardedAs="main"
            // Phones: globals.css gives this extra bottom padding so the
            // last row can scroll clear of the floating "+".
            className="scrollbar-custom"
            data-testid="admin-main"
            $pending={pendingPath !== null}
          >
            {pendingPath !== null && (
              <PendingPage data-pending-page="">
                <PageSkeleton variant="phone" />
              </PendingPage>
            )}
            <MobileDrawerContext.Provider value={openMobileMenu}>
              <RouteAccent>{children}</RouteAccent>
            </MobileDrawerContext.Provider>
          </AdminMain>
        </AdminLayout2>

        {isMobile && <MobileDrawer open={isMobileMenuOpen} onClose={closeMobileMenu} />}
        {isMobile && (
          <MobileBottomNav path={shownPath} menuOpen={isMobileMenuOpen} onOpenMenu={openMobileMenu} onCloseMenu={closeMobileMenu} />
        )}
    </Stack>
    </HomeSummaryProvider>
    </ToastProvider>
    </StoreProvider>
  );
}
