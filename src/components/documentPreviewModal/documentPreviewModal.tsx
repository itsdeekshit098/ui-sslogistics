"use client";

import { useState } from "react";
import { Modal } from "@ui/components/modal";
import { Button } from "@ui/components/button";
import { DownloadIcon } from "@ui/icons";
import { Spinner } from "@ui/components/spinner";
import { useIsMobile } from "@ui/hooks/useIsMobile";
import { useFileDownload } from "@/hooks/useFileDownload";
import { PhoneViewerHead } from "@/components/phoneViewerHead";
import type { DocumentPreviewModalProps } from "./documentPreviewModal.types";
import { Paragraph } from "@ui/components/text";
import { Box2, Heading2, Row, Row2, Text2, Row3, Row4, Stack, Stack2, StyledFrame, StyledImage } from "./documentPreviewModal.styled";

/** Where a vehicle paper is read from (our own proxy, never the storage URL); `download` saves it. */
export function vehicleDocumentUrl(filePath: string, download = false): string {
  return `/api/vehicles/documents/view?filePath=${encodeURIComponent(filePath)}${download ? "&download=true" : ""}`;
}

/** Check whether a file path represents an image (vs. PDF/other). */
function isImageFile(filePath: string): boolean {
  const ext = filePath.split(".").pop()?.toLowerCase();
  // HEIC only draws in Safari; elsewhere the image fails and says to download it.
  return ["jpg", "jpeg", "png", "gif", "webp", "heic", "heif"].includes(ext || "");
}

/**
 * In-app document preview modal.
 *
 * - PDFs are rendered in an `<iframe>` pointing at the server-side proxy.
 * - Images are rendered via `<img>` with the same proxy URL.
 * - A download button is always available.
 *
 * The browser never sees the Supabase storage URL — only our own API route.
 */
export function DocumentPreviewModal({
  isOpen,
  onClose,
  filePath,
  label,
}: DocumentPreviewModalProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const proxyUrl = vehicleDocumentUrl(filePath);
  const downloadUrl = vehicleDocumentUrl(filePath, true);
  const isImage = isImageFile(filePath);
  const isMobile = useIsMobile();
  const files = useFileDownload();

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  // Reset loading/error state whenever the modal opens with new content
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      onClose();
    }
    setIsLoading(true);
    setHasError(false);
  };

  return (
    <Modal open={isOpen} onOpenChange={handleOpenChange} nested hideCloseButton={isMobile}>
      <Stack>
        {/* ── Header ── */}
        {isMobile ? (
          <PhoneViewerHead
            title={label}
            detail={isImage ? "Photo" : "PDF"}
            downloadHref={downloadUrl}
            downloadLabel="Download document"
            onClose={() => handleOpenChange(false)}
          />
        ) : (
        <Row>
          <Heading2 level={3}>{label}</Heading2>
          <Box2>
            <Row2
              href={downloadUrl}
              download
              data-download="tracked"
              onClick={files.onClick}
              aria-busy={files.busy(downloadUrl) || undefined}
              aria-label="Download document"
              title="Download"
            >
              {files.busy(downloadUrl) ? <Spinner size="xs" /> : <DownloadIcon size={14} />}
              <Text2>Download</Text2>
            </Row2>
          </Box2>
        </Row>
        )}

        {/* ── Content area ── */}
        <Row3>
          {/* Loading overlay (shown while iframe/image is loading) */}
          {isLoading && !hasError && (
            <Row4>
              <Spinner size="md" centered label="Loading preview" />
            </Row4>
          )}

          {/* Error state */}
          {hasError && (
            <Stack2>
              <Paragraph>
                {/\.hei[cf]$/i.test(filePath)
                  ? "This browser can't show HEIC photos. Download it to open it."
                  : "Failed to load the document."}
              </Paragraph>
              <Button variant="outline" size="sm" onClick={() => onClose()}>
                Close
              </Button>
            </Stack2>
          )}

          {/* PDF preview via iframe */}
          {!isImage && !hasError && (
            <StyledFrame
              src={proxyUrl}
              title={`Preview: ${label}`}
              $isLoading={Boolean(isLoading)}
              onLoad={handleLoad}
              onError={handleError}
            />
          )}

          {/* Image preview */}
          {isImage && !hasError && (
            <StyledImage
              src={proxyUrl}
              alt={label}
              $isLoading={Boolean(isLoading)}
              onLoad={handleLoad}
              onError={handleError}
            />
          )}
        </Row3>
      </Stack>
    </Modal>
  );
}
