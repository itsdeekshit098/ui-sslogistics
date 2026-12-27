"use client";

import Link from "next/link";
import { rowLook } from "@/components/attendancePage/attendancePhone";
import { shiftsFor, type AttendanceMonth, type AttendanceMonthDriver } from "@/components/attendancePage/attendancePage.types";
import { EMPTY_MARK } from "@/components/attendancePage/attendancePage.utils";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Skeleton } from "@ui/components/skeleton";
import { CalendarIcon, FuelIcon } from "@ui/icons";
import { HeroBrand, HeroHeader } from "@ui/mobile/heroHeader";
import { IconTile } from "@ui/mobile/iconTile";
import { ListRow } from "@ui/mobile/listRow";
import { SectionCard } from "@ui/mobile/sectionCard";
import { useLoadData } from "@/hooks/useLoadData";
import { todayInIndia } from "@/lib/dateOnly";
import type { MobileDashboardProps } from "./mobileDashboard.types";
import { dayLine, driverMonthFigures, greeting, monthLong } from "./mobileDashboard.utils";
import { AddFill, BrandMark, DriverBody, Figure, FigureLabel, Figures, FigureValue, Root, ShiftBox, ShiftBoxes } from "./mobileDashboard.styled";

/** Today's mark, as the office made it: the word, and a box for each of this driver's shifts. */
function TodayCard({ driver, today }: { driver: AttendanceMonthDriver | undefined; today: string }) {
  const mark = driver?.days[today] ?? EMPTY_MARK;
  const perTrip = driver?.pay_type === "PER_TRIP";
  const look = driver && rowLook(mark, driver.shift_count, perTrip);
  return (
    <SectionCard
      title="Today"
      testId="driver-home-today"
      aria-busy={!driver}
      action={look ? <Badge variant={look.badge}>{look.label}</Badge> : <Skeleton width={72} height={22} />}
    >
      {/* Boxes only for a day with shifts: an absent day or a per-trip driver has none to show. */}
      {driver && !perTrip && !mark.status && (
        <ShiftBoxes aria-hidden="true">
          {shiftsFor(driver.shift_count).map((shift) => (
            <ShiftBox key={shift} $on={mark.shifts.includes(shift)}>
              {shift}
            </ShiftBox>
          ))}
        </ShiftBoxes>
      )}
      <FigureLabel>Marked by the office. Ask them if something is wrong.</FigureLabel>
    </SectionCard>
  );
}

/**
 * A driver's phone Home (design board "Home · driver, own login", decision
 * 0040): the day, one big button for the one thing they record, their own mark
 * for today, their month so far, and the way to their register. The figures
 * are the server's. A login the office hasn't linked to a driver has nothing
 * of its own to show, so it says so. No bell: the app sends drivers nothing.
 */
export function DriverHome({ name }: Pick<MobileDashboardProps, "name">) {
  const { data, error, reload } = useLoadData<AttendanceMonth>(
    `/api/driver-attendance?month=${todayInIndia().slice(0, 7)}`,
    { fallbackError: "Couldn't load your attendance" },
  );
  const today = data?.today ?? todayInIndia();
  const driver = data?.drivers[0];
  const notLinked = data !== undefined && !driver;
  const who = driver?.name ?? name;

  return (
    <Root data-testid="mobile-dashboard">
      <HeroHeader
        testId="driver-home-hero"
        brand={
          <HeroBrand
            mark={<BrandMark src="/icons/icon-192.png" alt="" width={40} height={40} priority />}
            name="SS Logistics"
          />
        }
        actions={who ? <IconTile round tone="primary" variant="plain" initials={who} aria-hidden="true" /> : undefined}
        eyebrow={`${dayLine(today)} · Driver`}
        title={greeting(who)}
      />

      <DriverBody>
        {notLinked ? (
          <Alert tone="warning" title="This login isn’t linked to you yet" data-testid="driver-home-not-linked">
            Ask the office to link it. Then you can add diesel fills and see your own attendance.
          </Alert>
        ) : (
          <>
            <AddFill size="lg" fullWidth asChild>
              <Link href="/admin/diesel-records?new=fill" data-testid="driver-home-add-fill">
                <FuelIcon size={20} />
                Add diesel fill
              </Link>
            </AddFill>

            {error && !data ? (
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
            ) : (
              <>
                <TodayCard driver={driver} today={today} />
                <SectionCard title={`${monthLong(today)} so far`} testId="driver-home-month" aria-busy={!driver}>
                  <Figures>
                    {driverMonthFigures(driver).map((figure) => (
                      <Figure key={figure.label}>
                        <FigureValue>{figure.value ?? <Skeleton width={32} height={24} />}</FigureValue>
                        <FigureLabel>{figure.label}</FigureLabel>
                      </Figure>
                    ))}
                  </Figures>
                </SectionCard>
              </>
            )}

            <SectionCard variant="list">
              <ListRow
                testId="driver-home-attendance"
                icon={<CalendarIcon />}
                tone="teal"
                title="My attendance"
                lines={["Day by day and the month"]}
                href="/admin/attendance?view=month"
                linkAs={Link}
              />
            </SectionCard>
          </>
        )}
      </DriverBody>
    </Root>
  );
}
