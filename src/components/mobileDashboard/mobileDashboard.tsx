"use client";

import Link from "next/link";
import { Button } from "@ui/components/button";
import { Alert } from "@ui/components/alert";
import {
  BusIcon,
  CalendarIcon,
  FuelIcon,
  ShieldCheckIcon,
  LandmarkIcon,
  ReceiptIcon,
  RouteIcon,
  UsersIcon,
} from "@ui/icons";
import { HeroBrand, HeroHeader, HeroOverlap } from "@ui/mobile/heroHeader";
import { ListRow, ListRowSkeleton } from "@ui/mobile/listRow";
import { SearchLauncher } from "@ui/mobile/searchLauncher";
import { SectionCard } from "@ui/mobile/sectionCard";
import { StatTiles, type StatTile } from "@ui/mobile/statTiles";
import { TileGrid } from "@ui/mobile/tileGrid";
import { formatCurrency } from "@ui/utils/formatCurrency";
import { NotificationBell } from "@/components/notificationBell";
import { CREATE_ITEMS, createItemsFor } from "@/components/layout/createSheet";
import { useHomeSummary } from "@/hooks/useHomeSummary";
import { canEdit, isAdmin, type UserRole } from "@/lib/routePermissions";
import { todayInIndia } from "@/lib/dateOnly";
import type { MobileDashboardProps } from "./mobileDashboard.types";
import {
  needsYouRows,
  todayTiles,
  tripDates,
} from "./mobileDashboard.utils";
import { Body, BrandMark, Root } from "./mobileDashboard.styled";

/** Home's quick actions: the four everyday forms from the "+" sheet, short-named. */
const QUICK = [
  { id: "booking", label: "Book trip" },
  { id: "attendance", label: "Attendance" },
  { id: "diesel", label: "Diesel" },
  { id: "completed", label: "Done trip" },
];

const TILE_ICON = {
  trips: RouteIcon,
  attendance: CalendarIcon,
  vehicles: BusIcon,
  papers: ShieldCheckIcon,
  diesel: FuelIcon,
};

const NEEDS_ICON = {
  papers: BusIcon,
  emis: LandmarkIcon,
  close: RouteIcon,
  attendance: UsersIcon,
  driver: UsersIcon,
};

/**
 * The phone Home: a navy hero (brand, notifications, search), the Today figures on a card over its foot, quick actions, what
 * needs you today, money (admins) and the next trips. Every figure is the
 * server's (`/api/home/summary`); modules are on More.
 */
