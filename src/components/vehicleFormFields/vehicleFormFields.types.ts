import { VehicleFormData, VehicleFormErrors } from "@/components/vehiclesPage/vehiclesPage.utils";
import { NumericVehicleField } from "@/hooks/useVehicleForm";
import { VehicleOwner } from "@/components/vehiclesPage/vehiclesPage.types";

export interface VehicleFormFieldsProps {
  formData: VehicleFormData;
  errors: VehicleFormErrors;
  disabled: boolean;
  /** Owners fetched by the parent modal — filtered client-side by formData.owner_type. */
  owners: VehicleOwner[];
  /** The owner list is still on its way, or didn't arrive. */
  ownersLoading?: boolean;
  ownersFailed?: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelectChange: (field: string, value: string) => void;
  onVehicleTypeChange: (value: string) => void;
  onOwnerTypeChange: (value: string) => void;
  onNumberChange: (
    field: NumericVehicleField,
    rawValue: string,
    isFloat?: boolean,
  ) => void;
  /** Opens the quick "Add New Owner" modal from the parent. */
  onAddOwnerClick: () => void;
  /** Keeps data-testid values unique between the create and edit modal instances. */
  testIdPrefix: string;
}
