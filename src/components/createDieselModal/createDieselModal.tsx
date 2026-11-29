"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { CreateDieselModalProps } from "./createDieselModal.types";
import { UserPlusIcon } from "@ui/icons";
import { Combobox } from "@ui/components/combobox";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Textarea } from "@ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ui/components/select";
import { Modal, ModalHeader, ModalTitle, ModalBody } from "@ui/components/modal";
import { AddDriverModal } from "@/components/addDriverModal";
import type { Driver } from "@/components/driversPage/driversPage.types";
import type {
  FillType,
  PaymentMethod,
} from "@/app/admin/diesel-records/dieselRecords.types";
import { vehicleLabel } from "@/lib/vehicleLabel";
import { Box2, Box3, Box4, Box5, Box6, Box7, ComponentsCreateDieselModalCreateDieselModalButton1, ComponentsCreateDieselModalCreateDieselModalButton3, ComponentsCreateDieselModalCreateDieselModalInput1, ComponentsCreateDieselModalCreateDieselModalInput2, ComponentsCreateDieselModalCreateDieselModalInput4, ComponentsCreateDieselModalCreateDieselModalInput5, ComponentsCreateDieselModalCreateDieselModalInput6, Grid, Paragraph2, Paragraph3, Row, Row2, Row3, Stack, StyledAlertTriangleIcon, StyledModalContent, StyledModalDescription, StyledSpinner, Text2, Text3, StyledSaveIcon } from "./createDieselModal.styled";

const getDefaultFormData = () => ({
  date: new Date().toISOString().split("T")[0],
  time: new Date().toTimeString().split(" ")[0].substring(0, 5),
  vehicleId: "",
  driverName: "",
  fillType: "full" as FillType,
  fuelLitres: "",
  pricePerL: "",
  currentOdo: "",
  station: "",
  paymentMethod: "" as PaymentMethod | "",
  receiptNumber: "",
  notes: "",
});

/**
 * Inner form — mounts/unmounts with modal visibility so state resets naturally.
 */
