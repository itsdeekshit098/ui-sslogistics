"use client";

import { formatAmount } from "@/lib/format";
import { driversList as storedDrivers } from "@/store/lists";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { Alert } from "@ui/components/alert";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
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

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!formData.driverName.trim())
      errors.driverName = "Driver name is required";
    if (!formData.fuelLitres) errors.fuelLitres = "Fuel is required";
    else if (parseFloat(formData.fuelLitres) <= 0)
      errors.fuelLitres = "Must be > 0";
    if (formData.pricePerL && parseFloat(formData.pricePerL) < 0)
      errors.pricePerL = "Must be ≥ 0";

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please fix the validation errors below.");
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
        <ModalTitle>Edit Diesel Entry</ModalTitle>
        <StyledModalDescription>
          Update editable fields for this record.
        </StyledModalDescription>
      </ModalHeader>
      <ModalBody>
        <Box2>
        {/* Read-only info */}
        <Box3>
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
        </Box3>

        {/* Error */}
        {submitError && (
          <Alert tone="danger" scrollIntoView>
            {submitError}
          </Alert>
        )}

        {/* Editable Fields */}
        <Box5>
          {/* Driver */}
          <FormField label="Driver Name" required htmlFor="driverName" error={fieldErrors.driverName}>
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
              placeholder="Search drivers..."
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
                  Add New Driver
                </Row>
              }
            />
          </FormField>

          {/* Fuel & Price */}
          <Grid>
            <FormField label="Fuel Added (Litres)" required htmlFor="fuelLitres" error={fieldErrors.fuelLitres}>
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
            <FormField label="Price per L (₹)" htmlFor="pricePerL" error={fieldErrors.pricePerL}>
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
          {computedAmount && (
            <Box7>
              Amount: <Text4>{formatAmount(computedAmount)}</Text4>
            </Box7>
          )}

          {/* Station */}
          <FormField label="Fuel Station" htmlFor="station">
            {(control) => (
              <Input {...control} disabled={loading}
                data-testid="components-editDieselModal-editDieselModal-input-4"
                placeholder="Station Name / Location"
                value={formData.station}
                onChange={handleChange}
              />
            )}
          </FormField>

          {/* Payment & Receipt */}
          <Grid>
            <FormField label="Payment Method">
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
                    <SelectValue placeholder="Select Payment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cash">Cash</SelectItem>
                    <SelectItem value="Card">Card</SelectItem>
                    <SelectItem value="UPI">UPI</SelectItem>
                    <SelectItem value="Fleet">Fleet Card</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </FormField>
            <FormField label="Receipt Number" htmlFor="receiptNumber">
              {(control) => (
                <Input {...control} disabled={loading}
                  data-testid="components-editDieselModal-editDieselModal-input-5"
                  placeholder="Receipt / Bill No."
                  value={formData.receiptNumber}
                  onChange={handleChange}
                />
              )}
            </FormField>
          </Grid>

          {/* Notes */}
          <FormField label="Notes" htmlFor="notes">
            {(control) => (
              <Textarea {...control} disabled={loading}
                placeholder="Any additional notes..."
                value={formData.notes}
                onChange={handleChange}
                rows={2}
              />
            )}
          </FormField>
        </Box5>

        {/* Footer */}
        </Box2>
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel", "data-testid": "components-editDieselModal-editDieselModal-button-1" }}
        primaryAction={{
          label: loading ? "Updating..." : "Update Record",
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
