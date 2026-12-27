"use client";

import { formatAmount } from "@/lib/format";
import { driversList as storedDrivers } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useVehicleEmptyMessage } from "@/hooks/useVehicles";
import { Alert } from "@ui/components/alert";
import { useOptionalToast } from "@ui/components/toast";
import { FormField, WideSlot } from "@ui/components/formField";
import { SegmentedControl } from "@ui/components/segmentedControl";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBar } from "@ui/patterns/recordParts";
import { lastFillHint, odometerNotice, useLastFill } from "./createDieselModal.utils";
import { FormCard } from "@ui/components/formCard";
import React, { useState, useMemo } from "react";
import { callApi } from "@/lib/callApi";
import { CreateDieselModalProps } from "./createDieselModal.types";
import { SaveIcon, UserPlusIcon } from "@ui/icons";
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
import { Modal, ModalHeader, ModalTitle, ModalBody, ModalFooter } from "@ui/components/modal";
import { AddDriverModal } from "@/components/addDriverModal";
import type { Driver } from "@/components/driversPage/driversPage.types";
import type {
  FillType,
  PaymentMethod,
} from "@/app/admin/diesel-records/dieselRecords.types";
import { useAuth } from "@/context/AuthContext";
import { canEdit } from "@/lib/routePermissions";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { Box2, Box3, Box4, Box5, Box6, Grid, Row, Row2, StyledAlertTriangleIcon, StyledModalContent, StyledModalDescription, Text2, Text3 } from "./createDieselModal.styled";
import { todayInIndia } from "@/lib/dateOnly";
import { DatePicker } from "@ui/components/datePicker";
import { useIsMobile } from "@ui/hooks/useIsMobile";

