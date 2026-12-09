export interface PhoneViewerHeadProps {
  /** The paper or file's name ("Permit", "front.png"). */
  title: string;
  /** A short line under it ("Photo", "PDF"). */
  detail?: string;
  /** Where Download saves from. */
  downloadHref: string;
  /** The file name to save as; `true` keeps the server's. */
  downloadName?: string | true;
  /** The Download button's accessible name. */
  downloadLabel?: string;
  onClose: () => void;
}

export interface PhoneDownloadLinkProps {
  href: string;
  /** The file name to save as; `true` keeps the server's. */
  name?: string | true;
  /** Its accessible name, e.g. "Download insurance". */
  label?: string;
  /** Beside small buttons (a card's View): 2.25rem rather than the tap size. */
  small?: boolean;
  testId?: string;
}
