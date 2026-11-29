"use client";

import React from "react";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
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
import { Box2, Box3, Grid, Paragraph2, StyledButton, StyledInput, StyledInput2, StyledSelectTrigger, StyledSelectTrigger2, StyledSelectTrigger3, StyledSelectTrigger4, StyledSelectTrigger5, StyledSelectTrigger6, StyledSelectTrigger7, Text2 } from "./vehicleFormFields.styled";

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
      {/* Row: Owner Type + Owner Name */}
      <Grid>
        <Box3>
          <Label htmlFor="owner_type">
            Owner Type <Text2>*</Text2>
          </Label>
          <Select
            disabled={disabled}
            value={formData.owner_type ?? ""}
            onValueChange={onOwnerTypeChange}
          >
            <StyledSelectTrigger
              data-testid={`${testIdPrefix}-select-owner-type`}
              $errorsOwnerType={Boolean((errors.owner_type))}
            >
              <SelectValue placeholder="Select Owner Type" />
            </StyledSelectTrigger>
            <SelectContent>
              {OWNER_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.owner_type && (
            <Paragraph2>{errors.owner_type}</Paragraph2>
          )}
        </Box3>
        <Box3>
          <Label htmlFor="owner_name">
            Owner Name <Text2>*</Text2>
          </Label>
          <Select
            disabled={disabled || !formData.owner_type}
            value={formData.owner_name ?? ""}
            onValueChange={(val) => onSelectChange("owner_name", val)}
          >
            <StyledSelectTrigger2
              data-testid={`${testIdPrefix}-select-owner-name`}
              $errorsOwnerName={Boolean((errors.owner_name))}
            >
              <SelectValue
                placeholder={
                  formData.owner_type
                    ? "Select Owner Name"
                    : "Select Owner Type first"
                }
              />
            </StyledSelectTrigger2>
            <SelectContent>
              {ownersForType.map((o) => (
                <SelectItem key={o.id} value={o.name}>
                  {o.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.owner_name && (
            <Paragraph2>{errors.owner_name}</Paragraph2>
          )}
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
        </Box3>
      </Grid>

      {/* Row 1: Vehicle Number + Vehicle Type */}
      <Grid>
        <Box3>
          <Label htmlFor="vehicle_number">
            Vehicle Number <Text2>*</Text2>
          </Label>
          <StyledInput
            disabled={disabled}
            data-testid={`${testIdPrefix}-input-vehicle-number`}
            id="vehicle_number"
            placeholder="AP 02 AB 1234"
            value={formData.vehicle_number}
            onChange={onChange}
            $errorsVehicleNumber={Boolean((errors.vehicle_number))}
          />
          {errors.vehicle_number && (
            <Paragraph2>
              {errors.vehicle_number}
            </Paragraph2>
          )}
        </Box3>
        <Box3>
          <Label htmlFor="vehicle_type">
            Vehicle Type <Text2>*</Text2>
          </Label>
          <Select
            disabled={disabled}
            value={formData.vehicle_type}
            onValueChange={onVehicleTypeChange}
          >
            <StyledSelectTrigger3
              data-testid={`${testIdPrefix}-select-vehicle-type`}
              $errorsVehicleType={Boolean((errors.vehicle_type))}
            >
              <SelectValue placeholder="Select Type" />
            </StyledSelectTrigger3>
            <SelectContent>
              {VEHICLE_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.vehicle_type && (
            <Paragraph2>{errors.vehicle_type}</Paragraph2>
          )}
        </Box3>
      </Grid>

      {/* Truck Sub-fields */}
      {isTruck && (
        <Box3>
          <Label htmlFor="truck_type">
            Truck Type <Text2>*</Text2>
          </Label>
          <Select
            disabled={disabled}
            value={formData.truck_type ?? ""}
            onValueChange={(val) => onSelectChange("truck_type", val)}
          >
            <StyledSelectTrigger4
              data-testid={`${testIdPrefix}-select-truck-type`}
              $errorsTruckType={Boolean((errors.truck_type))}
            >
              <SelectValue placeholder="Select Truck Type" />
            </StyledSelectTrigger4>
            <SelectContent>
              {TRUCK_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.truck_type && (
            <Paragraph2>{errors.truck_type}</Paragraph2>
          )}
        </Box3>
      )}

      {/* Container Sub-fields */}
      {isContainer && (
        <>
          <Grid>
            <Box3>
              <Label htmlFor="container_length">
                Container Length <Text2>*</Text2>
              </Label>
              <Select
                disabled={disabled}
                value={formData.container_length ?? ""}
                onValueChange={(val) =>
                  onSelectChange("container_length", val)
                }
              >
                <StyledSelectTrigger5
                  data-testid={`${testIdPrefix}-select-container-length`}
                  $errorsContainerLength={Boolean((errors.container_length))}
                >
                  <SelectValue placeholder="Select Length" />
                </StyledSelectTrigger5>
                <SelectContent>
                  {CONTAINER_LENGTHS.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.container_length && (
                <Paragraph2>
                  {errors.container_length}
                </Paragraph2>
              )}
            </Box3>
            <Box3>
              <Label htmlFor="axle_type">
                Axle Type <Text2>*</Text2>
              </Label>
              <Select
                disabled={disabled}
                value={formData.axle_type ?? ""}
                onValueChange={(val) => onSelectChange("axle_type", val)}
              >
                <StyledSelectTrigger6
                  data-testid={`${testIdPrefix}-select-axle-type`}
                  $errorsAxleType={Boolean((errors.axle_type))}
                >
                  <SelectValue placeholder="Select Axle Type" />
                </StyledSelectTrigger6>
                <SelectContent>
                  {AXLE_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.axle_type && (
                <Paragraph2>
                  {errors.axle_type}
                </Paragraph2>
              )}
            </Box3>
          </Grid>
          <Box3>
            <Label htmlFor="container_body_type">
              Body Type <Text2>*</Text2>
            </Label>
            <Select
              disabled={disabled}
              value={formData.container_body_type ?? ""}
              onValueChange={(val) =>
                onSelectChange("container_body_type", val)
              }
            >
              <StyledSelectTrigger7
                data-testid={`${testIdPrefix}-select-container-body-type`}
                $errorsContainerBodyType={Boolean((errors.container_body_type))}
              >
                <SelectValue placeholder="Select Body Type" />
              </StyledSelectTrigger7>
              <SelectContent>
                {CONTAINER_BODY_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.container_body_type && (
              <Paragraph2>
                {errors.container_body_type}
              </Paragraph2>
            )}
          </Box3>
        </>
      )}

      {/* Row: Company + Model */}
      <Grid>
        <Box3>
          <Label htmlFor="company">Company</Label>
          <Input
            disabled={disabled}
            data-testid={`${testIdPrefix}-input-company`}
            id="company"
            placeholder="e.g. Tata"
            value={formData.company}
            onChange={onChange}
          />
        </Box3>
        <Box3>
          <Label htmlFor="model">Model</Label>
          <Input
            disabled={disabled}
            data-testid={`${testIdPrefix}-input-model`}
            id="model"
            placeholder="e.g. Starbus"
            value={formData.model}
            onChange={onChange}
          />
        </Box3>
      </Grid>

      {/* Seating Capacity — only for Car / Bus / Tempo Traveller */}
      {showSeatingCapacity && (
        <Grid>
          <Box3>
            <Label htmlFor="seating_capacity">
              Seating Capacity <Text2>*</Text2>
            </Label>
            <StyledInput2
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-seating-capacity`}
              id="seating_capacity"
              type="number"
              placeholder="e.g. 40"
              min="1"
              value={formData.seating_capacity?.toString() ?? ""}
              onChange={(e) =>
                onNumberChange("seating_capacity", e.target.value)
              }
              onWheel={(e) => e.currentTarget.blur()}
              $errorsSeatingCapacity={Boolean((errors.seating_capacity))}
            />
            {errors.seating_capacity && (
              <Paragraph2>
                {errors.seating_capacity}
              </Paragraph2>
            )}
          </Box3>
          <Box3>
            <Label htmlFor="last_service_date">Last Service Date</Label>
            <Input
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-last-service-date`}
              id="last_service_date"
              type="date"
              value={formData.last_service_date || ""}
              onChange={onChange}
            />
          </Box3>
        </Grid>
      )}

      {/* Last Service Date — standalone row when no seating capacity */}
      {!showSeatingCapacity && formData.vehicle_type !== "" && (
        <Grid>
          <Box3>
            <Label htmlFor="last_service_date">Last Service Date</Label>
            <Input
              disabled={disabled}
              data-testid={`${testIdPrefix}-input-last-service-date-standalone`}
              id="last_service_date"
              type="date"
              value={formData.last_service_date || ""}
              onChange={onChange}
            />
          </Box3>
        </Grid>
      )}

      {/* Row: Status + Fuel Type */}
      <Grid>
        <Box3>
          <Label htmlFor="status">Status</Label>
          <Select
            disabled={disabled}
            value={formData.status}
            onValueChange={(val) => onSelectChange("status", val)}
          >
            <SelectTrigger data-testid={`${testIdPrefix}-select-status`}>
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
        </Box3>
        <Box3>
          <Label htmlFor="fuel_type">Fuel Type</Label>
          <Select
            disabled={disabled}
            value={formData.fuel_type || "DIESEL"}
            onValueChange={(val) => onSelectChange("fuel_type", val)}
          >
            <SelectTrigger data-testid={`${testIdPrefix}-select-fuel-type`}>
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
        </Box3>
      </Grid>

      {/* Row: Expected Km/L + Tank Capacity */}
      <Grid>
        <Box3>
          <Label htmlFor="expected_kml">Expected Km/L</Label>
          <Input
            disabled={disabled}
            data-testid={`${testIdPrefix}-input-expected-kml`}
            id="expected_kml"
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
        </Box3>
        <Box3>
          <Label htmlFor="tank_capacity">Tank Capacity (L)</Label>
          <Input
            disabled={disabled}
            data-testid={`${testIdPrefix}-input-tank-capacity`}
            id="tank_capacity"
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
        </Box3>
      </Grid>
    </Box2>
  );
};

export default VehicleFormFields;
