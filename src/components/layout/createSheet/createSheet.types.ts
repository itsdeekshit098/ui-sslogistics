import type { ComponentIcon } from "@ui/icons";
import type { Tone } from "@ui/styles/tone";
import type { UserRole } from "@/lib/routePermissions";

/** One thing the phone's "+" sheet can start. */
export interface CreateSheetItem {
  id: string;
  label: string;
  /** What the form asks for, in a few words. */
  hint: string;
  /** The page that holds the form, with `?new=…` where the page opens it itself. */
  href: string;
  icon: ComponentIcon;
  tone: Tone;
  /** The roles that may start it; the page's own route check still applies. */
  roles: readonly UserRole[];
}

export interface CreateSheetProps {
  open: boolean;
  onClose: () => void;
}
