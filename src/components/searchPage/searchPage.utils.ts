import { canRoleAccessPage, type UserRole } from "@/lib/routePermissions";
import { SEARCH_SCOPES } from "./searchPage.constants";

/** The lists a role can search: only those it can open. */
export function scopesFor(role: UserRole | null) {
  if (!role) return [];
  return SEARCH_SCOPES.filter((s) => canRoleAccessPage(s.href, role));
}

/** The list's address with the search typed in, or null when nothing was typed. */
export function searchHref(href: string, query: string): string | null {
  const q = query.trim();
  if (!q) return null;
  return `${href}?${new URLSearchParams({ search: q.slice(0, 100) }).toString()}`;
}
