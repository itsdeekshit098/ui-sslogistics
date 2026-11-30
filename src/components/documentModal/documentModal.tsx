import { useState } from "react";
import { DatePicker } from "@ui/components/datePicker";
import { todayInIndia } from "@/lib/dateOnly";
import { callApi } from "@/lib/callApi";
import { Modal, ModalDescription, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Trash2Icon } from "@ui/icons";
import { DocumentModalProps } from "./documentModal.types";
import { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { Skeleton } from "@ui/components/skeleton";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { DocumentPreviewModal } from "@/components/documentPreviewModal";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Box2, Box3, Box4, ComponentsDocumentModalDocumentModalButton1, ComponentsDocumentModalDocumentModalButton2, Grid, Paragraph2, Row2, Row3, Row4, Row5, Stack, Stack2, Stack3, StyledButton, StyledFileInput, StyledModalContent, StyledUploadCloudIcon, Text2, StyledEyeIcon } from "./documentModal.styled";

interface DocumentApiResponse {
  error?: string;
  filePath?: string;
}

/** Years a validity date can plausibly have. */
const MIN_DATE = "1900-01-01";
const MAX_DATE = "2100-12-31";
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export function DocumentModal({
  isOpen,
  onClose,
  vehicle,
  onUpdate,
}: DocumentModalProps) {
  const [loadingFields, setLoadingFields] = useState<string[]>([]);
  const [localVehicle, setLocalVehicle] = useState<Vehicle | null>(vehicle);
  const [deleteDocTarget, setDeleteDocTarget] = useState<{
    key: string;
    filePath: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  /** State for the in-app document preview modal. */
  const [previewFile, setPreviewFile] = useState<{
    path: string;
    label: string;
  } | null>(null);

  // A local copy, so a change shows at once; a new vehicle from the page replaces it.
  const [seenVehicle, setSeenVehicle] = useState(vehicle);
  if (seenVehicle !== vehicle) {
    setSeenVehicle(vehicle);
    setLocalVehicle(vehicle);
  }

  // FC and Insurance are the two document types with validity dates, which
  // makes their cards taller (two date inputs, plus a helper line when
  // empty) than the plain upload/view cards below. Ordered so those two
  // share the first grid row instead of each being paired with a shorter
  // card and leaving a gap underneath it.
  const docTypes = [
    {
      key: "fc_url",
      label: "Fitness Certificate (FC)",
      dateFields: { start: "fc_start_date", end: "fc_end_date" } as const,
    },
    {
      key: "insurance_url",
      label: "Insurance",
      dateFields: {
        start: "insurance_start_date",
        end: "insurance_end_date",
      } as const,
    },
    { key: "rc_url", label: "Registration (RC)" },
    { key: "permit_url", label: "Permit" },
    { key: "pollution_url", label: "Pollution (PUC)" },
    { key: "tax_url", label: "Road Tax" },
  ];

  const handleDateChange = async (field: string, value: string) => {
    if (!localVehicle) return;

    const previous = (localVehicle as unknown as Record<string, unknown>)[field];
    setLocalVehicle((prev) =>
      prev ? ({ ...prev, [field]: value || null } as Vehicle) : null,
    );
    setErrorMsg(null);

    const result = await callApi("/api/vehicles", {
      method: "PUT",
      body: { id: localVehicle.id, [field]: value || null },
      fallbackError: "Failed to save date",
    });

    if (result.ok) {
      // fc_status/insurance_status are computed server-side from these
      // dates, so a plain local patch of the raw date can't refresh them —
      // tell the parent to refetch.
      onUpdate(field, value || null);
      return;
    }

    // Put back what the server still has so the field doesn't show a date
    // that was refused.
    // Only if the field still holds the value that failed: a later edit may
    // have already replaced it, and must not be undone by this older failure.
    setLocalVehicle((prev) =>
      prev && ((prev as unknown as Record<string, unknown>)[field] ?? "") === value
        ? ({ ...prev, [field]: previous ?? null } as Vehicle)
        : prev,
    );
    setErrorMsg(`Failed to save date: ${result.error}`);
  };

  /**
   * View a document in an in-app preview modal.
   * The preview modal uses a server-side proxy — Supabase URLs are never exposed.
   */
  const handleView = (filePath: string, label: string) => {
    setPreviewFile({ path: filePath, label });
  };

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    documentType: string,
  ) => {
    if (!e.target.files || e.target.files.length === 0 || !vehicle) return;
    const file = e.target.files[0];

    setErrorMsg(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg(`Upload failed: "${file.name}" exceeds the 10 MB limit`);
      e.target.value = "";
      return;
    }
    setLoadingFields((prev) =>
      prev.includes(documentType) ? prev : [...prev, documentType],
    );

    const formData = new FormData();
    formData.append("file", file);
    formData.append("vehicleId", vehicle.id.toString());
    // Package the human-readable number securely, formatting spaces out for URLs
    formData.append(
      "vehicleNumber",
      vehicle.vehicle_number.replace(/\s+/g, "-").toUpperCase(),
    );
    formData.append("documentType", documentType);

    const result = await callApi<DocumentApiResponse | null>("/api/vehicles/documents", {
      method: "POST",
      body: formData,
      fallbackError: "Upload failed",
    });
    setLoadingFields((prev) => prev.filter((key) => key !== documentType));
    e.target.value = ""; // Reset input

    if (!result.ok) {
      setErrorMsg(`Upload failed: ${result.error}`);
      return;
    }
    const resData: DocumentApiResponse = result.data ?? {};

    // Immediately update the local state with the file path
    if (resData.filePath) {
      setLocalVehicle((prev) =>
        prev
          ? ({ ...prev, [documentType]: resData.filePath } as Vehicle)
          : null,
      );
    }

    onUpdate(documentType, resData.filePath); // Pass updated file path to parent
  };

  const executeDelete = async () => {
    if (!vehicle || !deleteDocTarget) return;

    setErrorMsg(null);
    const { key: documentType, filePath } = deleteDocTarget;
    setDeleteDocTarget(null);
    setLoadingFields((prev) =>
      prev.includes(documentType) ? prev : [...prev, documentType],
    );
    const result = await callApi("/api/vehicles/documents", {
      method: "DELETE",
      body: { vehicleId: vehicle.id, documentType, filePath },
      fallbackError: "Delete failed",
    });
    setLoadingFields((prev) => prev.filter((key) => key !== documentType));
    if (!result.ok) {
      setErrorMsg(`Delete failed: ${result.error}`);
      return;
    }

    // The API also clears the paired start/end validity dates for
    // fc_url/insurance_url (a deleted document shouldn't leave a stale
    // expiry date behind) — mirror that locally and tell the parent.
    const dateFields = docTypes.find((d) => d.key === documentType)
      ?.dateFields;

    setLocalVehicle((prev) => {
      if (!prev) return null;
      const next = { ...prev, [documentType]: null } as Vehicle;
      if (dateFields) {
        (next as unknown as Record<string, unknown>)[dateFields.start] =
          null;
        (next as unknown as Record<string, unknown>)[dateFields.end] = null;
      }
      return next;
    });

    onUpdate(documentType, null);
    if (dateFields) {
      onUpdate(dateFields.start, null);
      onUpdate(dateFields.end, null);
    }
  };

  if (!localVehicle) return null;

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <StyledModalContent>
        <Box2 className="scrollbar-custom">
          <ModalHeader>
            <ModalTitle>Document Management</ModalTitle>
            <ModalDescription>
              Documents for {localVehicle.vehicle_number} |{" "}
              {localVehicle.company} {localVehicle.model}
            </ModalDescription>
          </ModalHeader>

          {errorMsg && (
            <Row2>
              <Text>{errorMsg}</Text>
              <StyledButton
                variant="ghost"
                size="icon"
                onClick={() => setErrorMsg(null)}
              >
                &times;
              </StyledButton>
            </Row2>
          )}

          <Grid>
            {docTypes.map((doc) => {
              const filePath = localVehicle[doc.key as keyof Vehicle] as
                | string
                | undefined;
              const isLoading = loadingFields.includes(doc.key);

              return (
                <Stack key={doc.key}>
                  <Box>
                    <Row3 level={4}>{doc.label}</Row3>
                  </Box>

                  {isLoading ? (
                    <Box3>
                      <Skeleton width="100%" height="100%" borderRadius="8px" />
                    </Box3>
                  ) : filePath ? (
                    <Row4>
                      <ComponentsDocumentModalDocumentModalButton1
                        data-testid="components-documentModal-documentModal-button-1"
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(filePath, doc.label)}
                      >
                        <StyledEyeIcon size={16} />
                        View
                      </ComponentsDocumentModalDocumentModalButton1>
                      <ComponentsDocumentModalDocumentModalButton2
                        data-testid="components-documentModal-documentModal-button-2"
                        variant="outline"
                        size="icon"
                        aria-label={`Delete ${doc.label}`}
                        title={`Delete ${doc.label}`}
                        onClick={() =>
                          setDeleteDocTarget({ key: doc.key, filePath })
                        }
                        disabled={isLoading}
                      >
                        <Trash2Icon size={16} />
                      </ComponentsDocumentModalDocumentModalButton2>
                    </Row4>
                  ) : (
                    <Box>
                      <Stack2>
                        <StyledFileInput
                          accept=".pdf,.png,.jpg,.jpeg"
                          onChange={(e) => handleUpload(e, doc.key)}
                          disabled={isLoading}
                        />
                        <StyledUploadCloudIcon size={20} />
                        <Text2>
                          Upload Document
                        </Text2>
                      </Stack2>
                    </Box>
                  )}

                  {doc.dateFields && (
                    <Stack3>
                      <Row5>
                        <Box4 forwardedAs="label">Start</Box4>
                        <DatePicker
                          aria-label={`${doc.label} start date`}
                          value={
                            (localVehicle[
                              doc.dateFields.start as keyof Vehicle
                            ] as string | undefined) ?? null
                          }
                          disabled={!filePath}
                          today={todayInIndia()}
                          min={MIN_DATE}
                          max={MAX_DATE}
                          clearable
                          onValueChange={(value) =>
                            handleDateChange(doc.dateFields!.start, value ?? "")
                          }
                        />
                      </Row5>
                      <Row5>
                        <Box4 forwardedAs="label">End</Box4>
                        <DatePicker
                          aria-label={`${doc.label} end date`}
                          value={
                            (localVehicle[
                              doc.dateFields.end as keyof Vehicle
                            ] as string | undefined) ?? null
                          }
                          disabled={!filePath}
                          today={todayInIndia()}
                          min={MIN_DATE}
                          max={MAX_DATE}
                          clearable
                          onValueChange={(value) =>
                            handleDateChange(doc.dateFields!.end, value ?? "")
                          }
                        />
                      </Row5>
                      {!filePath && (
                        <Paragraph2>
                          Upload the document to set validity dates.
                        </Paragraph2>
                      )}
                    </Stack3>
                  )}
                </Stack>
              );
            })}
          </Grid>
        </Box2>
      </StyledModalContent>

      <ConfirmModal
        isOpen={!!deleteDocTarget}
        onClose={() =>
          (!deleteDocTarget || !loadingFields.includes(deleteDocTarget.key)) &&
          setDeleteDocTarget(null)
        }
        onConfirm={executeDelete}
        title="Delete Document"
        description="Are you sure you want to delete this document? This action cannot be undone."
        confirmText="Delete"
        isLoading={
          !!deleteDocTarget && loadingFields.includes(deleteDocTarget.key)
        }
      />

      {/* In-app document preview — renders via server-side proxy, never exposes Supabase URLs */}
      {previewFile && (
        <DocumentPreviewModal
          isOpen={!!previewFile}
          onClose={() => setPreviewFile(null)}
          filePath={previewFile.path}
          label={previewFile.label}
        />
      )}
    </Modal>
  );
}
