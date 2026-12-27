"use client";

import Link from "next/link";
import { FuelIcon } from "@ui/icons";
import { Alert } from "@ui/components/alert";
import { Skeleton } from "@ui/components/skeleton";
import { ErrorState } from "@ui/patterns/errorState";
import { PageHeader } from "@ui/patterns/pageHeader";
import type { AttendanceMonth } from "@/components/attendancePage/attendancePage.types";
import { monthLong } from "@/components/mobileDashboard/mobileDashboard.utils";
import { useLoadData } from "@/hooks/useLoadData";
import { todayInIndia } from "@/lib/dateOnly";
import { longDate, weekDay, weekSoFar } from "./desktopHome.utils";
import { AddDiesel, DayBox, DayMark, Page, Quiet, RowLine, Section, SectionBody, SectionHead, SectionLink, SectionTitle, Stat, StatRow, StatValue, Week } from "./desktopHome.styled";

const FALLBACK = { fallbackError: "Couldn't load your attendance" };

/**
 * A driver's Home on desktop: the one thing they record, their marks this week
 * and their month so far, as the office marked them. A login the office has
 * not linked to a driver has nothing of its own to show, so it says so.
 */
export function DesktopDriverHome({ name }: { name: string | null }) {
  const guess = todayInIndia();
  const { data, error, reload } = useLoadData<AttendanceMonth>(`/api/driver-attendance?month=${guess.slice(0, 7)}`, FALLBACK);
  const today = data?.today ?? guess;
  const week = weekSoFar(today);
  // Early in a month the week began in the month before.
  const before = week[0].slice(0, 7);
  const { data: earlier } = useLoadData<AttendanceMonth>(before === today.slice(0, 7) ? null : `/api/driver-attendance?month=${before}`, FALLBACK);

  const driver = data?.drivers?.[0];
  const notLinked = data !== undefined && !driver;
  const days = { ...earlier?.drivers?.[0]?.days, ...driver?.days };
  const first = (driver?.name ?? name)?.trim().split(/\s+/)[0];
  const month = monthLong(today);
  const totals = driver?.totals;

  return (
    <Page data-testid="desktop-driver-home">
      <PageHeader
        title={first && !first.includes("@") ? `Hello, ${first}` : "Hello"}
        description={longDate(today)}
        actions={
          notLinked ? undefined : (
            <AddDiesel asChild>
              <Link href="/admin/diesel-records?new=fill" data-testid="home-add-diesel">
                <FuelIcon size={16} />
                Add diesel
              </Link>
            </AddDiesel>
          )
        }
      />

      {notLinked ? (
        <Alert tone="warning" title="This login isn’t linked to you yet">
          Ask the office to link it. Then you can add diesel and see your own attendance.
        </Alert>
      ) : (
        <>
          <Section aria-label="Your attendance this week" aria-busy={!driver && !error}>
            <SectionHead>
              <SectionTitle level={2}>Your attendance this week</SectionTitle>
              <SectionLink href="/admin/attendance?view=month">Whole month</SectionLink>
            </SectionHead>
            {error && !data ? (
              <ErrorState onRetry={reload} />
            ) : (
              <SectionBody>
                <Week>
                  {driver
                    ? week.map((date) => {
                        const d = weekDay(date, today, driver, days[date]);
                        return (
                          <DayBox key={date} $tone={d.tone}>
                            <RowLine>{d.day}</RowLine>
                            <DayMark>{d.label}</DayMark>
                          </DayBox>
                        );
                      })
                    : week.map((date) => (
                        <DayBox key={date} $tone="neutral">
                          <Skeleton width="60%" height={42} />
                        </DayBox>
                      ))}
                </Week>
                <Quiet>Is a day wrong? Tell the office. Only they can change it.</Quiet>
              </SectionBody>
            )}
          </Section>

          <StatRow>
            {[
              { label: `Days worked in ${month}`, value: totals?.days_present },
              { label: "Absent", value: totals?.absent },
              { label: "Leave", value: totals?.leave },
            ].map((s) => (
              <Stat key={s.label}>
                <Quiet>{s.label}</Quiet>
                <StatValue>{s.value ?? (error ? "–" : <Skeleton width={32} height={24} />)}</StatValue>
              </Stat>
            ))}
          </StatRow>
        </>
      )}
    </Page>
  );
}
