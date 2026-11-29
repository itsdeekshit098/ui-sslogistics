"use client";

import React, { useState, useEffect, useCallback } from "react";
import { XIcon, Building2Icon, UserIcon, ArrowUpDownIcon } from "@ui/icons";
import type { ExternalTripsModalProps, ExternalTripPrefill } from "./externalTripsModal.types";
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
import type { Driver } from "@/components/driversPage/driversPage.types";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { Combobox } from "@ui/components/combobox";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { AddDriverModal } from "@/components/addDriverModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { vehicleLabel } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { todayInIndia } from "@/lib/dateOnly";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { StyledButton, StyledButton2, StyledButton3, StyledPlusIcon, StyledSpinner, StyledUserPlusIcon, Grid, Grid2, Grid3, Grid4, Row, Row2, Row3, Row4, Row5, Row6, Row7, Stack, Stack2, Stack3, StyledBox, StyledBox2, StyledBox3, StyledBox4, StyledBox5, StyledLabel, StyledModalContent, StyledSaveIcon, StyledText, StyledText2, StyledText3, StyledText4, StyledText5, StyledInput, StyledInput2, StyledTextarea, TripTypeIcon } from "./externalTripsModal.styled";

const PHONE_REGEX = /^[6-9]\d{9}$/;

// ─── Inner Form ───

