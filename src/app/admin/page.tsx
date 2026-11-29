"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useLoadData } from "@/hooks/useLoadData";
import { css } from "styled-components";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Skeleton } from "@ui/components/skeleton";
import { TruckIcon, UsersIcon, Building2Icon, FuelIcon, WrenchIcon, FileTextIcon, BarChart3Icon, ActivityIcon, ShieldIcon, ShieldCheckIcon, UserCogIcon, ClockIcon, UserIcon, SettingsIcon, LandmarkIcon, CalendarIcon, HandCoinsIcon } from "@ui/icons";
import { useAuth } from "@/context/AuthContext";
import { useAppDispatch } from "@/store/hooks";
import { loadVehicles } from "@/store/vehiclesSlice";
import { canRoleAccessPage, isAdmin as isAdminRole, type UserRole } from "@/lib/routePermissions";
import { bankAccountsList, driversList, entitiesList, lendersList } from "@/store/lists";
import { MobileDashboard, type MobileDashboardAlert } from "@/components/mobileDashboard";
import { Money } from "@ui/components/money";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { matchNavItem } from "@/components/layout/navConfig";
import { Text } from "@ui/components/text";
import { AppAdminButton1, AppAdminCard1, AppAdminCard2, Box2, Box3, Box4, Grid, Heading2, Paragraph2, Paragraph3, Row, StyledArrowLeftIcon, StyledArrowRightIcon, StyledCardContent, StyledCardTitle, StyledCardTitle2, StyledLink, StyledLink2 , HoverIcon, MutedIcon } from "./page.styled";

