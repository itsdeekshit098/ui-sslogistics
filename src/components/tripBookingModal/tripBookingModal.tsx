"use client";

import { FormCard } from "@ui/components/formCard";
import { driversList as storedDrivers } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useVehicleEmptyMessage } from "@/hooks/useVehicles";
import { useSavedToast } from "@/hooks/useSavedToast";
import { DateRangeField } from "@ui/mobile/dateRangeField";
import { rangeCount } from "@ui/mobile/rangeCalendar";
import { Text } from "@ui/components/text";
import { FormField } from "@ui/components/formField";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { ArrowUpDownIcon, SaveIcon, UserPlusIcon } from "@ui/icons";
import type { TripBookingModalProps } from "./tripBookingModal.types";
import {
  getDefaultTripBookingFormData,
  NOTES_MAX_LENGTH,
} from "../tripBookingsPage/tripBookingsPage.types";
import type {
  TripBookingFormData,
  TripBookingWithDetails,
  TripClash,
} from "../tripBookingsPage/tripBookingsPage.types";
import { VEHICLE_TYPES, SEATING_CAPACITY_TYPES } from "@/components/vehiclesPage/vehiclesPage.types";
import type { VehicleType } from "@/components/vehiclesPage/vehiclesPage.types";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import type { Driver } from "@/components/driversPage/driversPage.types";
import { Combobox } from "@ui/components/combobox";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { AddDriverModal } from "@/components/addDriverModal";
import { BookingClash, bookAnywayBody, clashesOf, whoIsBusy } from "@/components/bookingClash";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { vehicleLabel, vehicleKeywords } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { StyledButton, Grid, Row, Row2, Row3, Stack, Stack3, StyledModalContent, StyledText2, StyledText3, StyledInput, StyledInput2, StyledInput3, StyledInput4, StyledSelectTrigger2, StyledTextarea, StyledError, PhoneHint, PhonePair } from "./tripBookingModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

// ─── Inner Form ───

