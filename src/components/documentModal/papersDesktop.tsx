"use client";

import { useState } from "react";
import JSZip from "jszip";
import { vehicleDocumentUrl } from "@/components/documentPreviewModal";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { daysAway } from "@/components/vehiclesPage/vehiclePapersDesktop.utils";
import { formatDate } from "@/lib/format";
import { saveBlob } from "@/lib/saveFile";
import { statusLabel } from "@/lib/statusLabels";
import { Alert } from "@ui/components/alert";
import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Modal } from "@ui/components/modal";
import { TwoLine } from "@ui/components/twoLine";
import { DownloadIcon, FileTextIcon, PlusIcon } from "@ui/icons";
import { plateText } from "@ui/utils/spacedPlate";
import { datedPapers, otherPapers, type DatedState } from "./papersPhone.utils";
import { PaperList, PaperRow, PaperState } from "./papersDesktop.styled";

const STATE = { ok: "fine", due: "ending", expired: "ended", missing: "missing", undated: "undated" } as const;

interface Row {
  key: string;
  name: string;
  state: DatedState;
  file: string | null;
  date: string;
}

export interface PapersDesktopProps {
  open: boolean;
  vehicle: Vehicle;
  today: string;
  error: string | null;
  /** Opens one paper, to add, renew, look at or delete it. */
  onOpen: (key: string) => void;
  onClose: () => void;
}

/** A vehicle's six papers in one list on a desktop, the most urgent first. */
export function PapersDesktop({ open, vehicle, today, error, onOpen, onClose }: PapersDesktopProps) {
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const plate = plateText(vehicle.vehicle_number);
  const path = (key: string) => vehicle[key as keyof Vehicle] as string | null | undefined;

  const rows: Row[] = [
    ...datedPapers(vehicle, today).map((p) => ({
      key: p.key as string,
      name: p.name,
      state: p.state,
      file: path(p.key) ?? null,
      date: p.end && p.state !== "missing" ? `${p.state === "expired" ? "Ended" : "Ends"} ${formatDate(p.end)}, ${daysAway(p.end, today)}` : "No date",
    })),
    ...otherPapers(vehicle).map((p) => ({ key: p.key, name: p.name, state: (p.file ? "ok" : "missing") as DatedState, file: path(p.key) ?? null, date: "Has no end date" })),
  ].sort((a, b) => Number(a.state === "ok") - Number(b.state === "ok"));
  const files = rows.filter((r) => r.file);

  const downloadAll = async () => {
    setSaving(true);
    setFailed(null);
    try {
      const zip = new JSZip();
      for (const row of files) {
        const response = await fetch(vehicleDocumentUrl(row.file!, true));
        if (!response.ok) throw new Error(row.name);
        const name = row.file!.split("/").pop()!;
        zip.file(`${row.name}${name.slice(name.lastIndexOf("."))}`, await response.blob());
      }
      await saveBlob(await zip.generateAsync({ type: "blob" }), `${plate} papers.zip`);
    } catch {
      setFailed("The papers were not downloaded. Check the internet and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      width={680}
      title={`Papers · ${plate}`}
      description="The most urgent paper is first."
      footerStart={
        files.length > 0 ? (
          <Button variant="outline" icon={<DownloadIcon size={16} />} loading={saving} onClick={() => void downloadAll()} data-testid="papers-download-all">
            Download all
          </Button>
        ) : undefined
      }
      primaryAction={{ label: "Done", onClick: onClose }}
    >
      {(error || failed) && (
        <Alert tone="danger" size="sm">
          {error ?? failed}
        </Alert>
      )}
      <PaperList data-testid="papers-list">
        {rows.map((row) => {
          const { label, variant } = statusLabel("paper", STATE[row.state]);
          const due = row.state === "expired" || row.state === "due";
          return (
            <PaperRow key={row.key} data-testid={`papers-${row.key}`}>
              <FileTextIcon size={20} />
              <TwoLine strong top={row.name} sub={row.date} subTone={row.state === "expired" ? "danger" : undefined} />
              <PaperState>
                <Badge variant={variant}>{label}</Badge>
              </PaperState>
              <Button
                size="sm"
                variant={due ? "default" : row.state === "missing" ? "tonal" : "outline"}
                icon={row.state === "missing" ? <PlusIcon size={16} /> : undefined}
                onClick={() => onOpen(row.key)}
                aria-label={`${due ? "Renew" : row.state === "missing" ? "Add" : "Open"} ${row.name}`}
              >
                {due ? "Renew" : row.state === "missing" ? "Add" : "Open"}
              </Button>
            </PaperRow>
          );
        })}
      </PaperList>
    </Modal>
  );
}
