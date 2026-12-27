"use client";

import { NumberPlate } from "@ui/components/numberPlate";
import { Money } from "@ui/components/money";
import { statusLabel } from "@/lib/statusLabels";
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

/** "Mechanical · since 18 Nov · Mahesh Auto Works": the kind of work, its day and who did it. */
export function repairWorkLine(r: Pick<RepairRecordWithVehicle, "category" | "status" | "repair_date" | "technicians">): string {
  const open = r.status !== "Closed";
  const day = formatDayMonth(r.repair_date);
  return [labelFromCode(r.category.toUpperCase()), open ? `since ${day}` : day, r.technicians?.name?.trim()]
    .filter(Boolean)
    .join(" · ");
}

/** "2 parts · Clutch plate, pressure plate": the parts bought for it, when any were. */
export function repairPartsLine(r: Pick<RepairRecordWithVehicle, "parts">): string | null {
  const names = (r.parts ?? []).map((p) => p.part_name.trim()).filter(Boolean);
  if (names.length === 0) return null;
  const list = names.map((n, i) => (i === 0 ? n : n.toLowerCase())).join(", ");
  return `${names.length === 1 ? "1 part" : `${names.length} parts`} · ${list}`;
}

/** One repair in the phone list: what was wrong, the vehicle, the work and its parts, the cost and whether it is still open. */
export function RepairPhoneRow({ repair: r, showVehicle }: { repair: RepairRecordWithVehicle; showVehicle: boolean }) {
  const open = r.status !== "Closed";
  const plate = showVehicle ? r.vehicles?.vehicle_number : null;
  const note = r.description?.trim();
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
            {repairWorkLine(r)}
          </Inline>
        ) : (
          repairWorkLine(r)
        ),
        repairPartsLine(r),
        note ? { content: note, clamp: true } : null,
      ]}
      amount={<Money value={r.cost} />}
      badge={statusLabel("repair", open ? "open" : "fixed", { phone: true })}
    />
  );
}
