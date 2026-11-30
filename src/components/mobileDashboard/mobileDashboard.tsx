"use client";
import { AlertTriangleIcon, ArrowRightIcon, MenuIcon } from "@ui/icons";
import { NotificationBell } from "@/components/notificationBell";
import { useOpenMobileDrawer } from "@/components/layout/mobileDrawer";
import type { MobileDashboardModule, MobileDashboardProps } from "./mobileDashboard.types";
import { Box } from "@ui/components/box";
import { AdminMobileAvatarBtn, Box4, Grid, Heading2, MobileDashboard2, Paragraph2, Row, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, StyledCheckCircleIcon, StyledChevronRightIcon, StyledLockIcon, Text10, Text11, Text12, Text13, Text2, Text3, Text4, Text5, Text6, Text7, Text8, Text9, IconTile, TileIcon, ArrowTile, StyledBox3, StyledBox2, StyledLink2 } from "./mobileDashboard.styled";

function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <Row level={3} id={id}>
      <Text2 aria-hidden="true" />
      {children}
    </Row>
  );
}

function ModuleTile({ item, index }: { item: MobileDashboardModule; index: number }) {
  const disabled = !item.enabled;
  const testId = `mobile-dashboard-module-${item.title.toLowerCase().replace(/\s+/g, "-")}`;

  const body = (
    <>
      <Text3 aria-hidden="true" $accent={item.accent} $disabled={Boolean(disabled)} />
      <Row2>
        <IconTile $disabled={Boolean(disabled)} $tone={item.bgColor}>
          <TileIcon as={item.icon} size={22} $disabled={Boolean(disabled)} $tone={item.color} />
        </IconTile>
        {disabled ? (
          <Row3>
            <StyledLockIcon size={9} />
            <Text4>Coming Soon</Text4>
          </Row3>
        ) : (
          <ArrowTile $tone={item.bgColor}>
            <TileIcon as={ArrowRightIcon} size={13} $tone={item.color} />
          </ArrowTile>
        )}
      </Row2>
      <Text5
        $disabled={Boolean(disabled)}
      >
        {item.title}
      </Text5>
      <Text6>
        {item.description}
      </Text6>
    </>
  );

  if (disabled) {
    return (
      <StyledBox2
        aria-disabled="true"
        data-testid={testId}
        $animationDuration={`${380 + Math.min(index * 45, 400)}ms`}
      >
        {body}
      </StyledBox2>
    );
  }

  return (
    <StyledLink2
      href={item.href}
      data-testid={testId}
      $animationDuration={`${380 + Math.min(index * 45, 400)}ms`}
      $boxShadow={`0 6px 16px color-mix(in srgb, ${item.accent} 10%, transparent), 0 1px 4px rgba(15, 23, 42, 0.04)`}
    >
      {body}
    </StyledLink2>
  );
}

/**
 * Phone-width home screen, matching the Flutter app's dashboard: a navy
 * gradient header (menu, notifications, avatar, greeting, role), what needs
 * attention today, then the modules as "Quick Access" tiles.
 */
export function MobileDashboard({
  name,
  role,
  loading,
  alertsLoading,
  alerts,
  modules,
}: MobileDashboardProps) {
  const openDrawer = useOpenMobileDrawer();
  const displayName = name?.trim();
  const initial = displayName?.charAt(0).toUpperCase() || "U";

  return (
    <MobileDashboard2 data-testid="mobile-dashboard">
      <StyledBox3 forwardedAs="header"
      >
        <Text7
          aria-hidden="true"
        />
        <Text8
          aria-hidden="true"
        />

        <Row4>
          <AdminMobileAvatarBtn
            type="button"
            onClick={openDrawer}
            aria-label="Open menu"
            aria-haspopup="dialog"
            data-testid="admin-mobile-avatar-btn"
          >
            <MenuIcon size={19} />
          </AdminMobileAvatarBtn>
          <Row5>
            <NotificationBell variant="glass" />
            <Row6
              aria-hidden="true"
            >
              {initial}
            </Row6>
          </Row5>
        </Row4>

        <Paragraph2>
          {greeting(new Date().getHours())}
        </Paragraph2>
        <Heading2 level={2}>{displayName || " "}</Heading2>
        {role && (
          <Text9
          >
            {role}
          </Text9>
        )}
      </StyledBox3>

      <Box as="section" aria-labelledby="mobile-dashboard-attention">
        <SectionTitle id="mobile-dashboard-attention">Needs attention</SectionTitle>
        {alerts.length === 0 ? (
          <Row7>
            <StyledCheckCircleIcon size={20} />
            {alertsLoading ? "Checking…" : "All clear — nothing overdue or expiring soon."}
          </Row7>
        ) : (
          <Box4>
            {alerts.map((alert) => (
              <Row8
                key={alert.key}
                href={alert.href}
              >
                <Row9
                  $toneCritical={Boolean(alert.tone === "critical")}
                >
                  <AlertTriangleIcon size={18} />
                </Row9>
                <Text10>
                  <Text11>{alert.title}</Text11>
                  {alert.detail && (
                    <Text12>{alert.detail}</Text12>
                  )}
                </Text10>
                <StyledChevronRightIcon size={18} />
              </Row8>
            ))}
          </Box4>
        )}
      </Box>

      <Box as="section" aria-labelledby="mobile-dashboard-modules">
        <SectionTitle id="mobile-dashboard-modules">Quick Access</SectionTitle>
        <Grid>
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Text13
                  key={i}
                />
              ))
            : modules.map((item, i) => <ModuleTile key={item.href} item={item} index={i} />)}
        </Grid>
      </Box>
    </MobileDashboard2>
  );
}
