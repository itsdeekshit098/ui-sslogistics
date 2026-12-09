export interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Red counts on module tiles, by page href. Zero or missing shows none. */
  counts?: Record<string, number>;
}
