/** What a role is called on screen. */
const ROLE_LABEL: Record<string, string> = {
  superadmin: "Super admin",
  admin: "Admin",
  staff: "Staff",
  driver: "Driver",
};

export function roleLabel(role: string | null | undefined): string | undefined {
  return role ? (ROLE_LABEL[role] ?? role) : undefined;
}
