"use client";

import { usePathname } from "next/navigation";
import { ChevronsLeftIcon, ChevronsRightIcon } from "@ui/icons";
import { Tooltip } from "@ui/components/tooltip";
import { useAuth } from "@/context/AuthContext";
import { useHomeSummary } from "@/hooks/useHomeSummary";
import { homeCounts } from "@/components/mobileDashboard/mobileDashboard.utils";
import type { UserRole } from "@/lib/routePermissions";
import { filterNavSections, matchNavItem, menuName } from "../navConfig";
import { Brand, Count, Group, GroupLine, GroupName, ItemIcon, ItemLink, ItemName, Logo, LogoMark, Nav, Root, Scroll, ToggleButton } from "./sidebar.styled";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

/**
 * The desktop menu: every page the role may open, in three groups, with a red
 * count of what is waiting there (the server's figures, as on the phone's
 * bar). Closed, it is a strip of icons, each named by a tooltip.
 */
export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const { userRole, loading } = useAuth();
  const { summary } = useHomeSummary();
  const counts = summary ? homeCounts(summary.needs_you) : {};
  const sections = loading ? [] : filterNavSections(userRole as UserRole | null);
  const match = matchNavItem(pathname);
  // Every page lives under /admin; one that is not in the menu does not light Home.
  const activeHref = match?.item.href === "/admin" && match.isDetail ? undefined : match?.item.href;
  const toggleLabel = collapsed ? "Open menu" : "Close menu";

  return (
    <Root $collapsed={collapsed} data-testid="sidebar">
      <Scroll>
        <Brand data-testid="sidebar-logo-link" href="/admin" aria-label="Home" $collapsed={collapsed}>
          {collapsed ? (
            <LogoMark src="/favicon.png" alt="" width={40} height={40} priority />
          ) : (
            <Logo src="/logo/sslogo.png" alt="" width={152} height={32} priority />
          )}
        </Brand>
        <Nav aria-label="Main">
          {sections.map((section) => (
            <Group key={section.label}>
              {collapsed ? <GroupLine aria-hidden="true" /> : <GroupName>{section.label}</GroupName>}
              {section.items.map((item) => {
                const active = activeHref === item.href;
                const name = menuName(item);
                const waiting = counts[item.href] ?? 0;
                const link = (
                  <ItemLink
                    key={item.href}
                    data-testid={`sidebar-nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    aria-label={waiting > 0 ? `${name}, ${waiting} waiting` : collapsed ? name : undefined}
                    $collapsed={collapsed}
                    $active={active}
                  >
                    <ItemIcon as={item.icon} size={18} aria-hidden="true" />
                    {!collapsed && <ItemName>{name}</ItemName>}
                    {waiting > 0 && <Count $collapsed={collapsed}>{waiting > 99 ? "99+" : waiting}</Count>}
                  </ItemLink>
                );
                return collapsed ? (
                  <Tooltip key={item.href} content={name} position="right">
                    {link}
                  </Tooltip>
                ) : (
                  link
                );
              })}
            </Group>
          ))}
        </Nav>
      </Scroll>
      <ToggleButton
        type="button"
        data-testid="sidebar-toggle-btn"
        onClick={onToggleCollapse}
        aria-label={toggleLabel}
        aria-expanded={!collapsed}
        title={toggleLabel}
      >
        {collapsed ? <ChevronsRightIcon size={16} /> : <ChevronsLeftIcon size={16} />}
      </ToggleButton>
    </Root>
  );
}
