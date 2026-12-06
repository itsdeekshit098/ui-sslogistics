"use client";

import { NumberPlate } from "@ui/components/numberPlate";
import { formatCurrency } from "@/lib/format";
import { Inline, PartIcon, PhoneListRow } from "@/components/phoneList";
import type { WarrantyItem } from "./warrantyPage.types";
import { coverLine, warrantyBadge } from "./warrantyPhoneRow.utils";

/** One part under warranty on a phone: the part, its vehicle, who sold it for how much, and how long it is covered. */
export function WarrantyPhoneRow({ item, today }: { item: WarrantyItem; today: string }) {
  const tone = item.warranty_status === "expired" ? "bad" : item.warranty_status === "expiring_soon" ? "warn" : "done";
  return (
    <PhoneListRow
      testId={`warranty-row-${item.id}`}
      icon={<PartIcon text={item.part_name} />}
      tone={tone}
      title={item.part_name}
      lines={[
        item.vehicles?.vehicle_number ? (
          <Inline>
            <NumberPlate>{item.vehicles.vehicle_number}</NumberPlate>
          </Inline>
        ) : null,
        [item.vendors?.name, formatCurrency(item.cost)].filter(Boolean).join(" · "),
        coverLine(item, today),
      ]}
      badge={warrantyBadge(item, today)}
    />
  );
}
