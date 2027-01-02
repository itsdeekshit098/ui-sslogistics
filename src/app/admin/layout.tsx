"use client";
import { ToastProvider } from "@ui/components/toast";
import { useMenuOpen } from "@/hooks/useMenuOpen";
import { useIdleTimeout } from "@/hooks/useIdleTimeout";
import { usePendingNavigation } from "@/hooks/usePendingNavigation";
import { PageSkeleton } from "@ui/patterns/pageSkeleton";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { RouteAccent } from "@/components/layout/routeAccent";
import { DesktopHeader, SearchReload, type HeaderSearch } from "@/components/layout/desktopHeader";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileDrawer, MobileDrawerContext } from "@/components/layout/mobileDrawer";
import { MobileBottomNav } from "@/components/layout/mobileBottomNav";
import { HomeSummaryProvider } from "@/hooks/useHomeSummary";
import { useCallback, useEffect, useRef, useState } from "react";
import { AccessGate } from "@/components/noAccess";
import { callApi } from "@/lib/callApi";
import { PushKeeper } from "@/components/pushNotifications";
import { CannotReach } from "@/components/cannotReach";
import { ConnectionNote } from "@/components/connectionNote";
import { AlertBanner } from "@/components/alertBanner";
import { canEdit } from "@/lib/routePermissions";
import { signInHref } from "@/lib/returnPath";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { StoreProvider } from "@/components/storeProvider";
import { Spinner } from "@ui/components/spinner";
import { AdminBoot, AdminLayout2, AdminMain, LaunchBoot, PendingPage, Stack, StyledMobileTopBar } from "./layout.styled";

/** 15 minutes idle → silent auto-logout */
const IDLE_MS = 15 * 60 * 1000;

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Open with names at first, then however this computer last left it.
  const [isMenuOpen, toggleMenu] = useMenuOpen();
  // The last search asked for from the top bar, so a list already open starts again with it.
  const [search, setSearch] = useState<HeaderSearch | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { user, userRole, loading, unreachable, refreshSession } = useAuth();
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
    if (!loading && !user && !unreachable && !idleTimeoutTriggeredRef.current) {
      router.replace(signInHref("session_expired", window.location.pathname + window.location.search));
    }
  }, [loading, user, unreachable, router]);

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
    const from = window.location.pathname + window.location.search;
    // Best-effort sign out: the user is sent to the login page either way.
    await callApi("/api/auth/signout", { method: "POST" });
    await refreshSession();
    router.push(signInHref("idle_timeout", from));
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
      <LaunchBoot role="status" aria-label="Loading" data-testid="admin-boot">
        <Spinner size="lg" centered label="Loading…" />
      </LaunchBoot>
    );
  }

  // Nobody could be asked who this is. That is not being signed out, so the
  // page waits here and tries again instead of leaving for sign-in.
  if (!user && unreachable) return <CannotReach onRetry={refreshSession} />;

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
    <AccessGate role={userRole ?? null} enabled={!isMobile}>
    <StoreProvider>
    <ToastProvider>
    <HomeSummaryProvider enabled={!!user} path={pathname ?? ""}>
    <PushKeeper />
    <ConnectionNote />
    {isMobile && canEdit(userRole) && <AlertBanner path={shownPath ?? ""} />}
    <Stack>
        {!isMobile && <Sidebar collapsed={!isMenuOpen} onToggleCollapse={toggleMenu} />}

        <AdminLayout2
          data-testid="admin-layout"
        >
          {/* Phone top bar — replaces the desktop header below md. Home
              draws its own header. */}
          {isMobile && shownPath !== "/admin" && (
            <StyledMobileTopBar path={shownPath} pending={pendingPath !== null} />
          )}

          {!isMobile && <DesktopHeader onSearch={(next) => setSearch((last) => ({ ...next, n: (last?.n ?? 0) + 1 }))} />}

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
              <RouteAccent>
                <SearchReload search={search}>{children}</SearchReload>
              </RouteAccent>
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
    </AccessGate>
  );
}
