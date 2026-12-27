"use client";

import { partOptionsList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { useVehicleEmptyMessage } from "@/hooks/useVehicles";
import { useOptionalToast } from "@ui/components/toast";
import { FormField, WideSlot } from "@ui/components/formField";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import React, { useState } from "react";
import { callApi } from "@/lib/callApi";
import { PlusIcon, SaveIcon } from "@ui/icons";
import type {
  PartModalProps,
  VehicleOption,
  PartFormState,
  Vendor,
} from "./partModal.types";
import { FormNotice } from "@ui/patterns/formNotice";
import { plateText } from "@ui/utils/spacedPlate";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Spinner } from "@ui/components/spinner";
import { Combobox } from "@ui/components/combobox";
import { AddVendorModal } from "@/components/addVendorModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { computeExpiryDateFromStrings as computeExpiryDate } from "@/utils/warrantyExpiry";
import type { WarrantyItem } from "@/components/warrantyPage/warrantyPage.types";
import { useVehicleLabel } from "@/hooks/useVehicleLabel";
import { vehicleKeywords } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { Row, Row2, Row3, Row4, Stack, StyledInput, StyledModalContent, StyledSelectTrigger, StyledTextarea, FieldStack3, StyledError } from "./partModal.styled";
import { formatDate } from "@/lib/format";