const TripBookingForm: React.FC<{
  mode: "create" | "edit";
  record?: TripBookingWithDetails;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  vehicles: VehicleSummary[];
}> = ({ mode, record, onClose, onSuccess, vehicles }) => {
  const vehicleEmptyMessage = useVehicleEmptyMessage("No matching vehicles found.");
  const saved = useSavedToast();
  const isEdit = mode === "edit";

  // Drivers for the picker. A failed load just leaves it empty.
  // Every driver, inactive included, from the store; the picker filters what it offers.
  const driverList = useStoredList(storedDrivers);
  const driversList = driverList.list;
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

  const isMobile = useIsMobile();
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Trips the chosen vehicle or driver already has on these days, from the server.
  const [clashes, setClashes] = useState<TripClash[]>([]);

  const swapLocations = () => {
    setFormData((prev) => ({
      ...prev,
      fromLocation: prev.toLocation,
      toLocation: prev.fromLocation,
    }));
    setFieldErrors((prev) => ({ ...prev, fromLocation: "", toLocation: "" }));
  };

  const handleDriverAdded = (newDriver: Driver) => {
    setFormData((prev) => ({ ...prev, driverId: String(newDriver.id) }));
    setShowAddDriver(false);
  };

  const showsSeating = formData.vehicleType
    ? SEATING_CAPACITY_TYPES.includes(formData.vehicleType)
    : false;

  const today = todayInIndia();
  const isPastStartDate = formData.startDate && formData.startDate < today;

  const vehiclesOfType = formData.vehicleType
    ? vehicles.filter((v) => v.vehicle_type === formData.vehicleType)
    : vehicles;

  /** Everything wrong with the form as it stands; empty means it can be saved. */
  const collectErrors = (): Record<string, string> => {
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

    return errors;
  };
  const canSave = Object.keys(collectErrors()).length === 0;
  // Shown the moment the dates disagree, not only after Save is pressed.
  const endBeforeStart = Boolean(formData.startDate && formData.endDate && formData.endDate < formData.startDate);
  const endDateError = endBeforeStart ? "End date can't be before the start date" : fieldErrors.endDate;

  /** The booking as the server takes it. An edit sends null to clear a field; a new one leaves it out. */
  const bookingBody = () => {
    const none = isEdit ? null : undefined;
    return {
      ...(isEdit && record ? { id: record.id } : {}),
      customer_name: formData.customerName.trim(),
      customer_phone: formData.customerPhone.trim() || none,
      from_location: formData.fromLocation.trim(),
      to_location: formData.toLocation.trim(),
      start_date: formData.startDate,
      end_date: formData.endDate || none,
      vehicle_type: formData.vehicleType,
      seating_capacity: showsSeating && formData.seatingCapacity ? Number(formData.seatingCapacity) : none,
      vehicle_id: formData.vehicleId ? Number(formData.vehicleId) : none,
      driver_id: formData.driverId ? Number(formData.driverId) : none,
      quoted_amount: formData.quotedAmount.trim() !== "" ? Number(formData.quotedAmount) : none,
      advance_amount: isEdit || formData.advanceAmount.trim() ? Number(formData.advanceAmount || 0) : undefined,
      notes: formData.notes.trim() || none,
    };
  };

  const handleSubmit = async (bookAnyway = false) => {
    const errors = collectErrors();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const result = await callApi("/api/trip-bookings", {
      method: isEdit ? "PUT" : "POST",
      body: { ...bookingBody(), ...(bookAnyway ? bookAnywayBody(clashes) : {}) },
      fallbackError: "Failed to save booking",
    });

    if (result.ok) {
      saved(isEdit ? "Booking saved" : "Trip booked", "Booking saved");
      await onSuccess();
      setLoading(false);
      onClose();
    } else {
      // Not a failure when there are any: the server is asking whether to book twice.
      const inTheWay = clashesOf(result);
      setClashes(inTheWay);
      if (inTheWay.length === 0) setSubmitError(result.error);
      setLoading(false);
    }
  };

  /** Back to the form with whichever is busy cleared, and its picker open (the vehicle's first when both are). */
  const chooseAnother = () => {
    const busy = whoIsBusy(clashes);
    setClashes([]);
    setFormData((prev) => ({ ...prev, ...(busy.vehicle ? { vehicleId: "" } : {}), ...(busy.driver ? { driverId: "" } : {}) }));
    // After the dialog has gone and given focus back.
    setTimeout(() => {
      const picker = document.getElementById(busy.vehicle ? "booking-assigned-vehicle" : "booking-driver");
      picker?.scrollIntoView({ block: "center" });
      picker?.focus();
    }, 50);
  };

  // A phone gets the form in sections with short labels, and dates and money
  // side by side. Start day and vehicle type are plain pickers on every width.
  const label = (desktop: string, phone: string) => (isMobile ? phone : desktop);
  const Pair = isMobile ? PhonePair : Grid;
  const pickType = (nextType: VehicleType) => {
    setFormData((prev) => ({
      ...prev,
      vehicleType: nextType,
      seatingCapacity: SEATING_CAPACITY_TYPES.includes(nextType) ? prev.seatingCapacity : "",
      vehicleId: "",
    }));
    setFieldErrors((prev) => ({ ...prev, vehicleType: "" }));
  };
  // The last day of the trip: the first when none is given.
  const lastDay = formData.endDate && formData.endDate > formData.startDate ? formData.endDate : formData.startDate;

  const swapButton = (
    <Row2
      type="button"
      onClick={swapLocations}
      disabled={loading}
      title="Swap From/To"
      aria-label="Swap From and To locations"
    >
      <ArrowUpDownIcon size={16} />
      Swap
    </Row2>
  );

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? (isEdit ? "Edit booking" : "New booking") : isEdit ? "Edit Trip Booking" : "New Trip Booking"}</ModalTitle>
        {!isMobile && (
          <ModalDescription>
            {isEdit
              ? "Update booking details."
              : "Record a confirmed advance booking for a future trip."}
          </ModalDescription>
        )}
      </ModalHeader>

      <ModalBody>
        <Stack>
          {/* ── Customer ── */}
          <FormCard title="Customer" phoneOrder={4}>
          <Grid>
            <FormField label={label("Customer Name", "Name")} required htmlFor="booking-customer-name" error={fieldErrors.customerName}>
              <StyledInput id="booking-customer-name" aria-invalid={Boolean(fieldErrors.customerName) || undefined}
                disabled={loading}
                placeholder="Person or company name"
                value={formData.customerName}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, customerName: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, customerName: "" }));
                }}
              />
            </FormField>
            <FormField label={label("Customer Phone", "Phone")} error={fieldErrors.customerPhone}>
              {(control) => (
                <StyledInput2 {...control}
                  disabled={loading}
                  placeholder="10-digit mobile"
                  inputMode="numeric"
                  maxLength={10}
                  value={formData.customerPhone}
                  onChange={(e) => {
                    setFormData((prev) => ({ ...prev, customerPhone: phoneDigits(e.target.value) }));
                    setFieldErrors((prev) => ({ ...prev, customerPhone: "" }));
                  }}
                />
              )}
            </FormField>
          </Grid>
          </FormCard>

          {/* ── Route ── */}
          {/* Phones put Swap on the heading line, so From and To sit together. */}
          <FormCard title="Route" action={isMobile ? swapButton : undefined} phoneOrder={1}>
          <Stack3>
            <FormField label={label("From Location", "From")} required htmlFor="booking-from-location" error={fieldErrors.fromLocation}>
              <StyledInput3 id="booking-from-location" aria-invalid={Boolean(fieldErrors.fromLocation) || undefined}
                disabled={loading}
                placeholder="Origin"
                value={formData.fromLocation}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, fromLocation: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, fromLocation: "" }));
                }}
              />
            </FormField>
            {!isMobile && <Row>{swapButton}</Row>}
            <FormField label={label("To Location", "To")} required htmlFor="booking-to-location" error={fieldErrors.toLocation}>
              <StyledInput4 id="booking-to-location" aria-invalid={Boolean(fieldErrors.toLocation) || undefined}
                disabled={loading}
                placeholder="Destination"
                value={formData.toLocation}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, toLocation: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, toLocation: "" }));
                }}
              />
            </FormField>
          </Stack3>
          </FormCard>

          {/* ── Dates ── */}
          <FormCard title="When" phoneOrder={2}>
          {isMobile ? (
            <FormField label="Trip dates" required htmlFor="booking-dates" error={fieldErrors.startDate || endDateError}>
              <>
                <DateRangeField
                  id="booking-dates"
                  testId="booking-dates"
                  title="When is the trip?"
                  disabled={loading}
                  today={today}
                  value={formData.startDate ? { start: formData.startDate, end: lastDay } : null}
                  onValueChange={({ start, end }) => {
                    // A one-day trip keeps no last day, as it always has.
                    setFormData((prev) => ({ ...prev, startDate: start, endDate: end === start ? "" : end }));
                    setFieldErrors((prev) => ({ ...prev, startDate: "", endDate: "" }));
                  }}
                  invalid={!!fieldErrors.startDate || !!endDateError}
                />
                {!fieldErrors.startDate && isPastStartDate && (
                  <StyledText2>
                    This date is in the past — double check before saving.
                  </StyledText2>
                )}
              </>
            </FormField>
          ) : (
          <Grid>
            <FormField label="Start Date" required htmlFor="booking-start-date" error={fieldErrors.startDate}>
              <>
                <DatePicker id="booking-start-date"
                  disabled={loading}
                  today={todayInIndia()}
                  value={formData.startDate || null}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, startDate: value ?? "" }));
                    setFieldErrors((prev) => ({ ...prev, startDate: "" }));
                  }}
                  invalid={!!fieldErrors.startDate}
                />
                {!fieldErrors.startDate && isPastStartDate && (
                  <StyledText2>
                    This date is in the past — double check before saving.
                  </StyledText2>
                )}
              </>
            </FormField>
            <FormField label="End Date" error={endDateError}>
              {(control) => (
                <DatePicker {...control}
                  disabled={loading}
                  today={todayInIndia()}
                  min={formData.startDate || undefined}
                  value={formData.endDate || null}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, endDate: value ?? "" }));
                    setFieldErrors((prev) => ({ ...prev, endDate: "" }));
                  }}
                  invalid={!!endDateError}
                />
              )}
            </FormField>
          </Grid>
          )}
          {isMobile && formData.startDate && <PhoneHint>{rangeCount({ start: formData.startDate, end: lastDay })}</PhoneHint>}
          </FormCard>

          {/* ── Vehicle Requirement ── */}
          <FormCard title="Vehicle" phoneOrder={3}>
          <Grid>
            <FormField label={label("Vehicle Type", "Type")} required htmlFor="booking-vehicle-type" error={fieldErrors.vehicleType}>
              <Select
                value={formData.vehicleType ?? ""}
                onValueChange={(v) => pickType(v as VehicleType)}
                disabled={loading}
              >
                <StyledSelectTrigger2 id="booking-vehicle-type" aria-invalid={Boolean(fieldErrors.vehicleType) || undefined}>
                  <SelectValue placeholder={isMobile ? "Choose type" : "Select vehicle type"} />
                </StyledSelectTrigger2>
                <SelectContent>
                  {VEHICLE_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
            {showsSeating && (
              <FormField label={label("Seating Capacity", "Seats needed")} error={fieldErrors.seatingCapacity}>
                {(control) => (
                  <NumberInput {...control}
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
                )}
              </FormField>
            )}
          </Grid>
          </FormCard>

          {/* ── Assign vehicle (optional) ── */}
          <FormCard title="Assign now" description="You can do this later" phoneOrder={5}>
          <FormField label={label("Assigned Vehicle (optional)", "Vehicle")} htmlFor="booking-assigned-vehicle">
            <Combobox id="booking-assigned-vehicle"
              disabled={loading}
              options={vehiclesOfType}
              value={formData.vehicleId}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, vehicleId: val }))}
              getOptionValue={(v) => v.id.toString()}
              getOptionLabel={(v) => vehicleLabel(v)}
              getOptionKeywords={vehicleKeywords}
              placeholder={isMobile ? "Not decided yet" : "Not decided yet — search to assign"}
              emptyMessage={vehicleEmptyMessage}
            />
          </FormField>

          {/* ── Driver (optional) ── */}
          <FormField label={label("Driver (optional)", "Driver")} htmlFor="booking-driver">
            <Combobox id="booking-driver"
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
              placeholder={isMobile ? "Not decided yet" : "Search drivers..."}
              loading={driverList.loading}
              loadingMessage="Loading drivers…"
              emptyMessage={listEmptyMessage(driverList.error, "No drivers found.")}
              footer={
                <StyledButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => setShowAddDriver(true)}
                  icon={<UserPlusIcon size={14} />}
                >
                  Add New Driver
                </StyledButton>
              }
            />
          </FormField>
          </FormCard>

          {/* ── Amounts ── */}
          <FormCard title="Price" phoneOrder={6}>
          <Pair>
            <FormField label={label("Quoted Amount (₹)", "Price agreed")} error={fieldErrors.quotedAmount}>
              {(control) => (
                <MoneyInput {...control}
                  disabled={loading}
                  placeholder={isMobile ? "0" : "Amount agreed with customer"}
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
              )}
            </FormField>
            <FormField label={label("Advance Received (₹)", "Advance received")} error={fieldErrors.advanceAmount}>
              {(control) => (
                <MoneyInput {...control}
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
              )}
            </FormField>
          </Pair>
          </FormCard>

          {/* ── Notes ── */}
          <FormCard phoneOrder={7}>
          <FormField label="Notes" htmlFor="trip-booking-notes" error={fieldErrors.notes}>
            <>
              <StyledTextarea aria-invalid={Boolean(fieldErrors.notes) || undefined}
              id="trip-booking-notes"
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
              />
              <Row3>
                <Text />
                <StyledText3
                  $notesNOTESMAXLENGTH={Boolean(formData.notes.length > NOTES_MAX_LENGTH * 0.9)}
                >
                  {formData.notes.length}/{NOTES_MAX_LENGTH}
                </StyledText3>
              </Row3>
            </>
          </FormField>
          </FormCard>
        </Stack>

        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: isMobile ? (isEdit ? "Save booking" : "Book trip") : isEdit ? "Update Booking" : "Save Booking", onClick: () => void handleSubmit(), icon: <SaveIcon size={16} />, loading: loading, disabled: !isMobile && !canSave }}
      />

      <AddDriverModal
        isOpen={showAddDriver}
        onClose={() => setShowAddDriver(false)}
        onSuccess={handleDriverAdded}
        mode="nested"
      />

      <BookingClash
        clashes={clashes}
        startDate={formData.startDate}
        endDate={formData.endDate || null}
        saving={loading}
        onClose={() => setClashes([])}
        onChooseAnother={chooseAnother}
        onBookAnyway={() => void handleSubmit(true)}
      />
    </>
  );
};

export const TripBookingModal: React.FC<TripBookingModalProps> = (props) => {
  return (
    <Modal open={props.isOpen} onOpenChange={(open) => !open && props.onClose()}>
      <StyledModalContent>
        {props.isOpen && (
          <TripBookingForm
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
