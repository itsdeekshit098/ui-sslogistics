export interface MobileBottomNavProps {
  /** Whether the More screen is open; its tab shows as current then. */
  menuOpen: boolean;
  onOpenMenu: () => void;
  onCloseMenu: () => void;
  /** Red counts by page href ("/admin/trip-bookings": 1), and `more` for the More tab. Zero or missing shows none. */
  counts?: Record<string, number>;
  /** The page whose tab is current; defaults to the current one. The layout passes the page a tap is going to. */
  path?: string;
}
