export interface CreateDieselModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  defaultVehicleId?: string;
  vehicles: {
    id: number;
    vehicle_number: string;
    company: string | null;
    model: string | null;
    expected_kml: number | null;
    tank_capacity: number | null;
  }[];
}
