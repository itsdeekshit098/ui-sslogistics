"use client";

import React, { useState, useCallback, useEffect } from "react";
import { XIcon, PlusIcon, UserPlusIcon } from "@ui/icons";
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
import { Label } from "@ui/components/label";
import { Textarea } from "@ui/components/textarea";
import { Select, SelectContent, SelectItem, SelectValue } from "@ui/components/select";
import { Spinner } from "@ui/components/spinner";
import { AddTechnicianModal } from "@/components/addTechnicianModal";
import { AddVendorModal } from "@/components/addVendorModal";
import { Modal, ModalBody, ModalHeader, ModalTitle, ModalDescription, ModalFooter } from "@ui/components/modal";
import { computeExpiryDateFromStrings as computeExpiryDate } from "@/utils/warrantyExpiry";
import { vehicleLabel } from "@/lib/vehicleLabel";
import { DatePicker } from "@ui/components/datePicker";
import { MoneyInput } from "@ui/components/moneyInput";
import { NumberInput } from "@ui/components/numberInput";
import { todayInIndia } from "@/lib/dateOnly";
import { Box } from "@ui/components/box";
import { StyledSpinner, Grid, Grid2, Grid3, Row, Row10, Row11, Row12, Row13, Row14, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, Stack4, Stack5, StyledBox, StyledBox2, StyledBox3, StyledBox4, StyledBox5, StyledBox6, StyledButton, StyledButton2, StyledInput, StyledInput2, StyledLabel, StyledModalContent, StyledPackageIcon, StyledPlusIcon, StyledSaveIcon, StyledSelectTrigger, StyledSettingsIcon, StyledText, StyledText2, StyledText3, StyledText4, StyledTextarea, StyledZapIcon } from "./repairModal.styled";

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
  return {
    _key: createPartKey(),
    part_name: "",
    vendor_id: "",
    cost: "",
    purchase_date: new Date().toISOString().split("T")[0],
    warranty_duration: "12",
    warranty_duration_unit: "months",
    warranty_expiry: "",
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
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [partOptions, setPartOptions] = useState<
    { id: number; name: string }[]
  >([]);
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

  // Fetch vendors and part options when parts section opens
  useEffect(() => {
    if (!showParts) return;
    if (vendors.length === 0) {
      fetch("/api/vendors?pageSize=100")
        .then((r) => r.json())
        .then((d) => {
          if (d.success) setVendors(d.data.data);
        })
        .catch(() => {});
    }
    if (partOptions.length === 0) {
      fetch("/api/part-options?limit=100")
        .then((r) => r.json())
        .then((d) => {
          if (d.success) setPartOptions(d.data.data);
        })
        .catch(() => {});
    }
  }, [showParts, vendors.length, partOptions.length]);

  const handleVendorAdded = (newVendor: Vendor) => {
    setVendors((prev) => [...prev, newVendor]);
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
    onSpecializationAdded(newSpec);
  };

  const handleTechnicianAdded = (newTech: Technician) => {
    onTechnicianAdded(newTech);
    setFormData((prev) => ({ ...prev, technicianId: newTech.id.toString() }));
    setShowAddTechnician(false);
  };

  const handleClose = useCallback(() => {
    if (!loading) onClose();
  }, [loading, onClose]);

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

    try {
      const response = await fetch("/api/repair-issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: formData.category,
          name: trimmed,
        }),
      });
      const data = await response.json();

      if (response.ok) {
        const newIssueName = data.data.issue.name;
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
          issues: data.error || "Failed to add issue",
        }));
      }
    } catch {
      setFieldErrors((prev) => ({
        ...prev,
        issues: "Network error while adding issue",
      }));
    } finally {
      setAddingIssue(false);
    }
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

    try {
      const url = "/api/repair-records";
      let response: Response;

      if (isEdit && record) {
        // PUT
        response = await fetch(url, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: record.id,
            issues: formData.issues,
            description: formData.description || undefined,
            cost: Number(formData.cost),
            technician_id: parseInt(formData.technicianId),
            status: formData.status,
            parts: showParts ? buildPartsPayload() : [],
          }),
        });
      } else {
        // POST
        response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vehicle_id: parseInt(formData.vehicleId),
            repair_date: new Date(formData.date).toISOString(),
            category: formData.category,
            issues: formData.issues,
            description: formData.description || undefined,
            cost: Number(formData.cost),
            technician_id: parseInt(formData.technicianId),
            parts: showParts ? buildPartsPayload() : undefined,
          }),
        });
      }

      const data = await response.json();

      if (response.ok) {
        await onSuccess();
        setLoading(false);
        onClose();
      } else {
        setSubmitError(data.error || "Failed to save record");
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

  return (
    <>
      <ModalHeader>
        <ModalTitle>
          {isEdit ? "Edit Repair Record" : "New Repair Record"}
        </ModalTitle>
        <ModalDescription>
          {isEdit
            ? "Update repair details or close this record."
            : "Record a new repair entry for a vehicle."}
        </ModalDescription>
      </ModalHeader>

      <ModalBody>
        <Stack>
          {/* ── Vehicle ── */}
          <Stack2>
            <StyledLabel>
              Vehicle
              {!isEdit && <StyledText>*</StyledText>}
            </StyledLabel>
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
                  getOptionKeywords={(v) => [
                    v.vehicle_number,
                    v.company,
                    v.model,
                  ]}
                  placeholder="Search vehicle..."
                  emptyMessage="No vehicles found."
                  invalid={Boolean(fieldErrors.vehicleId)}
                />
                {fieldErrors.vehicleId && (
                  <StyledText2>{fieldErrors.vehicleId}</StyledText2>
                )}
              </>
            )}
          </Stack2>

          {/* ── Date ── */}
          <Stack2>
            <Label htmlFor="date">
              Date <StyledText>*</StyledText>
            </Label>
            {isEdit ? (
              <Row
              >
                {formData.date}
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
                {fieldErrors.date && (
                  <StyledText2>{fieldErrors.date}</StyledText2>
                )}
              </>
            )}
          </Stack2>

          {/* ── Category (radio-style cards) ── */}
          <Stack2>
            <StyledLabel>
              Category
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
                      Battery, lights, wiring…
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
                      Engine, brakes, clutch…
                    </StyledBox2>
                  </Box>
                  <StyledSettingsIcon
                    size={20}
                  />
                </Row3>
              </Grid>
            )}

            {fieldErrors.category && (
              <StyledText2>{fieldErrors.category}</StyledText2>
            )}
          </Stack2>

          {/* ── Sub-issues (Combobox) ── */}
          {formData.category && (
            <Stack2>
              <StyledLabel>Specific Issues</StyledLabel>
              <Combobox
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
                      >
                        {addingIssue ? (
                          <Spinner size="sm" />
                        ) : (
                          <StyledPlusIcon
                            size={16}
                          />
                        )}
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
                <StyledText2>{fieldErrors.issues}</StyledText2>
              )}
            </Stack2>
          )}

          {/* ── Technician & Cost ── */}
          <Grid3>
            <Stack2>
              <Label htmlFor="technician">
                Technician <StyledText>*</StyledText>
              </Label>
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
                placeholder="Search technician..."
                emptyMessage="No technicians found."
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
              {fieldErrors.technicianId && (
                <StyledText2>
                  {fieldErrors.technicianId}
                </StyledText2>
              )}
            </Stack2>
            <Stack2>
              <Label htmlFor="cost">
                Cost (₹) <StyledText>*</StyledText>
              </Label>
              <MoneyInput
                id="cost"
                placeholder="0.00"
                value={formData.cost === "" ? null : Number(formData.cost)}
                onValueChange={(amount) => setField("cost", amount === null ? "" : String(amount))}
                aria-invalid={fieldErrors.cost ? true : undefined}
              />
              {fieldErrors.cost && (
                <StyledText2>{fieldErrors.cost}</StyledText2>
              )}
            </Stack2>
          </Grid3>

          {/* ── Description ── */}
          <Stack2>
            <Label htmlFor="description">Description / Notes</Label>
            <Textarea
              id="description"
              placeholder="Describe the work done or parts replaced..."
              value={formData.description}
              onChange={handleChange}
              rows={3}
            />
          </Stack2>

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
                      <Stack2>
                        <Label>Part Name *</Label>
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
                          emptyMessage="No match found."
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
                                  try {
                                    const res = await fetch(
                                      "/api/part-options",
                                      {
                                        method: "POST",
                                        headers: {
                                          "Content-Type": "application/json",
                                        },
                                        body: JSON.stringify({
                                          name: customName,
                                        }),
                                      },
                                    );
                                    const json = await res.json();
                                    if (res.ok && json.data?.partOption) {
                                      setPartOptions((prev) => [
                                        ...prev,
                                        json.data.partOption,
                                      ]);
                                      handlePartChange(
                                        idx,
                                        "part_name",
                                        json.data.partOption.name,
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
                                      // API says already exists but local check missed it — show inline error
                                      setFieldErrors((prev) => ({
                                        ...prev,
                                        [`part_${idx}_name`]:
                                          json.error !== "This part name already exists"
                                            ? json.error || "Failed to add part option"
                                            : "This part already exists — search for it above",
                                      }));
                                    }
                                  } catch {
                                    setFieldErrors((prev) => ({
                                      ...prev,
                                      [`part_${idx}_name`]:
                                        "Network error while adding part option",
                                    }));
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
                            </Row11>
                          }
                        />
                        {fieldErrors[`part_${idx}_name`] && (
                          <StyledText2>
                            {fieldErrors[`part_${idx}_name`]}
                          </StyledText2>
                        )}
                      </Stack2>

                      {/* Vendor */}
                      <Stack2>
                        <Label>Vendor *</Label>
                        <Combobox
                          options={vendors}
                          value={part.vendor_id}
                          onValueChange={(val) =>
                            handlePartChange(idx, "vendor_id", val)
                          }
                          getOptionValue={(v) => v.id.toString()}
                          getOptionLabel={(v) => v.name}
                          getOptionDescription={(v) => v.location || undefined}
                          placeholder="Search vendor..."
                          emptyMessage="No vendors found."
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
                      </Stack2>

                      {/* Cost */}
                      <Stack2>
                        <Label>Cost (₹) *</Label>
                        <MoneyInput
                          placeholder="0.00"
                          value={part.cost === "" || part.cost === undefined ? null : Number(part.cost)}
                          onValueChange={(n) => handlePartChange(idx, "cost", n === null ? "" : String(n))}
                          aria-invalid={!!fieldErrors[`part_${idx}_cost`] || undefined}
                        />
                        {fieldErrors[`part_${idx}_cost`] && (
                          <StyledText2>
                            {fieldErrors[`part_${idx}_cost`]}
                          </StyledText2>
                        )}
                      </Stack2>

                      {/* Purchase Date */}
                      <Stack2>
                        <Label>Purchase Date *</Label>
                        <DatePicker
                          today={todayInIndia()}
                          value={part.purchase_date || null}
                          onValueChange={(value) => handlePartChange(idx, "purchase_date", value ?? "")}
                          invalid={!!fieldErrors[`part_${idx}_date`]}
                        />
                        {fieldErrors[`part_${idx}_date`] && (
                          <StyledText2>
                            {fieldErrors[`part_${idx}_date`]}
                          </StyledText2>
                        )}
                      </Stack2>

                      {/* Warranty Duration */}
                      <Stack2>
                        <Label>Warranty *</Label>
                        <Row12>
                          <NumberInput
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
                            <StyledSelectTrigger>
                              <SelectValue placeholder="Unit" />
                            </StyledSelectTrigger>
                            <SelectContent>
                              <SelectItem value="months">Months</SelectItem>
                              <SelectItem value="years">Years</SelectItem>
                            </SelectContent>
                          </Select>
                        </Row12>
                        {fieldErrors[`part_${idx}_warranty`] && (
                          <StyledText2>
                            {fieldErrors[`part_${idx}_warranty`]}
                          </StyledText2>
                        )}
                      </Stack2>

                      {/* Notes */}
                      <Stack2>
                        <Label>Expiry Date (auto)</Label>
                        <StyledInput2 type="text" value={part.warranty_expiry} readOnly />
                      </Stack2>
                    </Grid>

                    {/* Notes (Full Width) */}
                    <Stack5>
                      <Label>Notes</Label>
                      <StyledTextarea
                        placeholder="Optional"
                        value={part.notes}
                        onChange={(e) =>
                          handlePartChange(idx, "notes", e.target.value)
                        }
                      />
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

          {/* ── Status Toggle (edit only) ── */}
          {isEdit && (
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
          )}
        </Stack>

        {/* ── Error banner ── */}
        {submitError && (
          <StyledBox6>
            {submitError}
          </StyledBox6>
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
            <StyledSaveIcon size={16} />
          )}
          {loading ? "Saving..." : isEdit ? "Update Record" : "Save Record"}
        </Button>
      </ModalFooter>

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
