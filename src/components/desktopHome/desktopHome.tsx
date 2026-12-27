"use client";

import { DesktopDriverHome } from "./driverHome";
import { OfficeHome } from "./officeHome";

/** Desktop Home, by role: the office's day, or a driver's own week. */
export function DesktopHome({ name, role }: { name: string | null; role: string | null }) {
  if (!role) return null;
  return role === "driver" ? <DesktopDriverHome name={name} /> : <OfficeHome role={role} />;
}