const getDefaultFormData = () => ({
  date: todayInIndia(),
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
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const isMobile = useIsMobile();
  // Only the office adds drivers; the server refuses anyone else.
  const { userRole } = useAuth();
  const canAddDriver = canEdit(userRole);
  const { toast } = useOptionalToast();
  const [formData, setFormData] = useState(() => ({
    ...getDefaultFormData(),
    vehicleId: defaultVehicleId ?? "",
  }));
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Drivers for the name picker. A failed load just leaves it empty: the name can still be typed.
  // Every driver, inactive included, from the store; the picker filters what it offers.
  const driverList = useStoredList(storedDrivers);
  const driversList = driverList.list;
  // A driver's fill is always their own (the server sees to it), so they get no
  // picker: the list holds only them, or nobody when their login isn't linked.
  const isDriver = userRole === "driver";
  const ownName = isDriver ? (driversList[0]?.name ?? "") : null;
  const driverName = ownName ?? formData.driverName;
  const notLinked = isDriver && !driverList.loading && !driverList.error && driversList.length === 0;
  const [showAddDriver, setShowAddDriver] = useState(false);

  const handleDriverAdded = (newDriver: Driver) => {
    setFormData((prev) => ({ ...prev, driverName: newDriver.name }));
    setShowAddDriver(false);
  };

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
    const say = (phone: string, desktop: string) => (isMobile ? phone : desktop);
    if (!formData.date) errors.date = say("Date is required", "Choose the date");
    if (!formData.time) errors.time = say("Time is required", "Enter the time");
    if (!formData.vehicleId) errors.vehicleId = say("Vehicle is required", "Choose the vehicle");
    if (!driverName.trim())
      errors.driverName = isDriver ? "Your name hasn’t loaded yet. Close this and try again." : say("Driver name is required", "Choose the driver");
    if (!formData.currentOdo) errors.currentOdo = say("Odometer is required", "Enter the odometer reading");
    else if (parseFloat(formData.currentOdo) < 0)
      errors.currentOdo = say("Must be ≥ 0", "Enter 0 or more");
    if (!formData.fuelLitres) errors.fuelLitres = say("Fuel is required", "Enter the litres");
    else if (parseFloat(formData.fuelLitres) <= 0)
      errors.fuelLitres = say("Must be > 0", "Enter more than 0");
    if (formData.pricePerL && parseFloat(formData.pricePerL) < 0)
      errors.pricePerL = say("Must be ≥ 0", "Enter 0 or more");

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError(isMobile ? "Please fix the validation errors above." : null);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const fillDate = new Date(
      `${formData.date}T${formData.time}:00`,
    ).toISOString();

    const payload = {
      vehicle_id: parseInt(formData.vehicleId),
      driver_name: driverName,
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

    const result = await callApi("/api/diesel-records", {
      method: "POST",
      body: payload,
      fallbackError: "Failed to save record",
    });
    if (result.ok) {
      toast({ title: "Diesel record added", tone: "success" });
      await onSuccess();
      setLoading(false);
      onClose();
    } else {
      setSubmitError(result.error);
      setLoading(false);
    }
  };

  const lastFill = useLastFill(isMobile ? "" : formData.vehicleId);
  const odometer = odometerNotice(formData.currentOdo, lastFill);
  const problems = Object.values(fieldErrors).filter(Boolean).length;

  const computedAmount =
    formData.fuelLitres && formData.pricePerL
      ? (
          parseFloat(formData.fuelLitres) * parseFloat(formData.pricePerL)
        ).toFixed(2)
      : null;

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? "Add diesel fill" : "Add diesel"}</ModalTitle>
        {isMobile && <StyledModalDescription>Record fuel consumption for a vehicle.</StyledModalDescription>}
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

        {notLinked && (
          <Alert tone="warning">Your login isn’t linked to you yet, so a fill can’t be saved. Ask the office to link it.</Alert>
        )}

        {/* Form Fields */}
        <Box4>
          {/* Phones draw the form as cards; on desktop FormCard adds nothing. */}
          <FormCard title="When" phoneOrder={2}>
          {/* Date & Time */}
          <Grid>
            <FormField wideAt={3} wideSpan={3} label="Date" required htmlFor="date" error={fieldErrors.date}>
              {(control) => (
                <DatePicker {...control} disabled={loading}
                  data-testid="components-createDieselModal-createDieselModal-input-1"
                  today={todayInIndia()}
                  max={todayInIndia()}
                  value={formData.date || null}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, date: value ?? "" }));
                    setSubmitError(null);
                    setFieldErrors((prev) => ({ ...prev, date: "" }));
                  }}
                  invalid={Boolean(fieldErrors.date)}
                />
              )}
            </FormField>
            <FormField wideAt={4} wideSpan={3} label="Time" required htmlFor="time" error={fieldErrors.time}>
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-createDieselModal-createDieselModal-input-2"
                  type="time"
                  value={formData.time}
                  onChange={handleChange}
                />
              )}
            </FormField>
          </Grid>
          </FormCard>

          <FormCard title="Vehicle and driver" phoneOrder={1}>
          {/* Vehicle */}
          <FormField wideAt={1} wideSpan={3} label="Vehicle" required htmlFor="vehicleId" error={fieldErrors.vehicleId} hint={selectedVehicle && !isMobile ? [selectedVehicle.tank_capacity && `Tank holds ${selectedVehicle.tank_capacity} L`, selectedVehicle.expected_kml && `usually ${selectedVehicle.expected_kml} km/L`].filter(Boolean).join(" · ") || undefined : selectedVehicle ? <>Tank: {selectedVehicle.tank_capacity ?? "—"}L · Exp Km/L:{" "}{selectedVehicle.expected_kml ?? "—"}</> : undefined}>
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
              getOptionLabel={labelVehicle}
              getOptionKeywords={vehicleKeywords}
              placeholder={isMobile ? "Search vehicle..." : "Choose a vehicle"}
              emptyMessage={vehicleEmptyMessage}
              invalid={Boolean(fieldErrors.vehicleId)}
            />
          </FormField>

          {/* Driver */}
          {isDriver ? (
            <FormField wideAt={2} wideSpan={3} label="Driver" htmlFor="driverName" error={fieldErrors.driverName}>
              {(control) => <Input {...control} readOnly disabled value={driverName} loading={driverList.loading} data-testid="diesel-own-name" />}
            </FormField>
          ) : (
          <FormField wideAt={2} wideSpan={3} wideLabel="Driver" label="Driver Name" required htmlFor="driverName" error={fieldErrors.driverName}>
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
              placeholder={isMobile ? "Search drivers..." : "Choose a driver"}
              loading={driverList.loading}
              loadingMessage="Loading drivers…"
              emptyMessage={listEmptyMessage(driverList.error, "No drivers found.")}
              invalid={Boolean(fieldErrors.driverName)}
              footer={canAddDriver ? (
                <Row2
                  variant="ghost"
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  onClick={() => setShowAddDriver(true)}
                >
                  <UserPlusIcon size={14} />
                  {isMobile ? "Add New Driver" : "Add a driver"}
                </Row2>
              ) : undefined}
            />
          </FormField>
          )}

          </FormCard>

          <FormCard title="Fill" phoneOrder={3}>
          {/* Fill Type & Odometer */}
          <Grid>
            {isMobile ? (
              <Box5>
                <Label>
                  Fill Type <Text2>*</Text2>
                </Label>
                {/* A choice in a phone form is a picker, not a pair of buttons. */}
                <Select
                  value={formData.fillType}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, fillType: v as FillType }))}
                  disabled={loading}
                >
                  <SelectTrigger aria-label="Fill type" data-testid="diesel-fill-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full">Full tank</SelectItem>
                    <SelectItem value="partial">Part fill</SelectItem>
                  </SelectContent>
                </Select>
              </Box5>
            ) : (
              <FormField label="How was it filled?" required wideAt={5} wideSpan={6}>
                <SegmentedControl
                  fullWidth
                  aria-label="How was it filled?"
                  idPrefix="diesel-fill"
                  disabled={loading}
                  items={[
                    { key: "full", label: "Full tank" },
                    { key: "partial", label: "Part tank" },
                  ]}
                  value={formData.fillType}
                  onValueChange={(v) => setFormData((prev) => ({ ...prev, fillType: v as FillType }))}
                />
              </FormField>
            )}
            <FormField wideAt={6} wideSpan={2} wideLabel="Odometer now" label="Current Odometer (km)" required htmlFor="currentOdo" error={fieldErrors.currentOdo} hint={isMobile ? undefined : lastFillHint(lastFill)}>
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-createDieselModal-createDieselModal-input-4"
                  type="number"
                  placeholder="0"
                  min="0"
                  value={formData.currentOdo}
                  onChange={handleChange}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              )}
            </FormField>
          </Grid>

          {/* Fuel & Price */}
          <Grid>
            <FormField wideAt={7} wideSpan={2} wideLabel="Litres" label="Fuel Added (Litres)" required htmlFor="fuelLitres" error={fieldErrors.fuelLitres}>
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-createDieselModal-createDieselModal-input-5"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  value={formData.fuelLitres}
                  onChange={handleChange}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              )}
            </FormField>
            <FormField wideAt={8} wideSpan={2} wideLabel="Price per litre" label="Price per L (₹)" htmlFor="pricePerL" error={fieldErrors.pricePerL}>
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-createDieselModal-createDieselModal-input-6"
                  type="number"
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  value={formData.pricePerL}
                  onChange={handleChange}
                  onWheel={(e) => e.currentTarget.blur()}
                />
              )}
            </FormField>
          </Grid>

          {/* Computed Amount */}
          {!isMobile && odometer && (
            <WideSlot at={9}>
              <Alert tone={odometer.tone} verticalAlign="middle">
                {odometer.text}
              </Alert>
            </WideSlot>
          )}
          {!isMobile && (
            <WideSlot at={10}>
              <FigureBar items={[{ label: "Total paid", value: formatAmount(computedAmount ?? 0) }]} data-testid="diesel-total" />
            </WideSlot>
          )}
          {isMobile && computedAmount && (
            <Box6>
              Amount: <Text3>{formatAmount(computedAmount)}</Text3>
            </Box6>
          )}

          </FormCard>

          <FormCard title="More details" description="Optional" phoneOrder={4}>
          {/* Station */}
          <FormField wideAt={11} wideSpan={2} wideLabel="Fuel station" optional label="Fuel Station" htmlFor="station">
            {(control) => (
              <Input {...control} disabled={loading}
                data-testid="components-createDieselModal-createDieselModal-input-7"
                placeholder={isMobile ? "Station Name / Location" : "Name or place"}
                value={formData.station}
                onChange={handleChange}
              />
            )}
          </FormField>

          {/* Payment & Receipt */}
          <Grid>
            <FormField wideAt={12} wideSpan={2} wideLabel="Paid by" optional label="Payment Method">
              {(control) => (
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
                  <SelectTrigger {...control}>
                    <SelectValue placeholder={isMobile ? "Select Payment" : "Choose"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Fleet">{isMobile ? "Fleet Card" : "Fleet card"}</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </FormField>
            <FormField wideAt={13} wideSpan={2} wideLabel="Receipt number" optional label="Receipt Number" htmlFor="receiptNumber">
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-createDieselModal-createDieselModal-input-8"
                  placeholder={isMobile ? "Receipt / Bill No." : undefined}
                  value={formData.receiptNumber}
                  onChange={handleChange}
                />
              )}
            </FormField>
          </Grid>

          {/* Notes */}
          <FormField wideAt={14} wideSpan={6} optional label="Notes" htmlFor="notes">
            {(control) => (
              <Textarea {...control} disabled={loading}
                placeholder={isMobile ? "Any additional notes..." : undefined}
                value={formData.notes}
                onChange={handleChange}
                rows={2}
              />
            )}
          </FormField>
          </FormCard>
        </Box4>

        {/* Footer */}
        {!isMobile && <FormNotice problems={problems} error={submitError} onRetry={handleSubmit} retrying={loading} />}
        {isMobile && submitError && (
          <Alert tone="danger" scrollIntoView>
            {submitError}
          </Alert>
        )}
        </Box2>
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel", "data-testid": "components-createDieselModal-createDieselModal-button-3" }}
        primaryAction={{
          label: loading ? (isMobile ? "Saving..." : "Saving…") : isMobile ? "Save fill" : "Save diesel",
          onClick: handleSubmit,
          icon: <SaveIcon size={16} />,
          loading,
          disabled: notLinked,
          "data-testid": "components-createDieselModal-createDieselModal-button-4",
        }}
      />

      {/* ── Stacked Add Driver Modal ── */}
      {canAddDriver && (
        <AddDriverModal
          isOpen={showAddDriver}
          onClose={() => setShowAddDriver(false)}
          onSuccess={handleDriverAdded}
          mode="nested"
        />
      )}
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
