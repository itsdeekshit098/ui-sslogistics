"use client";

import { DownloadIcon, XIcon } from "@ui/icons";
import { Spinner } from "@ui/components/spinner";
import { useFileDownload } from "@/hooks/useFileDownload";
import type { PhoneDownloadLinkProps, PhoneViewerHeadProps } from "./phoneViewerHead.types";
import { Actions, Detail, Head, RoundButton, RoundLink, Title, Words } from "./phoneViewerHead.styled";

/**
 * The head of a file viewer sheet on a phone (a vehicle's paper, a photo):
 * the name and what it is on the left, then Download and × as two matching
 * round buttons on one line. It replaces the sheet's own floating ×, so the
 * viewer passes `hideCloseButton` on a phone.
 */
/**
 * A round Download button for a file on a phone. It is a real download link,
 * but a tap fetches the file itself (`useFileDownload`) so the button spins
 * until the file is saved, or the share sheet opens in the iPhone
 * home-screen app, and a failure says so.
 */
export function PhoneDownloadLink({ href, name = true, label = "Download", small = false, testId }: PhoneDownloadLinkProps) {
  const files = useFileDownload();
  const busy = files.busy(href);
  return (
    <RoundLink
      href={href}
      download={name}
      data-download="tracked"
      onClick={files.onClick}
      aria-label={busy ? `${label}: downloading` : label}
      aria-busy={busy || undefined}
      title="Download"
      $small={small}
      $busy={busy}
      data-testid={testId}
    >
      {busy ? <Spinner size="sm" /> : <DownloadIcon size={small ? 18 : 20} />}
    </RoundLink>
  );
}

export function PhoneViewerHead({ title, detail, downloadHref, downloadName = true, downloadLabel = "Download", onClose }: PhoneViewerHeadProps) {
  return (
    <Head data-ui="phone-viewer-head">
      <Words>
        <Title level={2}>{title}</Title>
        {detail && <Detail>{detail}</Detail>}
      </Words>
      <Actions>
        <PhoneDownloadLink href={downloadHref} name={downloadName} label={downloadLabel} />
        <RoundButton type="button" variant="ghost" aria-label="Close" onClick={onClose}>
          <XIcon size={20} />
        </RoundButton>
      </Actions>
    </Head>
  );
}
