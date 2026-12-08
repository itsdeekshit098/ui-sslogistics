"use client";

import { NumberPlate } from "@ui/components/numberPlate";
import { Money } from "@ui/components/money";
import { formatDayMonth, labelFromCode } from "@/lib/format";
import { Inline, PartIcon } from "@/components/phoneList";
import { ListRow } from "@ui/mobile/listRow";
import type { RepairRecordWithVehicle } from "./repairRecordsPage.types";

/** What a repair was for, in a few words: its issues, or its category when none were picked. */
export function repairTitle(r: Pick<RepairRecordWithVehicle, "issues" | "category">): string {
  const issues = r.issues.map((i) => i.trim()).filter(Boolean);
  if (issues.length === 0) return labelFromCode(r.category.toUpperCase());
  return issues.map((s, i) => (i === 0 ? s : s.toLowerCase())).join(", ");
}

/** One repair in the phone list: the part, the vehicle and day, who did it and why, the cost and whether it is still open. */
export function RepairPhoneRow({ repair: r, showVehicle }: { repair: RepairRecordWithVehicle; showVehicle: boolean }) {
  const open = r.status !== "Closed";
  const plate = showVehicle ? r.vehicles?.vehicle_number : null;
  const why = [r.technicians?.name, r.description?.trim()].filter(Boolean).join(" · ");
  return (
    <ListRow
      variant="bare"
      testId={`repair-row-${r.id}`}
      icon={<PartIcon text={`${r.issues.join(" ")} ${r.category}`} />}
      tone={open ? "warning" : "neutral"}
      title={repairTitle(r)}
      lines={[
        plate ? (
          <Inline>
            <NumberPlate>{plate}</NumberPlate>
            {formatDayMonth(r.repair_date)}
          </Inline>
        ) : (
          formatDayMonth(r.repair_date)
        ),
        why ? { content: why, clamp: true } : null,
      ]}
      amount={<Money value={r.cost} />}
      badge={open ? { label: "Open", variant: "warning-subtle" } : { label: "Closed", variant: "secondary" }}
    />
  );
}
