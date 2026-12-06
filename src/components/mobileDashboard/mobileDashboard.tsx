"use client";

import { NotificationBell } from "@/components/notificationBell";
import { navSections, phoneName } from "@/components/layout/navConfig";
import { BOTTOM_NAV_ITEMS } from "@/components/layout/mobileBottomNav";
import { Skeleton } from "@ui/components/skeleton";
import type { MobileDashboardModule, MobileDashboardProps } from "./mobileDashboard.types";
import {
  Brand,
  BrandMark,
  BrandName,
  Count,
  Greeting,
  Header,
  HeaderTop,
  Root,
  Section,
  SectionTitle,
  Sections,
  SubLine,
  TileGrid,
  TileIcon,
  TileIconBox,
  TileLabel,
  TileLink,
} from "./mobileDashboard.styled";

const ROLE_LABEL: Record<string, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  staff: "Staff",
  driver: "Driver",
};

/** The everyday screens first: the bottom bar's three, then Vehicles. */
const EVERY_DAY = [...BOTTOM_NAV_ITEMS.map((i) => i.href).filter((h) => h !== "/admin"), "/admin/vehicles"];

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** "Friday, 4 December" in India's time zone. */
function todayLabel(): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

function nameFor(href: string, fallback: string): string {
  const item = navSections.flatMap((s) => s.items).find((i) => i.href === href);
  return item ? phoneName(item) : fallback;
}

/** The modules in sections: Every day, then the sidebar's own groups. */
function groupModules(modules: MobileDashboardModule[]) {
  const byHref = new Map(modules.filter((m) => m.enabled).map((m) => [m.href, m]));
  const everyDay = EVERY_DAY.map((h) => byHref.get(h)).filter((m): m is MobileDashboardModule => !!m);
  const used = new Set(everyDay.map((m) => m.href));
  const groups = [{ label: "Every day", items: everyDay }];
  for (const section of navSections) {
    const items = section.items
      .map((i) => byHref.get(i.href))
      .filter((m): m is MobileDashboardModule => !!m && !used.has(m.href));
    groups.push({ label: section.label, items });
  }
  return groups.filter((g) => g.items.length > 0);
}

/**
 * Phone home screen: a navy header (name, notifications, greeting, date and
 * role), then every module the role can open as a tile, in sections, with the
 * everyday ones first. A red count on a tile says how many need attention.
 */
export function MobileDashboard({ name, role, loading, modules, counts }: MobileDashboardProps) {
  const displayName = name?.trim();
  const groups = groupModules(modules);
  const roleLabel = role ? ROLE_LABEL[role] ?? role : null;

  return (
    <Root data-testid="mobile-dashboard">
      <Header forwardedAs="header">
        <HeaderTop>
          <Brand>
            <BrandMark aria-hidden="true">S</BrandMark>
            <BrandName>SS Logistics</BrandName>
          </Brand>
          <NotificationBell variant="glass" />
        </HeaderTop>
        <Greeting level={1}>
          {greeting(new Date().getHours())}
          {displayName ? `, ${displayName}` : ""}
        </Greeting>
        <SubLine>
          {todayLabel()}
          {roleLabel ? ` · ${roleLabel}` : ""}
        </SubLine>
      </Header>

      <Sections>
        {loading ? (
          <Section aria-busy="true" aria-label="Loading modules">
            <TileGrid>
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} width="3rem" height="3rem" borderRadius="0.375rem" center />
              ))}
            </TileGrid>
          </Section>
        ) : (
          groups.map((group) => {
            const id = `home-${group.label.toLowerCase().replace(/\s+/g, "-")}`;
            return (
              <Section key={group.label} forwardedAs="section" aria-labelledby={id}>
                <SectionTitle level={2} id={id}>
                  {group.label}
                </SectionTitle>
                <TileGrid>
                  {group.items.map((item) => {
                    const count = counts?.[item.href] ?? 0;
                    const label = nameFor(item.href, item.title);
                    return (
                      <TileLink
                        key={item.href}
                        href={item.href}
                        data-testid={`mobile-dashboard-module-${item.title.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <TileIconBox>
                          <TileIcon as={item.icon} size={22} />
                          {count > 0 && <Count aria-label={`${count} need attention`}>{count}</Count>}
                        </TileIconBox>
                        <TileLabel>{label}</TileLabel>
                      </TileLink>
                    );
                  })}
                </TileGrid>
              </Section>
            );
          })
        )}
      </Sections>
    </Root>
  );
}
