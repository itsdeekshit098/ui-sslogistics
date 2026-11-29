"use client";

import React, { useState, useEffect, useCallback } from "react";
import { EditDieselModalProps } from "./editDieselModal.types";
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
import type { PaymentMethod } from "@/app/admin/diesel-records/dieselRecords.types";
import { Paragraph } from "@ui/components/text";
import { Box2, Box3, Box4, Box5, Box6, Box7, ComponentsEditDieselModalEditDieselModalButton1, ComponentsEditDieselModalEditDieselModalInput2, ComponentsEditDieselModalEditDieselModalInput3, Grid, Paragraph2, Row, Stack, StyledModalContent, StyledModalDescription, StyledSpinner, Text2, Text3, Text4, StyledSaveIcon } from "./editDieselModal.styled";

const EditDieselForm: React.FC<{
  record: NonNullable<EditDieselModalProps["record"]>;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}> = ({ record, onClose, onSuccess }) => {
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

    try {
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

      const response = await fetch("/api/diesel-records", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        await onSuccess();
        setLoading(false);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to update record");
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

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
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
          <Box4>
            {submitError}
          </Box4>
        )}

        {/* Editable Fields */}
        <Box5>
          {/* Driver */}
          <Box6>
            <Label htmlFor="driverName">
              Driver Name <Text3>*</Text3>
            </Label>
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
              emptyMessage="No drivers found."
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
            {fieldErrors.driverName && (
              <Paragraph2>{fieldErrors.driverName}</Paragraph2>
            )}
          </Box6>

          {/* Fuel & Price */}
          <Grid>
            <Box6>
              <Label htmlFor="fuelLitres">
                Fuel Added (Litres) <Text3>*</Text3>
              </Label>
              <ComponentsEditDieselModalEditDieselModalInput2 disabled={loading}
                data-testid="components-editDieselModal-editDieselModal-input-2"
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
            </Box6>
            <Box6>
              <Label htmlFor="pricePerL">Price per L (₹)</Label>
              <ComponentsEditDieselModalEditDieselModalInput3 disabled={loading}
                data-testid="components-editDieselModal-editDieselModal-input-3"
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
            </Box6>
          </Grid>

          {/* Computed Amount */}
          {computedAmount && (
            <Box7>
              Amount: <Text4>₹{computedAmount}</Text4>
            </Box7>
          )}

          {/* Station */}
          <Box6>
            <Label htmlFor="station">Fuel Station</Label>
            <Input disabled={loading}
              data-testid="components-editDieselModal-editDieselModal-input-4"
              id="station"
              placeholder="Station Name / Location"
              value={formData.station}
              onChange={handleChange}
            />
          </Box6>

          {/* Payment & Receipt */}
          <Grid>
            <Box6>
              <Label>Payment Method</Label>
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
            </Box6>
            <Box6>
              <Label htmlFor="receiptNumber">Receipt Number</Label>
              <Input disabled={loading}
                data-testid="components-editDieselModal-editDieselModal-input-5"
                id="receiptNumber"
                placeholder="Receipt / Bill No."
                value={formData.receiptNumber}
                onChange={handleChange}
              />
            </Box6>
          </Grid>

          {/* Notes */}
          <Box6>
            <Label htmlFor="notes">Notes</Label>
            <Textarea disabled={loading}
              id="notes"
              placeholder="Any additional notes..."
              value={formData.notes}
              onChange={handleChange}
              rows={2}
            />
          </Box6>
        </Box5>

        {/* Footer */}
        <Stack>
          <ComponentsEditDieselModalEditDieselModalButton1
            data-testid="components-editDieselModal-editDieselModal-button-1"
            variant="outline"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </ComponentsEditDieselModalEditDieselModalButton1>
          <ComponentsEditDieselModalEditDieselModalButton1
            data-testid="components-editDieselModal-editDieselModal-button-2"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <StyledSpinner size="sm" />
            ) : (
              <StyledSaveIcon size={16} />
            )}
            {loading ? "Updating..." : "Update Record"}
          </ComponentsEditDieselModalEditDieselModalButton1>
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
