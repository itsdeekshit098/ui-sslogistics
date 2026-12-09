"use client";

import { FormField } from "@ui/components/formField";
import { FormCard } from "@ui/components/formCard";
import React from "react";
import { todayInIndia } from "@/lib/dateOnly";
import { DatePicker } from "@ui/components/datePicker";
import { Input } from "@ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import {
  VEHICLE_TYPES,
  TRUCK_TYPES,
  CONTAINER_LENGTHS,
  AXLE_TYPES,
  CONTAINER_BODY_TYPES,
  FUEL_TYPES,
  OWNER_TYPES,
  VEHICLE_STATUSES,
} from "@/components/vehiclesPage/vehiclesPage.types";
import { hasSeatingCapacity } from "@/components/vehiclesPage/vehiclesPage.utils";
import { VehicleFormFieldsProps } from "./vehicleFormFields.types";
import { Box2, Grid, StyledButton } from "./vehicleFormFields.styled";

/**
 * Pure presentational field set for the vehicle form — no fetch calls, no
 * validation logic. Rendered identically by CreateVehicleModal and
 * EditVehicleModal; all state lives in `useVehicleForm`.
 */
export const VehicleFormFields: React.FC<VehicleFormFieldsProps> = ({
  formData,
  errors,
  disabled,
  owners,
  ownersLoading = false,
  ownersFailed = false,
  onChange,
  onSelectChange,
  onVehicleTypeChange,
  onOwnerTypeChange,
  onNumberChange,
  onAddOwnerClick,
  testIdPrefix,
}) => {
  const isTruck = formData.vehicle_type === "TRUCK";
  const isContainer = formData.vehicle_type === "CONTAINER";
  const showSeatingCapacity = hasSeatingCapacity(formData.vehicle_type);
  const ownersForType = owners.filter(
    (o) => o.owner_type === formData.owner_type,
  );

  return (
    <Box2>
      {/* Phones draw the form as three cards (Vehicle, Fuel and status,
          Owner); on desktop FormCard adds nothing. */}
      <FormCard title="Owner" phoneOrder={3}>
      {/* Row: Owner Type + Owner Name */}
      <Grid>
        <FormField label="Owner Type" required htmlFor="owner_type" error={errors.owner_type}>
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.owner_type ?? ""}
              onValueChange={onOwnerTypeChange}
            >
              <SelectTrigger {...control}
                data-testid={`${testIdPrefix}-select-owner-type`}
              >
                <SelectValue placeholder="Select Owner Type" />
              </SelectTrigger>
              <SelectContent>
                {OWNER_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
        <FormField label="Owner Name" required htmlFor="owner_name" error={errors.owner_name}>
          {(control) => (
            <>
              <Select
                disabled={disabled || !formData.owner_type || ownersLoading}
                value={formData.owner_name ?? ""}
                onValueChange={(val) => onSelectChange("owner_name", val)}
              >
                <SelectTrigger {...control}
                  data-testid={`${testIdPrefix}-select-owner-name`}
                >
                  <SelectValue
                    placeholder={
                      !formData.owner_type
                        ? "Select Owner Type first"
                        : ownersLoading
                          ? "Loading owners…"
                          : ownersFailed
                            ? "Couldn't load owners"
                            : "Select Owner Name"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {ownersForType.map((o) => (
                    <SelectItem key={o.id} value={o.name}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.owner_type && (
                <StyledButton
                  type="button"
                  variant="link"
                  size="sm"
                  data-testid={`${testIdPrefix}-button-add-owner`}
                  disabled={disabled}
                  onClick={onAddOwnerClick}
                >
                  + Add New Owner
                </StyledButton>
              )}
            </>
          )}
        </FormField>
      </Grid>
      </FormCard>

      <FormCard title="Vehicle" phoneOrder={1}>
      {/* Row 1: Vehicle Number + Vehicle Type */}
      <Grid>
        <FormField label="Vehicle Number" required htmlFor="vehicle_number" error={errors.vehicle_number}>
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-vehicle-number`}
              placeholder="AP 02 AB 1234"
              value={formData.vehicle_number}
              onChange={onChange}
            />
          )}
        </FormField>
        <FormField label="Vehicle Type" required htmlFor="vehicle_type" error={errors.vehicle_type}>
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.vehicle_type}
              onValueChange={onVehicleTypeChange}
            >
              <SelectTrigger {...control}
                data-testid={`${testIdPrefix}-select-vehicle-type`}
              >
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                {VEHICLE_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
      </Grid>

      {/* Truck Sub-fields */}
      {isTruck && (
        <FormField label="Truck Type" required htmlFor="truck_type" error={errors.truck_type}>
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.truck_type ?? ""}
              onValueChange={(val) => onSelectChange("truck_type", val)}
            >
              <SelectTrigger {...control}
                data-testid={`${testIdPrefix}-select-truck-type`}
              >
                <SelectValue placeholder="Select Truck Type" />
              </SelectTrigger>
              <SelectContent>
                {TRUCK_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
      )}

      {/* Container Sub-fields */}
      {isContainer && (
        <>
          <Grid>
            <FormField label="Container Length" required htmlFor="container_length" error={errors.container_length}>
              {(control) => (
                <Select
                  disabled={disabled}
                  value={formData.container_length ?? ""}
                  onValueChange={(val) =>
                    onSelectChange("container_length", val)
                  }
                >
                  <SelectTrigger {...control}
                    data-testid={`${testIdPrefix}-select-container-length`}
                  >
                    <SelectValue placeholder="Select Length" />
                  </SelectTrigger>
                  <SelectContent>
                    {CONTAINER_LENGTHS.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </FormField>
            <FormField label="Axle Type" required htmlFor="axle_type" error={errors.axle_type}>
              {(control) => (
                <Select
                  disabled={disabled}
                  value={formData.axle_type ?? ""}
                  onValueChange={(val) => onSelectChange("axle_type", val)}
                >
                  <SelectTrigger {...control}
                    data-testid={`${testIdPrefix}-select-axle-type`}
                  >
                    <SelectValue placeholder="Select Axle Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {AXLE_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </FormField>
          </Grid>
          <FormField label="Body Type" required htmlFor="container_body_type" error={errors.container_body_type}>
            {(control) => (
              <Select
                disabled={disabled}
                value={formData.container_body_type ?? ""}
                onValueChange={(val) =>
                  onSelectChange("container_body_type", val)
                }
              >
                <SelectTrigger {...control}
                  data-testid={`${testIdPrefix}-select-container-body-type`}
                >
                  <SelectValue placeholder="Select Body Type" />
                </SelectTrigger>
                <SelectContent>
                  {CONTAINER_BODY_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>
        </>
      )}

      {/* Row: Company + Model */}
      <Grid>
        <FormField label="Company" htmlFor="company">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-company`}
              placeholder="e.g. Tata"
              value={formData.company}
              onChange={onChange}
            />
          )}
        </FormField>
        <FormField label="Model" htmlFor="model">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-model`}
              placeholder="e.g. Starbus"
              value={formData.model}
              onChange={onChange}
            />
          )}
        </FormField>
      </Grid>

      {/* Seating Capacity — only for Car / Bus / Tempo Traveller */}
      {showSeatingCapacity && (
        <Grid>
          <FormField label="Seating Capacity" required htmlFor="seating_capacity" error={errors.seating_capacity}>
            {(control) => (
              <Input {...control}
                disabled={disabled}
                data-testid={`${testIdPrefix}-input-seating-capacity`}
                type="number"
                placeholder="e.g. 40"
                min="1"
                value={formData.seating_capacity?.toString() ?? ""}
                onChange={(e) =>
                  onNumberChange("seating_capacity", e.target.value)
                }
                onWheel={(e) => e.currentTarget.blur()}
              />
            )}
          </FormField>
          <FormField label="Last Service Date" htmlFor="last_service_date">
            {(control) => (
              <DatePicker {...control}
                disabled={disabled}
                data-testid={`${testIdPrefix}-input-last-service-date`}
                today={todayInIndia()}
                max={todayInIndia()}
                clearable
                value={formData.last_service_date || null}
                onValueChange={(value) => onSelectChange("last_service_date", value ?? "")}
              />
            )}
          </FormField>
        </Grid>
      )}

      {/* Last Service Date — standalone row when no seating capacity */}
      {!showSeatingCapacity && formData.vehicle_type !== "" && (
        <Grid>
          <FormField label="Last Service Date" htmlFor="last_service_date">
            {(control) => (
              <DatePicker {...control}
                disabled={disabled}
                data-testid={`${testIdPrefix}-input-last-service-date-standalone`}
                today={todayInIndia()}
                max={todayInIndia()}
                clearable
                value={formData.last_service_date || null}
                onValueChange={(value) => onSelectChange("last_service_date", value ?? "")}
              />
            )}
          </FormField>
        </Grid>
      )}

      </FormCard>

      <FormCard title="Fuel and status" phoneOrder={2}>
      {/* Row: Status + Fuel Type */}
      <Grid>
        <FormField label="Status" htmlFor="status">
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.status}
              onValueChange={(val) => onSelectChange("status", val)}
            >
              <SelectTrigger {...control} data-testid={`${testIdPrefix}-select-status`}>
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                {VEHICLE_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
        <FormField label="Fuel Type" htmlFor="fuel_type">
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.fuel_type || "DIESEL"}
              onValueChange={(val) => onSelectChange("fuel_type", val)}
            >
              <SelectTrigger {...control} data-testid={`${testIdPrefix}-select-fuel-type`}>
                <SelectValue placeholder="Select Fuel Type" />
              </SelectTrigger>
              <SelectContent>
                {FUEL_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </FormField>
      </Grid>

      {/* Row: Expected Km/L + Tank Capacity */}
      <Grid>
        <FormField label="Expected Km/L" htmlFor="expected_kml">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-expected-kml`}
              type="number"
              placeholder="e.g. 4.5"
              step="0.01"
              min="0"
              value={formData.expected_kml ?? ""}
              onChange={(e) =>
                onNumberChange("expected_kml", e.target.value, true)
              }
              onWheel={(e) => e.currentTarget.blur()}
            />
          )}
        </FormField>
        <FormField label="Tank Capacity (L)" htmlFor="tank_capacity">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-tank-capacity`}
              type="number"
              placeholder="e.g. 200"
              step="0.01"
              min="0"
              value={formData.tank_capacity ?? ""}
              onChange={(e) =>
                onNumberChange("tank_capacity", e.target.value, true)
              }
              onWheel={(e) => e.currentTarget.blur()}
            />
          )}
        </FormField>
      </Grid>
      </FormCard>
    </Box2>
  );
};

export default VehicleFormFields;