const ExternalTripsForm: React.FC<{
  mode: "create" | "edit";
  record?: ExternalTripWithDetails;
  onClose: () => void;
  onSuccess: () => Promise<void>;
  vehicles: Vehicle[];
  bookingId?: number;
  prefill?: ExternalTripPrefill;
  unifiedTrip?: boolean;
}> = ({ mode, record, onClose, onSuccess, vehicles, bookingId, prefill, unifiedTrip }) => {
  const isEdit = mode === "edit";

  // ─── Drivers state ───
  const [driversList, setDriversList] = useState<Driver[]>([]);
  const [showAddDriver, setShowAddDriver] = useState(false);

  // ─── Form state ───
  const [formData, setFormData] = useState<ExternalTripFormData>(() => {
    if (isEdit && record) {
      return {
        vehicleId: String(record.vehicle_id),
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
        amountReceived:
          prefill.quotedAmount != null
            ? String(Math.max(prefill.quotedAmount - (prefill.advanceAmount ?? 0), 0))
            : base.amountReceived,
      };
    }
    return getDefaultExternalTripFormData();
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
  };

  // ─── Fetch drivers ───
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

  // ─── Close handler ───
  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  // ─── Driver add callback ───
  const handleDriverAdded = (newDriver: Driver) => {
    setDriversList((prev) => [...prev, newDriver]);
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
  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!formData.vehicleId) {
      errors.vehicleId = "Vehicle is required";
    }

    if (!formData.tripType) {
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

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const costItems = formData.costItems
        .filter((item) => item.label.trim() && item.amount.trim())
        .map((item) => ({
          label: item.label.trim(),
          amount: Number(item.amount),
        }));

      let response: Response;

      if (isEdit && record) {
        response = await fetch("/api/external-trips", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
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
          }),
        });
      } else {
        response = await fetch(
          bookingId || unifiedTrip
            ? "/api/trip-bookings/complete"
            : "/api/external-trips",
          {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vehicle_id: parseInt(formData.vehicleId),
            trip_type: formData.tripType,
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
          }),
          },
        );
      }

      const data = await response.json();

      if (response.ok) {
        await onSuccess();
        setLoading(false);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to save trip");
        setLoading(false);
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Network error");
      setLoading(false);
    }
  };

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

  return (
    <>
      <ModalHeader>
        <ModalTitle>
          {isEdit ? "Edit Trip" : bookingId ? "Complete Trip Booking" : unifiedTrip ? "Record Completed Trip" : "New External Trip"}
        </ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update trip details."
            : bookingId
              ? "Enter the actual costs to record this trip and mark the booking completed."
              : unifiedTrip
                ? "Record a trip that was completed without an advance booking."
              : "Record a new external trip."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        {bookingId && (prefill?.quotedAmount != null || prefill?.advanceAmount) && (
          <Row>
            {prefill?.quotedAmount != null && (
              <>Quoted: ₹{Number(prefill.quotedAmount).toLocaleString("en-IN")}</>
            )}
            {prefill?.quotedAmount != null && prefill?.advanceAmount ? " · " : ""}
            {!!prefill?.advanceAmount && (
              <>Advance received: ₹{Number(prefill.advanceAmount).toLocaleString("en-IN")}</>
            )}
          </Row>
        )}
        <Stack>
            {/* ── Vehicle ── */}
            <Stack2>
              <StyledLabel>
                Vehicle
                <StyledText>*</StyledText>
              </StyledLabel>
              {isEdit && selectedVehicle ? (
                <Row>
                  {selectedVehicle.vehicle_number} — {selectedVehicle.company}{" "}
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
                  getOptionLabel={(v) =>
                    vehicleLabel(v)
                  }
                  getOptionKeywords={(v) => [
                    v.vehicle_number,
                    v.company,
                    v.model,
                  ]}
                  placeholder="Search vehicles..."
                  emptyMessage="No vehicles found."
                  invalid={Boolean(fieldErrors.vehicleId)}
                />
              )}
              {fieldErrors.vehicleId && (
                <StyledText2>{fieldErrors.vehicleId}</StyledText2>
              )}
            </Stack2>

            {/* ── Trip Type ── */}
            <Stack2>
              <StyledLabel>
                Trip Type
                <StyledText>*</StyledText>
              </StyledLabel>
              {isEdit ? (
                <Row>
                  {formData.tripType
                    ? TRIP_TYPE_LABELS[formData.tripType]
                    : "—"}
                </Row>
              ) : (
                <Grid>
                  {(
                    Object.entries(TRIP_TYPE_LABELS) as [TripType, string][]
                  ).map(([key, label]) => {
                    const selected = formData.tripType === key;
                    const Icon = key === "company_oncall" ? Building2Icon : UserIcon;
                    return (
                      <Row2
                        key={key}
                        $selected={Boolean(selected)}
                        onClick={() => {
                          setFormData((prev) => ({
                            ...prev,
                            tripType: key,
                          }));
                          setFieldErrors((prev) => ({
                            ...prev,
                            tripType: "",
                          }));
                        }}
                      >
                        <Box>
                          <TripTypeIcon as={Icon} size={20} />
                          <StyledText3>{label}</StyledText3>
                        </Box>
                      </Row2>
                    );
                  })}
                </Grid>
              )}
              {fieldErrors.tripType && (
                <StyledText2>{fieldErrors.tripType}</StyledText2>
              )}
            </Stack2>

            {/* ── Customer ── */}
            <Grid2>
              <Stack2>
                <Label htmlFor="customerName">Customer Name</Label>
                <Input disabled={loading}
                  id="customerName"
                  placeholder="Company or person name"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      customerName: e.target.value,
                    }))
                  }
                />
              </Stack2>
              <Stack2>
                <Label htmlFor="customerPhone">Customer Phone</Label>
                <StyledInput disabled={loading}
                  id="customerPhone"
                  placeholder="10-digit mobile"
                  value={formData.customerPhone}
                  onChange={(e) => {
                    setFormData((prev) => ({
                      ...prev,
                      customerPhone: e.target.value,
                    }));
                    setFieldErrors((prev) => ({
                      ...prev,
                      customerPhone: "",
                    }));
                  }}
                  $fieldErrorsCustomerPhone={Boolean(fieldErrors[("customerPhone")])}
                />
                {fieldErrors.customerPhone && (
                  <StyledText2>
                    {fieldErrors.customerPhone}
                  </StyledText2>
                )}
              </Stack2>
            </Grid2>

            {/* ── Route ── */}
            <Stack3>
              <Stack2>
                <Label htmlFor="fromLocation">From Location</Label>
                <Input
                  disabled={loading}
                  id="fromLocation"
                  placeholder="Origin"
                  value={formData.fromLocation}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      fromLocation: e.target.value,
                    }))
                  }
                />
              </Stack2>
              <Row3>
                <Row4
                  type="button"
                  onClick={swapLocations}
                  disabled={loading}
                  title="Swap From/To"
                  aria-label="Swap From and To locations"
                >
                  <ArrowUpDownIcon size={14} />
                </Row4>
              </Row3>
              <Stack2>
                <Label htmlFor="toLocation">To Location</Label>
                <Input
                  disabled={loading}
                  id="toLocation"
                  placeholder="Destination"
                  value={formData.toLocation}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      toLocation: e.target.value,
                    }))
                  }
                />
              </Stack2>
            </Stack3>

            {/* ── Dates ── */}
            <Grid2>
              <Stack2>
                <Label htmlFor="startDate">Start Date</Label>
                <DatePicker
 disabled={loading}
 id="startDate"
 today={todayInIndia()}
 value={formData.startDate || null}
 onValueChange={(value) => setFormData((prev) => ({
                      ...prev,
                      startDate: (value ?? ""),
                    }))}
/>
              </Stack2>
              <Stack2>
                <Label htmlFor="endDate">End Date</Label>
                <DatePicker
 disabled={loading}
 id="endDate"
 today={todayInIndia()}
 value={formData.endDate || null}
 onValueChange={(value) => {
                    setFormData((prev) => ({
                      ...prev,
                      endDate: (value ?? ""),
                    }));
                    setFieldErrors((prev) => ({ ...prev, endDate: "" }));
                  }}
 invalid={!!fieldErrors.endDate}
