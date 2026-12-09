"use client";

import { SheetCard } from "./createSheet.styled";

import Link from "next/link";
import { BottomSheet } from "@ui/components/bottomSheet";
import { ListRow } from "@ui/mobile/listRow";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/routePermissions";
import { CREATE_ITEMS } from "./createSheet.constants";
import type { CreateSheetProps } from "./createSheet.types";
import { createItemsFor } from "./createSheet.utils";

/**
 * "Add new": the sheet the "+" in the bottom bar opens. Each row goes to the
 * page that holds that form, which opens it at once; the role decides which
 * rows are offered.
 */
export function CreateSheet({ open, onClose }: CreateSheetProps) {
  const { userRole } = useAuth();
  const items = createItemsFor(CREATE_ITEMS, userRole as UserRole | null);
  return (
    <BottomSheet open={open} onClose={onClose} title="Add new">
      <SheetCard>
      {items.map(({ id, label, hint, href, icon: Icon, tone }) => (
        <ListRow
          key={id}
          variant="menu"
          icon={<Icon />}
          tone={tone}
          title={label}
          lines={[hint]}
          href={href}
          linkAs={Link}
          onClick={onClose}
          chevron
          testId={`create-sheet-${id}`}
        />
      ))}
      </SheetCard>
    </BottomSheet>
  );
}
