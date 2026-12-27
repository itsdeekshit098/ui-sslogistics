"use client";

import type { ChangeEvent } from "react";
import { daysAway } from "@/components/vehiclesPage/vehiclePapersDesktop.utils";
import type { DocExpiryStatus } from "@/components/vehiclesPage/vehiclesPage.types";
import { todayInIndia } from "@/lib/dateOnly";
import { formatDate } from "@/lib/format";
import { Alert } from "@ui/components/alert";
import { Button } from "@ui/components/button";
import { DatePicker } from "@ui/components/datePicker";
import { FormField } from "@ui/components/formField";
import { Modal } from "@ui/components/modal";
import { FileTextIcon, Trash2Icon, UploadCloudIcon } from "@ui/icons";
import { RecordBox } from "@ui/patterns/recordParts";
import { BoxButtons, Dates, Drop, DropInput, DropTitle, Small } from "./papersDesktop.styled";

export interface OnePaperDesktopProps {
  open: boolean;
  /** "Fitness Certificate (FC)" */
  title: string;
  /** "FC" */
  name: string;
  /** "pollution certificate" */
  short: string;
  plate: string;
  filePath?: string;
  start: string | null;
  end: string | null;
  /** The RC has no dates. */
  dated: boolean;
  status: DocExpiryStatus | null;
  /** Opened from Renew. */
  renew: boolean;
  busy: boolean;
  error: string | null;
  onDate: (which: "start" | "end", value: string | null) => void;
  onFile: (e: ChangeEvent<HTMLInputElement>) => void;
  onView: () => void;
  onDelete: () => void;
  onClose: () => void;
}

/** One paper on a desktop: the file now, a place for the new one, and its two dates. Everything saves as it is set. */
export function OnePaperDesktop(p: OnePaperDesktopProps) {
  const today = todayInIndia();
  const ended = p.status === "expired";
  const due = ended || p.status === "expiring_soon";
  const kind = /\.pdf$/i.test(p.filePath ?? "") ? "PDF" : "Photo";
  const when = p.end ? `${ended ? "Ended" : "Ends"} ${formatDate(p.end)}, ${daysAway(p.end, today)}` : p.dated ? "No end date yet" : `${kind} on file`;

  return (
    <Modal
      open={p.open}
      onOpenChange={(next) => !next && !p.busy && p.onClose()}
      width={560}
      busy={p.busy}
      title={!p.filePath ? `Add ${p.name} paper` : due || p.renew ? `Renew ${p.name} paper` : `${p.name} paper`}
      description={p.plate}
      primaryAction={{ label: "Done", onClick: p.onClose, disabled: p.busy }}
      data-testid="document-sheet"
    >
      {p.error && (
        <Alert tone="danger" size="sm">
          {p.error}
        </Alert>
      )}
      {p.filePath && (
        <RecordBox
          data-testid="document-current"
          icon={<FileTextIcon size={20} />}
          title={`${p.title} now`}
          sub={when}
          subTone={ended ? "danger" : undefined}
          action={
            <BoxButtons>
              <Button variant="outline" size="sm" onClick={p.onView} data-testid="document-view">
                View
              </Button>
              <Button variant="ghost" size="icon" icon={<Trash2Icon size={16} />} hiddenLabel onClick={p.onDelete} disabled={p.busy} data-testid="document-sheet-delete">
                Delete this paper
              </Button>
            </BoxButtons>
          }
        />
      )}
      <Drop $busy={p.busy}>
        <DropInput accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.heif" aria-label={`Choose a file for the ${p.short}`} onChange={p.onFile} disabled={p.busy} />
        <DropTitle>
          <UploadCloudIcon size={18} />
          {p.busy ? "Saving…" : p.filePath ? "Choose the new file" : "Choose a file"}
        </DropTitle>
        <Small>PDF up to 4 MB, or a photo. Saved as soon as you choose it.</Small>
      </Drop>
      {p.dated && (
        <Dates>
          <FormField label="Starts on" htmlFor="doc-start">
            {(control) => (
              <DatePicker {...control} value={p.start} disabled={!p.filePath || p.busy} today={today} min="1900-01-01" max="2100-12-31" clearable placeholder="Choose a date" onValueChange={(v) => p.onDate("start", v)} />
            )}
          </FormField>
          <FormField label="Ends on" htmlFor="doc-end" hint={p.filePath ? "We remind you 30, 7 and 1 days before" : undefined}>
            {(control) => (
              <DatePicker {...control} value={p.end} disabled={!p.filePath || p.busy} today={today} min="1900-01-01" max="2100-12-31" clearable placeholder="Choose a date" onValueChange={(v) => p.onDate("end", v)} />
            )}
          </FormField>
        </Dates>
      )}
      {p.dated && !p.filePath && <Small>Add the file first, then its dates.</Small>}
    </Modal>
  );
}
