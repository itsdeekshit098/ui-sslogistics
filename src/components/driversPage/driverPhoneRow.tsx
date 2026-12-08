"use client";

import { CalendarIcon, CheckIcon, UserIcon, XIcon } from "@ui/icons";
import { Lead } from "@/components/phoneDetail";
import { ListRow } from "@ui/mobile/listRow";
import { telHref } from "@/lib/format";
import type { AttendanceDayDriver } from "@/components/attendancePage/attendancePage.types";
import type { Driver } from "./driversPage.types";
import { driverFactsLine, driverToday, type DriverToday } from "./driverPhoneRow.utils";
import { Bar, Bars } from "./driverPhoneRow.styled";

const SHIFTS = ["A", "B", "C"] as const;

function TodayLead({ today, mark }: { today: DriverToday | null; mark: AttendanceDayDriver | undefined }) {
  if (!mark || !today) {
    return (
      <Lead $tone="done" aria-hidden="true">
        <UserIcon size={20} />
      </Lead>
    );
  }
  if (today.kind === "absent") {
    return (
      <Lead $tone="bad" aria-hidden="true">
        <XIcon size={20} />
      </Lead>
    );
  }
  if (today.kind === "leave" || today.kind === "holiday") {
    return (
      <Lead $tone={today.kind === "leave" ? "warn" : "neutral"} aria-hidden="true">
        <CalendarIcon size={20} />
      </Lead>
    );
  }
  if (today.kind === "present") {
    return (
      <Lead $tone="ok" aria-hidden="true">
        <CheckIcon size={20} />
      </Lead>
    );
  }
  return (
    <Bars aria-hidden="true">
      {SHIFTS.slice(0, mark.shift_count).map((s) => (
        <Bar key={s} $on={mark.shifts.includes(s)} />
      ))}
    </Bars>
  );
}

/** One driver in the phone list: today's shifts as bars, today in words, where they're from, and a call button. */
export function DriverPhoneRow({ driver, mark }: { driver: Driver; mark: AttendanceDayDriver | undefined }) {
  const today = driver.is_active ? driverToday(mark) : null;
  return (
    <ListRow
      variant="bare"
      testId={`driver-row-${driver.id}`}
      lead={<TodayLead today={today} mark={driver.is_active ? mark : undefined} />}
      title={driver.name}
      lines={[today && { content: today.line, tone: today.tone }, driverFactsLine(driver, mark)]}
      badge={driver.is_active ? null : { label: "Inactive", variant: "secondary" }}
      callHref={telHref(driver.phone)}
      callLabel={driver.name}
    />
  );
}
