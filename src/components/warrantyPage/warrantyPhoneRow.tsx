"use client";

import { Money } from "@ui/components/money";
import { PackageIcon } from "@ui/icons";
import { ListRow } from "@ui/mobile/listRow";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import type { WarrantyItem } from "./warrantyPage.types";
import { coverLine, warrantyBadge } from "./warrantyPhoneRow.utils";

/** One part under warranty on a phone: the part, its vehicle and seller, how long it is covered, what it cost. */
export function WarrantyPhoneRow({ item, today }: { item: WarrantyItem; today: string }) {
  const tone = item.warranty_status === "expired" ? "danger" : item.warranty_status === "expiring_soon" ? "warning" : "success";
  const plate = item.vehicles?.vehicle_number ? spacedPlate(item.vehicles.vehicle_number) : null;
  return (
    <ListRow
      variant="bare"
      testId={`warranty-row-${item.id}`}
      icon={<PackageIcon size={20} />}
      tone={tone}
      title={item.part_name}
      lines={[
        [plate, item.vendors?.name].filter(Boolean).join(" · "),
        { content: coverLine(item, today), tone: tone === "success" ? "muted" : tone },
      ]}
      amount={<Money value={item.cost} />}
      badge={warrantyBadge(item, today)}
    />
  );
}