/>
                {fieldErrors.endDate && (
                  <StyledText2>{fieldErrors.endDate}</StyledText2>
                )}
              </Stack2>
            </Grid2>

            {/* ── Driver ── */}
            <Stack2>
              <StyledLabel>Driver</StyledLabel>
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

            {/* ── Notes ── */}
            <Stack2>
              <Label htmlFor="notes">Notes</Label>
              <StyledTextarea disabled={loading}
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
                $fieldErrorsNotes={Boolean(fieldErrors[("notes")])}
              />
              <Row5>
                {fieldErrors.notes && (
                  <StyledText2>{fieldErrors.notes}</StyledText2>
                )}
                <StyledText4
                  $notesNOTESMAXLENGTH={Boolean(formData.notes.length > NOTES_MAX_LENGTH * 0.9)}
                >
                  {formData.notes.length}/{NOTES_MAX_LENGTH}
                </StyledText4>
              </Row5>
            </Stack2>

            {bookingId && (
              <Stack2>
                <StyledLabel>Advance Received (₹)</StyledLabel>
                <Row>
                  ₹{advanceReceived.toLocaleString("en-IN")}
                </Row>
              </Stack2>
            )}

            {/* ── Receipt ── */}
            <Stack2>
              <StyledLabel>
                {bookingId ? "Balance Received Now (₹)" : "Amount Received (₹)"}
                <StyledText>*</StyledText>
              </StyledLabel>
              <MoneyInput
 disabled={loading}
 id="amountReceived"
 placeholder={bookingId ? "Balance collected now" : "Amount received from customer"}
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
              {fieldErrors.amountReceived && (
                <StyledText2>
                  {fieldErrors.amountReceived}
                </StyledText2>
              )}
            </Stack2>

            {bookingId && (
              <Grid3>
                <Box>
                  <Text>Total Received for Trip</Text>
                  <Text as="strong">₹{totalReceived.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</Text>
                </Box>
                <Box>
                  <Text>Profit</Text>
                  <StyledText5 forwardedAs="strong" $profit={Boolean(profit >= 0)}>
                    {profit >= 0 ? "+" : "-"}₹{Math.abs(profit).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </StyledText5>
                </Box>
              </Grid3>
            )}

            {/* ── Cost Items ── */}
            <StyledBox>
              <StyledBox2>Cost Breakdown</StyledBox2>

              {formData.costItems.map((item, index) => (
                <Grid4 key={index}>
                  {item.isPreset ? (
                    <Row6>
                      {item.label}
                      <StyledText>*</StyledText>
                    </Row6>
                  ) : (
                    <StyledInput2 disabled={loading}
                      placeholder="Label (e.g. Toll)"
                      value={item.label}
                      onChange={(e) =>
                        updateCostItem(index, "label", e.target.value)
                      }
                      $costItemIndex={Boolean(fieldErrors[(`costItem_${index}`)])}
                    />
                  )}
                  <MoneyInput
 disabled={loading}
 placeholder="₹ Amount"
 value={item.amount === "" || item.amount === undefined ? null : Number(item.amount)}
 onValueChange={(n) => updateCostItem(index, "amount", (n === null ? "" : String(n)))}
 aria-invalid={!!fieldErrors[`costItem_${index}`] || undefined}
/>
                  {item.isPreset ? (
                    <StyledBox3 />
                  ) : (
                    <StyledButton2
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCostItem(index)}
                    >
                      <XIcon size={16} />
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
              >
                <StyledPlusIcon size={14} />
                Add Cost Item
              </StyledButton3>

              <Row7>
                <Text>Total</Text>
                <Text>₹{runningTotal.toLocaleString("en-IN")}</Text>
              </Row7>
            </StyledBox>
        </Stack>

        {/* ── Error Banner ── */}
        {submitError && (
          <StyledBox5>
            {submitError}
          </StyledBox5>
        )}
      </ModalBody>

      {/* ── Footer ── */}
      <ModalFooter>
        <Button variant="outline" onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <StyledSpinner size="sm" />
          ) : (
            <StyledSaveIcon
              size={16}
            />
          )}
          {isEdit ? "Update Trip" : unifiedTrip ? "Record Completed Trip" : "Save Trip"}
        </Button>
      </ModalFooter>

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

export const ExternalTripsModal: React.FC<ExternalTripsModalProps> = (
  props,
) => {
  return (
    <Modal open={props.isOpen} onOpenChange={(open) => !open && props.onClose()}>
      <StyledModalContent>
        {props.isOpen && (
          <ExternalTripsForm
            mode={props.mode}
            record={props.record}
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
