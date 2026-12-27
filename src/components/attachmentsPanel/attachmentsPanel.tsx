"use client";

import { deleteWords } from "@/lib/confirmWords";
import { useLoadData } from "@/hooks/useLoadData";
import { ErrorState } from "@ui/patterns/errorState";
import { Alert } from "@ui/components/alert";
import { useRef, useState } from "react";
import { callApi } from "@/lib/callApi";
import { useSavedToast } from "@/hooks/useSavedToast";
import { saveBlob } from "@/lib/saveFile";
import JSZip from "jszip";
import { Button } from "@ui/components/button";
import { Spinner } from "@ui/components/spinner";
import { ConfirmModal } from "@ui/patterns/confirmModal";
import { Modal } from "@ui/components/modal";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { SHRINK_OVER_BYTES, prepareUpload } from "@/lib/prepareUpload";
import { useFileDownload } from "@/hooks/useFileDownload";
import { PhoneViewerHead } from "@/components/phoneViewerHead";
import { StyledFileInput as ChoiceInput, UploadChoice, UploadChoices } from "@/components/documentModal/documentModal.styled";
import { UploadCloudIcon, CameraIcon, EyeIcon, DownloadIcon, Trash2Icon, FileTextIcon, CheckIcon, PlusIcon, XIcon } from "@ui/icons";
import {
  formatFileSize,
  isImageMime,
  type Attachment,
  type AttachmentsPanelProps,
} from "./attachmentsPanel.types";
import { Paragraph } from "@ui/components/text";
import { Box3, Box4, Box5, Grid, Paragraph2, Paragraph3, Pressable, Row, Row10, Row11, Row12, Row13, Row14, Row2, Row3, Row4, Row5, Row6, Row7, Row8, Row9, Stack, Stack2, Stack3, StyledAnchor, StyledButton, StyledEmptyState, StyledFileInput, StyledFileTextIcon, StyledImage, Text2, Text3, Text4, Text5, StyledModalContent, StyledFrame2, StyledImage22, Hint, AddPaper, AddPaperText, PlaceInput, PlaceName, PlaceTile } from "./attachmentsPanel.styled";

const VIEW_URL = (id: number, download = false) =>
  `/api/attachments/view?id=${id}${download ? "&download=true" : ""}`;

