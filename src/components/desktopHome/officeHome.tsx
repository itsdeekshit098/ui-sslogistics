"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { CalendarIcon, FileTextIcon, HandCoinsIcon, LandmarkIcon, RouteIcon, UserIcon, WrenchIcon } from "@ui/icons";
import { Button } from "@ui/components/button";
import { ListItem } from "@ui/components/list";
import { IconBox } from "@ui/components/iconBox";
import { Skeleton } from "@ui/components/skeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { PageHeader } from "@ui/patterns/pageHeader";
import { plateText } from "@ui/utils/spacedPlate";
import type { HomeDetails } from "@/app/api/home/details/home-details.types";
import { addItemsFor } from "@/components/layout/desktopHeader/desktopHeader.utils";
import { monthLong, tripDates } from "@/components/mobileDashboard/mobileDashboard.utils";
import { useHomeSummary } from "@/hooks/useHomeSummary";
import { useLoadData } from "@/hooks/useLoadData";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDayMonth } from "@/lib/format";
import { isAdmin, type UserRole } from "@/lib/routePermissions";
import { homeRows, longDate, type Figure, type HomeRowId } from "./desktopHome.utils";
import { LoadingLine,
  Column,
  Columns,
  Empty,
  FigureName,
  FigureRow,
  Figures,
  FigureValue,
  Page,
  QuickCard,
  QuickGrid,
  Quiet,
  Row,
  RowLine,
  Rows,
  RowText,
  RowTitle,
  Section,
  SectionBody,
  SectionHead,
  SectionLink,
  SectionNote,
  SectionTitle,
  TripDates,
  TripLink,
} from "./desktopHome.styled";

const ROW_ICON: Record<HomeRowId, ReactNode> = {
  emis: <LandmarkIcon />,
  papers: <FileTextIcon />,
  close: <RouteIcon />,
  driver: <UserIcon />,
  attendance: <CalendarIcon />,
  interest: <HandCoinsIcon />,
  repairs: <WrenchIcon />,
};

/** A side card of label and value pairs; a value still loading is a grey bar. */
function FigureCard({ title, link, figures, testId }: { title: string; link?: { href: string; label: string }; figures: Figure[]; testId: string }) {
  return (
    <Section aria-label={title} data-testid={testId}>
      <SectionHead>
        <SectionTitle level={2}>{title}</SectionTitle>
        {link && <SectionLink href={link.href}>{link.label}</SectionLink>}
      </SectionHead>
      <SectionBody>
        <Figures>
          {figures.map((f) => (
            <FigureRow key={f.label}>
              <FigureName>{f.label}</FigureName>
              <FigureValue>{f.value ?? <Skeleton width={72} height={14} borderRadius={4} />}</FigureValue>
            </FigureRow>
          ))}
        </Figures>
      </SectionBody>
    </Section>
  );
}

function LoadingRows({ count }: { count: number }) {
  return (
    <Rows aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <Row key={i}>
          <Skeleton width={36} height={36} borderRadius={8} />
          <RowText>
            <Skeleton block width="40%" height={14} borderRadius={4} />
            <LoadingLine block width="65%" height={12} borderRadius={4} />
          </RowText>
        </Row>
      ))}
    </Rows>
  );
}

/**
 * Home for the office on desktop: what needs doing today, what falls due next,
 * the coming trips and the main figures. Every number is the server's. Staff
 * get the same page without anything about money.
 */
