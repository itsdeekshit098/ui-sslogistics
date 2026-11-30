import type { RuleSet } from "styled-components";
import type { LayoutDashboardIcon } from "@ui/icons";

export interface MobileDashboardModule {
  title: string;
  description: string;
  href: string;
  icon: typeof LayoutDashboardIcon;
  /** The icon's colour, as CSS (light and dark) */
  color: RuleSet<object>;
  /** The icon tile's background, as CSS (light and dark) */
  bgColor: RuleSet<object>;
  /** Hex module colour for the tile's accent strip and shadow */
  accent: string;
  enabled: boolean;
}

export interface MobileDashboardProps {
  name: string | null;
  role: string | null;
  /** Auth still resolving — module grid shows placeholders */
  loading: boolean;
  modules: MobileDashboardModule[];
}
