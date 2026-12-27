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
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalFooter } from "@ui/components/modal";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { Alert } from "@ui/components/alert";
import { FormNotice } from "@ui/patterns/formNotice";
import { BookingAside } from "./bookingAside";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { StyledButton, Grid, Row2, Row3, Stack, StyledModalContent, StyledText2, StyledText3, StyledInput, StyledInput2, StyledInput3, StyledInput4, StyledSelectTrigger2, StyledTextarea, StyledError, PhoneHint, PhonePair, AssignPair, NoticeRow, RouteFields, SwapSquare, WithAside } from "./tripBookingModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

// ─── Inner Form ───

const TripBookingForm: React.FC<{
  mode: "create" | "edit";
  record?: TripBookingWithDetails;
  copyOf?: TripBookingWithDetails;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  vehicles: VehicleSummary[];
}> = ({ mode, record, copyOf, onClose, onSuccess, vehicles }) => {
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
    if (copyOf) {
      return {
        ...getDefaultTripBookingFormData(),
        customerName: copyOf.customer_name || "",
        customerPhone: copyOf.customer_phone || "",
        fromLocation: copyOf.from_location || "",
        toLocation: copyOf.to_location || "",
        vehicleType: copyOf.vehicle_type,
        seatingCapacity: copyOf.seating_capacity ? String(copyOf.seating_capacity) : "",
      };
    }
    return getDefaultTripBookingFormData();
  });

  const labelVehicle = useVehicleLabel();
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

  // The last day of the trip: the first when none is given.
  const lastDay = formData.endDate && formData.endDate > formData.startDate ? formData.endDate : formData.startDate;
  // A phone warns from the first day; an edit on a desktop only once the trip is over.
  const datesOver = isEdit && !isMobile ? Boolean(formData.startDate) && lastDay < today : isPastStartDate;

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
  // The fields still wrong after a refused save; the notice counts them down as they are fixed.
  const stillWrong = collectErrors();
  const problems = Object.keys(fieldErrors).filter((key) => fieldErrors[key] && stillWrong[key]).length;
  const advanceTooMuch = formData.quotedAmount !== "" && Number(formData.advanceAmount || 0) > Number(formData.quotedAmount);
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
        <ModalTitle>{isEdit ? "Edit booking" : isMobile ? "New booking" : "Book a trip"}</ModalTitle>
      </ModalHeader>

      <ModalBody>
        <WithAside>
        <Stack>
          {/* ── Customer ── */}
          <FormCard title="Customer" wideTitle="Customer" phoneOrder={4}>
          <Grid>
            <FormField label="Name" required htmlFor="booking-customer-name" error={fieldErrors.customerName}>
              <StyledInput id="booking-customer-name" aria-invalid={Boolean(fieldErrors.customerName) || undefined}
                disabled={loading}
                placeholder={isMobile ? "Person or company name" : "Person or company"}
                value={formData.customerName}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, customerName: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, customerName: "" }));
                }}
              />
            </FormField>
            <FormField label="Phone" error={fieldErrors.customerPhone}>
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
          <FormCard title="Route" wideTitle="Trip" action={isMobile ? swapButton : undefined} phoneOrder={1}>
          <RouteFields>
            <FormField label="From" required htmlFor="booking-from-location" error={fieldErrors.fromLocation}>
              <StyledInput3 id="booking-from-location" aria-invalid={Boolean(fieldErrors.fromLocation) || undefined}
                disabled={loading}
                placeholder={isMobile ? "Origin" : "Pick-up place"}
                value={formData.fromLocation}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, fromLocation: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, fromLocation: "" }));
                }}
              />
            </FormField>
            {!isMobile && (
              <SwapSquare variant="outline" size="icon" type="button" icon={<ArrowUpDownIcon size={16} />} hiddenLabel onClick={swapLocations} disabled={loading}>
                Swap from and to
              </SwapSquare>
            )}
            <FormField label="To" required htmlFor="booking-to-location" error={fieldErrors.toLocation}>
              <StyledInput4 id="booking-to-location" aria-invalid={Boolean(fieldErrors.toLocation) || undefined}
                disabled={loading}
                placeholder={isMobile ? "Destination" : "Drop place"}
                value={formData.toLocation}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, toLocation: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, toLocation: "" }));
                }}
              />
            </FormField>
          </RouteFields>
          </FormCard>

          {/* ── Dates ── */}
          <FormCard title="When" phoneOrder={2}>
            <FormField label={isMobile ? "Trip dates" : "Dates"} required htmlFor="booking-dates" error={fieldErrors.startDate || endDateError}>
              <>
                <DateRangeField
                  id="booking-dates"
                  testId="booking-dates"
                  title="When is the trip?"
                  placeholder={isMobile ? undefined : "First and last day"}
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
                {!fieldErrors.startDate && datesOver && (
                  <StyledText2>
                    {isMobile || !isEdit ? "This date is in the past — double check before saving." : "These days are over. If the trip is finished, use Close trip instead."}
                  </StyledText2>
                )}
              </>
            </FormField>
          {isMobile && formData.startDate && <PhoneHint>{rangeCount({ start: formData.startDate, end: lastDay })}</PhoneHint>}
          </FormCard>

          {/* ── Vehicle Requirement ── */}
          <FormCard title="Vehicle" phoneOrder={3}>
          <Grid>
            <FormField label={isMobile ? "Type" : "Vehicle type"} required htmlFor="booking-vehicle-type" error={fieldErrors.vehicleType}>
              <Select
                value={formData.vehicleType ?? ""}
                onValueChange={(v) => pickType(v as VehicleType)}
                disabled={loading}
              >
                <StyledSelectTrigger2 id="booking-vehicle-type" aria-invalid={Boolean(fieldErrors.vehicleType) || undefined}>
                  <SelectValue placeholder={isMobile ? "Choose type" : "Choose a type"} />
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
              <FormField label="Seats needed" optional error={fieldErrors.seatingCapacity}>
                {(control) => (
                  <NumberInput {...control}
                    disabled={loading}
                    placeholder={isMobile ? "No. of seats" : "45"}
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
          <AssignPair>
          <FormField label="Vehicle" optional htmlFor="booking-assigned-vehicle">
            <Combobox id="booking-assigned-vehicle"
              disabled={loading}
              options={vehiclesOfType}
              value={formData.vehicleId}
              onValueChange={(val) => setFormData((prev) => ({ ...prev, vehicleId: val }))}
              getOptionValue={(v) => v.id.toString()}
              getOptionLabel={labelVehicle}
              getOptionKeywords={vehicleKeywords}
              placeholder={isMobile ? "Not decided yet" : "Decide later"}
              emptyMessage={vehicleEmptyMessage}
            />
          </FormField>

          {/* ── Driver (optional) ── */}
          <FormField label="Driver" optional htmlFor="booking-driver">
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
              placeholder={isMobile ? "Not decided yet" : "Decide later"}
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
          </AssignPair>
          </FormCard>

          {/* ── Amounts ── */}
          <FormCard title="Price" wideTitle="Money" phoneOrder={6}>
          <Pair>
            <FormField label="Price agreed" error={fieldErrors.quotedAmount}>
              {(control) => (
                <MoneyInput {...control}
                  disabled={loading}
                  placeholder="0"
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
            <FormField label="Advance received" error={fieldErrors.advanceAmount}>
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
          {!isMobile && advanceTooMuch && <Alert tone="warning">The advance is more than the price agreed. Check both.</Alert>}
          </FormCard>

          {/* ── Notes ── */}
          <FormCard phoneOrder={7}>
          <FormField label="Notes" optional htmlFor="trip-booking-notes" error={fieldErrors.notes}>
            <>
              <StyledTextarea aria-invalid={Boolean(fieldErrors.notes) || undefined}
              id="trip-booking-notes"
                disabled={loading}
                placeholder={isMobile ? "Any additional details..." : "Anything the driver should know"}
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
        {!isMobile && <BookingAside form={formData} vehicle={vehicles.find((v) => String(v.id) === formData.vehicleId)?.vehicle_number} driver={driversList.find((d) => String(d.id) === formData.driverId)?.name} />}
        </WithAside>

        {!isMobile && <NoticeRow><FormNotice problems={problems} error={submitError} onRetry={() => void handleSubmit()} retrying={loading} /></NoticeRow>}
        {isMobile && submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: isEdit ? (isMobile ? "Save booking" : "Save changes") : "Book trip", onClick: () => void handleSubmit(), icon: isMobile ? <SaveIcon size={16} /> : undefined, loading }}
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
            copyOf={props.copyOf}
            onClose={props.onClose}
            onSuccess={props.onSuccess}
            vehicles={props.vehicles}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};
