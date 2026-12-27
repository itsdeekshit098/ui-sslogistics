"use client";

import { FormField } from "@ui/components/formField";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { useIsMobile } from "@ui/hooks/useIsMobile";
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
  const isMobile = useIsMobile();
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
        {isMobile ? (
          <FormField label="Owner Type" required wideRequired="Choose whose vehicle it is" htmlFor="owner_type" error={errors.owner_type}>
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
        ) : (
          <FormField wideAt={1} wideSpan={3} label="Whose vehicle is it?" required wideRequired="Choose whose vehicle it is" htmlFor="owner_type" error={errors.owner_type}>
            <SegmentedControl
              fullWidth
              disabled={disabled}
              aria-label="Whose vehicle is it?"
              items={[
                { key: "OWN", label: "Ours" },
                { key: "EXTERNAL", label: "Outside owner" },
              ]}
              value={formData.owner_type ?? ""}
              onValueChange={onOwnerTypeChange}
            />
          </FormField>
        )}
        <FormField wideAt={2} wideSpan={3} label="Owner Name" wideLabel="Owner" required wideRequired="Choose the owner" htmlFor="owner_name" error={errors.owner_name}>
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
                        ? isMobile ? "Select Owner Type first" : "Choose whose it is first"
                        : ownersLoading
                          ? "Loading owners…"
                          : ownersFailed
                            ? isMobile ? "Couldn't load owners" : "The owners did not load"
                            : isMobile ? "Select Owner Name" : "Firm or person"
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
                  {isMobile ? "+ Add New Owner" : "Add a new owner"}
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
        <FormField wideAt={3} label="Vehicle Number" wideLabel="Vehicle number" required wideRequired="Enter the vehicle number" htmlFor="vehicle_number" error={errors.vehicle_number}>
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-vehicle-number`}
              placeholder={isMobile ? "AP 02 AB 1234" : "TS 09 AB 1234"}
              value={formData.vehicle_number}
              onChange={onChange}
            />
          )}
        </FormField>
        <FormField wideAt={4} label="Vehicle Type" wideLabel="Vehicle type" required wideRequired="Choose the type" htmlFor="vehicle_type" error={errors.vehicle_type}>
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.vehicle_type}
              onValueChange={onVehicleTypeChange}
            >
              <SelectTrigger {...control}
                data-testid={`${testIdPrefix}-select-vehicle-type`}
              >
                <SelectValue placeholder={isMobile ? "Select Type" : "Choose a type"} />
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
        <FormField wideAt={6} label="Truck Type" wideLabel="Truck type" required wideRequired="Choose the truck type" htmlFor="truck_type" error={errors.truck_type}>
          {(control) => (
            <Select
              disabled={disabled}
              value={formData.truck_type ?? ""}
              onValueChange={(val) => onSelectChange("truck_type", val)}
            >
              <SelectTrigger {...control}
                data-testid={`${testIdPrefix}-select-truck-type`}
              >
                <SelectValue placeholder={isMobile ? "Select Truck Type" : "Choose a type"} />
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
            <FormField wideAt={6} label="Container Length" wideLabel="Container length" required wideRequired="Choose the length" htmlFor="container_length" error={errors.container_length}>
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
                    <SelectValue placeholder={isMobile ? "Select Length" : "Choose a length"} />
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
            <FormField wideAt={6} label="Axle Type" wideLabel="Axle type" required wideRequired="Choose the axle type" htmlFor="axle_type" error={errors.axle_type}>
              {(control) => (
                <Select
                  disabled={disabled}
                  value={formData.axle_type ?? ""}
                  onValueChange={(val) => onSelectChange("axle_type", val)}
                >
                  <SelectTrigger {...control}
                    data-testid={`${testIdPrefix}-select-axle-type`}
                  >
                    <SelectValue placeholder={isMobile ? "Select Axle Type" : "Choose a type"} />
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
          <FormField wideAt={6} label="Body Type" wideLabel="Body type" required wideRequired="Choose the body type" htmlFor="container_body_type" error={errors.container_body_type}>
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
                  <SelectValue placeholder={isMobile ? "Select Body Type" : "Choose a type"} />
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
        <FormField wideAt={7} label="Company" wideLabel="Make" htmlFor="company">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-company`}
              placeholder="e.g. Tata"
              value={formData.company ?? ""}
              onChange={onChange}
            />
          )}
        </FormField>
        <FormField wideAt={8} label="Model" wideLabel="Model" htmlFor="model">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-model`}
              placeholder="e.g. Starbus"
              value={formData.model ?? ""}
              onChange={onChange}
            />
          )}
        </FormField>
      </Grid>

      {/* Seating Capacity — only for Car / Bus / Tempo Traveller */}
      {showSeatingCapacity && (
        <Grid>
          <FormField wideAt={5} label="Seating Capacity" wideLabel="Seats" required wideRequired="Enter the number of seats" htmlFor="seating_capacity" error={errors.seating_capacity}>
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
          <FormField wideAt={13} label="Last Service Date" wideLabel="Last service" htmlFor="last_service_date">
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
          <FormField wideAt={13} label="Last Service Date" wideLabel="Last service" htmlFor="last_service_date">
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
        <FormField wideAt={9} label="Status" wideLabel="Status" htmlFor="status">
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
        <FormField wideAt={10} label="Fuel Type" wideLabel="Fuel" htmlFor="fuel_type">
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
        <FormField wideAt={11} label="Expected Km/L" wideLabel="Usual mileage" htmlFor="expected_kml">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-expected-kml`}
              type="number"
              placeholder={isMobile ? "e.g. 4.5" : "4.5"}
              suffix={isMobile ? undefined : "km for each litre"}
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
        <FormField wideAt={12} label="Tank Capacity (L)" wideLabel="Tank size" htmlFor="tank_capacity">
          {(control) => (
            <Input {...control}
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-tank-capacity`}
              type="number"
              placeholder={isMobile ? "e.g. 200" : "200"}
              suffix={isMobile ? undefined : "litres"}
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
