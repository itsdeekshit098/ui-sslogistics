import type { RepairRecord, RepairRecordWithVehicle } from "@/components/repairRecordsPage";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import type { Technician, SpecializationOption } from "@/components/techniciansPage";

export type RepairModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  vehicles: VehicleSummary[];
  technicians: Technician[];
  specializations: SpecializationOption[];
  repairOptions: Record<string, string[]>;
  onIssueAdded: (category: string, issueName: string) => void;
  /** From 768px: the repair was just saved as fixed for the first time. */
  onFixed?: (repair: RepairRecordWithVehicle) => void;
  /** Optional: AddTechnicianModal already puts the new technician in the stored list. */
  onTechnicianAdded?: (newTech: Technician) => void;
  /** Optional: the new specialisation is already in the stored list. */
  onSpecializationAdded?: (newSpec: SpecializationOption) => void;
} & (
  | { mode: "create"; record?: never; defaultVehicleId?: string }
  | { mode: "edit"; record: RepairRecord }
);
