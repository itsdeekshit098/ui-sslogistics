import { matchNavItem } from "@/components/layout/navConfig";
import { canRoleAccessPage, PAGE_ROLE_MAP, type UserRole } from "./routePermissions";

/** Page names that read as a plural in "… are for admins only". */
const SENTENCE_NAME: Record<string, string> = {
  "/admin/warranty": "Warranty is",
  "/admin/activity-log": "The activity log is",
};

/** The page someone was turned away from, when it is one their role really can't open. */
export function deniedPage(value: string | null | undefined, role: string | null | undefined): string | null {
  if (!value || !role || !/^\/admin\/[\w/-]+$/.test(value)) return null;
  return canRoleAccessPage(value, role as UserRole) ? null : value;
}

/** Why: "Salaries are for admins only. Ask an admin if you need it." */
export function deniedReason(path: string): string {
  const item = matchNavItem(path)?.item;
  const href = item && item.href !== "/admin" ? item.href : null;
  const subject = (href && SENTENCE_NAME[href]) ?? (href && item ? `${item.menuName ?? item.name} are` : "This page is");
  const rule = Object.keys(PAGE_ROLE_MAP)
    .filter((key) => path === key || path.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length)[0];
  const roles = rule ? PAGE_ROLE_MAP[rule] : [];
  if (roles.includes("staff")) return `${subject} for the office only. Ask the office if you need it.`;
  if (roles.includes("admin")) return `${subject} for admins only. Ask an admin if you need it.`;
  return `${subject} for the super admin only. Ask them if you need it.`;
}
