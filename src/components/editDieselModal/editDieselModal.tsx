"use client";

import { formatAmount } from "@/lib/format";
import { driversList as storedDrivers } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { Alert } from "@ui/components/alert";
import { useOptionalToast } from "@ui/components/toast";
import { FormField, WideSlot } from "@ui/components/formField";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { FormNotice } from "@ui/patterns/formNotice";
import { FigureBar } from "@ui/patterns/recordParts";
import { plateText } from "@ui/utils/spacedPlate";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { EditDieselModalProps } from "./editDieselModal.types";
import { SaveIcon, UserPlusIcon } from "@ui/icons";
import { Combobox } from "@ui/components/combobox";
import { Input } from "@ui/components/input";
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
import type { PaymentMethod } from "@/app/admin/diesel-records/dieselRecords.types";
import { Paragraph } from "@ui/components/text";
import { Box2, Box3, Box5, Box7, Grid, Row, StyledModalContent, StyledModalDescription, Text2, Text4 } from "./editDieselModal.styled";

const EditDieselForm: React.FC<{
  record: NonNullable<EditDieselModalProps["record"]>;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}> = ({ record, onClose, onSuccess }) => {
  const { toast } = useOptionalToast();
  const [formData, setFormData] = useState({
    driverName: record.driver_name,
    fuelLitres: record.fuel_litres.toString(),
    pricePerL: record.price_per_l ? record.price_per_l.toString() : "",
    station: record.station || "",
    paymentMethod: (record.payment_method || "") as PaymentMethod | "",
    receiptNumber: record.receipt_number || "",
    notes: record.notes || "",
  });
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  // Drivers for the name picker. A failed load just leaves it empty: the name can still be typed.
  // Every driver, inactive included, from the store; the picker filters what it offers.
  const driverList = useStoredList(storedDrivers);
  const driversList = driverList.list;
  const [showAddDriver, setShowAddDriver] = useState(false);

  const handleDriverAdded = (newDriver: Driver) => {
    setFormData((prev) => ({ ...prev, driverName: newDriver.name }));
    setShowAddDriver(false);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setSubmitError(null);
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
  };

  const isMobile = useIsMobile();
  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!formData.driverName.trim())
      errors.driverName = isMobile ? "Driver name is required" : "Choose the driver";
    if (!formData.fuelLitres) errors.fuelLitres = isMobile ? "Fuel is required" : "Enter the litres";
    else if (parseFloat(formData.fuelLitres) <= 0)
      errors.fuelLitres = isMobile ? "Must be > 0" : "Enter more than 0";
    if (formData.pricePerL && parseFloat(formData.pricePerL) < 0)
      errors.pricePerL = isMobile ? "Must be ≥ 0" : "Enter 0 or more";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError(isMobile ? "Please fix the validation errors below." : null);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const payload = {
      id: record.id,
      driver_name: formData.driverName.trim(),
      fuel_litres: parseFloat(formData.fuelLitres),
      price_per_l: formData.pricePerL ? parseFloat(formData.pricePerL) : 0,
      station: formData.station.trim() || null,
      payment_method: formData.paymentMethod || null,
      receipt_number: formData.receiptNumber.trim() || null,
      notes: formData.notes.trim() || null,
    };

    const result = await callApi("/api/diesel-records", {
      method: "PUT",
      body: payload,
      fallbackError: "Failed to update record",
    });
    if (result.ok) {
      toast({ title: "Diesel record updated", tone: "success" });
      await onSuccess();
      setLoading(false);
      onClose();
    } else {
      setSubmitError(result.error);
      setLoading(false);
    }
  };

  const computedAmount =
    formData.fuelLitres && formData.pricePerL
      ? (
          parseFloat(formData.fuelLitres) * parseFloat(formData.pricePerL)
        ).toFixed(2)
      : null;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>{isMobile ? "Edit Diesel Entry" : "Edit diesel"}</ModalTitle>
        <StyledModalDescription>
          {isMobile
            ? "Update editable fields for this record."
            : `${plateText(record.vehicles?.vehicle_number ?? "")} · ${formatDate(record.fill_date)} · ${Number(record.current_odo).toLocaleString("en-IN")} km`}
        </StyledModalDescription>
      </ModalHeader>
      <ModalBody>
        <Box2>
        {/* Read-only info */}
        {!isMobile && (
          <Alert tone="info">
            The vehicle, date and odometer reading stay fixed, because mileage is worked out from them. If one is wrong, delete this fill and add it again.
          </Alert>
        )}
        {isMobile && <Box3>
          <Paragraph>
            <Text2>Vehicle:</Text2>{" "}
            {record.vehicles?.vehicle_number || `#${record.vehicle_id}`}
          </Paragraph>
          <Paragraph>
            <Text2>Date:</Text2>{" "}
            {formatDate(record.fill_date)}
            {" · "}
            <Text2>Fill:</Text2>{" "}
            {record.fill_type === "full" ? "Full" : "Partial"}
            {" · "}
            <Text2>Odo:</Text2>{" "}
            {record.current_odo} km
          </Paragraph>
        </Box3>}

        {/* Error */}
        {isMobile && submitError && (
          <Alert tone="danger" scrollIntoView>
            {submitError}
          </Alert>
        )}

        {/* Editable Fields */}
        <Box5>
          {/* Driver */}
          <FormField wideAt={1} wideSpan={6} wideLabel="Driver" label="Driver Name" required htmlFor="driverName" error={fieldErrors.driverName}>
            <Combobox disabled={loading}
              id="driverName"
              data-testid="components-editDieselModal-editDieselModal-driver-typeahead"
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
                [d.phone, d.place].filter(Boolean).join(" \u00b7 ") || undefined
              }
              getOptionKeywords={(d) => [d.name, d.phone || "", d.place || ""]}
              placeholder={isMobile ? "Search drivers..." : "Choose a driver"}
              loading={driverList.loading}
              loadingMessage="Loading drivers…"
              emptyMessage={listEmptyMessage(driverList.error, "No drivers found.")}
              invalid={Boolean(fieldErrors.driverName)}
              footer={
                <Row
                  variant="ghost"
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                  }}
                  onClick={() => setShowAddDriver(true)}
                >
                  <UserPlusIcon size={14} />
                  {isMobile ? "Add New Driver" : "Add a driver"}
                </Row>
              }
            />
          </FormField>

          {/* Fuel & Price */}
          <Grid>
            <FormField wideAt={2} wideSpan={3} wideLabel="Litres" label="Fuel Added (Litres)" required htmlFor="fuelLitres" error={fieldErrors.fuelLitres}>
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-editDieselModal-editDieselModal-input-2"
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
            <FormField wideAt={3} wideSpan={3} wideLabel="Price per litre" label="Price per L (₹)" htmlFor="pricePerL" error={fieldErrors.pricePerL}>
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-editDieselModal-editDieselModal-input-3"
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
          {!isMobile && (
            <WideSlot at={4}>
              <FigureBar items={[{ label: "Total paid", value: formatAmount(computedAmount ?? 0) }]} />
            </WideSlot>
          )}
          {isMobile && computedAmount && (
            <Box7>
              Amount: <Text4>{formatAmount(computedAmount)}</Text4>
            </Box7>
          )}

          {/* Station */}
          <FormField wideAt={5} wideSpan={2} wideLabel="Fuel station" optional label="Fuel Station" htmlFor="station">
            {(control) => (
              <Input {...control} disabled={loading}
                data-testid="components-editDieselModal-editDieselModal-input-4"
                placeholder={isMobile ? "Station Name / Location" : "Name or place"}
                value={formData.station}
                onChange={handleChange}
              />
            )}
          </FormField>

          {/* Payment & Receipt */}
          <Grid>
            <FormField wideAt={6} wideSpan={2} wideLabel="Paid by" optional label="Payment Method">
              {(control) => (
                <Select disabled={loading}
                  data-testid="components-editDieselModal-editDieselModal-select-1"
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
            <FormField wideAt={7} wideSpan={2} wideLabel="Receipt number" optional label="Receipt Number" htmlFor="receiptNumber">
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-editDieselModal-editDieselModal-input-5"
                  placeholder={isMobile ? "Receipt / Bill No." : undefined}
                  value={formData.receiptNumber}
                  onChange={handleChange}
                />
              )}
            </FormField>
          </Grid>

          {/* Notes */}
          <FormField wideAt={8} wideSpan={6} optional label="Notes" htmlFor="notes">
            {(control) => (
              <Textarea {...control} disabled={loading}
                placeholder={isMobile ? "Any additional notes..." : undefined}
                value={formData.notes}
                onChange={handleChange}
                rows={2}
              />
            )}
          </FormField>
        </Box5>

        {!isMobile && <FormNotice problems={Object.values(fieldErrors).filter(Boolean).length} error={submitError} onRetry={handleSubmit} retrying={loading} />}
        </Box2>
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel", "data-testid": "components-editDieselModal-editDieselModal-button-1" }}
        primaryAction={{
          label: isMobile ? (loading ? "Updating..." : "Update Record") : loading ? "Saving…" : "Save changes",
          onClick: handleSubmit,
          icon: <SaveIcon size={16} />,
          loading,
          "data-testid": "components-editDieselModal-editDieselModal-button-2",
        }}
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

const EditDieselModal: React.FC<EditDieselModalProps> = ({
  record,
  onClose,
  onSuccess,
}) => {
  return (
    <Modal open={!!record} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent className="scrollbar-custom">
        {record && (
          <EditDieselForm
            record={record}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default EditDieselModal;
