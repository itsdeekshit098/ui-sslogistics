import { prepareUpload } from "@/lib/prepareUpload";
import { useState } from "react";
import { DatePicker } from "@ui/components/datePicker";
import { todayInIndia } from "@/lib/dateOnly";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { DATED_PAPERS, type PaperKey } from "@/lib/datedPapers";
import { Modal, ModalBody, ModalContent, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "@ui/components/modal";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { FormCard } from "@ui/components/formCard";
import { FormField } from "@ui/components/formField";
import { ListRow } from "@ui/mobile/listRow";
import { CameraIcon, EyeIcon, FileTextIcon, UploadCloudIcon } from "@ui/icons";
import { formatDate } from "@/lib/format";
import { spacedPlate } from "@/components/tripBookingsPage/tripBookingsPhone.utils";
import { Trash2Icon } from "@ui/icons";
import { DocumentModalProps } from "./documentModal.types";
import { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { Skeleton } from "@ui/components/skeleton";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { DocumentPreviewModal, vehicleDocumentUrl } from "@/components/documentPreviewModal";
import { PhoneDownloadLink } from "@/components/phoneViewerHead";
import { Box } from "@ui/components/box";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { getVehicleTypeLabel } from "@/components/vehiclesPage/vehiclesPage.utils";
import { paperWhen } from "@/components/vehicleDetailPage/vehicleDetailPhone.utils";
import { PapersPhone } from "./papersPhone";
import { deletePaperWords } from "./papersPhone.utils";
import { Text } from "@ui/components/text";
import { Box2, Box3, Box4, ComponentsDocumentModalDocumentModalButton1, ComponentsDocumentModalDocumentModalButton2, Grid, Paragraph2, Row2, Row3, Row4, Row5, Stack, Stack2, Stack3, StyledButton, StyledFileInput, StyledModalContent, StyledUploadCloudIcon, Text2, StyledEyeIcon, UploadChoices, UploadChoice, DateGrid, DeleteButton, FileHead, FileTile, FileKind, FileText, FileTitle, FileLine, FileButtons, CardHeading } from "./documentModal.styled";

interface DocumentApiResponse {
  error?: string;
  filePath?: string;
}

/** Years a validity date can plausibly have. */
const MIN_DATE = "1900-01-01";
const MAX_DATE = "2100-12-31";
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** What each paper is called here: over its card, and in "Renew …" and "Take a photo of the …". */
const DOC_WORDS: Record<PaperKey, { label: string; short: string }> = {
  fc: { label: "Fitness Certificate (FC)", short: "FC" },
  insurance: { label: "Insurance", short: "insurance" },
  permit: { label: "Permit", short: "permit" },
  pollution: { label: "Pollution (PUC)", short: "pollution certificate" },
  tax: { label: "Road Tax", short: "road tax" },
};

export function DocumentModal({
  isOpen,
  onClose,
  vehicle,
  onUpdate,
  only,
  upload = false,
}: DocumentModalProps) {
  const saved = useSavedToast();
  const [loadingFields, setLoadingFields] = useState<string[]>([]);
  const [localVehicle, setLocalVehicle] = useState<Vehicle | null>(vehicle);
  const [deleteDocTarget, setDeleteDocTarget] = useState<{
    key: string;
    filePath: string;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isMobile = useIsMobile();
  /** On a phone, the paper picked from the Papers sheet, opened in its own sheet. */
  const [picked, setPicked] = useState<string | null>(null);
  if (!isOpen && picked) setPicked(null);
  /** On one paper's sheet, the upload view of a paper already on file (Renew, Replace file). */
  const [renewing, setRenewing] = useState(upload);
  const shownKey = only ?? picked;
  const [renewingFor, setRenewingFor] = useState(shownKey);
  if (renewingFor !== shownKey) {
    setRenewingFor(shownKey);
    setRenewing(upload);
  }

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

  // The dated papers come first and RC last: its card is shorter, with no dates under it.
  const docTypes = [
    ...DATED_PAPERS.map((p) => ({ key: p.url as string, ...DOC_WORDS[p.key], dateFields: { start: p.start, end: p.end }, status: p.status })),
    { key: "rc_url", label: "Registration (RC)", short: "RC", dateFields: undefined, status: undefined },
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
      // The papers' statuses are computed server-side from these
      // dates, so a plain local patch of the raw date can't refresh them —
      // tell the parent to refetch.
      onUpdate(field, value || null);
      saved(value ? "Date saved" : "Date removed");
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
    const input = e.target;
    setErrorMsg(null);
    setLoadingFields((prev) =>
      prev.includes(documentType) ? prev : [...prev, documentType],
    );
    const file = await prepareUpload(e.target.files[0]);

    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg(`Upload failed: "${file.name}" exceeds the 10 MB limit`);
      input.value = "";
      setLoadingFields((prev) => prev.filter((key) => key !== documentType));
      return;
    }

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
    saved("Paper saved");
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
    setRenewing(false);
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
    saved("Paper deleted");

    // The API also clears the paired start/end validity dates (a deleted document shouldn't leave a stale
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

  const deletingPaper = docTypes.find((d) => d.key === deleteDocTarget?.key);
  const deleteConfirm = (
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
        phone={
          deleteDocTarget &&
          deletingPaper && {
            ...deletePaperWords(
              {
                key: deletingPaper.key,
                label: deletingPaper.label,
                end: deletingPaper.dateFields ? ((localVehicle[deletingPaper.dateFields.end as keyof Vehicle] as string | null) ?? null) : null,
                dated: !!deletingPaper.dateFields,
              },
              deleteDocTarget.filePath,
              localVehicle.vehicle_number,
            ),
            icon: <FileTextIcon size={20} />,
            tone: "danger",
          }
        }
      />
  );

  const singleKey = only ?? (isMobile ? picked : null);
  const single = singleKey ? docTypes.find((d) => d.key === singleKey) : undefined;
  // Opened from the Papers sheet, × goes back to it rather than closing both.
  const closeSingle = only ? onClose : () => setPicked(null);
  if (single) {
    const filePath = localVehicle[single.key as keyof Vehicle] as string | undefined;
    const isLoading = loadingFields.includes(single.key);
    const dateValue = (field: string) => (localVehicle[field as keyof Vehicle] as string | undefined) ?? null;
    const end = single.dateFields ? dateValue(single.dateFields.end) : null;
    const fileName = filePath?.split("/").pop() ?? "";
    const isPdf = /\.pdf$/i.test(fileName);
    const status = single.status ? localVehicle[single.status] : null;
    const due = Boolean(filePath && end && (status === "expired" || status === "expiring_soon"));
    // A paper on file shows itself first; Renew or Replace file opens the upload.
    const uploading = !filePath || renewing;

    const dates = single.dateFields && (
      <DateGrid>
        {(["start", "end"] as const).map((which) => (
          <FormField key={which} label={which === "start" ? "Starts" : "Ends"} htmlFor={`doc-${which}`}>
            {(control) => (
              <DatePicker
                {...control}
                value={dateValue(single.dateFields![which])}
                disabled={!filePath}
                today={todayInIndia()}
                min={MIN_DATE}
                max={MAX_DATE}
                clearable
                onValueChange={(value) => handleDateChange(single.dateFields![which], value ?? "")}
              />
            )}
          </FormField>
        ))}
      </DateGrid>
    );

    return (
      <Modal open={isOpen} onOpenChange={closeSingle}>
        <ModalContent data-testid="document-sheet">
          <ModalHeader>
            <ModalTitle>{filePath && renewing ? `New ${single.short}` : single.label}</ModalTitle>
            <ModalDescription>{spacedPlate(localVehicle.vehicle_number)}</ModalDescription>
          </ModalHeader>
          <ModalBody>
            {errorMsg && (
              <Alert tone="danger" size="sm">
                {errorMsg}
              </Alert>
            )}
            {due && !renewing && end && (
              <Alert tone={status === "expired" ? "danger" : "warning"} size="sm">
                <Text as="strong">
                  {paperWhen(end, todayInIndia())}
                </Text>
                , on {formatDate(end)}. Renew it to add the new one and its dates.
              </Alert>
            )}

            {filePath && !renewing && (
              <FormCard>
                <FileHead>
                  <FileTile $tone={status === "expired" ? "danger" : status === "expiring_soon" ? "warning" : "primary"}>
                    <FileTextIcon size={22} />
                    <FileKind>{isPdf ? "PDF" : "IMG"}</FileKind>
                  </FileTile>
                  <FileText>
                    <FileTitle>{fileName}</FileTitle>
                    <FileLine>{end ? `Valid until ${formatDate(end)}` : "Uploaded"}</FileLine>
                  </FileText>
                  <PhoneDownloadLink
                    href={vehicleDocumentUrl(filePath, true)}
                    label={`Download ${single.label}`}
                    testId="document-sheet-download"
                  />
                </FileHead>
                <FileButtons>
                  <Button variant="tonal" onClick={() => handleView(filePath, single.label)}>
                    <EyeIcon size={18} />
                    View
                  </Button>
                  <Button variant="outline" onClick={() => setRenewing(true)} data-testid="document-sheet-replace">
                    <UploadCloudIcon size={18} />
                    Replace file
                  </Button>
                </FileButtons>
              </FormCard>
            )}

            {filePath && !renewing && single.dateFields && (
              <FormCard>
                <CardHeading level={2}>Valid</CardHeading>
                {dates}
                <Paragraph2>Saved as soon as you pick a date.</Paragraph2>
              </FormCard>
            )}

            {uploading && filePath && (
              <FormCard>
                <ListRow
                  variant="bare"
                  icon={<FileTextIcon size={20} />}
                  tone={status === "expired" ? "danger" : status === "expiring_soon" ? "warning" : "neutral"}
                  title={fileName}
                  lines={[end ? `Current · ends ${formatDate(end)}` : "Current"]}
                  actions={
                    <Button size="sm" variant="secondary" onClick={() => handleView(filePath, single.label)}>
                      View
                    </Button>
                  }
                />
              </FormCard>
            )}
            {uploading && (
              <FormCard>
                <UploadChoices>
                  <UploadChoice $busy={isLoading}>
                    <StyledFileInput
                      accept="image/*"
                      capture="environment"
                      aria-label={`Take a photo of the ${single.short}`}
                      onChange={(e) => handleUpload(e, single.key)}
                      disabled={isLoading}
                    />
                    <CameraIcon size={20} />
                    Take photo
                  </UploadChoice>
                  <UploadChoice $busy={isLoading}>
                    <StyledFileInput
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.heif"
                      aria-label={`Choose a file for the ${single.short}`}
                      onChange={(e) => handleUpload(e, single.key)}
                      disabled={isLoading}
                    />
                    <FileTextIcon size={20} />
                    {isLoading ? "Uploading…" : "Choose file"}
                  </UploadChoice>
                </UploadChoices>
                {dates}
                {single.dateFields && (
                  <Paragraph2>
                    {filePath
                      ? "It shows as due 30 days before it ends. Each change is saved at once."
                      : "Upload the document to set its dates."}
                  </Paragraph2>
                )}
              </FormCard>
            )}

            {filePath && !renewing && (
              <DeleteButton
                variant="ghost"
                onClick={() => setDeleteDocTarget({ key: single.key, filePath })}
                disabled={isLoading}
                data-testid="document-sheet-delete"
              >
                Delete this paper
              </DeleteButton>
            )}
          </ModalBody>
          {/* Everything saves as it is set, so × is the way out; the foot is for the next thing to do. */}
          {filePath && (renewing || single.dateFields) && (
            <ModalFooter>
              {renewing ? (
                <Button variant="secondary" onClick={() => setRenewing(false)} disabled={isLoading}>
                  Keep the current one
                </Button>
              ) : (
                <Button onClick={() => setRenewing(true)} data-testid="document-sheet-renew">
                  Renew {single.short}
                </Button>
              )}
            </ModalFooter>
          )}
        </ModalContent>
        {deleteConfirm}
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

  if (isMobile) {
    return (
      <Modal open={isOpen} onOpenChange={onClose}>
        <ModalContent data-testid="papers-sheet">
          <ModalHeader>
            <ModalTitle>Papers</ModalTitle>
            <ModalDescription>
              {[spacedPlate(localVehicle.vehicle_number), getVehicleTypeLabel(localVehicle.vehicle_type)].filter(Boolean).join(" · ")}
            </ModalDescription>
          </ModalHeader>
          <ModalBody>
            {errorMsg && (
              <Alert tone="danger" size="sm">
                {errorMsg}
              </Alert>
            )}
            <PapersPhone
              vehicle={localVehicle}
              today={todayInIndia()}
              busy={(key) => loadingFields.includes(key)}
              onView={handleView}
              onOpen={setPicked}
              onDelete={(key, filePath) => setDeleteDocTarget({ key, filePath })}
            />
          </ModalBody>
        </ModalContent>
        {deleteConfirm}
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
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.heif"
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

{deleteConfirm}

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
