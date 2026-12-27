import type { Driver } from "@/components/driversPage";

export interface AddDriverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newDriver: Driver) => void;
  mode?: "standalone" | "nested";
  driverToEdit?: Driver | null;
  /** From 768px, "Yes, open them" when the server finds someone with a similar name. Left out, that button is not offered. */
  onOpenExisting?: (driver: { id: number; name: string; is_active: boolean }) => void;
}