export function OfficeHome({ role }: { role: string }) {
  const { summary, error, reload } = useHomeSummary();
  const { data: details, error: detailsError, reload: reloadDetails } = useLoadData<HomeDetails>("/api/home/details", {
    fallbackError: "Couldn’t load the details",
  });
  const admin = isAdmin(role);
  // A reply without its parts counts as not arrived: the rows keep their short lines.
  const more = details?.to_close && details.vehicles && details.repairs ? details : null;
  const waiting = (value: ReactNode): ReactNode | null => (more ? value : detailsError ? "–" : null);
  const today = summary?.today ?? todayInIndia();
  const rows = summary ? homeRows(summary, more, role) : [];
  const allRows = addItemsFor(role as UserRole);
  const quick = ["booking", "completed", "diesel", admin ? "attendance" : "repair"].flatMap((id) => allRows.find((i) => i.id === id) ?? []);
  const money = summary?.money;
  const failed = error && !summary;

  return (
    <Page data-testid="desktop-home">
      <PageHeader title="Home" description={longDate(today)} />

      <QuickGrid>
        {quick.map(({ id, label, href, icon: Icon }) => (
          <QuickCard key={id} href={href} data-testid={`home-quick-${id}`}>
            <Icon size={20} aria-hidden="true" />
            {label}
          </QuickCard>
        ))}
      </QuickGrid>

      <Columns>
        <Column>
          <Section aria-label="Needs you today" aria-busy={!summary && !failed} data-testid="home-needs-you">
            <SectionHead>
              <SectionTitle level={2}>Needs you today</SectionTitle>
              {rows.length > 0 && <SectionNote>{rows.length === 1 ? "1 thing" : `${rows.length} things`}</SectionNote>}
            </SectionHead>
            {failed ? (
              <ErrorState onRetry={reload} />
            ) : !summary ? (
              <LoadingRows count={4} />
            ) : rows.length === 0 ? (
              <SectionBody>
                <Quiet>Nothing is waiting. You are up to date.</Quiet>
              </SectionBody>
            ) : (
              <Rows>
                {rows.map((r) => (
                  <Row key={r.id} data-testid={`home-row-${r.id}`}>
                    <IconBox tone={r.tone}>{ROW_ICON[r.id]}</IconBox>
                    <RowText>
                      <RowTitle>{r.title}</RowTitle>
                      <RowLine>{r.line}</RowLine>
                    </RowText>
                    <Button variant="outline" asChild>
                      <Link href={r.href} aria-label={`${r.action}: ${r.title}`}>
                        {r.action}
                      </Link>
                    </Button>
                  </Row>
                ))}
              </Rows>
            )}
          </Section>

          {admin && (
            <Section aria-label="To pay in the next 30 days" data-testid="home-to-pay">
              <SectionHead>
                <SectionTitle level={2}>To pay in the next 30 days</SectionTitle>
                <SectionLink href="/admin/loans?tab=calendar">EMI dates</SectionLink>
              </SectionHead>
              {more?.money ? (
                <SectionBody>
                  {more.money.next_payments.length === 0 ? (
                    <Quiet>Nothing falls due in the next 30 days.</Quiet>
                  ) : (
                    <Figures>
                      {more.money.next_payments.map((p, i) => (
                        <FigureRow key={`${p.date}-${p.kind}-${i}`}>
                          <FigureName>
                            {formatDayMonth(p.date)} · {p.name}
                            {p.kind === "emi" ? " EMI" : ", interest"}
                          </FigureName>
                          <FigureValue>
                            {p.about && "about "}
                            {formatCurrency(p.amount)}
                          </FigureValue>
                        </FigureRow>
                      ))}
                    </Figures>
                  )}
                </SectionBody>
              ) : detailsError ? (
                <ErrorState onRetry={reloadDetails} />
              ) : (
                <LoadingRows count={2} />
              )}
            </Section>
          )}
        </Column>

        <Column>
          <Section aria-label="Coming up" data-testid="home-coming-up">
            <SectionHead>
              <SectionTitle level={2}>Coming up</SectionTitle>
              <SectionLink href="/admin/trip-bookings">All trips</SectionLink>
            </SectionHead>
            {summary?.coming_up && summary.coming_up.length > 0 ? (
              <Rows>
                {summary.coming_up.map((t) => (
                  <ListItem key={t.id}>
                    <TripLink href={`/admin/trip-bookings?booking_id=${t.id}`}>
                      <RowText>
                        <RowTitle>{t.customer_name}</RowTitle>
                        <RowLine>
                          {t.from_location} to {t.to_location}
                        </RowLine>
                        <RowLine>
                          {t.vehicle_number ? plateText(t.vehicle_number) : "No vehicle yet"} · {t.driver_name ?? "No driver yet"}
                        </RowLine>
                      </RowText>
                      <TripDates>{tripDates(t.start_date, t.end_date)}</TripDates>
                    </TripLink>
                  </ListItem>
                ))}
              </Rows>
            ) : (
              <SectionBody>
                {summary ? (
                  <Empty>
                    <Quiet>No trips are booked after today.</Quiet>
                    <Button variant="outline" asChild>
                      <Link href="/admin/trip-bookings?new=booking">Book a trip</Link>
                    </Button>
                  </Empty>
                ) : (
                  failed ? <Quiet>The trips did not load.</Quiet> : <Skeleton block width="70%" height={14} borderRadius={4} />
                )}
              </SectionBody>
            )}
          </Section>

          {admin && (
            <FigureCard
              title="Money"
              testId="home-money"
              link={{ href: "/admin/clients", label: "Clients" }}
              figures={[
                { label: "Clients owe you", value: money ? formatCurrency(money.clients_owe) : failed ? "–" : null },
                { label: "Loans left", value: money ? formatCurrency(money.loans_outstanding) : failed ? "–" : null },
                { label: "EMIs each month", value: waiting(more?.money && formatCurrency(more.money.monthly_emi)) },
                { label: `Salaries so far, ${monthLong(today)}`, value: waiting(more?.money && formatCurrency(more.money.salaries_this_month)) },
              ]}
            />
          )}

          <FigureCard
            title="Vehicles"
            testId="home-vehicles"
            link={{ href: "/admin/vehicles", label: "All vehicles" }}
            figures={[
              { label: "Vehicles active", value: summary ? `${summary.today_stats.vehicles_active ?? 0} of ${summary.today_stats.vehicles_total ?? 0}` : failed ? "–" : null },
              { label: "In maintenance", value: waiting(more?.vehicles.maintenance) },
              { label: "Idle", value: waiting(more?.vehicles.idle) },
              ...(admin ? [{ label: "Repairs open", value: waiting(more?.repairs.open) }] : []),
            ]}
          />
        </Column>
      </Columns>
    </Page>
  );
}
