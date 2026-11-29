"use client";

import React, { useState, useCallback } from "react";
import { PlusIcon } from "@ui/icons";
import type {
  PartModalProps,
  VehicleOption,
  PartFormState,
  Vendor,
} from "./partModal.types";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Spinner } from "@ui/components/spinner";
import { Combobox } from "@ui/components/combobox";
import { AddVendorModal } from "@/components/addVendorModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { computeExpiryDateFromStrings as computeExpiryDate } from "@/utils/warrantyExpiry";
import type { WarrantyItem } from "@/components/warrantyPage/warrantyPage.types";
import { vehicleLabel } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { StyledSpinner, Row, Row2, Row3, Row4, Stack, Stack2, Stack3, StyledBox, StyledInput, StyledModalContent, StyledSaveIcon, StyledSelectTrigger, StyledText, StyledText2, StyledTextarea } from "./partModal.styled";

const PartForm: React.FC<{
  onClose: () => void;
  onSuccess: () => void;
  mode: "add" | "edit";
  initialData?: WarrantyItem;
  vehicles: VehicleOption[];
  vendors: Vendor[];
  partOptions: { id: number; name: string }[];
  onVendorAdded: (vendor: Vendor) => void;
  onPartAdded: (part: { id: number; name: string }) => void;
}> = ({
  mode,
  initialData,
  onClose,
  onSuccess,
  vehicles,
  vendors,
  partOptions,
  onVendorAdded,
  onPartAdded,
}) => {
  const [formData, setFormData] = useState<PartFormState>(() => {
    if (mode === "edit" && initialData) {
      return {
        id: initialData.id,
        vehicleId: initialData.vehicle_id.toString(),
        partName: initialData.part_name,
        vendorId: initialData.vendor_id?.toString() || "",
        cost: initialData.cost.toString(),
        purchaseDate: initialData.purchase_date.split("T")[0],
        warrantyDuration: initialData.warranty_duration.toString(),
        warrantyDurationUnit: initialData.warranty_duration_unit,
        warrantyExpiry: initialData.warranty_expiry ? initialData.warranty_expiry.split("T")[0] : "",
        notes: initialData.notes || "",
      };
    }
    return {
      vehicleId: "",
      partName: "",
      vendorId: "",
      cost: "",
      purchaseDate: new Date().toISOString().slice(0, 10),
      warrantyDuration: "",
      warrantyDurationUnit: "months",
      warrantyExpiry: "",
      notes: "",
    };
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [isSavingPart, setIsSavingPart] = useState(false);
  const [customPartName, setCustomPartName] = useState("");

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

  const handleVendorAdded = (newVendor: Vendor) => {
    onVendorAdded(newVendor);
    setFormData((prev) => ({ ...prev, vendorId: newVendor.id.toString() }));
    setShowAddVendor(false);
  };

  const handleSubmit = async () => {
    if (loading) return;

    const errors: Record<string, string> = {};

    if (!formData.vehicleId) errors.vehicleId = "Vehicle is required";
    if (!formData.partName.trim()) errors.partName = "Part name is required";
    if (!formData.vendorId) errors.vendorId = "Vendor is required";
    if (
      !formData.cost ||
      Number(formData.cost) < 0 ||
      isNaN(Number(formData.cost))
    ) {
      errors.cost = "Valid cost required";
    }
    if (!formData.purchaseDate) errors.purchaseDate = "Purchase date required";
    if (
      !formData.warrantyDuration ||
      parseInt(formData.warrantyDuration) <= 0
    ) {
      errors.warrantyDuration = "Valid warranty duration required";
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/warranty", {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(mode === "edit" ? { id: formData.id } : {}),
        
          vehicle_id: parseInt(formData.vehicleId),
          part_name: formData.partName.trim(),
          vendor_id: parseInt(formData.vendorId),
          cost: Number(formData.cost),
          purchase_date: formData.purchaseDate,
          warranty_duration: parseInt(formData.warrantyDuration),
          warranty_duration_unit: formData.warrantyDurationUnit,
          warranty_expiry: formData.warrantyExpiry || undefined,
          notes: formData.notes.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        setSubmitError(data.error || "Failed to add part");
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ModalHeader>
        <ModalTitle>
          {mode === "edit" ? "Edit Warranty Part" : "Add Part with Warranty"}
        </ModalTitle>
        <ModalDescription>
          {mode === "edit"
            ? "Update the part details and warranty information."
            : "Record a part replacement directly — for past repairs or missed entries."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          {/* Vehicle */}
          <Stack2>
            <Label>
              Vehicle <StyledText>*</StyledText>
            </Label>
            <Combobox
              disabled={loading || mode === "edit"}
              options={vehicles}
              value={formData.vehicleId}
              onValueChange={(val) => {
                setFormData((p) => ({ ...p, vehicleId: val }));
                setFieldErrors((p) => ({ ...p, vehicleId: "" }));
              }}
              getOptionValue={(v) => v.id.toString()}
              getOptionLabel={(v) =>
                vehicleLabel(v)
              }
              getOptionKeywords={(v) => [v.vehicle_number, v.company, v.model]}
              placeholder="Search vehicle..."
              emptyMessage="No vehicles found."
              invalid={Boolean(fieldErrors.vehicleId)}
            />
            {fieldErrors.vehicleId && (
              <StyledText2>{fieldErrors.vehicleId}</StyledText2>
            )}
          </Stack2>

          <Row>
            {/* Part Name */}
            <Stack3>
              <Label>
                Part Name <StyledText>*</StyledText>
              </Label>
              <Combobox
                disabled={loading}
                id={`${mode}PartTypeahead`}
                options={partOptions}
                value={formData.partName}
                onValueChange={(_val, option) => {
                  if (option) {
                    setFormData((p) => ({ ...p, partName: option.name }));
                    setFieldErrors((p) => ({ ...p, partName: "" }));
                  }
                }}
                getOptionValue={(o) => o.name}
                getOptionLabel={(o) => o.name}
                placeholder="Select Part"
                emptyMessage="No match found."
                invalid={Boolean(fieldErrors.partName)}
                footer={
                  <Row2
                  >
                    <Input
                      disabled={isSavingPart}
                      placeholder="Custom part name..."
                      value={customPartName}
                      onChange={(e) => {
                        setCustomPartName(e.target.value);
                      }}
                      onPointerDown={(e) => e.stopPropagation()}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSavingPart || !customPartName.trim()}
                      onClick={async (e) => {
                        e.stopPropagation();
                        const trimmed = customPartName.trim();
                        if (!trimmed || isSavingPart) return;

                        const normalizedNew = trimmed
                          .toLowerCase()
                          .replace(/\s+/g, "");
                        const isDuplicate = partOptions.some(
                          (opt) =>
                            opt.name.toLowerCase().replace(/\s+/g, "") ===
                            normalizedNew,
                        );

                        if (isDuplicate) {
                          const existingOpt = partOptions.find(
                            (opt) =>
                              opt.name.toLowerCase().replace(/\s+/g, "") ===
                              normalizedNew,
                          );
                          if (existingOpt) {
                            setFormData((p) => ({
                              ...p,
                              partName: existingOpt.name,
                            }));
                            setFieldErrors((p) => ({ ...p, partName: "" }));
                            setCustomPartName("");
                            // Close the dropdown smoothly
                            const input =
                              document.getElementById(`${mode}PartTypeahead`);
                            if (input) {
                              input.focus();
                              input.dispatchEvent(
                                new KeyboardEvent("keydown", {
                                  key: "Escape",
                                  bubbles: true,
                                }),
                              );
                            }
                          }
                          return;
                        }

                        setIsSavingPart(true);
                        try {
                          const res = await fetch("/api/part-options", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              name: customPartName.trim(),
                            }),
                          });
                          const json = await res.json();
                          if (res.ok && json.data?.partOption) {
                            onPartAdded(json.data.partOption);
                            setFormData((p) => ({
                              ...p,
                              partName: json.data.partOption.name,
                            }));
                            setFieldErrors((p) => ({ ...p, partName: "" }));
                            setCustomPartName("");
                            // Close the dropdown smoothly
                            const input =
                              document.getElementById(`${mode}PartTypeahead`);
                            if (input) {
                              input.focus();
                              input.dispatchEvent(
                                new KeyboardEvent("keydown", {
                                  key: "Escape",
                                  bubbles: true,
                                }),
                              );
                            }
                          } else {
                            if (json.error !== "This part name already exists") {
                              setFieldErrors((p) => ({ ...p, partName: json.error || "Failed to add part option" }));
                            }
                          }
                        } catch {
                          setFieldErrors((p) => ({ ...p, partName: "Network error while adding part option" }));
                        } finally {
                          setIsSavingPart(false);
                        }
                      }}
                    >
                      {isSavingPart ? (
                        <Spinner size="sm" />
                      ) : (
                        <PlusIcon size={16} />
                      )}
                    </Button>
                  </Row2>
                }
              />
              {fieldErrors.partName && (
                <StyledText2>{fieldErrors.partName}</StyledText2>
              )}
            </Stack3>

            {/* Vendor */}
            <Stack3>
              <Label>
                Vendor <StyledText>*</StyledText>
              </Label>
              <Combobox disabled={loading}
                options={vendors}
                value={formData.vendorId}
                onValueChange={(val) => {
                  setFormData((p) => ({ ...p, vendorId: val }));
                  setFieldErrors((p) => ({ ...p, vendorId: "" }));
                }}
                getOptionValue={(v) => v.id.toString()}
                getOptionLabel={(v) => v.name}
                getOptionDescription={(v) => v.location || undefined}
                placeholder="Search vendor..."
                emptyMessage="No vendors found."
                invalid={Boolean(fieldErrors.vendorId)}
                footer={
                  <Row3
                    variant="ghost"
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setShowAddVendor(true)}
                  >
                    <PlusIcon size={14} />
                    Add New Vendor
                  </Row3>
                }
              />
              {fieldErrors.vendorId && (
                <StyledText2>{fieldErrors.vendorId}</StyledText2>
              )}
            </Stack3>
          </Row>

          <Row>
            {/* Cost */}
            <Stack3>
              <Label>
                Cost (₹) <StyledText>*</StyledText>
              </Label>
              <MoneyInput
                disabled={loading}
                placeholder="0.00"
                value={formData.cost === "" || formData.cost === undefined ? null : Number(formData.cost)}
                onValueChange={(n) => {
                  setFormData((p) => ({ ...p, cost: n === null ? "" : String(n) }));
                  setFieldErrors((p) => ({ ...p, cost: "" }));
                }}
                aria-invalid={!!fieldErrors.cost || undefined}
              />
              {fieldErrors.cost && (
                <StyledText2>{fieldErrors.cost}</StyledText2>
              )}
            </Stack3>

            {/* Purchase Date */}
            <Stack3>
              <Label>
                Purchase Date <StyledText>*</StyledText>
              </Label>
              <DatePicker
                disabled={loading}
                today={todayInIndia()}
                value={formData.purchaseDate || null}
                onValueChange={(value) => {
                  const val = value ?? "";
                  setFormData((p) => ({
                    ...p,
                    purchaseDate: val,
                    warrantyExpiry: computeExpiryDate(
                      val,
                      p.warrantyDuration,
                      p.warrantyDurationUnit,
                    ),
                  }));
                  setFieldErrors((p) => ({ ...p, purchaseDate: "" }));
                }}
                invalid={!!fieldErrors.purchaseDate}
              />
              {fieldErrors.purchaseDate && (
                <StyledText2>{fieldErrors.purchaseDate}</StyledText2>
              )}
            </Stack3>
          </Row>

          <Row>
            {/* Warranty Duration */}
            <Stack3>
              <Label>
                Warranty <StyledText>*</StyledText>
              </Label>
              <Row4>
                <NumberInput
                  disabled={loading}
                  placeholder="12"
                  value={
                    formData.warrantyDuration === "" || formData.warrantyDuration === undefined
                      ? null
                      : Number(formData.warrantyDuration)
                  }
                  onValueChange={(n) => {
                    const val = n === null ? "" : String(n);
                    setFormData((p) => ({
                      ...p,
                      warrantyDuration: val,
                      warrantyExpiry: computeExpiryDate(
                        p.purchaseDate,
                        val,
                        p.warrantyDurationUnit,
                      ),
                    }));
                    setFieldErrors((p) => ({ ...p, warrantyDuration: "" }));
                  }}
                  min={1}
                  aria-invalid={!!fieldErrors.warrantyDuration || undefined}
                />
                <Select disabled={loading}
                  value={formData.warrantyDurationUnit}
                  onValueChange={(val: "months" | "years") => {
                    setFormData((p) => ({
                      ...p,
                      warrantyDurationUnit: val,
                      warrantyExpiry: computeExpiryDate(
                        p.purchaseDate,
                        p.warrantyDuration,
                        val,
                      ),
                    }));
                  }}
                >
                  <StyledSelectTrigger>
                    <SelectValue placeholder="Unit" />
                  </StyledSelectTrigger>
                  <SelectContent>
                    <SelectItem value="months">Months</SelectItem>
                    <SelectItem value="years">Years</SelectItem>
                  </SelectContent>
                </Select>
              </Row4>
              {fieldErrors.warrantyDuration && (
                <StyledText2>{fieldErrors.warrantyDuration}</StyledText2>
              )}
            </Stack3>

            {/* Notes */}
            <Stack3>
              <Label>Expiry Date (auto)</Label>
              <StyledInput
                disabled={loading}
                type="text"
                value={formData.warrantyExpiry}
                readOnly
              />
            </Stack3>
          </Row>

          {/* Notes (Full Width) */}
          <Stack2>
            <Label>Notes</Label>
            <StyledTextarea disabled={loading}
              placeholder="Optional"
              value={formData.notes}
              onChange={(e) =>
                setFormData((p) => ({ ...p, notes: e.target.value }))
              }
            />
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
          {loading ? "Saving..." : mode === "edit" ? "Update Part" : "Add Part"}
        </Button>
      </ModalFooter>

      <AddVendorModal
        isOpen={showAddVendor}
        onClose={() => setShowAddVendor(false)}
        onSuccess={handleVendorAdded}
      />
    </>
  );
};

export function PartModal({
  isOpen,
  onClose,
  onSuccess,
  mode,
  initialData,
  vehicles,
  vendors,
  partOptions,
  onVendorAdded,
  onPartAdded,
}: PartModalProps) {
  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        {isOpen && (
          <PartForm
            mode={mode}
            initialData={initialData}
            onClose={onClose}
            onSuccess={onSuccess}
            vehicles={vehicles}
            vendors={vendors}
            partOptions={partOptions}
            onVendorAdded={onVendorAdded}
            onPartAdded={onPartAdded}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
}