export function AttachmentsPanel({
  ownerType,
  ownerId,
  canManage,
  accept,
  layout,
  places,
  adding,
}: AttachmentsPanelProps) {
  const isMobile = useIsMobile();
  const files = useFileDownload();
  const [error, setError] = useState<string | null>(null);
  const saved = useSavedToast();
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Attachment | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [preview, setPreview] = useState<Attachment | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [zipping, setZipping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // On a phone a list of papers is added to as a vehicle paper is: camera or file.
  const phoneChoices = isMobile && layout === "list" && canManage;
  // Some computers do not count HEIC as "image/*", so it is named too.
  const picks = accept?.includes("image/*") ? `${accept},.heic,.heif` : accept;

  const list = useLoadData<{ data: Attachment[] }>(
    `/api/attachments?owner_type=${ownerType}&owner_id=${ownerId}`,
    { fallbackError: "Failed to load attachments" },
  );
  const attachments = list.data?.data ?? [];
  const { loading, error: loadError, reload } = list;

  // A newly opened preview starts over: loading, and not failed.
  const [seenPreviewId, setSeenPreviewId] = useState(preview?.id);
  if (seenPreviewId !== preview?.id) {
    setSeenPreviewId(preview?.id);
    setPreviewLoading(true);
    setPreviewError(false);
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, caption?: string) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);
    // One file at a time; the first one that fails stops the rest.
    let failure: string | null = null;
    for (const picked of Array.from(files)) {
      const file = await prepareUpload(picked);
      // The host refuses anything bigger, so it is said before the upload starts.
      if (!isMobile && file.size > SHRINK_OVER_BYTES) {
        failure = `“${file.name}” is ${formatFileSize(file.size)}. A PDF can be up to 4 MB. Save it smaller, or add a photo of the paper.`;
        break;
      }
      if (file.size > 10 * 1024 * 1024) {
        failure = `"${file.name}" exceeds the 10 MB limit`;
        break;
      }
      const formData = new FormData();
      formData.append("file", file);
      formData.append("owner_type", ownerType);
      formData.append("owner_id", String(ownerId));
      if (caption) formData.append("caption", caption);

      const result = await callApi("/api/attachments", {
        method: "POST",
        body: formData,
        fallbackError: `Failed to upload "${file.name}"`,
      });
      if (!result.ok) {
        failure = result.error;
        break;
      }
    }
    if (failure) setError(failure);
    else {
      saved("File added");
      reload();
    }
    setUploading(false);
    // So that picking the same file again still counts as a change.
    e.target.value = "";
  };

  const exitSelectMode = () => {
    setSelectMode(false);
    setSelectedIds(new Set());
  };

  const toggleSelected = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.size === attachments.length ? new Set() : new Set(attachments.map((a) => a.id)),
    );
  };

  const handleDownloadSelected = async () => {
    const selected = attachments.filter((a) => selectedIds.has(a.id));
    if (selected.length === 0) return;
    setZipping(true);
    setError(null);
    try {
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const a of selected) {
        // The file itself, not an API reply, so plain fetch.
        const res = await fetch(VIEW_URL(a.id, true));
        if (!res.ok) throw new Error(`Failed to download "${a.file_name}"`);
        const blob = await res.blob();
        let name = a.file_name || `attachment-${a.id}`;
        if (usedNames.has(name)) {
          const dot = name.lastIndexOf(".");
          name = dot > 0 ? `${name.slice(0, dot)} (${a.id})${name.slice(dot)}` : `${name} (${a.id})`;
        }
        usedNames.add(name);
        zip.file(name, blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      await saveBlob(content, `${ownerType}-${ownerId}-photos.zip`);
      exitSelectMode();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed");
    } finally {
      setZipping(false);
    }
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const result = await callApi(`/api/attachments?id=${deleteTarget.id}`, {
      method: "DELETE",
      fallbackError: "Delete failed",
    });
    if (result.ok) {
      list.updateData((data) => data && { ...data, data: data.data.filter((a) => a.id !== deleteTarget.id) });
      setDeleteTarget(null);
      saved("File deleted");
    } else {
      setError(result.error);
    }
    setDeleting(false);
  };

  // The last place ("Other") can always take one more; the rest are asked for once.
  const placesLeft = !isMobile && canManage && places ? places.filter((name, i) => i === places.length - 1 || !attachments.some((a) => a.caption === name)) : [];
  const placeTiles = placesLeft.map((name) => (
    <PlaceTile key={name} $busy={uploading}>
      <PlaceInput accept={picks} aria-label={`Add a photo: ${name}`} onChange={(e) => void handleUpload(e, name)} disabled={uploading} />
      <PlusIcon size={16} />
      {name}
    </PlaceTile>
  ));

  return (
    <Stack>
      {error && (
          <Alert tone="danger" scrollIntoView>
            {error}
          </Alert>
        )}

      {phoneChoices && (
        <>
          <UploadChoices>
            <UploadChoice $busy={uploading}>
              <ChoiceInput
                accept="image/*"
                capture="environment"
                aria-label="Take a photo"
                onChange={(e) => void handleUpload(e)}
                disabled={uploading}
              />
              <CameraIcon size={20} />
              Take photo
            </UploadChoice>
            <UploadChoice $busy={uploading}>
              <ChoiceInput
                accept={picks}
                multiple
                aria-label="Choose files"
                onChange={(e) => void handleUpload(e)}
                disabled={uploading}
              />
              <FileTextIcon size={20} />
              {uploading ? "Uploading…" : "Choose file"}
            </UploadChoice>
          </UploadChoices>
          <Hint>Photos, PDF or text files, up to 10 MB each.</Hint>
        </>
      )}

      {adding && !isMobile && canManage && !loading && !loadError && (
        <AddPaper $busy={uploading}>
          <PlaceInput accept={picks} multiple aria-label={attachments.length === 0 ? adding.first : adding.another} onChange={(e) => void handleUpload(e)} disabled={uploading} />
          {uploading ? "Uploading…" : attachments.length === 0 ? adding.first : adding.another}
          <AddPaperText>{adding.text} PDF up to 4 MB, or a photo.</AddPaperText>
        </AddPaper>
      )}

      {!phoneChoices && !(adding && !isMobile) && (canManage || (layout === "grid" && attachments.length > 0)) && (
        <Row>
          {canManage && placeTiles.length === 0 && (
            <Box3
              $attachmentsLoading={Boolean(layout === "grid" && attachments.length === 0 && !loading)}
            >
              <StyledFileInput
                ref={fileInputRef}
                accept={picks}
                multiple
                onChange={(e) => void handleUpload(e)}
                disabled={uploading}
              />
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                loading={uploading}
                icon={<UploadCloudIcon size={16} />}
              >
                {uploading ? "Uploading…" : "Upload"}
              </Button>
            </Box3>
          )}

          {layout === "grid" && attachments.length > 0 && !loading && (
            <Row2>
              {selectMode ? (
                <>
                  <Text2>
                    {selectedIds.size} selected
                  </Text2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={toggleSelectAll}
                    disabled={zipping}
                  >
                    {selectedIds.size === attachments.length ? "Deselect all" : "Select all"}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleDownloadSelected}
                    disabled={selectedIds.size === 0 || zipping}
                    loading={zipping}
                    icon={<DownloadIcon size={14} />}
                  >
                    {zipping ? "Zipping…" : `Download${selectedIds.size ? ` (${selectedIds.size})` : ""}`}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={exitSelectMode}
                    disabled={zipping}
                    icon={<XIcon size={14} />}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <Button variant="outline" onClick={() => setSelectMode(true)}>
                  Select
                </Button>
              )}
            </Row2>
          )}
        </Row>
      )}

      {loading ? (
        <Row3>
          <Spinner size="md" />
        </Row3>
      ) : loadError ? (
        <ErrorState title="Couldn't load files" description={loadError} onRetry={reload} />
      ) : attachments.length === 0 && placeTiles.length === 0 ? (
        phoneChoices || (adding && !isMobile && canManage) ? null : <StyledEmptyState
          icon={layout === "grid" ? UploadCloudIcon : FileTextIcon}
          title={layout === "grid" ? "Add your first photo" : "Nothing uploaded yet"}
          description={
            layout === "grid"
              ? canManage
                ? "Upload JPG, PNG, or WebP images up to 10 MB each."
                : "No photos have been added for this vehicle."
              : canManage
                ? "Upload a file to attach it here."
                : "Nothing has been attached yet."
          }
          actionLabel={layout === "grid" && canManage ? "Choose photos" : undefined}
          onAction={layout === "grid" && canManage ? () => fileInputRef.current?.click() : undefined}
          actionDisabled={uploading}
          $layoutGrid={Boolean(layout === "grid")}
        />
      ) : layout === "grid" ? (
        <Grid>
          {attachments.map((a) => {
            const isSelected = selectedIds.has(a.id);
            return (
            <Box4
              key={a.id}
              className="group"
            >
              {isImageMime(a.mime_type) && !failedImages.has(a.id) ? (
                <StyledImage
                  src={VIEW_URL(a.id)}
                  alt=""
                  onClick={() => (selectMode ? toggleSelected(a.id) : setPreview(a))}
                  onError={() => {
                    setFailedImages((current) => new Set(current).add(a.id));
                  }}
                />
              ) : (
                <Stack2
                  type="button"
                  onClick={() => (selectMode ? toggleSelected(a.id) : setPreview(a))}
                >
                  <FileTextIcon size={28} />
                  <Text3>{a.file_name}</Text3>
                </Stack2>
              )}
              {selectMode && (
                <Pressable
                  type="button"
                  aria-label={isSelected ? "Deselect" : "Select"}
                  onClick={() => toggleSelected(a.id)}
                  $isSelected={Boolean(isSelected)}
                >
                  <Row4
                    $isSelected={Boolean(isSelected)}
                  >
                    {isSelected && <CheckIcon size={14} />}
                  </Row4>
                </Pressable>
              )}
              <Row5
                $selectMode={Boolean(selectMode)}
              >
                <Row6
                  href={VIEW_URL(a.id, true)}
                  download={a.file_name}
                  data-download="tracked"
                  onClick={files.onClick}
                  aria-busy={files.busy(VIEW_URL(a.id, true)) || undefined}
                  aria-label="Download file"
                  title="Download file"
                >
                  {files.busy(VIEW_URL(a.id, true)) ? <Spinner size="xs" /> : <DownloadIcon size={16} />}
                </Row6>
                {canManage && (
                  <Row7
                    type="button"
                    aria-label="Delete file"
                    title="Delete file"
                    onClick={() => setDeleteTarget(a)}
                  >
                    <Trash2Icon size={16} />
                  </Row7>
                )}
              </Row5>
              {!isMobile && a.caption && <PlaceName>{a.caption}</PlaceName>}
            </Box4>
            );
          })}
          {!selectMode && placeTiles}
        </Grid>
      ) : (
        <Stack3>
          {attachments.map((a) => (
            <Row8 key={a.id}>
              <StyledFileTextIcon size={18} />
              <Box5>
                <Paragraph2>{a.file_name}</Paragraph2>
                <Paragraph3>{formatFileSize(a.size_bytes)}</Paragraph3>
              </Box5>
              <Row9>
                <Row10
                  type="button"
                  onClick={() => setPreview(a)}
                  aria-label="View file"
                  title="View file"
                >
                  <EyeIcon size={16} />
                </Row10>
                <Row6
                  href={VIEW_URL(a.id, true)}
                  download={a.file_name}
                  data-download="tracked"
                  onClick={files.onClick}
                  aria-busy={files.busy(VIEW_URL(a.id, true)) || undefined}
                  aria-label="Download file"
                  title="Download file"
                >
                  {files.busy(VIEW_URL(a.id, true)) ? <Spinner size="xs" /> : <DownloadIcon size={16} />}
                </Row6>
                {canManage && (
                  <Row7
                    type="button"
                    onClick={() => setDeleteTarget(a)}
                    aria-label="Delete file"
                    title="Delete file"
                  >
                    <Trash2Icon size={16} />
                  </Row7>
                )}
              </Row9>
            </Row8>
          ))}
        </Stack3>
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={executeDelete}
        title="Delete Attachment"
        description={`Remove "${deleteTarget?.file_name}"? This cannot be undone.`}
        confirmText="Delete"
        isLoading={deleting}
        error={isMobile ? error : null}
        phone={
          deleteTarget && {
            ...deleteWords("file", {
              name: deleteTarget.file_name,
              lines: [formatFileSize(deleteTarget.size_bytes)],
              text: "The file is removed for everyone.",
            }),
            icon: <FileTextIcon size={20} />,
          }
        }
      />

      {preview && (
        <Modal open={!!preview} onOpenChange={(open) => !open && setPreview(null)} nested hideCloseButton={isMobile}>
          <StyledModalContent>
            {isMobile ? (
              <PhoneViewerHead
                title={preview.file_name}
                detail={isImageMime(preview.mime_type) ? "Photo" : "File"}
                downloadHref={VIEW_URL(preview.id, true)}
                downloadName={preview.file_name}
                onClose={() => setPreview(null)}
              />
            ) : (
            <Row11>
              <Text4>
                {preview.file_name}
              </Text4>
              <StyledAnchor
                href={VIEW_URL(preview.id, true)}
                download={preview.file_name}
                data-download="tracked"
                onClick={files.onClick}
                aria-busy={files.busy(VIEW_URL(preview.id, true)) || undefined}
                aria-label="Download"
              >
                <StyledButton variant="outline" size="sm" loading={files.busy(VIEW_URL(preview.id, true))} icon={<DownloadIcon size={14} />}>
                  <Text5>Download</Text5>
                </StyledButton>
              </StyledAnchor>
            </Row11>
            )}
            <Row12>
              {previewLoading && !previewError && (
                <Row13>
                  <Spinner size="md" centered label="Loading preview" />
                </Row13>
              )}
              {previewError && (
                <Row14>
                  <Paragraph>Failed to load the file.</Paragraph>
                </Row14>
              )}
              {isImageMime(preview.mime_type) ? (
                <StyledImage22
                  src={VIEW_URL(preview.id)}
                  alt=""
                  $previewLoadingInline={Boolean(previewLoading)}
                  onLoad={() => setPreviewLoading(false)}
                  onError={() => {
                    setPreviewLoading(false);
                    setPreviewError(true);
                  }}
                />
              ) : (
                <StyledFrame2
                  src={VIEW_URL(preview.id)}
                  title={preview.file_name}
                  $previewLoadingInline={Boolean(previewLoading)}
                  onLoad={() => setPreviewLoading(false)}
                  onError={() => {
                    setPreviewLoading(false);
                    setPreviewError(true);
                  }}
                />
              )}
            </Row12>
          </StyledModalContent>
        </Modal>
      )}
    </Stack>
  );
}

export default AttachmentsPanel;