// The phone tiles' module colour (`accent`) comes from navConfig, the same
// place the "+" button reads it, so the two can't drift.
const menuItems = [
  {
    title: "Vehicles",
    description: "Manage fleet vehicles",
    href: "/admin/vehicles",
    icon: TruckIcon,
    color: css`
      color: oklch(54.6% 0.245 262.881);
      &:is(.dark *) {
        color: oklch(70.7% 0.165 254.624);
      }
    `,
    bgColor: css`
      background-color: oklch(97% 0.014 254.604);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(62.3% 0.214 259.815) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(62.3% 0.214 259.815) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Trip Sheets",
    description: "Daily trip entries",
    href: "/admin/trip-sheets",
    icon: FileTextIcon,
    color: css`
      color: oklch(51.1% 0.262 276.966);
      &:is(.dark *) {
        color: oklch(67.3% 0.182 276.935);
      }
    `,
    bgColor: css`
      background-color: oklch(96.2% 0.018 272.314);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(58.5% 0.233 277.117) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(58.5% 0.233 277.117) 10%, transparent);
        }
      }
    `,
    enabled: false,
  },
  {
    title: "Diesel Records",
    description: "Track fuel consumption",
    href: "/admin/diesel-records",
    icon: FuelIcon,
    color: css`
      color: oklch(64.6% 0.222 41.116);
      &:is(.dark *) {
        color: oklch(75% 0.183 55.934);
      }
    `,
    bgColor: css`
      background-color: oklch(98% 0.016 73.684);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(70.5% 0.213 47.604) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(70.5% 0.213 47.604) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Repair Records",
    description: "Maintenance logs",
    href: "/admin/repair-records",
    icon: WrenchIcon,
    color: css`
      color: oklch(57.7% 0.245 27.325);
      &:is(.dark *) {
        color: oklch(70.4% 0.191 22.216);
      }
    `,
    bgColor: css`
      background-color: oklch(97.1% 0.013 17.38);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(63.7% 0.237 25.331) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(63.7% 0.237 25.331) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Warranty",
    description: "Manage parts & warranties",
    href: "/admin/warranty",
    icon: ShieldCheckIcon,
    color: css`
      color: oklch(58.6% 0.253 17.585);
      &:is(.dark *) {
        color: oklch(71.2% 0.194 13.428);
      }
    `,
    bgColor: css`
      background-color: oklch(96.9% 0.015 12.422);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(64.5% 0.246 16.439) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(64.5% 0.246 16.439) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Technicians",
    description: "Manage technician profiles",
    href: "/admin/technicians",
    icon: UserCogIcon,
    color: css`
      color: oklch(59.6% 0.145 163.225);
      &:is(.dark *) {
        color: oklch(76.5% 0.177 163.223);
      }
    `,
    bgColor: css`
      background-color: oklch(97.9% 0.021 166.113);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(69.6% 0.17 162.48) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(69.6% 0.17 162.48) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Drivers",
    description: "Manage driver profiles",
    href: "/admin/drivers",
    icon: UsersIcon,
    color: css`
      color: oklch(62.7% 0.194 149.214);
      &:is(.dark *) {
        color: oklch(79.2% 0.209 151.711);
      }
    `,
    bgColor: css`
      background-color: oklch(98.2% 0.018 155.826);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(72.3% 0.219 149.579) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(72.3% 0.219 149.579) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Attendance",
    description: "Daily driver attendance by shift",
    href: "/admin/attendance",
    icon: CalendarIcon,
    color: css`
      color: oklch(60% 0.118 184.704);
      &:is(.dark *) {
        color: oklch(77.7% 0.152 181.912);
      }
    `,
    bgColor: css`
      background-color: oklch(98.4% 0.014 180.72);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(70.4% 0.14 182.503) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(70.4% 0.14 182.503) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Trips",
    description: "Bookings, completed trips, costs and profit",
    href: "/admin/trip-bookings",
    icon: ClockIcon,
    color: css`
      color: oklch(66.6% 0.179 58.318);
      &:is(.dark *) {
        color: oklch(82.8% 0.189 84.429);
      }
    `,
    bgColor: css`
      background-color: oklch(98.7% 0.022 95.277);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(76.9% 0.188 70.08) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(76.9% 0.188 70.08) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Loans",
    description: "Bank loans, private fundings & EMI schedule",
    href: "/admin/loans",
    icon: LandmarkIcon,
    color: css`
      color: oklch(54.6% 0.245 262.881);
      &:is(.dark *) {
        color: oklch(70.7% 0.165 254.624);
      }
    `,
    bgColor: css`
      background-color: oklch(97% 0.014 254.604);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(62.3% 0.214 259.815) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(62.3% 0.214 259.815) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Salaries",
    description: "Driver pay from attendance, advances & deductions",
    href: "/admin/salaries",
    icon: HandCoinsIcon,
    color: css`
      color: oklch(59.6% 0.145 163.225);
      &:is(.dark *) {
        color: oklch(76.5% 0.177 163.223);
      }
    `,
    bgColor: css`
      background-color: oklch(97.9% 0.021 166.113);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(69.6% 0.17 162.48) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(69.6% 0.17 162.48) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Clients",
    description: "Client statements and what they owe",
    href: "/admin/clients",
    icon: Building2Icon,
    color: css`
      color: oklch(55.8% 0.288 302.321);
      &:is(.dark *) {
        color: oklch(71.4% 0.203 305.504);
      }
    `,
    bgColor: css`
      background-color: oklch(97.7% 0.014 308.299);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(62.7% 0.265 303.9) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(62.7% 0.265 303.9) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Firms & Owners",
    description: "Proprietorships, people & external parties",
    href: "/admin/entities",
    icon: UserIcon,
    color: css`
      color: oklch(59.1% 0.293 322.896);
      &:is(.dark *) {
        color: oklch(74% 0.238 322.16);
      }
    `,
    bgColor: css`
      background-color: oklch(97.7% 0.017 320.058);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(66.7% 0.295 322.15) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(66.7% 0.295 322.15) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Reports",
    description: "View analytics",
    href: "/admin/reports",
    icon: BarChart3Icon,
    color: css`
      color: oklch(60.9% 0.126 221.723);
      &:is(.dark *) {
        color: oklch(78.9% 0.154 211.53);
      }
    `,
    bgColor: css`
      background-color: oklch(98.4% 0.019 200.873);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(71.5% 0.143 215.221) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(71.5% 0.143 215.221) 10%, transparent);
        }
      }
    `,
    enabled: false,
  },
  {
    title: "Activity Log",
    description: "Track all actions",
    href: "/admin/activity-log",
    icon: ActivityIcon,
    color: css`
      color: oklch(60% 0.118 184.704);
      &:is(.dark *) {
        color: oklch(77.7% 0.152 181.912);
      }
    `,
    bgColor: css`
      background-color: oklch(98.4% 0.014 180.72);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(70.4% 0.14 182.503) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(70.4% 0.14 182.503) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Sessions",
    description: "Track all users sessions",
    href: "/admin/sessions",
    icon: ShieldIcon,
    color: css`
      color: oklch(60% 0.118 184.704);
      &:is(.dark *) {
        color: oklch(77.7% 0.152 181.912);
      }
    `,
    bgColor: css`
      background-color: oklch(98.4% 0.014 180.72);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(70.4% 0.14 182.503) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(70.4% 0.14 182.503) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
  {
    title: "Settings",
    description: "Maintenance mode and app configuration",
    href: "/admin/settings",
    icon: SettingsIcon,
    color: css`
      color: oklch(44.6% 0.043 257.281);
      &:is(.dark *) {
        color: oklch(70.4% 0.04 256.788);
      }
    `,
    bgColor: css`
      background-color: oklch(98.4% 0.003 247.858);
      &:is(.dark *) {
        background-color: color-mix(in srgb, oklch(55.4% 0.046 257.417) 10%, transparent);
        @supports (color: color-mix(in lab, red, red)) {
          background-color: color-mix(in oklab, oklch(55.4% 0.046 257.417) 10%, transparent);
        }
      }
    `,
    enabled: true,
  },
];

