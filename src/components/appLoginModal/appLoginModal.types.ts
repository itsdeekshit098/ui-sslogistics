/** A driver's app login, as `/api/drivers/[id]/login` answers it. */
export interface DriverLogin {
  email: string;
  last_sign_in_at: string | null;
  /** Still on the password an admin gave them. */
  first_password: boolean;
  /** Turned off here, or blocked on the Sessions page. */
  blocked: boolean;
}

export interface AppLoginModalProps {
  /** Null closes the dialog. */
  driver: { id: number; name: string; is_active: boolean } | null;
  onClose: () => void;
  /** Called when a login was made, linked or removed, so the list reloads. */
  onChanged: () => void;
}
