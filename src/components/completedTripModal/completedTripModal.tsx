"use client";

import { FormCard } from "@ui/components/formCard";
import { driversList as storedDrivers } from "@/store/lists";
import { phoneDigits } from "@/lib/phone";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useVehicleEmptyMessage } from "@/hooks/useVehicles";
import { useSavedToast } from "@/hooks/useSavedToast";
import { DateRangeField } from "@ui/mobile/dateRangeField";
import { FormField } from "@ui/components/formField";
import React, { useState } from "react";
import { callApi, type ApiResult } from "@/lib/callApi";
import { XIcon, ArrowUpDownIcon, PlusIcon, SaveIcon, UserPlusIcon } from "@ui/icons";
import type { CompletedTripModalProps, ExternalTripPrefill } from "./completedTripModal.types";
import {
  getDefaultExternalTripFormData,
  PRESET_COST_LABELS,
  TRIP_TYPE_LABELS,
  NOTES_MAX_LENGTH,
} from "../externalTripsPage/externalTripsPage.types";
import type {
  TripType,
  ExternalTripFormData,
  ExternalTripWithDetails,
} from "../externalTripsPage/externalTripsPage.types";
import type { TripBookingWithDetails } from "../tripBookingsPage/tripBookingsPage.types";
import type { Driver } from "@/components/driversPage/driversPage.types";
import type { VehicleSummary } from "@/store/vehiclesSlice";
import { Combobox } from "@ui/components/combobox";
import { Input } from "@ui/components/input";
import { AddDriverModal } from "@/components/addDriverModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { MoneyInput } from "@ui/components/moneyInput";
import { todayInIndia } from "@/lib/dateOnly";
import { formatCurrency, formatDate } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { FormGrid } from "@ui/components/formGrid";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { Text } from "@ui/components/text";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBar, RecordBox } from "@ui/patterns/recordParts";
import { plateText } from "@ui/utils/spacedPlate";
import { shortSpan } from "../tripBookingsPage/tripBookingsDesktop.utils";
import { StyledButton, StyledButton2, StyledButton3, Grid2, Grid4, CostAmount, Row, Row3, Row4, Row5, Row6, Stack, Stack2, StyledBox, StyledBox3, StyledBox4, StyledLabel, StyledModalContent, StyledText, StyledText2, StyledText4, StyledInput, StyledInput2, StyledTextarea, StyledError, Summary, SummaryText, AddCost, DeskTitle, FullAmount, OtherCost, RemoveCost, RouteFields, SwapSquare, PhoneLine, PhoneProfit, PhoneProfitWord } from "./completedTripModal.styled";

/** A cost most trips have; a desktop form gives it its own field. Left empty it is not saved. */
const TOLL_LABEL = "Toll and parking";

const PHONE_REGEX = /^[6-9]\d{9}$/;

/** What is left to collect on a booking, in whole paise; null when no price was agreed. */
function balanceOf({ quotedAmount, advanceAmount }: ExternalTripPrefill): number | null {
  if (quotedAmount == null) return null;
  return Math.max(Math.round((quotedAmount - (advanceAmount ?? 0)) * 100) / 100, 0);
}

// ─── Inner Form ───