export function MobileDashboard({ role }: MobileDashboardProps) {
  const { summary, error, reload } = useHomeSummary();
  const quick = createItemsFor(CREATE_ITEMS, role as UserRole | null);
  const quickItems = QUICK.flatMap(({ id, label }) => {
    const item = quick.find((q) => q.id === id);
    return item
      ? [
          {
            id,
            label,
            icon: <item.icon />,
            tone: item.tone,
            href: item.href,
            testId: `home-quick-${id}`,
          },
        ]
      : [];
  });

  // The tiles come from the role, so the card has its shape at once; the
  // figures fill in when the summary arrives.
  const waiting = !summary && !error;
  const stats: StatTile[] = todayTiles(
    role,
    summary?.today ?? todayInIndia(),
    summary ?? null,
  ).map((tile) => {
    const Icon = TILE_ICON[tile.id];
    return {
      id: tile.id,
      label: tile.label,
      value: tile.value ?? "",
      unit: tile.unit,
      icon: <Icon />,
      tone: tile.tone,
      href: tile.href,
    };
  });
  const needs = summary ? needsYouRows(summary.needs_you) : [];
  const money = summary?.money;

  return (
    <Root data-testid="mobile-dashboard">
      <HeroHeader
        overlap
        brand={
          <HeroBrand
            mark={
              <BrandMark
                src="/icons/icon-192.png"
                alt=""
                width={40}
                height={40}
                priority
              />
            }
            name="SS Logistics"
            subtitle="Sri Srinivasa Enterprises"
          />
        }
        actions={<NotificationBell variant="glass" />}
      >
        <SearchLauncher
          variant="onNavy"
          placeholder="Search trips, vehicles, people"
          href="/admin/search"
          linkAs={Link}
          testId="home-search"
        />
      </HeroHeader>

      <HeroOverlap>
        <SectionCard title="Today" variant="raised" testId="home-today">
          <StatTiles stats={stats} loading={waiting} linkAs={Link} />
        </SectionCard>
      </HeroOverlap>

      <Body>
        {error && !summary && (
          <Alert
            tone="danger"
            action={
              <Button size="sm" variant="tonal" onClick={reload}>
                Try again
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {quickItems.length > 0 && (
          <TileGrid
            items={quickItems}
            linkAs={Link}
            aria-label="Quick actions"
          />
        )}

        {waiting && (
          <>
            <SectionCard
              title="Needs you today"
              variant="list"
              aria-busy="true"
              testId="home-needs-loading"
            >
              <ListRowSkeleton />
              <ListRowSkeleton />
              <ListRowSkeleton />
            </SectionCard>
            {isAdmin(role) && (
              <SectionCard title="Money" variant="list" aria-busy="true" testId="home-money-loading">
                <ListRowSkeleton />
                <ListRowSkeleton />
              </SectionCard>
            )}
            {canEdit(role) && (
              <SectionCard title="Coming up" variant="list" aria-busy="true" testId="home-coming-up-loading">
                <ListRowSkeleton />
                <ListRowSkeleton />
              </SectionCard>
            )}
          </>
        )}

        {summary && (
          <SectionCard
            title="Needs you today"
            meta={needs.length > 0 ? String(needs.length) : undefined}
            variant="list"
            testId="home-needs"
          >
            {needs.length === 0 ? (
              <ListRow
                icon={<CalendarIcon />}
                tone="success"
                title="Nothing waiting"
                lines={["You’re all caught up"]}
              />
            ) : (
              needs.map((row) => {
                const Icon = NEEDS_ICON[row.id];
                return (
                  <ListRow
                    key={row.id}
                    icon={<Icon />}
                    tone={row.tone}
                    title={row.title}
                    lines={[row.line]}
                    testId={`home-needs-${row.id}`}
                    actions={
                      <Button size="sm" variant="tonal" asChild>
                        <Link href={row.href}>{row.action}</Link>
                      </Button>
                    }
                  />
                );
              })
            )}
          </SectionCard>
        )}

        {money && (
          <SectionCard
            title="Money"
            variant="list"
            testId="home-money"
            action={
              <Button size="sm" variant="ghost" asChild>
                <Link href="/admin/loans">Loans</Link>
              </Button>
            }
          >
            <ListRow
              icon={<ReceiptIcon />}
              tone="teal"
              title="Clients owe"
              lines={[
                `${money.clients_with_dues} ${money.clients_with_dues === 1 ? "client" : "clients"}`,
              ]}
              amount={formatCurrency(money.clients_owe)}
              href="/admin/clients"
              linkAs={Link}
            />
            <ListRow
              icon={<LandmarkIcon />}
              tone="primary"
              title="Loans left"
              lines={[
                money.emis_overdue_amount > 0
                  ? {
                      content: `${formatCurrency(money.emis_overdue_amount)} overdue`,
                      tone: "danger",
                    }
                  : `${money.emis_due_this_month} EMIs due this month`,
              ]}
              amount={formatCurrency(money.loans_outstanding)}
              href="/admin/loans"
              linkAs={Link}
            />
          </SectionCard>
        )}

        {summary?.coming_up && (
          <SectionCard
            title="Coming up"
            variant="list"
            testId="home-coming-up"
            action={
              <Button size="sm" variant="ghost" asChild>
                <Link href="/admin/trip-bookings">All trips</Link>
              </Button>
            }
          >
            {summary.coming_up.length === 0 ? (
              <ListRow
                icon={<RouteIcon />}
                title="No trips booked ahead"
                lines={["New bookings show here"]}
              />
            ) : (
              summary.coming_up.map((trip) => (
                <ListRow
                  key={trip.id}
                  icon={<RouteIcon />}
                  tone="info"
                  title={`${trip.from_location} → ${trip.to_location}`}
                  lines={[
                    `${tripDates(trip.start_date, trip.end_date)} · ${trip.customer_name}`,
                    trip.driver_name
                      ? null
                      : { content: "No driver yet", tone: "warning" },
                  ]}
                  href="/admin/trip-bookings"
                  linkAs={Link}
                />
              ))
            )}
          </SectionCard>
        )}
      </Body>
    </Root>
  );
}
