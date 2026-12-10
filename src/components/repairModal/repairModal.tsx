"use client";

import { partOptionsList, vendorsList, techniciansList } from "@/store/lists";
import { useAppDispatch } from "@/store/hooks";
import { listEmptyMessage, useStoredList } from "@/hooks/useStoredList";
import { useVehicleEmptyMessage } from "@/hooks/useVehicles";
import { useOptionalToast } from "@ui/components/toast";
import { FormField } from "@ui/components/formField";
import React, { useState, useEffect } from "react";
import { callApi, type ApiResult } from "@/lib/callApi";
import { XIcon, PlusIcon, UserPlusIcon, SaveIcon } from "@ui/icons";
import type { RepairModalProps } from "./repairModal.types";
import { getDefaultRepairFormData } from "@/components/repairRecordsPage";
import type {
  Technician,
  SpecializationOption,
} from "@/components/techniciansPage";
import type {
  RepairCategory,
  RepairFormData,
  RepairPartInput,
  Vendor,
  WarrantyDurationUnit,
} from "@/components/repairRecordsPage";
import { Combobox } from "@ui/components/combobox";
import { Button } from "@ui/components/button";
import { Input } from "@ui/components/input";
import { Textarea } from "@ui/components/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@ui/components/select";
import { Spinner } from "@ui/components/spinner";
import { AddTechnicianModal } from "@/components/addTechnicianModal";
import { AddVendorModal } from "@/components/addVendorModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { computeExpiryDateFromStrings as computeExpiryDate } from "@/utils/warrantyExpiry";
import { vehicleLabel, vehicleKeywords } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { Box } from "@ui/components/box";
import { FormCard } from "@ui/components/formCard";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { Grid, Grid2, Grid3, Row, Row10, Row11, Row12, Row13, Row14, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, Stack4, Stack5, StyledBox, StyledBox2, StyledBox3, StyledBox4, StyledBox5, StyledButton, StyledButton2, StyledInput, StyledInput2, StyledLabel, StyledModalContent, StyledPackageIcon, StyledSelectTrigger, StyledSettingsIcon, StyledText, StyledText2, StyledText3, StyledText4, StyledTextarea, StyledZapIcon, StyledError } from "./repairModal.styled";
import { formatDate } from "@/lib/format";

// ─── Part row form shape ───

interface PartFormRow {
  _key: string; // client-side key for React list
  id?: number; // existing DB id (for edit)
  part_name: string;
  vendor_id: string;
  cost: string;
  purchase_date: string;
  warranty_duration: string;
  warranty_duration_unit: WarrantyDurationUnit;
  warranty_expiry: string;
  notes: string;
}