const PartForm: React.FC<{
  onClose: () => void;
  onSuccess: () => void;
  mode: "add" | "edit";
  initialData?: WarrantyItem;
  vehicles: VehicleOption[];
  vendors: Vendor[];
  partOptions: { id: number; name: string }[];
  onVendorAdded?: (vendor: Vendor) => void;
  onPartAdded?: (part: { id: number; name: string }) => void;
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
  const isMobile = useIsMobile();
  const labelVehicle = useVehicleLabel();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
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
      purchaseDate: todayInIndia(),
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

  const handleVendorAdded = (newVendor: Vendor) => {
    onVendorAdded?.(newVendor);
    setFormData((prev) => ({ ...prev, vendorId: newVendor.id.toString() }));
    setShowAddVendor(false);
  };

  /** Everything wrong with the form as it stands; empty means it can be saved. */
  const collectErrors = (): Record<string, string> => {
    const errors: Record<string, string> = {};
    const say = (phone: string, desktop: string) => (isMobile ? phone : desktop);

    if (!formData.vehicleId) errors.vehicleId = say("Vehicle is required", "Choose the vehicle");
    if (!formData.partName.trim()) errors.partName = say("Part name is required", "Choose the part");
    if (!formData.vendorId) errors.vendorId = say("Vendor is required", "Choose the shop");
    if (
      !formData.cost ||
      Number(formData.cost) < 0 ||
      isNaN(Number(formData.cost))
    ) {
      errors.cost = say("Valid cost required", "Enter the cost");
    }
    if (!formData.purchaseDate) errors.purchaseDate = say("Purchase date required", "Choose the date");
    if (
      !formData.warrantyDuration ||
      parseInt(formData.warrantyDuration) <= 0
    ) {
      errors.warrantyDuration = say("Valid warranty duration required", "Enter how long");
    }

    return errors;
  };

  const handleSubmit = async () => {
    if (loading) return;

    const errors = collectErrors();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const result = await callApi("/api/warranty", {
      method: mode === "edit" ? "PUT" : "POST",
      body: {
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
      },
      fallbackError: "Failed to add part",
    });
    if (result.ok) {
      toast({ title: mode === "edit" ? "Part updated" : "Part added", tone: "success" });
      onSuccess();
      onClose();
    } else {
      setSubmitError(result.error);
    }
    setLoading(false);
  };

  const selectedVehicle = vehicles.find((v) => v.id.toString() === formData.vehicleId);

  return (
    <>
      <ModalHeader>
        <ModalTitle>
          {isMobile ? (mode === "edit" ? "Edit Warranty Part" : "Add Part with Warranty") : mode === "edit" ? "Edit part" : "Add a part with a warranty"}
        </ModalTitle>
        {isMobile ? (
        <ModalDescription>
          {mode === "edit"
            ? "Update the part details and warranty information."
            : "Record a part replacement directly — for past repairs or missed entries."}
        </ModalDescription>
        ) : mode === "add" ? (
          <ModalDescription>For a part from an old repair, or one you missed. For a new repair, add it while you log the repair.</ModalDescription>
        ) : (
          selectedVehicle && <ModalDescription>{plateText(selectedVehicle.vehicle_number)}. The vehicle stays as it was saved.</ModalDescription>
        )}
      </ModalHeader>

      <ModalBody>
        <Stack>
          {/* Vehicle */}
          {(isMobile || mode === "add") && (
          <FormField wideAt={1} wideSpan={6} label="Vehicle" required htmlFor="part-vehicle" error={fieldErrors.vehicleId}>
            <Combobox
              id="part-vehicle"
              disabled={loading || mode === "edit"}
              options={vehicles}
              value={formData.vehicleId}
              onValueChange={(val) => {
                setFormData((p) => ({ ...p, vehicleId: val }));
                setFieldErrors((p) => ({ ...p, vehicleId: "" }));
              }}
              getOptionValue={(v) => v.id.toString()}
              getOptionLabel={labelVehicle}
              getOptionKeywords={vehicleKeywords}
              placeholder={isMobile ? "Search vehicle..." : "Choose a vehicle"}
              emptyMessage={vehicleEmptyMessage}
              invalid={Boolean(fieldErrors.vehicleId)}
            />
          </FormField>
          )}

          <Row>
            {/* Part Name */}
            <FieldStack3 wideAt={2} wideSpan={3} wideLabel="Part" label="Part Name" required htmlFor={`${mode}PartTypeahead`} error={fieldErrors.partName}>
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
                placeholder={isMobile ? "Search part..." : "Choose"}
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
                        const result = await callApi<{ partOption?: { id: number; name: string } }>("/api/part-options", {
                          method: "POST",
                          body: { name: customPartName.trim() },
                          fallbackError: "Failed to add part option",
                        });
                        setIsSavingPart(false);
                        const partOption = result.ok ? result.data?.partOption : undefined;
                        if (partOption) {
                          dispatch(partOptionsList.add(partOption));
                          onPartAdded?.(partOption);
                          setFormData((p) => ({
                            ...p,
                            partName: partOption.name,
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
                        } else if (!result.ok && result.error !== "This part name already exists") {
                          const message = result.status === null ? "Network error while adding part option" : result.error;
                          setFieldErrors((p) => ({ ...p, partName: message }));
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
            </FieldStack3>

            {/* Vendor */}
            <FieldStack3 wideAt={3} wideSpan={3} wideLabel="Bought from" label="Vendor" required htmlFor="part-vendor" error={fieldErrors.vendorId}>
              <Combobox
                id="part-vendor" disabled={loading}
                options={vendors}
                value={formData.vendorId}
                onValueChange={(val) => {
                  setFormData((p) => ({ ...p, vendorId: val }));
                  setFieldErrors((p) => ({ ...p, vendorId: "" }));
                }}
                getOptionValue={(v) => v.id.toString()}
                getOptionLabel={(v) => v.name}
                getOptionDescription={(v) => v.location || undefined}
                placeholder={isMobile ? "Search vendor..." : "Shop"}
                emptyMessage={isMobile ? "No vendors found." : "No shops match."}
                invalid={Boolean(fieldErrors.vendorId)}
                footer={
                  <Row3
                    variant="ghost"
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setShowAddVendor(true)}
                  >
                    <PlusIcon size={14} />
                    {isMobile ? "Add New Vendor" : "Add a shop"}
                  </Row3>
                }
              />
            </FieldStack3>
          </Row>

          <Row>
            {/* Cost */}
            <FieldStack3 wideAt={4} wideSpan={3} wideLabel="Cost" label="Cost (₹)" required error={fieldErrors.cost}>
              {(control) => (
                <MoneyInput {...control}
                  disabled={loading}
                  placeholder="0.00"
                  value={formData.cost === "" || formData.cost === undefined ? null : Number(formData.cost)}
                  onValueChange={(n) => {
                    setFormData((p) => ({ ...p, cost: n === null ? "" : String(n) }));
                    setFieldErrors((p) => ({ ...p, cost: "" }));
                  }}
                  aria-invalid={!!fieldErrors.cost || undefined}
                />
              )}
            </FieldStack3>

            {/* Purchase Date */}
            <FieldStack3 wideAt={5} wideSpan={3} wideLabel="Bought on" label="Purchase Date" required error={fieldErrors.purchaseDate}>
              {(control) => (
                <DatePicker {...control}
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
              )}
            </FieldStack3>
          </Row>

          <Row>
            {/* Warranty Duration */}
            <FieldStack3 wideAt={6} wideSpan={3} label="Warranty" required htmlFor="part-duration" error={fieldErrors.warrantyDuration}>
              <Row4>
                <NumberInput
                  id="part-duration"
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
                  <StyledSelectTrigger aria-label="Warranty unit">
                    <SelectValue placeholder="Unit" />
                  </StyledSelectTrigger>
                  <SelectContent>
                    <SelectItem value="months">Months</SelectItem>
                    <SelectItem value="years">Years</SelectItem>
                  </SelectContent>
                </Select>
              </Row4>
            </FieldStack3>

            {/* Notes */}
            <FieldStack3 wideAt={7} wideSpan={3} wideLabel="Warranty ends" label="Expiry Date (auto)">
              {(control) => (
                <StyledInput {...control}
                  disabled={loading}
                  type="text"
                  value={formData.warrantyExpiry ? formatDate(formData.warrantyExpiry) : ""}
                  placeholder={isMobile ? undefined : "Worked out for you"}
                  readOnly
                />
              )}
            </FieldStack3>
          </Row>

          {/* Notes (Full Width) */}
          <FormField wideAt={8} wideSpan={6} optional label="Notes">
            {(control) => (
              <StyledTextarea {...control} disabled={loading}
                placeholder={isMobile ? "Any additional details..." : undefined}
                value={formData.notes}
                onChange={(e) =>
                  setFormData((p) => ({ ...p, notes: e.target.value }))
                }
              />
            )}
          </FormField>
          {!isMobile && (
            <WideSlot at={12}>
              <FormNotice problems={Object.values(fieldErrors).filter(Boolean).length} error={submitError} onRetry={handleSubmit} retrying={loading} />
            </WideSlot>
          )}
        </Stack>

        {isMobile && submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: isMobile ? (loading ? "Saving..." : mode === "edit" ? "Update Part" : "Add Part") : loading ? "Saving…" : mode === "edit" ? "Save changes" : "Save part", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />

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