const FALLBACK_ACCENT = "#64748b";

export default function DashboardPage() {
  const { user, userRole, loading: authLoading } = useAuth();
  const isMobile = useIsMobile();

  const visibleMenuItems = menuItems
    .filter((item) => {
      if (authLoading || !userRole) return false;
      return canRoleAccessPage(item.href, userRole as UserRole);
    })
    // Keep "Coming Soon" tiles out of the way at the end, without disturbing
    // relative order within the enabled/disabled groups (stable sort).
    .sort((a, b) => Number(b.enabled) - Number(a.enabled))
    .map((item) => ({ ...item, accent: matchNavItem(item.href)?.item.accent ?? FALLBACK_ACCENT }));

  const canSeeVehicles =
    !authLoading && !!userRole && canRoleAccessPage("/admin/vehicles", userRole as UserRole);

  // The same two reads the mobile dashboard makes (see the root CLAUDE.md).
  const fcExpiring = useLoadData<{ total: number }>(
    canSeeVehicles ? "/api/vehicles?fcStatus=expiring_soon&pageSize=1" : null,
  );
  const insuranceExpiring = useLoadData<{ total: number }>(
    canSeeVehicles ? "/api/vehicles?insuranceStatus=expiring_soon&pageSize=1" : null,
  );
  // Non-critical: a failed read counts as nothing expiring; the tiles still work.
  const expiringCounts =
    fcExpiring.loading || insuranceExpiring.loading || !canSeeVehicles
      ? null
      : { fc: fcExpiring.data?.total ?? 0, insurance: insuranceExpiring.data?.total ?? 0 };

  const canSeeLoans =
    !authLoading && !!userRole && canRoleAccessPage("/admin/loans", userRole as UserRole);

  // Phone only, like the Flutter dashboard. A failed read says so in the list.
  const loanSummary = useLoadData<{ summary?: { overdueCount: number; overdueAmount: number } }>(
    canSeeLoans && isMobile ? "/api/loans?page=1&page_size=1&include_summary=true" : null,
  );
  const overdueLoans =
    loanSummary.loading || !(canSeeLoans && isMobile)
      ? null
      : {
          count: Number(loanSummary.data?.summary?.overdueCount) || 0,
          amount: Number(loanSummary.data?.summary?.overdueAmount) || 0,
        };

  // Load the shared dropdown lists into the store early, so forms open
  // without waiting. Only the lists this role may read: the money lists are
  // admin-only on the server and would just answer 403. A page reached any
  // other way still loads what it needs itself, so this is only a head start.
  const dispatch = useAppDispatch();
  useEffect(() => {
    if (authLoading || !user) return;
    void dispatch(loadVehicles());
    if (userRole === "driver") return;
    void dispatch(driversList.load());
    if (!isAdminRole(userRole)) return;
    void dispatch(entitiesList.load());
    void dispatch(bankAccountsList.load());
    void dispatch(lendersList.load());
  }, [authLoading, user, userRole, dispatch]);

  // Overdue EMIs for the phone "Needs attention" list — the same summary the
  // Loans page shows, from one row of /api/loans (admin-only, like the page).
  // Phone-only: the desktop dashboard has no place that shows it.
  const alerts: MobileDashboardAlert[] = [];
  if (overdueLoans && overdueLoans.count > 0) {
    alerts.push({
      key: "overdue-emis",
      href: "/admin/loans",
      title: `${overdueLoans.count} overdue EMI${overdueLoans.count === 1 ? "" : "s"}`,
      detail: <Money value={overdueLoans.amount} />,
      tone: "critical",
    });
  }
  if (expiringCounts && expiringCounts.fc > 0) {
    alerts.push({
      key: "fc",
      href: "/admin/vehicles?fcStatus=expiring_soon",
      title: `${expiringCounts.fc} FC${expiringCounts.fc === 1 ? "" : "s"} expiring`,
      detail: "Within the next 30 days",
      tone: "warning",
    });
  }
  if (expiringCounts && expiringCounts.insurance > 0) {
    alerts.push({
      key: "insurance",
      href: "/admin/vehicles?insuranceStatus=expiring_soon",
      title: `${expiringCounts.insurance} insurance polic${expiringCounts.insurance === 1 ? "y" : "ies"} expiring`,
      detail: "Within the next 30 days",
      tone: "warning",
    });
  }
  // "All clear" is only true if every check actually answered.
  if (canSeeLoans && isMobile && !loanSummary.loading && loanSummary.error) {
    alerts.push({
      key: "overdue-emis-failed",
      href: "/admin/loans",
      title: "Couldn't check overdue EMIs",
      detail: "Open Loans to see them",
      tone: "warning",
    });
  }
  if (expiringCounts && (fcExpiring.error || insuranceExpiring.error)) {
    alerts.push({
      key: "expiries-failed",
      href: "/admin/vehicles",
      title: "Couldn't check FC and insurance expiries",
      detail: "Open Vehicles to see them",
      tone: "warning",
    });
  }
  const alertsLoading =
    authLoading || (canSeeVehicles && !expiringCounts) || (canSeeLoans && !overdueLoans);

  return (
    <Box2>
      {isMobile && (
        <MobileDashboard
          name={user?.displayName || user?.email || null}
          role={userRole ?? null}
          loading={authLoading}
          alertsLoading={alertsLoading}
          alerts={alerts}
          modules={visibleMenuItems}
        />
      )}

      <Box3>
        <AppAdminButton1
          data-testid="app-admin-button-1"
          variant="ghost"
          asChild
        >
          <Link href="/" data-testid="admin-dashboard-back-link">
            <StyledArrowLeftIcon size={16} />
            Back to Home
          </Link>
        </AppAdminButton1>
      </Box3>
      <Box4>
        <Heading2 level={1}>Dashboard</Heading2>
        <Paragraph2>Select a module to manage operations.</Paragraph2>
      </Box4>

      {expiringCounts && (expiringCounts.fc > 0 || expiringCounts.insurance > 0) && (
        <Box4>
          <Alert tone="warning" title="Vehicle documents expiring">
            {expiringCounts.fc > 0 && (
              <StyledLink href="/admin/vehicles?fcStatus=expiring_soon">
                {expiringCounts.fc} vehicle{expiringCounts.fc === 1 ? "" : "s"} with FC expiring within 30 days
              </StyledLink>
            )}
            {expiringCounts.fc > 0 && expiringCounts.insurance > 0 && <Text> · </Text>}
            {expiringCounts.insurance > 0 && (
              <StyledLink href="/admin/vehicles?insuranceStatus=expiring_soon">
                {expiringCounts.insurance} vehicle{expiringCounts.insurance === 1 ? "" : "s"} with insurance expiring
                within 30 days
              </StyledLink>
            )}
          </Alert>
        </Box4>
      )}

      {authLoading ? (
        /* ── Skeleton grid shown while auth resolves ── */
        <Grid>
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} block height={144} />
          ))}
        </Grid>
      ) : (
        /* ── Real module card grid ── */
        <Grid>
          {visibleMenuItems.map((item) => {
            const isEnabled = item.enabled;

            if (isEnabled) {
              return (
                <StyledLink2
                  data-testid={`admin-dashboard-card-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                  key={item.href}
                  href={item.href}
                  className="group"
                >
                  <AppAdminCard1
                    data-testid="app-admin-card-1"
                  >
                    <Row>
                      <HoverIcon as={item.icon} size={20} />
                      <StyledArrowRightIcon
                        size={16}
                      />
                    </Row>
                    <StyledCardContent>
                      <StyledCardTitle>
                        {item.title}
                      </StyledCardTitle>
                      <Paragraph3>{item.description}</Paragraph3>
                    </StyledCardContent>
                  </AppAdminCard1>
                </StyledLink2>
              );
            }

            return (
              <AppAdminCard2
                data-testid="app-admin-card-2"
                key={item.href}
              >
                <Row>
                  <MutedIcon as={item.icon} size={20} />
                  <Badge variant="secondary">Coming soon</Badge>
                </Row>
                <StyledCardContent>
                  <StyledCardTitle2>
                    {item.title}
                  </StyledCardTitle2>
                  <Paragraph3>{item.description}</Paragraph3>
                </StyledCardContent>
              </AppAdminCard2>
            );
          })}
        </Grid>
      )}
    </Box2>
  );
}