const CompletedTripForm: React.FC<{
  mode: "create" | "edit";
  record?: ExternalTripWithDetails | TripBookingWithDetails;
  /** The record is a completed booking rather than a legacy external trip. */
  editsBooking?: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  vehicles: VehicleSummary[];
  bookingId?: number;
  prefill?: ExternalTripPrefill;
  unifiedTrip?: boolean;
}> = ({ mode, record, editsBooking, onClose, onSuccess, vehicles, bookingId, prefill, unifiedTrip }) => {
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const saved = useSavedToast();
  const isEdit = mode === "edit";

  // ─── Drivers state ───
  // Drivers for the picker. A failed load just leaves it empty.
  // Every driver, inactive included, from the store; the picker filters what it offers.
  const driverList = useStoredList(storedDrivers);
  const driversList = driverList.list;
  const [showAddDriver, setShowAddDriver] = useState(false);

  // ─── Form state ───
  const isMobile = useIsMobile();
  const withToll = (data: ExternalTripFormData): ExternalTripFormData =>
    isMobile || data.costItems.some((item) => item.label === TOLL_LABEL) ? data : { ...data, costItems: [...data.costItems, { label: TOLL_LABEL, amount: "", isPreset: false }] };
  function startingData(): ExternalTripFormData {
    if (isEdit && record) {
      return {
        vehicleId: record.vehicle_id ? String(record.vehicle_id) : "",
        tripType: record.trip_type,
        customerName: record.customer_name || "",
        customerPhone: record.customer_phone || "",
        fromLocation: record.from_location || "",
        toLocation: record.to_location || "",
        startDate: record.start_date || "",
        endDate: record.end_date || "",
        driverId: record.driver_id ? String(record.driver_id) : "",
        notes: record.notes || "",
        costItems: (record.cost_items || []).map((item) => ({
          label: item.label,
          amount: String(item.amount),
          isPreset: PRESET_COST_LABELS.includes(
            item.label as (typeof PRESET_COST_LABELS)[number],
          ),
        })),
        amountReceived: String(record.amount_received ?? ""),
      };
    }
    if (prefill) {
      const base = getDefaultExternalTripFormData();
      return {
        ...base,
        vehicleId: prefill.vehicleId ? String(prefill.vehicleId) : "",
        customerName: prefill.customerName || "",
        customerPhone: prefill.customerPhone || "",
        fromLocation: prefill.fromLocation || "",
        toLocation: prefill.toLocation || "",
        startDate: prefill.startDate || "",
        endDate: prefill.endDate || "",
        driverId: prefill.driverId ? String(prefill.driverId) : "",
        // Left empty, so nobody saves money that was never paid. Zero only
        // when the advance already covered the price.
        amountReceived: balanceOf(prefill) === 0 ? "0" : base.amountReceived,
      };
    }
    return getDefaultExternalTripFormData();
  }
  const [formData, setFormData] = useState<ExternalTripFormData>(() => withToll(startingData()));

  // A desktop starts on the usual answer; a phone asks (its picker opens empty).
  const tripType: TripType | null = formData.tripType ?? (isMobile || isEdit ? null : "external_user");
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const swapLocations = () => {
    setFormData((prev) => ({
      ...prev,
      fromLocation: prev.toLocation,
      toLocation: prev.fromLocation,
    }));
  };

  // ─── Fetch drivers ───
  // ─── Close handler ───
  // ─── Driver add callback ───
  const handleDriverAdded = (newDriver: Driver) => {
    setFormData((prev) => ({ ...prev, driverId: String(newDriver.id) }));
    setShowAddDriver(false);
  };

  // ─── Cost item handlers ───
  const addCostItem = () => {
    setFormData((prev) => ({
      ...prev,
      costItems: [
        ...prev.costItems,
        { label: "", amount: "", isPreset: false },
      ],
    }));
  };

  const removeCostItem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      costItems: prev.costItems.filter((_, i) => i !== index),
    }));
  };

  const updateCostItem = (
    index: number,
    field: "label" | "amount",
    value: string,
  ) => {
    setFormData((prev) => ({
      ...prev,
      costItems: prev.costItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    }));
    // Clear cost errors
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`costItem_${index}`];
      return next;
    });
  };

  // ─── Running total ───
  const runningTotal = formData.costItems.reduce((sum, item) => {
    const val = Number(item.amount);
    return sum + (Number.isFinite(val) && val > 0 ? val : 0);
  }, 0);

  // ─── Submit ───
  /** Everything wrong with the form as it stands; empty means it can be saved. */
  const collectErrors = (): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!formData.vehicleId) {
      errors.vehicleId = "Vehicle is required";
    }

    if (!tripType) {
      errors.tripType = "Trip type is required";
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

    // Validate amount received (mandatory)
    const receivedVal = Number(formData.amountReceived);
    if (
      !formData.amountReceived.trim() ||
      !Number.isFinite(receivedVal) ||
      receivedVal < 0
    ) {
      errors.amountReceived = bookingId
        ? "Balance received is required (non-negative)"
        : "Amount received is required (non-negative)";
    }

    // Validate notes length
    if (formData.notes.length > NOTES_MAX_LENGTH) {
      errors.notes = `Notes must be ${NOTES_MAX_LENGTH} characters or fewer`;
    }

    // Validate cost items
    formData.costItems.forEach((item, index) => {
      if (item.label === TOLL_LABEL && !item.amount.trim()) return;
      if (item.isPreset) {
        // Preset items require an amount
        const val = Number(item.amount);
        if (!item.amount.trim() || !Number.isFinite(val) || val < 0) {
          errors[`costItem_${index}`] = `${item.label} amount is required`;
        }
      } else {
        // Custom items: if label or amount is filled, both must be filled
        if (item.label.trim() || item.amount.trim()) {
          if (!item.label.trim()) {
            errors[`costItem_${index}`] = "Label is required";
          }
          const val = Number(item.amount);
          if (!item.amount.trim() || !Number.isFinite(val) || val < 0) {
            errors[`costItem_${index}`] = "Valid amount is required";
          }
        }
      }
    });

    if (!editsBooking && tripType === "external_user" && !formData.customerName.trim()) {
      errors.customerName = "Customer name is required";
    }
    if (editsBooking) {
      if (!formData.customerName.trim()) errors.customerName = "Customer name is required";
      if (!formData.fromLocation.trim()) errors.fromLocation = "From location is required";
      if (!formData.toLocation.trim()) errors.toLocation = "To location is required";
      if (!formData.startDate) errors.startDate = "Start date is required";
    }

    return errors;
  };
  const currentErrors = collectErrors();
  // The fields still wrong after a refused save; the notice counts them down as they are fixed.
  const problems = Object.keys(fieldErrors).filter((key) => fieldErrors[key] && currentErrors[key]).length;
  // Shown the moment the dates disagree, not only after Save is pressed.
  const endBeforeStart = Boolean(formData.startDate && formData.endDate && formData.endDate < formData.startDate);
  const endDateError = endBeforeStart ? "End date can't be before the start date" : fieldErrors.endDate;
  // A completed booking's details start folded away; a problem in them opens them.
  const collapsible = Boolean(bookingId) && !isEdit;
  const [showDetails, setShowDetails] = useState(false);
  const detailFields = ["customerName", "customerPhone", "fromLocation", "toLocation", "startDate", "endDate", "notes"];
  const detailsOpen =
    !collapsible || showDetails || detailFields.some((f) => currentErrors[f] || fieldErrors[f]);

  const handleSubmit = async () => {
    const errors = collectErrors();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const costItems = formData.costItems
      .filter((item) => item.label.trim() && item.amount.trim())
      .map((item) => ({
        label: item.label.trim(),
        amount: Number(item.amount),
      }));

    let result: ApiResult<unknown>;

    if (editsBooking && record) {
      // Every field is sent, so a cleared phone, driver or note is really cleared.
      result = await callApi("/api/trip-bookings", {
        method: "PUT",
        body: {
          id: record.id,
          vehicle_id: parseInt(formData.vehicleId),
          trip_type: tripType,
          customer_name: formData.customerName.trim(),
          customer_phone: formData.customerPhone.trim(),
          from_location: formData.fromLocation.trim(),
          to_location: formData.toLocation.trim(),
          start_date: formData.startDate,
          end_date: formData.endDate || null,
          driver_id: formData.driverId ? parseInt(formData.driverId) : null,
          notes: formData.notes.trim(),
          cost_items: costItems,
          amount_received: Number(formData.amountReceived),
        },
        fallbackError: "Failed to save trip",
      });
    } else if (isEdit && record) {
      result = await callApi("/api/external-trips", {
        method: "PUT",
        body: {
          id: record.id,
          customer_name: formData.customerName.trim() || undefined,
          customer_phone: formData.customerPhone.trim() || undefined,
          from_location: formData.fromLocation.trim() || undefined,
          to_location: formData.toLocation.trim() || undefined,
          start_date: formData.startDate || undefined,
          end_date: formData.endDate || null,
          driver_id: formData.driverId ? parseInt(formData.driverId) : null,
          notes: formData.notes.trim() || undefined,
          cost_items: costItems,
          amount_received: Number(formData.amountReceived),
        },
        fallbackError: "Failed to save trip",
      });
    } else {
      result = await callApi(bookingId || unifiedTrip
          ? "/api/trip-bookings/complete"
          : "/api/external-trips", {
        method: "POST",
        body: {
          vehicle_id: parseInt(formData.vehicleId),
          trip_type: tripType,
          customer_name: formData.customerName.trim() || undefined,
          customer_phone: formData.customerPhone.trim() || undefined,
          from_location: formData.fromLocation.trim() || undefined,
          to_location: formData.toLocation.trim() || undefined,
          start_date: formData.startDate || undefined,
          end_date: formData.endDate || undefined,
          driver_id: formData.driverId
            ? parseInt(formData.driverId)
            : undefined,
          notes: formData.notes.trim() || undefined,
          cost_items: costItems,
          amount_received:
            Number(formData.amountReceived) + (prefill?.advanceAmount ?? 0),
          booking_id: bookingId,
        },
        fallbackError: "Failed to save trip",
      });
    }

    if (result.ok) {
      saved(bookingId && mode === "create" ? "Trip closed" : "Trip saved", "Trip saved");
      await onSuccess();
      setLoading(false);
      onClose();
    } else {
      setSubmitError(result.error);
      setLoading(false);
    }
  };

  /** Capitalise each word of a typed name or place when the field is left ("dharmavaram" → "Dharmavaram"). */
  const tidy = (field: "customerName" | "fromLocation" | "toLocation") =>
    setFormData((prev) => {
      const next = prev[field].replace(/\s+/g, " ").trim().replace(/(^|[\s.-])([a-z])/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
      return next === prev[field] ? prev : { ...prev, [field]: next };
    });

  // ─── Selected vehicle info ───
  const selectedVehicle = vehicles.find(
    (v) => v.id.toString() === formData.vehicleId,
  );
  const advanceReceived = bookingId ? prefill?.advanceAmount ?? 0 : 0;
  const totalReceived = Number(formData.amountReceived || 0) + advanceReceived;
  const totalCost = formData.costItems.reduce(
    (total, item) => total + (Number(item.amount) || 0),
    0,
  );
  const profit = totalReceived - totalCost;
  // What the customer still owes on this booking; null when it has no price.
  const balance = bookingId && prefill ? balanceOf(prefill) : null;
  // Profit is only meaningful once the money received and every required (preset) cost are in.
  const figuresComplete =
    formData.amountReceived !== "" &&
    formData.costItems.filter((item) => item.isPreset).every((item) => String(item.amount ?? "").trim() !== "");

  const receivedInFull =
    balance !== null && balance > 0 && Number(formData.amountReceived || 0) !== balance ? (
      <FullAmount
        type="button"
        variant="tonal"
        size="sm"
        disabled={loading}
        data-testid="trip-received-in-full"
        onClick={() => {
          setFormData((prev) => ({ ...prev, amountReceived: String(balance) }));
          setFieldErrors((prev) => ({ ...prev, amountReceived: "" }));
        }}
      >
        Received in full, {formatCurrency(balance)}
      </FullAmount>
    ) : null;

  const receiptField = (
    <>
            {/* ── Receipt ── */}
            <FormField label={bookingId ? "Balance received now" : editsBooking ? "Total Amount Received (₹)" : "Amount Received (₹)"} required htmlFor="amountReceived" error={fieldErrors.amountReceived}>
              <MoneyInput
              disabled={loading}
              id="amountReceived"
              placeholder={bookingId ? "Amount" : isMobile ? "Amount" : "Amount received from customer"}
              value={formData.amountReceived === "" || formData.amountReceived === undefined ? null : Number(formData.amountReceived)}
              onValueChange={(n) => {
                setFormData((prev) => ({
                  ...prev,
                  amountReceived: (n === null ? "" : String(n)),
                }));
                setFieldErrors((prev) => ({
                  ...prev,
                  amountReceived: "",
                }));
              }}
              aria-invalid={!!fieldErrors.amountReceived || undefined}
              />
            </FormField>
            {receivedInFull}
    </>
  );
  const costsBlock = (
    <>
            {/* ── Cost Items ── */}
            <FormCard title="Costs" description={`Total ${formatCurrency(runningTotal)}`} phoneOrder={3}>
            <StyledBox $plain={isMobile}>
                            {formData.costItems.map((item, index) => (
                <Grid4 key={index}>
                  {item.isPreset ? (
                    <Row6>
                      {item.label}
                      <StyledText>*</StyledText>
                    </Row6>
                  ) : (
                    <StyledInput2 disabled={loading}
                      aria-label="Cost label"
                      placeholder={isMobile ? "e.g. Toll" : "Label (e.g. Toll)"}
                      value={item.label}
                      onChange={(e) =>
                        updateCostItem(index, "label", e.target.value)
                      }
                      $costItemIndex={Boolean(fieldErrors[(`costItem_${index}`)])}
                    />
                  )}
                  <CostAmount $wide={item.isPreset}>
                    <MoneyInput
                      disabled={loading}
                      placeholder="Amount"
                      aria-label={`${item.label || "Cost"} amount`}
                      value={item.amount === "" || item.amount === undefined ? null : Number(item.amount)}
                      onValueChange={(n) => updateCostItem(index, "amount", n === null ? "" : String(n))}
                      aria-invalid={!!fieldErrors[`costItem_${index}`] || undefined}
                    />
                  </CostAmount>
                  {item.isPreset ? (
                    <StyledBox3 />
                  ) : (
                    <StyledButton2
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove ${item.label.trim() || "cost"}`}
                      onClick={() => removeCostItem(index)}
                    >
                      <XIcon size={isMobile ? 20 : 16} />
                    </StyledButton2>
                  )}
                  {fieldErrors[`costItem_${index}`] && (
                    <StyledBox4
                    >
                      {fieldErrors[`costItem_${index}`]}
                    </StyledBox4>
                  )}
                </Grid4>
              ))}

              <StyledButton3
                type="button"
                variant="outline"
                onClick={addCostItem}
                icon={<PlusIcon size={14} />}
              >
                {isMobile ? "Add a cost" : "Add Cost Item"}
              </StyledButton3>

            </StyledBox>
            </FormCard>
    </>
  );
  const phoneMoney = (
    <FormCard title="Money received" phoneOrder={2}>
      {bookingId && (
        <PhoneLine>
          <Text>Advance, received with the booking</Text>
          <Text>{formatCurrency(advanceReceived)}</Text>
        </PhoneLine>
      )}
      {receiptField}
    </FormCard>
  );
  // On a phone the profit sits in the fixed bar, so it changes as you type.
  // It stays "—" until the money received and every required cost are in.
  const phoneTotals = isMobile
    ? {
        summary: figuresComplete ? (
          <PhoneProfit $loss={profit < 0} data-loss={profit < 0 || undefined} data-testid="trip-profit">
            {formatCurrency(Math.abs(profit))} <PhoneProfitWord>{profit < 0 ? "loss" : "profit"}</PhoneProfitWord>
          </PhoneProfit>
        ) : (
          <PhoneProfit data-loss title="Enter what you received and the diesel and driver costs to see the profit" data-testid="trip-profit">
            — <PhoneProfitWord>profit</PhoneProfitWord>
          </PhoneProfit>
        ),
        detail: `${formatCurrency(totalReceived)} − ${formatCurrency(totalCost)}`,
      }
    : undefined;

  const vehicleField = (
    <>
            {/* ── Vehicle ── */}
            <FormField label="Vehicle" required htmlFor="vehicleId" error={fieldErrors.vehicleId}>
              <>
                {isEdit && !editsBooking && selectedVehicle ? (
                  <Row>
                    {plateText(selectedVehicle.vehicle_number)} — {selectedVehicle.company}{" "}
                    {selectedVehicle.model}
                  </Row>
                ) : (
                  <Combobox disabled={loading}
                    id="vehicleId"
                    options={vehicles}
                    value={formData.vehicleId}
                    onValueChange={(val) => {
                      setFormData((prev) => ({ ...prev, vehicleId: val }));
                      setFieldErrors((prev) => ({ ...prev, vehicleId: "" }));
                    }}
                    getOptionValue={(v) => v.id.toString()}
                    getOptionLabel={labelVehicle}
                    getOptionKeywords={vehicleKeywords}
                    placeholder={isMobile ? "Search vehicles..." : "Choose a vehicle"}
                    emptyMessage={vehicleEmptyMessage}
                    invalid={Boolean(fieldErrors.vehicleId)}
                  />
                )}
              </>
            </FormField>
    </>
  );
  const typeField = (
    <>
            {/* ── Trip Type ── */}
            <Stack2>
              <StyledLabel>
                Trip type{" "}
                <StyledText>*</StyledText>
              </StyledLabel>
              {isEdit && !editsBooking ? (
                <Row>
                  {formData.tripType
                    ? TRIP_TYPE_LABELS[formData.tripType]
                    : "—"}
                </Row>
              ) : isMobile ? (
                // A choice in a phone form is a picker, not a switch.
                <Select
                  value={formData.tripType ?? ""}
                  onValueChange={(key) => {
                    setFormData((prev) => ({ ...prev, tripType: key as TripType }));
                    setFieldErrors((prev) => ({ ...prev, tripType: "" }));
                  }}
                  disabled={loading}
                >
                  <SelectTrigger aria-label="Trip type" data-testid="completed-trip-type" aria-invalid={Boolean(fieldErrors.tripType) || undefined}>
                    <SelectValue placeholder="Choose trip type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="external_user">External customer</SelectItem>
                    <SelectItem value="company_oncall">Company on-call</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <SegmentedControl
                  aria-label="Trip type"
                  fullWidth
                  disabled={loading}
                  value={tripType ?? ""}
                  onValueChange={(key) => setFormData((prev) => ({ ...prev, tripType: key as TripType }))}
                  items={[
                    { key: "external_user", label: "External customer" },
                    { key: "company_oncall", label: "Company on-call" },
                  ]}
                />
              )}
              {fieldErrors.tripType && (
                <StyledText2 role="alert">{fieldErrors.tripType}</StyledText2>
              )}
            </Stack2>
    </>
  );
  const customerFields = (
    <>
            {/* ── Customer ── */}
            <Grid2>
              <FormField label={isMobile ? "Customer Name" : "Customer"} htmlFor="customerName" required={editsBooking || tripType === "external_user"} error={fieldErrors.customerName}>
                {(control) => (
                  <Input {...control} disabled={loading}
                    placeholder={isMobile ? "Company or person name" : "Person or company"}
                    value={formData.customerName}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        customerName: e.target.value,
                      }))
                    }
                    onBlur={() => tidy("customerName")}
                  />
                )}
              </FormField>
              <FormField label={isMobile ? "Customer Phone" : "Phone"} htmlFor="customerPhone" error={fieldErrors.customerPhone}>
                {(control) => (
                  <StyledInput {...control} disabled={loading}
                    placeholder="10-digit mobile"
                    inputMode="numeric"
                    maxLength={10}
                    value={formData.customerPhone}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        customerPhone: phoneDigits(e.target.value),
                      }));
                      setFieldErrors((prev) => ({
                        ...prev,
                        customerPhone: "",
                      }));
                    }}
                  />
                )}
              </FormField>
            </Grid2>
    </>
  );
  const routeFields = (
    <>
            {/* ── Route ── */}
            <RouteFields>
              <FormField label={isMobile ? "From Location" : "From"} htmlFor="fromLocation" required={editsBooking} error={fieldErrors.fromLocation}>
                {(control) => (
                  <Input {...control}
                    disabled={loading}
                    placeholder={isMobile ? "Origin" : "Pick-up place"}
                    value={formData.fromLocation}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        fromLocation: e.target.value,
                      }))
                    }
                    onBlur={() => tidy("fromLocation")}
                  />
                )}
              </FormField>
              {isMobile ? (
              <Row3>
                <Row4
                  type="button"
                  onClick={swapLocations}
                  disabled={loading}
                  title="Swap From/To"
                  aria-label="Swap From and To locations"
                >
                  <ArrowUpDownIcon size={16} />
                  Swap
                </Row4>
              </Row3>
              ) : (
                <SwapSquare variant="outline" size="icon" type="button" icon={<ArrowUpDownIcon size={16} />} hiddenLabel onClick={swapLocations} disabled={loading}>
                  Swap from and to
                </SwapSquare>
              )}
              <FormField label={isMobile ? "To Location" : "To"} htmlFor="toLocation" required={editsBooking} error={fieldErrors.toLocation}>
                {(control) => (
                  <Input {...control}
                    disabled={loading}
                    placeholder={isMobile ? "Destination" : "Drop place"}
                    value={formData.toLocation}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        toLocation: e.target.value,
                      }))
                    }
                    onBlur={() => tidy("toLocation")}
                  />
                )}
              </FormField>
            </RouteFields>
    </>
  );
  const datesField = (
    <>
            {/* ── Dates ── */}
              <FormField label={isMobile ? "Trip dates" : "Dates"} htmlFor="tripDates" required={editsBooking} error={fieldErrors.startDate || endDateError}>
                <DateRangeField
                  id="tripDates"
                  title="When was the trip?"
                  placeholder={isMobile ? undefined : "First and last day"}
                  disabled={loading}
                  today={todayInIndia()}
                  value={
                    formData.startDate
                      ? { start: formData.startDate, end: formData.endDate && formData.endDate > formData.startDate ? formData.endDate : formData.startDate }
                      : null
                  }
                  onValueChange={({ start, end }) => {
                    setFormData((prev) => ({ ...prev, startDate: start, endDate: end === start ? "" : end }));
                    setFieldErrors((prev) => ({ ...prev, startDate: "", endDate: "" }));
                  }}
                  invalid={!!fieldErrors.startDate || !!endDateError}
                />
              </FormField>
    </>
  );
  const driverField = (
    <>
            {/* ── Driver ── */}
            <FormField label="Driver" optional htmlFor="driverId">
              <Combobox disabled={loading}
                id="driverId"
                options={driversList}
                value={formData.driverId}
                onValueChange={(driverId) => {
                  const driver = driversList.find(
                    (d) => d.id.toString() === driverId,
                  );
                  if (driver && !driver.is_active) return; // Prevent selecting inactive
                  setFormData((prev) => ({ ...prev, driverId }));
                }}
                getOptionValue={(d) => d.id.toString()}
                getOptionLabel={(d) =>
                  d.is_active ? d.name : `${d.name} (Inactive)`
                }
                getOptionDescription={(d) =>
                  [d.phone, d.place].filter(Boolean).join(" · ") || undefined
                }
                getOptionKeywords={(d) => [
                  d.name,
                  d.phone || "",
                  d.place || "",
                ]}
                placeholder={isMobile ? "Search drivers..." : "Choose a driver"}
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
    </>
  );
  const notesField = (
    <>
            <FormField label="Notes" optional htmlFor="notes" error={fieldErrors.notes}>
              <>
                <StyledTextarea aria-invalid={Boolean(fieldErrors.notes) || undefined} disabled={loading}
                  id="notes"
                  placeholder="Any additional details..."
                  value={formData.notes}
                  onChange={(e) => {
                    if (e.target.value.length <= NOTES_MAX_LENGTH) {
                      setFormData((prev) => ({
                        ...prev,
                        notes: e.target.value,
                      }));
                    }
                    setFieldErrors((prev) => ({ ...prev, notes: "" }));
                  }}
                  rows={2}
                />
                <Row5>
                  <Text />
                  <StyledText4
                    $notesNOTESMAXLENGTH={Boolean(formData.notes.length > NOTES_MAX_LENGTH * 0.9)}
                  >
                    {formData.notes.length}/{NOTES_MAX_LENGTH}
                  </StyledText4>
                </Row5>
              </>
            </FormField>
    </>
  );

  // A desktop shows a booking as one box, and its fields once "Change" is pressed.
  const plate = selectedVehicle?.vehicle_number;
  const driverName = driversList.find((d) => String(d.id) === formData.driverId)?.name;
  const [vehicleAtOpen] = useState(formData.vehicleId);
  const quoted = bookingId ? (prefill?.quotedAmount ?? null) : null;
  const shortBy = quoted != null && formData.amountReceived !== "" ? quoted - totalReceived : 0;
  const costField = (item: ExternalTripFormData["costItems"][number], index: number) => (
    <FormField key={index} label={item.label === "Driver" ? "Driver bata" : item.label} required={item.isPreset} htmlFor={`cost-${index}`} error={fieldErrors[`costItem_${index}`]}>
      {(control) => (
        <MoneyInput
          {...control}
          disabled={loading}
          placeholder="0"
          aria-label={`${item.label} amount`}
          value={item.amount === "" ? null : Number(item.amount)}
          onValueChange={(n) => updateCostItem(index, "amount", n === null ? "" : String(n))}
        />
      )}
    </FormField>
  );
  const isNamed = (item: ExternalTripFormData["costItems"][number]) => item.isPreset || item.label === TOLL_LABEL;
  const deskForm = (
    <Stack>
      {collapsible && !detailsOpen && (
        <RecordBox
          data-testid="trip-close-booking"
          title={`${formData.customerName || "Customer"} · ${formData.fromLocation || "—"} → ${formData.toLocation || "—"}`}
          sub={[formData.startDate ? shortSpan(formData.startDate, formData.endDate || null, todayInIndia()) : null, plate ? plateText(plate) : "No vehicle yet", driverName ?? "No driver yet"].filter(Boolean).join(" · ")}
          action={
            <Button type="button" variant="outline" size="sm" onClick={() => setShowDetails(true)}>
              Change
            </Button>
          }
        />
      )}
      {typeField}
      {detailsOpen && (
        <>
          {customerFields}
          {routeFields}
          {datesField}
        </>
      )}
      {(detailsOpen || !vehicleAtOpen || fieldErrors.vehicleId) && (
        <FormGrid>
          {vehicleField}
          {driverField}
        </FormGrid>
      )}
      <DeskTitle level={3}>What did you receive?</DeskTitle>
      <FormGrid>
        <FormField
          label={bookingId ? "Balance received now" : editsBooking ? "Received in total, with the advance" : "Received in total"}
          required
          htmlFor="amountReceived"
          error={fieldErrors.amountReceived}
          hint={
            bookingId
              ? quoted != null
                ? `Price ${formatCurrency(quoted)}${advanceReceived ? ` less ${formatCurrency(advanceReceived)} advance` : ", no advance"}`
                : advanceReceived
                  ? `${formatCurrency(advanceReceived)} advance is already counted`
                  : undefined
              : undefined
          }
        >
          <MoneyInput
            disabled={loading}
            id="amountReceived"
            placeholder="0"
            value={formData.amountReceived === "" ? null : Number(formData.amountReceived)}
            onValueChange={(n) => {
              setFormData((prev) => ({ ...prev, amountReceived: n === null ? "" : String(n) }));
              setFieldErrors((prev) => ({ ...prev, amountReceived: "" }));
            }}
            aria-invalid={!!fieldErrors.amountReceived || undefined}
          />
        </FormField>
      </FormGrid>
      {receivedInFull}
      {shortBy > 0 && (
        <Alert tone="warning">
          This is <Text as="strong">{formatCurrency(shortBy)}</Text> less than the price agreed. The trip closes with what you received.
        </Alert>
      )}
      <DeskTitle level={3}>What did it cost?</DeskTitle>
      <FormGrid columns={3}>{formData.costItems.map((item, index) => (isNamed(item) ? costField(item, index) : null))}</FormGrid>
      {formData.costItems.map((item, index) =>
        isNamed(item) ? null : (
          <OtherCost key={index}>
            <FormField label="Other cost" htmlFor={`cost-name-${index}`} error={fieldErrors[`costItem_${index}`]}>
              {(control) => (
                <Input {...control} disabled={loading} maxLength={100} placeholder="What was it for" value={item.label} onChange={(e) => updateCostItem(index, "label", e.target.value)} />
              )}
            </FormField>
            <FormField label="Amount" htmlFor={`cost-${index}`}>
              {(control) => (
                <MoneyInput
                  {...control}
                  disabled={loading}
                  placeholder="0"
                  value={item.amount === "" ? null : Number(item.amount)}
                  onValueChange={(n) => updateCostItem(index, "amount", n === null ? "" : String(n))}
                />
              )}
            </FormField>
            <RemoveCost type="button" variant="ghost" size="icon" icon={<XIcon size={16} />} hiddenLabel disabled={loading} onClick={() => removeCostItem(index)}>
              Remove {item.label.trim() || "cost"}
            </RemoveCost>
          </OtherCost>
        ),
      )}
      <AddCost type="button" variant="ghost" size="sm" icon={<PlusIcon size={16} />} disabled={loading} onClick={addCostItem}>
        Add another cost
      </AddCost>
      {detailsOpen && notesField}
      <FigureBar
        data-testid="trip-result"
        items={[
          { label: "Received", value: formatCurrency(totalReceived) },
          { label: "Costs", value: formatCurrency(totalCost) },
          figuresComplete
            ? { label: profit < 0 ? "Loss" : "Profit", value: formatCurrency(Math.abs(profit)), tone: profit < 0 ? "danger" : "success" }
            : { label: "Profit", value: "—" },
        ]}
      />
      <FormNotice problems={problems} error={submitError} onRetry={() => void handleSubmit()} retrying={loading} />
    </Stack>
  );

  return (
    <>
      <ModalHeader>
        <ModalTitle>
          {isMobile && bookingId && !isEdit ? "Close trip" : isMobile ? (editsBooking ? "Edit Completed Trip" : isEdit ? "Edit Trip" : unifiedTrip ? "Record a completed trip" : "New External Trip") : bookingId ? "Close this trip" : editsBooking ? "Correct a completed trip" : isEdit ? "Edit trip" : "Record a completed trip"}
        </ModalTitle>
        {isMobile && !bookingId && (
          <ModalDescription>
            {isEdit ? "Update trip details." : unifiedTrip ? "Record a trip that was completed without an advance booking." : "Record a new external trip."}
          </ModalDescription>
        )}
        {!isMobile && !bookingId && !isEdit && <ModalDescription>A trip that already happened and was never booked here</ModalDescription>}
      </ModalHeader>

      <ModalBody>
        {isMobile ? <Stack>
            <FormCard title="Trip" phoneOrder={1}>
              {vehicleField}
              {typeField}
            {/* A booking being completed already has its customer, route and dates:
                show them as a summary and open the fields only on request. */}
            {collapsible && !detailsOpen && (
              <Summary>
                <SummaryText>
                  <Text as="strong">{formData.customerName || "Customer"}</Text>
                  {" · "}
                  {formData.fromLocation || "—"} → {formData.toLocation || "—"}
                  {formData.startDate ? ` · ${formatDate(formData.startDate)}` : ""}
                  {formData.endDate ? ` – ${formatDate(formData.endDate)}` : ""}
                </SummaryText>
                <StyledButton type="button" variant="ghost" size="sm" onClick={() => setShowDetails(true)}>
                  Edit details
                </StyledButton>
              </Summary>
            )}
            {detailsOpen && (
              <>
                {customerFields}
                {routeFields}
                {datesField}
              </>
            )}
              {driverField}
              {detailsOpen && notesField}
            </FormCard>
            {costsBlock}
            {phoneMoney}
        </Stack> : deskForm}

        {/* ── Error Banner ── */}
        {isMobile && submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      {/* ── Footer ── */}
      <ModalFooter
        {...phoneTotals}
        // The sheet's × closes it on a phone, and leaves room for the profit.
        secondaryAction={isMobile ? undefined : { label: "Cancel" }}
        primaryAction={{ label: bookingId && !isEdit ? "Close trip" : isEdit ? (isMobile ? "Update Trip" : "Save changes") : isMobile && !unifiedTrip ? "Save Trip" : "Save trip", onClick: handleSubmit, icon: isMobile ? <SaveIcon size={16} /> : undefined, loading }}
      />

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

export const CompletedTripModal: React.FC<CompletedTripModalProps> = (
  props,
) => {
  return (
    <Modal open={props.isOpen} onOpenChange={(open) => !open && props.onClose()}>
      <StyledModalContent>
        {props.isOpen && (
          <CompletedTripForm
            mode={props.mode}
            record={props.record}
            editsBooking={props.saveTo === "booking"}
            onClose={props.onClose}
            onSuccess={props.onSuccess}
            vehicles={props.vehicles}
            bookingId={props.bookingId}
            prefill={props.prefill}
            unifiedTrip={props.unifiedTrip}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};