const CreateDieselForm: React.FC<{
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  vehicles: CreateDieselModalProps["vehicles"];
  defaultVehicleId?: string;
}> = ({ onClose, onSuccess, vehicles, defaultVehicleId }) => {
  const [formData, setFormData] = useState(() => ({
    ...getDefaultFormData(),
    vehicleId: defaultVehicleId ?? "",
  }));
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [driversList, setDriversList] = useState<Driver[]>([]);
  const [showAddDriver, setShowAddDriver] = useState(false);

  useEffect(() => {
    fetch("/api/drivers?pageSize=100")
      .then((res) => res.json())
      .then((json) => {
        const arr = json.data?.data ?? json.data;
        if (Array.isArray(arr)) setDriversList(arr);
      })
      .catch(() => {});
  }, []);

  const handleDriverAdded = (newDriver: Driver) => {
    setDriversList((prev) => [...prev, newDriver]);
    setFormData((prev) => ({ ...prev, driverName: newDriver.name }));
    setShowAddDriver(false);
  };

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !showAddDriver) handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleClose, showAddDriver]);

  const selectedVehicle = vehicles.find(
    (v) => v.id.toString() === formData.vehicleId,
  );

  // Client-side warnings
  const warnings = useMemo(() => {
    const w: string[] = [];
    const litres = parseFloat(formData.fuelLitres);
    const tank = selectedVehicle?.tank_capacity;
    if (tank && litres > tank) {
      w.push(`Fuel (${litres}L) exceeds tank capacity (${tank}L)`);
    }
    if (
      formData.fillType === "full" &&
      tank &&
      litres < tank * 0.3 &&
      litres > 0
    ) {
      w.push(
        `Only ${litres}L for a full fill? Tank capacity is ${tank}L. Are you sure?`,
      );
    }
    return w;
  }, [formData.fuelLitres, formData.fillType, selectedVehicle?.tank_capacity]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
  };

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!formData.date) errors.date = "Date is required";
    if (!formData.time) errors.time = "Time is required";
    if (!formData.vehicleId) errors.vehicleId = "Vehicle is required";
    if (!formData.driverName.trim())
      errors.driverName = "Driver name is required";
    if (!formData.currentOdo) errors.currentOdo = "Odometer is required";
    else if (parseFloat(formData.currentOdo) < 0)
      errors.currentOdo = "Must be ≥ 0";
    if (!formData.fuelLitres) errors.fuelLitres = "Fuel is required";
    else if (parseFloat(formData.fuelLitres) <= 0)
      errors.fuelLitres = "Must be > 0";
    if (formData.pricePerL && parseFloat(formData.pricePerL) < 0)
      errors.pricePerL = "Must be ≥ 0";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please fix the validation errors above.");
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const fillDate = new Date(
        `${formData.date}T${formData.time}:00`,
      ).toISOString();

      const payload = {
        vehicle_id: parseInt(formData.vehicleId),
        driver_name: formData.driverName,
        fill_date: fillDate,
        fill_type: formData.fillType,
        fuel_litres: parseFloat(formData.fuelLitres),
        price_per_l: formData.pricePerL ? parseFloat(formData.pricePerL) : 0,
        current_odo: parseFloat(formData.currentOdo),
        station: formData.station || undefined,
        payment_method: formData.paymentMethod || undefined,
        receipt_number: formData.receiptNumber || undefined,
        notes: formData.notes || undefined,
      };

      const response = await fetch("/api/diesel-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        await onSuccess();
        setLoading(false);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to save record");
        setLoading(false);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Network error");
      setLoading(false);
    }
  };

  const computedAmount =
    formData.fuelLitres && formData.pricePerL
      ? (
          parseFloat(formData.fuelLitres) * parseFloat(formData.pricePerL)
        ).toFixed(2)
      : null;

  return (
    <>
      <ModalHeader>
        <ModalTitle>New Diesel Entry</ModalTitle>
        <StyledModalDescription>
          Record fuel consumption for a vehicle.
        </StyledModalDescription>
      </ModalHeader>
      <ModalBody>
        <Box2>
        {/* Warnings */}
        {warnings.length > 0 && (
          <Box3>
            {warnings.map((w, i) => (
              <Row
                key={i}
              >
                <StyledAlertTriangleIcon size={16} />
                {w}
              </Row>
            ))}
          </Box3>
        )}

        {/* Form Fields */}
        <Box4>
          {/* Date & Time */}
          <Grid>
            <Box5>
              <Label htmlFor="date">
                Date <Text2>*</Text2>
              </Label>
              <ComponentsCreateDieselModalCreateDieselModalInput1 disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-1"
                id="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
                $fieldErrorsDate={Boolean(fieldErrors.date)}
              />
              {fieldErrors.date && (
                <Paragraph2>{fieldErrors.date}</Paragraph2>
              )}
            </Box5>
            <Box5>
              <Label htmlFor="time">
                Time <Text2>*</Text2>
              </Label>
              <ComponentsCreateDieselModalCreateDieselModalInput2 disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-2"
                id="time"
                type="time"
                value={formData.time}
                onChange={handleChange}
                $fieldErrorsTime={Boolean(fieldErrors.time)}
              />
              {fieldErrors.time && (
                <Paragraph2>{fieldErrors.time}</Paragraph2>
              )}
            </Box5>
          </Grid>

          {/* Vehicle */}
          <Box5>
            <Label htmlFor="vehicleId">
              Vehicle <Text2>*</Text2>
            </Label>
            <Combobox disabled={loading}
              id="vehicleId"
              data-testid="components-createDieselModal-createDieselModal-select-1"
              options={vehicles}
              value={formData.vehicleId}
              onValueChange={(vehicleId) => {
                setFormData((prev) => ({ ...prev, vehicleId }));
                setSubmitError(null);
                setFieldErrors((prev) => ({ ...prev, vehicleId: "" }));
              }}
              getOptionValue={(vehicle) => vehicle.id.toString()}
              getOptionLabel={(vehicle) =>
                vehicleLabel(vehicle)
              }
              getOptionKeywords={(vehicle) => [
                vehicle.vehicle_number,
                vehicle.company,
                vehicle.model,
              ]}
              placeholder="Search vehicle..."
              emptyMessage="No vehicles found."
              invalid={Boolean(fieldErrors.vehicleId)}
            />
            {fieldErrors.vehicleId && (
              <Paragraph2>{fieldErrors.vehicleId}</Paragraph2>
            )}
            {selectedVehicle && (
              <Paragraph3>
                Tank: {selectedVehicle.tank_capacity ?? "—"}L · Exp Km/L:{" "}
                {selectedVehicle.expected_kml ?? "—"}
              </Paragraph3>
            )}
          </Box5>

          {/* Driver */}
          <Box5>
            <Label htmlFor="driverName">
              Driver Name <Text2>*</Text2>
            </Label>
            <Combobox disabled={loading}
              id="driverName"
              data-testid="components-createDieselModal-createDieselModal-driver-typeahead"
              options={driversList.filter((d) => d.is_active)}
              value={
                driversList.find((d) => d.name === formData.driverName)
                  ? String(
                      driversList.find((d) => d.name === formData.driverName)!
                        .id,
                    )
                  : ""
              }
              onValueChange={(_driverId, driver) => {
                const name = driver?.name ?? "";
                setFormData((prev) => ({ ...prev, driverName: name }));
                setFieldErrors((prev) => ({ ...prev, driverName: "" }));
                setSubmitError(null);
              }}
              getOptionValue={(d) => d.id.toString()}
              getOptionLabel={(d) => d.name}
              getOptionDescription={(d) =>
                [d.phone, d.place].filter(Boolean).join(" · ") || undefined
              }
              getOptionKeywords={(d) => [d.name, d.phone || "", d.place || ""]}
              placeholder="Search drivers..."
              emptyMessage="No drivers found."
              invalid={Boolean(fieldErrors.driverName)}
              footer={
                <Row2
                  variant="ghost"
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  onClick={() => setShowAddDriver(true)}
                >
                  <UserPlusIcon size={14} />
                  Add New Driver
                </Row2>
              }
            />
            {fieldErrors.driverName && (
              <Paragraph2>{fieldErrors.driverName}</Paragraph2>
            )}
          </Box5>

          {/* Fill Type & Odometer */}
          <Grid>
            <Box5>
              <Label>
                Fill Type <Text2>*</Text2>
              </Label>
              <Row3>
                <ComponentsCreateDieselModalCreateDieselModalButton1
                  data-testid="components-createDieselModal-createDieselModal-button-1"
                  type="button"
                  disabled={loading}
                  variant={formData.fillType === "full" ? "default" : "outline"}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, fillType: "full" }))
                  }
                >
                  Full Fill
                </ComponentsCreateDieselModalCreateDieselModalButton1>
                <ComponentsCreateDieselModalCreateDieselModalButton1
                  data-testid="components-createDieselModal-createDieselModal-button-2"
                  type="button"
                  disabled={loading}
                  variant={
                    formData.fillType === "partial" ? "default" : "outline"
                  }
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, fillType: "partial" }))
                  }
                >
                  Partial Fill
                </ComponentsCreateDieselModalCreateDieselModalButton1>
              </Row3>
            </Box5>
            <Box5>
              <Label htmlFor="currentOdo">
                Current Odometer (km) <Text2>*</Text2>
              </Label>
              <ComponentsCreateDieselModalCreateDieselModalInput4 disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-4"
                id="currentOdo"
                type="number"
                placeholder="0"
                min="0"
                value={formData.currentOdo}
                onChange={handleChange}
                onWheel={(e) => e.currentTarget.blur()}
                $fieldErrorsCurrentOdo={Boolean(fieldErrors.currentOdo)}
              />
              {fieldErrors.currentOdo && (
                <Paragraph2>{fieldErrors.currentOdo}</Paragraph2>
              )}
            </Box5>
          </Grid>

          {/* Fuel & Price */}
          <Grid>
            <Box5>
              <Label htmlFor="fuelLitres">
                Fuel Added (Litres) <Text2>*</Text2>
              </Label>
              <ComponentsCreateDieselModalCreateDieselModalInput5 disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-5"
                id="fuelLitres"
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={formData.fuelLitres}
                onChange={handleChange}
                onWheel={(e) => e.currentTarget.blur()}
                $fieldErrorsFuelLitres={Boolean(fieldErrors.fuelLitres)}
              />
              {fieldErrors.fuelLitres && (
                <Paragraph2>{fieldErrors.fuelLitres}</Paragraph2>
              )}
            </Box5>
            <Box5>
              <Label htmlFor="pricePerL">Price per L (₹)</Label>
              <ComponentsCreateDieselModalCreateDieselModalInput6 disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-6"
                id="pricePerL"
                type="number"
                placeholder="0.00"
                step="0.01"
                min="0"
                value={formData.pricePerL}
                onChange={handleChange}
                onWheel={(e) => e.currentTarget.blur()}
                $fieldErrorsPricePerL={Boolean(fieldErrors.pricePerL)}
              />
              {fieldErrors.pricePerL && (
                <Paragraph2>{fieldErrors.pricePerL}</Paragraph2>
              )}
            </Box5>
          </Grid>

          {/* Computed Amount */}
          {computedAmount && (
            <Box6>
              Amount: <Text3>₹{computedAmount}</Text3>
            </Box6>
          )}

          {/* Station */}
          <Box5>
            <Label htmlFor="station">Fuel Station</Label>
            <Input disabled={loading}
              data-testid="components-createDieselModal-createDieselModal-input-7"
              id="station"
              placeholder="Station Name / Location"
              value={formData.station}
              onChange={handleChange}
            />
          </Box5>

          {/* Payment & Receipt */}
          <Grid>
            <Box5>
              <Label>Payment Method</Label>
              <Select disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-select-2"
                value={formData.paymentMethod}
                onValueChange={(v) =>
                  setFormData((prev) => ({
                    ...prev,
                    paymentMethod: v as PaymentMethod,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Payment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cash">Cash</SelectItem>
                  <SelectItem value="Card">Card</SelectItem>
                  <SelectItem value="UPI">UPI</SelectItem>
                  <SelectItem value="Fleet">Fleet Card</SelectItem>
                </SelectContent>
              </Select>
            </Box5>
            <Box5>
              <Label htmlFor="receiptNumber">Receipt Number</Label>
              <Input disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-8"
                id="receiptNumber"
                placeholder="Receipt / Bill No."
                value={formData.receiptNumber}
                onChange={handleChange}
              />
            </Box5>
          </Grid>

          {/* Notes */}
          <Box5>
            <Label htmlFor="notes">Notes</Label>
            <Textarea disabled={loading}
              id="notes"
              placeholder="Any additional notes..."
              value={formData.notes}
              onChange={handleChange}
              rows={2}
            />
          </Box5>
        </Box4>

        {/* Footer */}
        {submitError && (
          <Box7>
            {submitError}
          </Box7>
        )}
        <Stack>
          <ComponentsCreateDieselModalCreateDieselModalButton3
            data-testid="components-createDieselModal-createDieselModal-button-3"
            variant="outline"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </ComponentsCreateDieselModalCreateDieselModalButton3>
          <ComponentsCreateDieselModalCreateDieselModalButton3
            data-testid="components-createDieselModal-createDieselModal-button-4"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <StyledSpinner size="sm" />
            ) : (
              <StyledSaveIcon size={16} />
            )}
            {loading ? "Saving..." : "Save Record"}
          </ComponentsCreateDieselModalCreateDieselModalButton3>
        </Stack>
        </Box2>
      </ModalBody>

      {/* ── Stacked Add Driver Modal ── */}
      <AddDriverModal
        isOpen={showAddDriver}
        onClose={() => setShowAddDriver(false)}
        onSuccess={handleDriverAdded}
        mode="nested"
      />
    </>
  );
};

/**
 * Wrapper — conditionally mounts/unmounts form so state resets on each open.
 */
const CreateDieselModal: React.FC<CreateDieselModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  vehicles,
  defaultVehicleId,
}) => {
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent className="scrollbar-custom">
        <CreateDieselForm
          onClose={onClose}
          onSuccess={onSuccess}
          vehicles={vehicles}
          defaultVehicleId={defaultVehicleId}
        />
      </StyledModalContent>
    </Modal>
  );
};

export default CreateDieselModal;