function createPartKey(): string {
  return `part_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function createBlankPart(): PartFormRow {
  const bought = todayInIndia();
  return {
    _key: createPartKey(),
    part_name: "",
    vendor_id: "",
    cost: "",
    purchase_date: bought,
    warranty_duration: "12",
    warranty_duration_unit: "months",
    // Shown from the start: the date and length above are already filled in.
    warranty_expiry: computeExpiryDate(bought, "12", "months"),
    notes: "",
  };
}

// ─── Inner form (mounts/unmounts with modal so state resets) ───

const RepairForm: React.FC<{
  mode: "create" | "edit";
  record?: RepairModalProps extends { record?: infer R } ? R : never;
  defaultVehicleId?: string;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  vehicles: RepairModalProps["vehicles"];
  technicians: RepairModalProps["technicians"];
  specializations: RepairModalProps["specializations"];
  repairOptions: RepairModalProps["repairOptions"];
  onIssueAdded: RepairModalProps["onIssueAdded"];
  onTechnicianAdded: RepairModalProps["onTechnicianAdded"];
  onSpecializationAdded: RepairModalProps["onSpecializationAdded"];
}> = ({
  mode,
  record,
  defaultVehicleId,
  onClose,
  onSuccess,
  vehicles,
  technicians,
  specializations,
  repairOptions,
  onIssueAdded,
  onTechnicianAdded,
  onSpecializationAdded,
}) => {
  const isMobile = useIsMobile();
  const vehicleEmptyMessage = useVehicleEmptyMessage();
  const { toast } = useOptionalToast();
  const dispatch = useAppDispatch();
  const isEdit = mode === "edit";

  const [formData, setFormData] = useState<RepairFormData>(() => {
    if (isEdit && record) {
      return {
        vehicleId: record.vehicle_id.toString(),
        category: record.category,
        issues: [...record.issues],
        date: record.repair_date.split("T")[0],
        technicianId: record.technician_id?.toString() || "",
        cost: record.cost ? record.cost.toString() : "",
        description: record.description || "",
        status: record.status,
      };
    }
    return {
      ...getDefaultRepairFormData(),
      vehicleId: defaultVehicleId || "",
    };
  });

  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [customIssue, setCustomIssue] = useState("");

  const [showAddTechnician, setShowAddTechnician] = useState(false);
  const [addingIssue, setAddingIssue] = useState(false);

  // ── Parts state ──
  const [showParts, setShowParts] = useState(false);
  const [parts, setParts] = useState<PartFormRow[]>([]);
  // Vendors and part names load only once the parts section is opened.
  const vendorList = useStoredList(showParts ? vendorsList : null);
  const vendors = vendorList.list;
  const partOptionList = useStoredList(showParts ? partOptionsList : null);
  const partOptions = partOptionList.list;
  // Only asks whether the list failed; the page passes the technicians in.
  const techniciansFailed = useStoredList(techniciansList).error;
  const [activeVendorPartIdx, setActiveVendorPartIdx] = useState<number | null>(
    null,
  );
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [customPartNames, setCustomPartNames] = useState<
    Record<string, string>
  >({});
  const [isSavingPart, setIsSavingPart] = useState(false);

  // Populate parts from record on edit
  useEffect(() => {
    if (
      isEdit &&
      record &&
      (record as unknown as { parts?: unknown[] }).parts
    ) {
      const existingParts = (
        record as unknown as {
          parts: Array<{
            id: number;
            part_name: string;
            vendor_id: number;
            cost: number;
            purchase_date: string;
            warranty_duration: number;
            warranty_duration_unit: WarrantyDurationUnit;
            warranty_expiry: string | null;
            notes: string | null;
          }>;
        }
      ).parts;
      if (existingParts.length > 0) {
        // Fills the form from the record being edited. Remounting by key would
        // avoid this; left as is for now.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setShowParts(true);
        setParts(
          existingParts.map((p) => ({
            _key: createPartKey(),
            id: p.id,
            part_name: p.part_name,
            vendor_id: p.vendor_id.toString(),
            cost: p.cost.toString(),
            purchase_date: p.purchase_date.split("T")[0],
            warranty_duration: p.warranty_duration.toString(),
            warranty_duration_unit: p.warranty_duration_unit,
            warranty_expiry: p.warranty_expiry
              ? p.warranty_expiry.split("T")[0]
              : "",
            notes: p.notes || "",
          })),
        );
      }
    }
  }, [isEdit, record]);

  const handleVendorAdded = (newVendor: Vendor) => {
    if (activeVendorPartIdx !== null) {
      handlePartChange(activeVendorPartIdx, "vendor_id", newVendor.id.toString());
    }
    setActiveVendorPartIdx(null);
    setShowAddVendor(false);
  };

  const handlePartChange = (
    index: number,
    field: keyof PartFormRow,
    value: string,
  ) => {
    setParts((prev) =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const updated = { ...p, [field]: value };
        // Auto-compute expiry when purchase_date, duration, or unit changes
        if (
          field === "purchase_date" ||
          field === "warranty_duration" ||
          field === "warranty_duration_unit"
        ) {
          updated.warranty_expiry = computeExpiryDate(
            updated.purchase_date,
            updated.warranty_duration,
            updated.warranty_duration_unit,
          );
        }
        return updated;
      }),
    );
  };

  const addPartRow = () => {
    setParts((prev) => [...prev, createBlankPart()]);
  };

  const removePartRow = (index: number) => {
    setParts((prev) => prev.filter((_, i) => i !== index));
    if (parts.length <= 1) {
      setShowParts(false);
    }
  };

  const handleSpecializationAdded = (newSpec: SpecializationOption) => {
    onSpecializationAdded?.(newSpec);
  };

  const handleTechnicianAdded = (newTech: Technician) => {
    onTechnicianAdded?.(newTech);
    setFormData((prev) => ({ ...prev, technicianId: newTech.id.toString() }));
    setShowAddTechnician(false);
  };

  // ─── Category selection ───

  const handleCategorySelect = (cat: RepairCategory) => {
    if (isEdit) return; // locked in edit mode
    setFormData((prev) => ({
      ...prev,
      category: cat,
      issues: [], // clear sub-issues when switching category
    }));
    setFieldErrors((prev) => ({ ...prev, category: "", issues: "" }));
    setSubmitError(null);
  };

  // ─── Add custom issue ───

  const addCustomIssue = async () => {
    const trimmed = customIssue.trim();
    if (!trimmed || !formData.category) return;

    // Prevent duplicate additions locally first
    const existingOptions = repairOptions[formData.category] || [];
    const normalizedNew = trimmed.toLowerCase().replace(/\s+/g, "");

    const isDuplicate =
      existingOptions.some(
        (opt) => opt.toLowerCase().replace(/\s+/g, "") === normalizedNew,
      ) ||
      formData.issues.some(
        (issue) => issue.toLowerCase().replace(/\s+/g, "") === normalizedNew,
      );

    if (isDuplicate) {
      setFieldErrors((prev) => ({
        ...prev,
        issues: "A similar issue already exists.",
      }));
      return;
    }

    setAddingIssue(true);
    setSubmitError(null);

    const result = await callApi<{ issue: { name: string } }>("/api/repair-issues", {
      method: "POST",
      body: { category: formData.category, name: trimmed },
      fallbackError: "Failed to add issue",
    });
    if (result.ok) {
      const newIssueName = result.data.issue.name;
      // Notify parent to update shared state
      onIssueAdded(formData.category!, newIssueName);
      // Select it automatically
      setFormData((prev) => ({
        ...prev,
        issues: [...prev.issues, newIssueName],
      }));
      setCustomIssue("");
      setFieldErrors((prev) => ({ ...prev, issues: "" }));
    } else {
      setFieldErrors((prev) => ({
        ...prev,
        issues: result.status === null ? "Network error while adding issue" : result.error,
      }));
    }
    setAddingIssue(false);
  };

  // ─── Input change ───

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
    setFieldErrors((prev) => ({ ...prev, [id]: "" }));
    setSubmitError(null);
  };

  /** Set one field from a picker or amount input, which report a value rather than an event. */
  const setField = (field: "date" | "cost", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    setSubmitError(null);
  };

  // ─── Status toggle (edit mode only) ───

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      status: prev.status === "Open" ? "Closed" : "Open",
    }));
  };

  // ─── Build parts payload for API ───

  const buildPartsPayload = (): RepairPartInput[] => {
    return parts.map((p) => ({
      id: p.id,
      part_name: p.part_name,
      vendor_id: parseInt(p.vendor_id),
      cost: Number(p.cost),
      purchase_date: p.purchase_date,
      warranty_duration: parseInt(p.warranty_duration),
      warranty_duration_unit: p.warranty_duration_unit,
      warranty_expiry: p.warranty_expiry || undefined,
      notes: p.notes || undefined,
    }));
  };

  // ─── Validation + Submit ───

  const handleSubmit = async () => {
    const errors: Record<string, string> = {};

    if (!isEdit && !formData.vehicleId) {
      errors.vehicleId = "Vehicle is required";
    }
    if (!formData.category) {
      errors.category = "Category is required";
    }
    if (formData.issues.length === 0) {
      errors.issues = "Select at least one issue";
    }
    if (!formData.date) {
      errors.date = "Date is required";
    }
    if (!formData.technicianId) {
      errors.technicianId = "Technician is required";
    }

    // Strict cost validation
    if (!formData.cost || formData.cost.trim() === "") {
      errors.cost = "Cost is required";
    } else {
      const parsedCost = Number(formData.cost);
      if (isNaN(parsedCost) || !isFinite(parsedCost)) {
        errors.cost = "Please enter a valid number";
      } else if (parsedCost < 0) {
        errors.cost = "Cost must be ≥ 0";
      }
    }

    // Parts validation
    if (showParts && parts.length > 0) {
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        if (!p.part_name.trim()) {
          errors[`part_${i}_name`] = `Part #${i + 1}: name required`;
          break;
        }
        if (!p.vendor_id) {
          errors[`part_${i}_vendor`] = `Part #${i + 1}: vendor required`;
          break;
        }
        if (!p.cost || Number(p.cost) < 0 || isNaN(Number(p.cost))) {
          errors[`part_${i}_cost`] = `Part #${i + 1}: valid cost required`;
          break;
        }
        if (!p.purchase_date) {
          errors[`part_${i}_date`] = `Part #${i + 1}: purchase date required`;
          break;
        }
        if (!p.warranty_duration || parseInt(p.warranty_duration) <= 0) {
          errors[`part_${i}_warranty`] =
            `Part #${i + 1}: warranty duration required`;
          break;
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSubmitError("Please fix the validation errors below.");
      return;
    }

    setLoading(true);
    setSubmitError(null);

    const url = "/api/repair-records";
    let result: ApiResult<unknown>;

    if (isEdit && record) {
      // PUT
      result = await callApi(url, {
        method: "PUT",
        body: {
          id: record.id,
          issues: formData.issues,
          description: formData.description || undefined,
          cost: Number(formData.cost),
          technician_id: parseInt(formData.technicianId),
          status: formData.status,
          parts: showParts ? buildPartsPayload() : [],
        },
        fallbackError: "Failed to save record",
      });
    } else {
      // POST
      result = await callApi(url, {
        method: "POST",
        body: {
          vehicle_id: parseInt(formData.vehicleId),
          repair_date: new Date(formData.date).toISOString(),
          category: formData.category,
          issues: formData.issues,
          description: formData.description || undefined,
          cost: Number(formData.cost),
          technician_id: parseInt(formData.technicianId),
          parts: showParts ? buildPartsPayload() : undefined,
        },
        fallbackError: "Failed to save record",
      });
    }

    if (result.ok) {
      toast({ title: "Repair record saved", tone: "success" });
      await onSuccess();
      setLoading(false);
      onClose();
    } else {
      setSubmitError(result.error);
      setLoading(false);
    }
  };

  // ─── Selected vehicle info ───
  const selectedVehicle = vehicles.find(
    (v) => v.id.toString() === formData.vehicleId,
  );

  return (
    <>
      <ModalHeader>
        <ModalTitle>
          {isMobile ? (isEdit ? "Edit repair" : "Log a repair") : isEdit ? "Edit Repair Record" : "New Repair Record"}
        </ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update repair details or close this record."
            : "Record a new repair entry for a vehicle."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          <FormCard title="What happened">
          {/* ── Vehicle ── */}
          <FormField label="Vehicle" required htmlFor="vehicleId" error={fieldErrors.vehicleId}>
            <>
              {isEdit && selectedVehicle ? (
                <Row
                >
                  {selectedVehicle.vehicle_number} — {selectedVehicle.company}{" "}
                  {selectedVehicle.model}
                </Row>
              ) : (
                <>
                  <Combobox disabled={loading}
                    id="vehicleId"
                    options={vehicles}
                    value={formData.vehicleId}
                    onValueChange={(vehicleId) => {
                      setFormData((prev) => ({ ...prev, vehicleId }));
                      setFieldErrors((prev) => ({
                        ...prev,
                        vehicleId: "",
                      }));
                      setSubmitError(null);
                    }}
                    getOptionValue={(v) => v.id.toString()}
                    getOptionLabel={(v) =>
                      vehicleLabel(v)
                    }
                    getOptionKeywords={vehicleKeywords}
                    placeholder="Search vehicle..."
                    emptyMessage={vehicleEmptyMessage}
                    invalid={Boolean(fieldErrors.vehicleId)}
                  />
                </>
              )}
            </>
          </FormField>

          {/* ── Date ── */}
          <FormField label="Date" required htmlFor="date" error={fieldErrors.date}>
            <>
              {isEdit ? (
                <Row
                >
                  {formatDate(formData.date)}
                </Row>
              ) : (
                <>
                  <DatePicker
                    disabled={loading}
                    id="date"
                    today={todayInIndia()}
                    value={formData.date || null}
                    onValueChange={(value) => setField("date", value ?? "")}
                    invalid={!!fieldErrors.date}
                  />
                </>
              )}
            </>
          </FormField>

          {/* ── Category (radio-style cards) ── */}
          <Stack2>
            <StyledLabel>
              {isMobile ? "Kind" : "Category"}
              {!isEdit && <StyledText>*</StyledText>}
            </StyledLabel>

            {isEdit ? (
              <Row
              >
                {formData.category === "electrical" ? (
                  <StyledZapIcon size={16} />
                ) : (
                  <StyledSettingsIcon
                    size={16}
                  />
                )}
                <StyledText3>
                  {formData.category}
                </StyledText3>
              </Row>
            ) : isMobile ? (
              // A choice in a phone form is a picker, not cards.
              <Select
                value={formData.category ?? ""}
                onValueChange={(v) => handleCategorySelect(v as RepairCategory)}
                disabled={loading}
              >
                <SelectTrigger aria-label="Kind" data-testid="repair-kind" aria-invalid={Boolean(fieldErrors.category) || undefined}>
                  <SelectValue placeholder="Choose kind" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="electrical">Electrical: battery, lights, wiring</SelectItem>
                  <SelectItem value="mechanical">Mechanical: engine, brakes, clutch</SelectItem>
                </SelectContent>
              </Select>
            ) : (
              <Grid>
                {/* Electrical */}
                <Row2
                  $categoryElectrical={Boolean(formData.category === "electrical")}
                  onClick={() => handleCategorySelect("electrical")}
                >
                  <Box>
                    <StyledBox>Electrical</StyledBox>
                    <StyledBox2>
                      Battery, lights, wiring
                    </StyledBox2>
                  </Box>
                  <StyledZapIcon size={20} />
                </Row2>

                {/* Mechanical */}
                <Row3
                  $categoryMechanical={Boolean(formData.category === "mechanical")}
                  onClick={() => handleCategorySelect("mechanical")}
                >
                  <Box>
                    <StyledBox>Mechanical</StyledBox>
                    <StyledBox2>
                      Engine, brakes, clutch
                    </StyledBox2>
                  </Box>
                  <StyledSettingsIcon
                    size={20}
                  />
                </Row3>
              </Grid>
            )}

            {fieldErrors.category && (
              <StyledText2 role="alert">{fieldErrors.category}</StyledText2>
            )}
          </Stack2>

          {/* ── Sub-issues (Combobox) ── */}
          {formData.category && (
            <Stack2>
              <StyledLabel htmlFor="repair-issues">
                {isMobile ? "Problems" : "Specific Issues"}
                <StyledText>*</StyledText>
              </StyledLabel>
              <Combobox
                id="repair-issues"
                placeholder={
                  formData.category
                    ? `Search ${formData.category.toLowerCase()} issues...`
                    : "Select a category first"
                }
                options={
                  formData.category && repairOptions[formData.category]
                    ? repairOptions[formData.category].map((name) => ({
                        id: name,
                        name,
                      }))
                    : []
                }
                value="" // Empty so we can pick multiple
                onValueChange={(_val, option) => {
                  if (option && !formData.issues.includes(option.name)) {
                    setFormData((prev) => ({
                      ...prev,
                      issues: [...prev.issues, option.name],
                    }));
                    setFieldErrors((prev) => ({ ...prev, issues: "" }));
                  }
                }}
                getOptionLabel={(opt) => opt.name}
                getOptionValue={(opt) => opt.id}
                disabled={!formData.category}
                emptyMessage="No matching issues found."
                invalid={Boolean(fieldErrors.issues)}
                footer={
                  <StyledBox3
                    onPointerDown={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <Row4>
                      <StyledInput
                        placeholder="Other issue not listed..."
                        value={customIssue}
                        onChange={(e) => {
                          setCustomIssue(e.target.value);
                          setFieldErrors((prev) => ({
                            ...prev,
                            issues: "",
                          }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomIssue();
                          }
                        }}
                      />
                      <StyledButton
                        type="button"
                        variant="outline"
                        onClick={addCustomIssue}
                        disabled={!customIssue.trim() || addingIssue}
                        loading={addingIssue}
                        icon={<PlusIcon size={16} />}
                      >
                        Add
                      </StyledButton>
                    </Row4>
                  </StyledBox3>
                }
              />

              {/* Selected Issues Chips */}
              {formData.issues.length > 0 && (
                <Grid2>
                  {formData.issues.map((issue) => (
                    <Row5
                      key={issue}
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          issues: prev.issues.filter((i) => i !== issue),
                        }));
                      }}
                    >
                      {issue}
                      <Row6>
                        <XIcon size={12} />
                      </Row6>
                    </Row5>
                  ))}
                </Grid2>
              )}
              {fieldErrors.issues && (
                <StyledText2 role="alert">{fieldErrors.issues}</StyledText2>
              )}
            </Stack2>
          )}

          </FormCard>

          <FormCard title="Who fixed it">
          {/* ── Technician & Cost ── */}
          <Grid3>
            <FormField label={isMobile ? "Mechanic" : "Technician"} required htmlFor="technicianId" error={fieldErrors.technicianId}>
              <Combobox
                id="technicianId"
                options={technicians}
                value={formData.technicianId}
                onValueChange={(technicianId) => {
                  const tech = technicians.find(
                    (t) => t.id.toString() === technicianId,
                  );
                  if (tech && !tech.is_active) return; // Prevent selecting inactive
                  setFormData((prev) => ({ ...prev, technicianId }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    technicianId: "",
                  }));
                  setSubmitError(null);
                }}
                getOptionValue={(t) => t.id.toString()}
                getOptionLabel={(t) =>
                  t.is_active ? t.name : `${t.name} (Inactive)`
                }
                getOptionDescription={(t) => t.specializations.join(", ")}
                getOptionKeywords={(t) => [
                  t.name,
                  ...(t.specializations || []),
                ]}
                placeholder={isMobile ? "Search mechanic" : "Search technician..."}
                emptyMessage={listEmptyMessage(techniciansFailed, "No technicians found.")}
                invalid={Boolean(fieldErrors.technicianId)}
                footer={
                  <Row7
                    variant="ghost"
                    type="button"
                    onPointerDown={(e) => {
                      // Prevent the Combobox's outside-click handler from
                      // closing the dropdown before this click fires on mobile
                      e.stopPropagation();
                    }}
                    onClick={() => setShowAddTechnician(true)}
                  >
                    <UserPlusIcon size={16} />
                    Add New Technician
                  </Row7>
                }
              />
            </FormField>
            <FormField label="Cost (₹)" required htmlFor="cost" error={fieldErrors.cost}>
              {(control) => (
                <MoneyInput {...control}
                  placeholder="0.00"
                  value={formData.cost === "" ? null : Number(formData.cost)}
                  onValueChange={(amount) => setField("cost", amount === null ? "" : String(amount))}
                  aria-invalid={fieldErrors.cost ? true : undefined}
                />
              )}
            </FormField>
          </Grid3>

          {/* ── Description ── */}
          <FormField label={isMobile ? "Details" : "Description / Notes"} htmlFor="description">
            {(control) => (
              <Textarea {...control}
                placeholder="Describe the work done or parts replaced..."
                value={formData.description}
                onChange={handleChange}
                rows={3}
              />
            )}
          </FormField>

          </FormCard>

          <FormCard title="Parts" description="Parts with a warranty show in Warranty">
          {/* ── Parts Toggle ── */}
          <Box>
            <Row8
              $showParts={Boolean(showParts)}
              onClick={() => {
                const next = !showParts;
                setShowParts(next);
                if (next && parts.length === 0) {
                  setParts([createBlankPart()]);
                }
              }}
              role="button"
              aria-pressed={showParts}
              aria-label="Add replaced parts with warranty"
            >
              <Box>
                <StyledBox4>
                  <StyledPackageIcon
                    size={16}
                  />
                  Parts replaced with warranty?
                </StyledBox4>
                <StyledBox2>
                  Add parts replaced during this repair (record vendor, cost,
                  purchase date and warranty).
                </StyledBox2>
              </Box>
              <StyledBox5
              >
                {showParts ? "▼" : "▶"}
              </StyledBox5>
            </Row8>

            {/* ── Parts Form ── */}
            {showParts && (
              <Stack3>
                {parts.map((part, idx) => (
                  <Stack4 key={part._key}>
                    <Row9>
                      <StyledText4>Part #{idx + 1}</StyledText4>
                      {idx > 0 && (
                        <Row10
                          variant="ghost"
                          size="icon"
                          type="button"
                          onClick={() => removePartRow(idx)}
                          aria-label={`Remove part ${idx + 1}`}
                        >
                          <XIcon size={14} />
                        </Row10>
                      )}
                    </Row9>

                    <Grid>
                      {/* Part Name */}
                      <FormField label="Part Name" required htmlFor={`repairPartTypeahead_${part._key}`} error={fieldErrors[`part_${idx}_name`]}>
                        <Combobox
                          id={`repairPartTypeahead_${part._key}`}
                          options={partOptions}
                          value={part.part_name}
                          onValueChange={(_val, option) => {
                            if (option) {
                              handlePartChange(idx, "part_name", option.name);
                              setFieldErrors((prev) => ({
                                ...prev,
                                [`part_${idx}_name`]: "",
                              }));
                            }
                          }}
                          getOptionValue={(o) => o.name}
                          getOptionLabel={(o) => o.name}
                          placeholder="Select Part"
                          emptyMessage={listEmptyMessage(partOptionList.error, "No match found.")}
                          invalid={Boolean(fieldErrors[`part_${idx}_name`])}
                          footer={
                            <Row11
                            >
                              <Input
                                placeholder="Custom part name..."
                                value={customPartNames[part._key] || ""}
                                onChange={(e) =>
                                  setCustomPartNames((prev) => ({
                                    ...prev,
                                    [part._key]: e.target.value,
                                  }))
                                }
                                onPointerDown={(e) => e.stopPropagation()}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={
                                  isSavingPart ||
                                  !(customPartNames[part._key] || "").trim()
                                }
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  const customName = (
                                    customPartNames[part._key] || ""
                                  ).trim();
                                  if (!customName || isSavingPart) return;
                                  // 1. Local duplicate check — select existing without hitting API
                                  const normalizedNew = customName
                                    .toLowerCase()
                                    .replace(/\s+/g, "");
                                  const existingOpt = partOptions.find(
                                    (opt) =>
                                      opt.name
                                        .toLowerCase()
                                        .replace(/\s+/g, "") === normalizedNew,
                                  );
                                  if (existingOpt) {
                                    handlePartChange(
                                      idx,
                                      "part_name",
                                      existingOpt.name,
                                    );
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      [`part_${idx}_name`]: "",
                                    }));
                                    setCustomPartNames((prev) => ({
                                      ...prev,
                                      [part._key]: "",
                                    }));
                                    // Close the dropdown smoothly
                                    const input = document.getElementById(
                                      `repairPartTypeahead_${part._key}`,
                                    );
                                    if (input) {
                                      input.focus();
                                      input.dispatchEvent(
                                        new KeyboardEvent("keydown", {
                                          key: "Escape",
                                          bubbles: true,
                                        }),
                                      );
                                    }
                                    return;
                                  }
                                  // 2. Not found locally — POST to create
                                  setIsSavingPart(true);
                                  const result = await callApi<{ partOption?: { id: number; name: string } }>("/api/part-options", {
                                    method: "POST",
                                    body: { name: customName },
                                    fallbackError: "Failed to add part option",
                                  });
                                  setIsSavingPart(false);
                                  const partOption = result.ok ? result.data?.partOption : undefined;
                                  if (partOption) {
                                    dispatch(partOptionsList.add(partOption));
                                    handlePartChange(
                                      idx,
                                      "part_name",
                                      partOption.name,
                                    );
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      [`part_${idx}_name`]: "",
                                    }));
                                    setCustomPartNames((prev) => ({
                                      ...prev,
                                      [part._key]: "",
                                    }));
                                    // Close the dropdown smoothly
                                    const input = document.getElementById(
                                      `repairPartTypeahead_${part._key}`,
                                    );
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
                                    // The server says it exists but the local list missed it: say so inline.
                                    const message = result.ok
                                      ? "Failed to add part option"
                                      : result.status === null
                                        ? "Network error while adding part option"
                                        : result.error !== "This part name already exists"
                                          ? result.error
                                          : "This part already exists — search for it above";
                                    setFieldErrors((prev) => ({ ...prev, [`part_${idx}_name`]: message }));
                                  }
                                }}
                              >
                                {isSavingPart ? (
                                  <Spinner size="sm" />
                                ) : (
                                  <PlusIcon size={16} />
                                )}
                              </Button>
                            </Row11>
                          }
                        />
                      </FormField>

                      {/* Vendor */}
                      <FormField label="Vendor" required htmlFor={`repair-part-vendor-${idx}`}>
                        <Combobox
                          id={`repair-part-vendor-${idx}`}
                          options={vendors}
                          value={part.vendor_id}
                          onValueChange={(val) =>
                            handlePartChange(idx, "vendor_id", val)
                          }
                          getOptionValue={(v) => v.id.toString()}
                          getOptionLabel={(v) => v.name}
                          getOptionDescription={(v) => v.location || undefined}
                          placeholder="Search vendor..."
                          emptyMessage={listEmptyMessage(vendorList.error, "No vendors found.")}
                          footer={
                            <Row7
                              variant="ghost"
                              type="button"
                              onPointerDown={(e) => e.stopPropagation()}
                              onClick={() => {
                                setActiveVendorPartIdx(idx);
                                setShowAddVendor(true);
                              }}
                            >
                              <PlusIcon size={14} />
                              Add New Vendor
                            </Row7>
                          }
                        />
                      </FormField>

                      {/* Cost */}
                      <FormField label="Cost (₹)" required error={fieldErrors[`part_${idx}_cost`]}>
                        {(control) => (
                          <MoneyInput {...control}
                            placeholder="0.00"
                            value={part.cost === "" || part.cost === undefined ? null : Number(part.cost)}
                            onValueChange={(n) => handlePartChange(idx, "cost", n === null ? "" : String(n))}
                            aria-invalid={!!fieldErrors[`part_${idx}_cost`] || undefined}
                          />
                        )}
                      </FormField>

                      {/* Purchase Date */}
                      <FormField label="Purchase Date" required error={fieldErrors[`part_${idx}_date`]}>
                        {(control) => (
                          <DatePicker {...control}
                            today={todayInIndia()}
                            value={part.purchase_date || null}
                            onValueChange={(value) => handlePartChange(idx, "purchase_date", value ?? "")}
                            invalid={!!fieldErrors[`part_${idx}_date`]}
                          />
                        )}
                      </FormField>

                      {/* Warranty Duration */}
                      <FormField label="Warranty" required htmlFor={`repair-part-warranty-${idx}`} error={fieldErrors[`part_${idx}_warranty`]}>
                        <Row12>
                          <NumberInput
                            id={`repair-part-warranty-${idx}`}
                            placeholder="12"
                            value={
                              part.warranty_duration === "" || part.warranty_duration === undefined
                                ? null
                                : Number(part.warranty_duration)
                            }
                            onValueChange={(n) =>
                              handlePartChange(idx, "warranty_duration", n === null ? "" : String(n))
                            }
                            min={1}
                            aria-invalid={!!fieldErrors[`part_${idx}_warranty`] || undefined}
                          />
                          <Select
                            value={part.warranty_duration_unit}
                            onValueChange={(val: "months" | "years") =>
                              handlePartChange(
                                idx,
                                "warranty_duration_unit",
                                val,
                              )
                            }
                          >
                            <StyledSelectTrigger aria-label="Warranty unit">
                              <SelectValue placeholder="Unit" />
                            </StyledSelectTrigger>
                            <SelectContent>
                              <SelectItem value="months">Months</SelectItem>
                              <SelectItem value="years">Years</SelectItem>
                            </SelectContent>
                          </Select>
                        </Row12>
                      </FormField>

                      {/* Notes */}
                      <FormField label="Expiry Date (auto)">
                        {(control) => (
                          <StyledInput2 {...control} type="text" value={part.warranty_expiry ? formatDate(part.warranty_expiry) : ""} readOnly />
                        )}
                      </FormField>
                    </Grid>

                    {/* Notes (Full Width) */}
                    <Stack5 label="Notes">
                      {(control) => (
                        <StyledTextarea {...control}
                          placeholder="Optional"
                          value={part.notes}
                          onChange={(e) =>
                            handlePartChange(idx, "notes", e.target.value)
                          }
                        />
                      )}
                    </Stack5>

                    {/* Part-level error display */}
                    {Object.keys(fieldErrors)
                      .filter((k) => k.startsWith(`part_${idx}_`))
                      .map((k) => (
                        <StyledText2 key={k}>
                          {fieldErrors[k]}
                        </StyledText2>
                      ))}
                  </Stack4>
                ))}

                <Row13
                  variant="ghost"
                  type="button"
                  onClick={addPartRow}
                >
                  <PlusIcon size={14} />
                  Add another part
                </Row13>
              </Stack3>
            )}
          </Box>

          </FormCard>

          {/* ── Status Toggle (edit only) ── */}
          {isEdit && (
            <FormCard title="Status">
            <Row14>
              <Box>
                <StyledBox4>Status</StyledBox4>
                <StyledBox5
                >
                  {formData.status === "Open"
                    ? "This repair is currently open"
                    : "This repair has been closed"}
                </StyledBox5>
              </Box>
              <StyledButton2
                type="button"
                variant={formData.status === "Closed" ? "default" : "outline"}
                onClick={handleStatusToggle}
              >
                {formData.status === "Open" ? "Mark Closed" : "Reopen"}
              </StyledButton2>
            </Row14>
            </FormCard>
          )}
        </Stack>

        {/* ── Error banner ── */}
        {submitError && (
          <StyledError tone="danger" scrollIntoView>
            {submitError}
          </StyledError>
        )}
      </ModalBody>

      {/* ── Footer ── */}
      <ModalFooter
        secondaryAction={{ label: "Cancel" }}
        primaryAction={{ label: loading ? "Saving..." : isMobile ? "Save repair" : isEdit ? "Update Record" : "Save Record", onClick: handleSubmit, icon: <SaveIcon size={16} />, loading: loading }}
      />

      {/* ── Stacked Add Technician Modal ── */}
      <AddTechnicianModal
        isOpen={showAddTechnician}
        onClose={() => setShowAddTechnician(false)}
        onSuccess={handleTechnicianAdded}
        onSpecializationAdded={handleSpecializationAdded}
        specializations={specializations}
        mode="nested"
      />

      {/* ── Stacked Add Vendor Modal ── */}
      <AddVendorModal
        isOpen={showAddVendor}
        onClose={() => setShowAddVendor(false)}
        onSuccess={handleVendorAdded}
      />
    </>
  );
};

// ─── Wrapper — conditionally mounts/unmounts form for state reset ───

const RepairModal: React.FC<RepairModalProps> = (props) => {
  const {
    isOpen,
    onClose,
    onSuccess,
    vehicles,
    technicians,
    specializations,
    repairOptions,
    onIssueAdded,
    onTechnicianAdded,
    onSpecializationAdded,
    mode,
  } = props;

  return (
    <Modal open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <StyledModalContent>
        {isOpen && (
          <RepairForm
            mode={mode}
            record={mode === "edit" ? props.record : undefined}
            defaultVehicleId={
              mode === "create" ? props.defaultVehicleId : undefined
            }
            onClose={onClose}
            onSuccess={onSuccess}
            vehicles={vehicles}
            technicians={technicians}
            specializations={specializations}
            repairOptions={repairOptions}
            onIssueAdded={onIssueAdded}
            onTechnicianAdded={onTechnicianAdded}
            onSpecializationAdded={onSpecializationAdded}
          />
        )}
      </StyledModalContent>
    </Modal>
  );
};

export default RepairModal;
