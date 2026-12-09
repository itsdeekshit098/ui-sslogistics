"use client";

import { ListRow } from "@ui/mobile/listRow";
import { telHref } from "@/lib/format";
import type { AttendanceDayDriver } from "@/components/attendancePage/attendancePage.types";
import type { Driver } from "./driversPage.types";
import { driverPayLine, driverPlaceLine } from "./driverPhoneRow.utils";

/** One driver in the phone list: initials, where they live and their number, how they are paid, and a call button. */
export function DriverPhoneRow({ driver, mark }: { driver: Driver; mark: AttendanceDayDriver | undefined }) {
  return (
    <ListRow
      variant="bare"
      testId={`driver-row-${driver.id}`}
      initials={driver.name}
      tone={driver.is_active ? "success" : "neutral"}
      title={driver.name}
      lines={[driverPlaceLine(driver), driverPayLine(driver, driver.is_active ? mark : undefined)]}
      callHref={telHref(driver.phone)}
      callLabel={driver.name}
    />
  );
}
