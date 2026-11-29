"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ArrowUpDownIcon } from "@ui/icons";
import type { TripBookingsModalProps } from "./tripBookingsModal.types";
import {
  getDefaultTripBookingFormData,
  NOTES_MAX_LENGTH,
} from "../tripBookingsPage/tripBookingsPage.types";
import type {
  TripBookingFormData,
  TripBookingWithDetails,
} from "../tripBookingsPage/tripBookingsPage.types";
import { VEHICLE_TYPES, SEATING_CAPACITY_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import type { VehicleType } from "@/components/vehiclesPage/vehiclesPage.types";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import type { Driver } from "@/components/driversPage/driversPage.types";
import { Combobox } from "@ui/components/combobox";
import { Button } from "@ui/components/button";
import { Label } from "@ui/components/label";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { AddDriverModal } from "@/components/addDriverModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { vehicleLabel, vehicleKeywords } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { StyledButton, StyledSpinner, StyledUserPlusIcon, Grid, Row, Row2, Row3, Stack, Stack2, Stack3, StyledBox, StyledLabel, StyledModalContent, StyledSaveIcon, StyledText, StyledText2, StyledText3, StyledInput, StyledInput2, StyledInput3, StyledInput4, StyledSelectTrigger2, StyledTextarea } from "./tripBookingsModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

// ─── Inner Form ───

const TripBookingsForm: React.FC<{
  mode: "create" | "edit";
  record?: TripBookingWithDetails;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  vehicles: VehicleSummary[];
}> = ({ mode, record, onClose, onSuccess, vehicles }) => {
  const isEdit = mode === "edit";

  const [driversList, setDriversList] = useState<Driver[]>([]);
  const [showAddDriver, setShowAddDriver] = useState(false);

  const [formData, setFormData] = useState<TripBookingFormData>(() => {
    if (isEdit && record) {
      return {
        customerName: record.customer_name || "",
        customerPhone: record.customer_phone || "",
        fromLocation: record.from_location || "",
        toLocation: record.to_location || "",
        startDate: record.start_date || "",
        endDate: record.end_date || "",
        vehicleType: record.vehicle_type,
        seatingCapacity: record.seating_capacity ? String(record.seating_capacity) : "",
        vehicleId: record.vehicle_id ? String(record.vehicle_id) : "",
        driverId: record.driver_id ? String(record.driver_id) : "",
        quotedAmount: record.quoted_amount != null ? String(record.quoted_amount) : "",
        advanceAmount: String(record.advance_amount ?? "0"),
        notes: record.notes || "",
      };
    }
    return getDefaultTripBookingFormData();
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const swapLocations = () => {
    setFormData((prev) => ({
      ...prev,
      fromLocation: prev.toLocation,
      toLocation: prev.fromLocation,
    }));
    setFieldErrors((prev) => ({ ...prev, fromLocation: "", toLocation: "" }));
  };

  const fetchDrivers = () => {
    fetch("/api/drivers?include_inactive=true")
      .then((res) => res.json())
      .then((json) => {
        const arr = json.data?.data ?? json.data;
        if (Array.isArray(arr)) setDriversList(arr);
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  const handleDriverAdded = (newDriver: Driver) => {
    setDriversList((prev) => [...prev, newDriver]);
    setFormData((prev) => ({ ...prev, driverId: String(newDriver.id) }));
    setShowAddDriver(false);
  };

  const showsSeating = formData.vehicleType
    ? SEATING_CAPACITY_TYPES.includes(formData.vehicleType)
    : false;

  const today = new Date().toISOString().slice(0, 10);
  const isPastStartDate = formData.startDate && formData.startDate < today;

  const vehiclesOfType = formData.vehicleType
    ? vehicles.filter((v) => v.vehicle_type === formData.vehicleType)
    : vehicles;

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!formData.customerName.trim()) {
      errors.customerName = "Customer name is required";
    }
    if (!formData.fromLocation.trim()) {
      errors.fromLocation = "From location is required";
    }
    if (!formData.toLocation.trim()) {
      errors.toLocation = "To location is required";
    }
    if (!formData.startDate) {
      errors.startDate = "Start date is required";
    }
    if (!formData.vehicleType) {
      errors.vehicleType = "Vehicle type is required";
    }

    if (
      formData.customerPhone.trim() &&
      !PHONE_REGEX.test(formData.customerPhone.trim())
    ) {
      errors.customerPhone = "Invalid phone (10 digits)";
    }

    if (formData.startDate && formData.endDate) {
      if (new Date(formData.endDate) < new Date(formData.startDate)) {
        errors.endDate = "End date cannot be before start date";
      }
    }

    if (showsSeating && formData.seatingCapacity.trim()) {
      const val = Number(formData.seatingCapacity);
      if (!Number.isFinite(val) || val <= 0) {
        errors.seatingCapacity = "Seating capacity must be a positive number";
      }
    }

    if (formData.quotedAmount.trim()) {
      const val = Number(formData.quotedAmount);
      if (!Number.isFinite(val) || val < 0) {
        errors.quotedAmount = "Quoted amount must be a non-negative number";
      }
    }

    if (formData.advanceAmount.trim()) {
      const val = Number(formData.advanceAmount);
      if (!Number.isFinite(val) || val < 0) {
        errors.advanceAmount = "Advance amount must be a non-negative number";
      }
    }

    if (formData.notes.length > NOTES_MAX_LENGTH) {
      errors.notes = `Notes must be ${NOTES_MAX_LENGTH} characters or fewer`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      let response: Response;

      if (isEdit && record) {
        response = await fetch("/api/trip-bookings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: record.id,
            customer_name: formData.customerName.trim(),
            customer_phone: formData.customerPhone.trim() || undefined,
            from_location: formData.fromLocation.trim(),
            to_location: formData.toLocation.trim(),
            start_date: formData.startDate,
            end_date: formData.endDate || null,
            vehicle_type: formData.vehicleType,
            seating_capacity:
              showsSeating && formData.seatingCapacity
                ? Number(formData.seatingCapacity)
                : null,
            vehicle_id: formData.vehicleId ? Number(formData.vehicleId) : null,
            driver_id: formData.driverId ? Number(formData.driverId) : null,
            quoted_amount:
              formData.quotedAmount.trim() !== "" ? Number(formData.quotedAmount) : null,
            advance_amount: Number(formData.advanceAmount || 0),
            notes: formData.notes.trim() || undefined,
          }),
        });
      } else {
        response = await fetch("/api/trip-bookings", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            customer_name: formData.customerName.trim(),
            customer_phone: formData.customerPhone.trim() || undefined,
            from_location: formData.fromLocation.trim(),
            to_location: formData.toLocation.trim(),
            start_date: formData.startDate,
            end_date: formData.endDate || undefined,
            vehicle_type: formData.vehicleType,
            seating_capacity:
              showsSeating && formData.seatingCapacity
                ? Number(formData.seatingCapacity)
                : undefined,
            vehicle_id: formData.vehicleId ? Number(formData.vehicleId) : undefined,
            driver_id: formData.driverId ? Number(formData.driverId) : undefined,
            quoted_amount:
              formData.quotedAmount.trim() !== "" ? Number(formData.quotedAmount) : undefined,
            advance_amount: formData.advanceAmount.trim()
              ? Number(formData.advanceAmount)
              : undefined,
            notes: formData.notes.trim() || undefined,
          }),
        });
      }

      const data = await response.json();

      if (response.ok) {
        await onSuccess();
        setLoading(false);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to save booking");
        setLoading(false);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Network error");
      setLoading(false);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isEdit ? "Edit Trip Booking" : "New Trip Booking"}</ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update booking details."
            : "Record a confirmed advance booking for a future trip."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          {/* ── Customer ── */}
          <Grid>
            <Stack2>
              <StyledLabel>
                Customer Name
                <StyledText>*</StyledText>
              </StyledLabel>
              <StyledInput
                disabled={loading}
                placeholder="Person or company name"
                value={formData.customerName}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, customerName: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, customerName: "" }));
                }}
                $fieldErrorsCustomerName={Boolean(fieldErrors[("customerName")])}
              />
              {fieldErrors.customerName && (
                <StyledText2>{fieldErrors.customerName}</StyledText2>
              )}
            </Stack2>
            <Stack2>
              <Label>Customer Phone</Label>
              <StyledInput2
                disabled={loading}
                placeholder="10-digit mobile"
                value={formData.customerPhone}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, customerPhone: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, customerPhone: "" }));
                }}
                $fieldErrorsCustomerPhone={Boolean(fieldErrors[("customerPhone")])}
              />
              {fieldErrors.customerPhone && (
                <StyledText2>{fieldErrors.customerPhone}</StyledText2>
              )}
            </Stack2>
          </Grid>

          {/* ── Route ── */}
          <Stack3>
            <Stack2>
              <StyledLabel>
                From Location
                <StyledText>*</StyledText>
              </StyledLabel>
              <StyledInput3
                disabled={loading}
                placeholder="Origin"
                value={formData.fromLocation}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, fromLocation: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, fromLocation: "" }));
                }}
                $fieldErrorsFromLocation={Boolean(fieldErrors[("fromLocation")])}
              />
              {fieldErrors.fromLocation && (
                <StyledText2>{fieldErrors.fromLocation}</StyledText2>
              )}
            </Stack2>
            <Row>
              <Row2
                type="button"
                onClick={swapLocations}
                disabled={loading}
                title="Swap From/To"
                aria-label="Swap From and To locations"
              >
                <ArrowUpDownIcon size={14} />
              </Row2>
            </Row>
            <Stack2>
              <StyledLabel>
                To Location
                <StyledText>*</StyledText>
              </StyledLabel>
              <StyledInput4
                disabled={loading}
                placeholder="Destination"
                value={formData.toLocation}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, toLocation: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, toLocation: "" }));
                }}
                $fieldErrorsToLocation={Boolean(fieldErrors[("toLocation")])}
              />
              {fieldErrors.toLocation && (
                <StyledText2>{fieldErrors.toLocation}</StyledText2>
              )}
            </Stack2>
          </Stack3>

          {/* ── Dates ── */}
          <Grid>
            <Stack2>
              <StyledLabel>
                Start Date
                <StyledText>*</StyledText>
              </StyledLabel>
              <DatePicker
                disabled={loading}
                today={todayInIndia()}
                value={formData.startDate || null}
                onValueChange={(value) => {
                  setFormData((prev) => ({ ...prev, startDate: value ?? "" }));
                  setFieldErrors((prev) => ({ ...prev, startDate: "" }));
                }}
                invalid={!!fieldErrors.startDate}
              />
              {fieldErrors.startDate && (
                <StyledText2>{fieldErrors.startDate}</StyledText2>
              )}
              {!fieldErrors.startDate && isPastStartDate && (
                <StyledText2>
                  This date is in the past — double check before saving.
                </StyledText2>
              )}
            </Stack2>
            <Stack2>
              <Label>End Date</Label>
              <DatePicker
                disabled={loading}
                today={todayInIndia()}
                value={formData.endDate || null}
                onValueChange={(value) => {
                  setFormData((prev) => ({ ...prev, endDate: value ?? "" }));
                  setFieldErrors((prev) => ({ ...prev, endDate: "" }));
                }}
                invalid={!!fieldErrors.endDate}
              />
              {fieldErrors.endDate && (
                <StyledText2>{fieldErrors.endDate}</StyledText2>
              )}
            </Stack2>
          </Grid>

          {/* ── Vehicle Requirement ── */}
          <Grid>
            <Stack2>
              <StyledLabel>
                Vehicle Type
                <StyledText>*</StyledText>
              </StyledLabel>
              <Select
                value={formData.vehicleType ?? ""}
                onValueChange={(v) => {
                  const nextType = v as VehicleType;
                  setFormData((prev) => ({
                    ...prev,
                    vehicleType: nextType,
                    seatingCapacity: SEATING_CAPACITY_TYPES.includes(nextType)
                      ? prev.seatingCapacity
                      : "",
                    vehicleId: "",
                  }));
                  setFieldErrors((prev) => ({ ...prev, vehicleType: "" }));
                }}
                disabled={loading}
              >
                <StyledSelectTrigger2 $fieldErrorsVehicleTypeInline={Boolean(fieldErrors[("vehicleType")])}>
                  <SelectValue placeholder="Select vehicle type" />
                </StyledSelectTrigger2>
                <SelectContent>
                  {VEHICLE_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldErrors.vehicleType && (
                <StyledText2>{fieldErrors.vehicleType}</StyledText2>
              )}
            </Stack2>
            {showsSeating && (
              <Stack2>
                <Label>Seating Capacity</Label>
                <NumberInput
                  disabled={loading}
                  placeholder="No. of seats"
                  value={
                    formData.seatingCapacity === "" || formData.seatingCapacity === undefined
                      ? null
                      : Number(formData.seatingCapacity)
                  }
                  onValueChange={(n) => {
                    setFormData((prev) => ({ ...prev, seatingCapacity: n === null ? "" : String(n) }));
                    setFieldErrors((prev) => ({ ...prev, seatingCapacity: "" }));
                  }}
                  min={1}
                  aria-invalid={!!fieldErrors.seatingCapacity || undefined}
                />
                {fieldErrors.seatingCapacity && (
                  <StyledText2>{fieldErrors.seatingCapacity}</StyledText2>
                )}
              </Stack2>
            )}
          </Grid>

          {/* ── Assign vehicle (optional) ── */}
          <Stack2>
            <StyledLabel>Assigned Vehicle (optional)</StyledLabel>
            <Combobox
              disabled={loading}
              options={vehiclesOfType}
              value={formData.vehicleId}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, vehicleId: val }))}
              getOptionValue={(v) => v.id.toString()}
              getOptionLabel={(v) => vehicleLabel(v)}
              getOptionKeywords={vehicleKeywords}
              placeholder="Not decided yet — search to assign"
              emptyMessage="No matching vehicles found."
            />
          </Stack2>

          {/* ── Driver (optional) ── */}
          <Stack2>
            <StyledLabel>Driver (optional)</StyledLabel>
            <Combobox
              disabled={loading}
              options={driversList}
              value={formData.driverId}
              onValueChange={(driverId) => {
                const driver = driversList.find((d) => d.id.toString() === driverId);
                if (driver && !driver.is_active) return;
                setFormData((prev) => ({ ...prev, driverId }));
              }}
              getOptionValue={(d) => d.id.toString()}
              getOptionLabel={(d) => (d.is_active ? d.name : `${d.name} (Inactive)`)}
              getOptionDescription={(d) =>
                [d.phone, d.place].filter(Boolean).join(" · ") || undefined
              }
              getOptionKeywords={(d) => [d.name, d.phone || "", d.place || ""]}
              placeholder="Search drivers..."
              emptyMessage="No drivers found."
              footer={
                <StyledButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setShowAddDriver(true)}
                >
                  <StyledUserPlusIcon size={14} />
                  Add New Driver
                </StyledButton>
              }
            />
          </Stack2>

          {/* ── Amounts ── */}
          <Grid>
            <Stack2>
              <Label>Quoted Amount (₹)</Label>
              <MoneyInput
                disabled={loading}
                placeholder="Amount agreed with customer"
                value={
                  formData.quotedAmount === "" || formData.quotedAmount === undefined
                    ? null
                    : Number(formData.quotedAmount)
                }
                onValueChange={(n) => {
                  setFormData((prev) => ({ ...prev, quotedAmount: n === null ? "" : String(n) }));
                  setFieldErrors((prev) => ({ ...prev, quotedAmount: "" }));
                }}
                aria-invalid={!!fieldErrors.quotedAmount || undefined}
              />
              {fieldErrors.quotedAmount && (
                <StyledText2>{fieldErrors.quotedAmount}</StyledText2>
              )}
            </Stack2>
            <Stack2>
              <Label>Advance Received (₹)</Label>
              <MoneyInput
                disabled={loading}
                placeholder="0"
                value={
                  formData.advanceAmount === "" || formData.advanceAmount === undefined
                    ? null
                    : Number(formData.advanceAmount)
                }
                onValueChange={(n) => {
                  setFormData((prev) => ({ ...prev, advanceAmount: n === null ? "" : String(n) }));
                  setFieldErrors((prev) => ({ ...prev, advanceAmount: "" }));
                }}
                aria-invalid={!!fieldErrors.advanceAmount || undefined}
              />
              {fieldErrors.advanceAmount && (
                <StyledText2>{fieldErrors.advanceAmount}</StyledText2>
              )}
            </Stack2>
          </Grid>

          {/* ── Notes ── */}
          <Stack2>
            <Label>Notes</Label>
            <StyledTextarea
              disabled={loading}
              placeholder="Any additional details..."
              value={formData.notes}
              onChange={(e) => {
                if (e.target.value.length <= NOTES_MAX_LENGTH) {
                  setFormData((prev) => ({ ...prev, notes: e.target.value }));
                }
                setFieldErrors((prev) => ({ ...prev, notes: "" }));
              }}
              rows={2}
              $fieldErrorsNotes={Boolean(fieldErrors[("notes")])}
            />
            <Row3>
              {fieldErrors.notes && <StyledText2>{fieldErrors.notes}</StyledText2>}
              <StyledText3
                $notesNOTESMAXLENGTH={Boolean(formData.notes.length > NOTES_MAX_LENGTH * 0.9)}
              >
                {formData.notes.length}/{NOTES_MAX_LENGTH}
              </StyledText3>
            </Row3>
          </Stack2>
        </Stack>

        {submitError && (
          <StyledBox>{submitError}</StyledBox>
        )}
      </ModalBody>

      <ModalFooter>
        <Button variant="outline" onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon size={16} />
          )}
          {isEdit ? "Update Booking" : "Save Booking"}
        </Button>
      </ModalFooter>

      <AddDriverModal
        isOpen={showAddDriver}
        onClose={() => setShowAddDriver(false)}
        onSuccess={handleDriverAdded}
        mode="nested"
      />
    </>
  );
};

export const TripBookingsModal: React.FC<TripBookingsModalProps> = (props) => {
  return (
    <Modal open={props.isOpen} onOpenChange={(open) => !open && props.onClose()}>
      <StyledModalContent>
        {props.isOpen && (
          <TripBookingsForm
            mode={props.mode}
            record={props.record}
            onClose={props.onClose}
            onSuccess={props.onSuccess}
            vehicles={props.vehicles}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};
