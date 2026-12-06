import type { RuleSet } from "styled-components";
import type { LayoutDashboardIcon } from "@ui/icons";

export interface MobileDashboardModule {
  title: string;
  description: string;
  href: string;
  icon: typeof LayoutDashboardIcon;
  /** The desktop card's icon colour; not used on phones. */
  color: RuleSet<object>;
  /** The desktop card's icon background; not used on phones. */
  bgColor: RuleSet<object>;
  accent: string;
  enabled: boolean;
}

export interface MobileDashboardProps {
  name: string | null;
  role: string | null;
  /** Auth still resolving — the tiles show placeholders */
  loading: boolean;
  modules: MobileDashboardModule[];
  /** Red counts by page href ("/admin/trip-bookings": 1). Zero or missing shows none. */
  counts?: Record<string, number>;
}
