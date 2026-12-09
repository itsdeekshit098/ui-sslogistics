import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";
import type { CreateSheetItem } from "./createSheet.types";

/** The items a role may start: its own list, and only on pages it can open. */
export function createItemsFor(items: readonly CreateSheetItem[], role: UserRole | null): CreateSheetItem[] {
  if (!role) return [];
  return items.filter((item) => item.roles.includes(role) && canRoleAccessPage(item.href.split("?")[0], role));
}
