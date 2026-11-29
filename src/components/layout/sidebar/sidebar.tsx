"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { ChevronsLeftIcon, ChevronsRightIcon } from "@ui/icons";
import { SignOutButton } from "@/components/signOutButton";
import { ThemeToggle } from "@/components/themeToggle";
import { Tooltip } from "@ui/components/tooltip";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { filterNavSections, matchNavItem } from "../navConfig";
import { Box3, Box4, Box5, Box6, Box7, Row, Row2, Row3, Row4, Row5, Row6, SidebarLogoLink, SidebarToggleBtn, Stack, Stack2, Stack3, StyledLockIcon, Text2, Text3, Text4, Text5, SidebarIcon, StyledBox2, StyledImage } from "./sidebar.styled";

interface SidebarProps {
  className?: string;
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  className,
  onClose,
  collapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const pathname = usePathname();
  const isMobile = !!onClose;
  const { user, userRole, loading: authLoading } = useAuth();

  const filteredSections = authLoading
    ? []
    : filterNavSections(userRole as UserRole | null);
  const activeHref = matchNavItem(pathname)?.item.href;

  return (
    <StyledBox2
      className={className}
      $collapsedIsMobile={Boolean(collapsed && !isMobile)}
    >
      <Stack>
        {/* Brand Header */}
        <Row
          $collapsedIsMobile={Boolean(collapsed && !isMobile)}
        >
          <SidebarLogoLink
            data-testid="sidebar-logo-link"
            href="/"
            className="group"
            onClick={onClose}
          >
            <StyledImage
              src={collapsed && !isMobile ? "/favicon.png" : "/logo/sslogo.png"}
              alt="Sri Srinivasa Logo"
              width={collapsed && !isMobile ? 44 : 180}
              height={collapsed && !isMobile ? 44 : 33}
              $collapsedIsMobile={Boolean(collapsed && !isMobile)}
              priority
            />
          </SidebarLogoLink>
        </Row>

        {/* Navigation */}
        <Box3 className="scrollbar-custom">
          <Stack2 forwardedAs="nav"
            $collapsedIsMobile={Boolean(collapsed && !isMobile)}
          >
            {authLoading
              ? Array.from({ length: 7 }).map((_, i) => (
                  <Box4
                    key={i}
                    $collapsedIsMobile={Boolean(collapsed && !isMobile)}
                  />
                ))
              : filteredSections.map((section, sectionIndex) => (
                  <Fragment key={section.label}>
                    {collapsed && !isMobile ? (
                      sectionIndex > 0 && <Box5 />
                    ) : (
                      <Box6
                        $sectionIndex={Boolean(sectionIndex > 0)}
                      >
                        {section.label}
                      </Box6>
                    )}

                    {section.items.map((item) => {
                      const isActive = activeHref === item.href;
                      const isEnabled = item.enabled;

                      const iconEl = (
                        <SidebarIcon as={item.icon} size={18} />
                      );

                      if (isEnabled) {
                        const link = (
                          <Row2
                            data-testid={`sidebar-nav-${item.name.toLowerCase().replace(/\s+/g, "-")}`}
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            $collapsedIsMobile={Boolean(collapsed && !isMobile)}
                            $isActive={Boolean(isActive)}
                          >
                            {iconEl}
                            {(!collapsed || isMobile) && (
                              <Text2>{item.name}</Text2>
                            )}
                          </Row2>
                        );

                        if (collapsed && !isMobile) {
                          return (
                            <Tooltip
                              key={item.href}
                              content={item.name}
                              position="right"
                            >
                              {link}
                            </Tooltip>
                          );
                        }

                        return link;
                      }

                      const disabledItem = (
                        <Row3
                          key={item.href}
                          $collapsedIsMobile={Boolean(collapsed && !isMobile)}
                        >
                          {iconEl}
                          {(!collapsed || isMobile) && (
                            <>
                              <Text2>{item.name}</Text2>
                              <StyledLockIcon
                                size={12}
                              />
                            </>
                          )}
                        </Row3>
                      );

                      if (collapsed && !isMobile) {
                        return (
                          <Tooltip
                            key={item.href}
                            content={
                              <Text3>
                                {item.name} (coming soon)
                              </Text3>
                            }
                            position="right"
                          >
                            {disabledItem}
                          </Tooltip>
                        );
                      }

                      return disabledItem;
                    })}
                  </Fragment>
                ))}
          </Stack2>
        </Box3>

        {/* Footer — Pinned to bottom (Mobile only) */}
        {isMobile && (
          <Box7>
            <Row4>
              <Text4>
                Appearance
              </Text4>
              <ThemeToggle />
            </Row4>
            <Row5>
              <Row6>
                {(user?.displayName || user?.email)?.charAt(0).toUpperCase() ||
                  "U"}
              </Row6>
              <Stack3>
                <Text5>
                  {user?.displayName || user?.email || "User"}
                </Text5>
              </Stack3>
              <SignOutButton variant="icon" />
            </Row5>
          </Box7>
        )}

        {/* Collapse Toggle — desktop only */}
        {!isMobile && onToggleCollapse && (
          <SidebarToggleBtn
            variant="ghost"
            data-testid="sidebar-toggle-btn"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronsRightIcon size={16} />
            ) : (
              <ChevronsLeftIcon size={16} />
            )}
          </SidebarToggleBtn>
        )}
      </Stack>
    </StyledBox2>
  );
}
