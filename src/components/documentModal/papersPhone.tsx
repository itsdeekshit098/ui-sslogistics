"use client";

import { Badge, type BadgeProps } from "@ui/components/badge";
import { Box } from "@ui/components/box";
import { Text } from "@ui/components/text";
import { Button } from "@ui/components/button";
import { Menu } from "@ui/components/menu";
import { vehicleDocumentUrl } from "@/components/documentPreviewModal";
import { PhoneDownloadLink } from "@/components/phoneViewerHead";
import { ListRow } from "@ui/mobile/listRow";
import { AlertTriangleIcon, CheckIcon, ClockIcon, EyeIcon, FileTextIcon, MoreHorizontalIcon, RefreshCwIcon, UploadCloudIcon } from "@ui/icons";
import { statusLabel } from "@/lib/statusLabels";
import { formatDate } from "@/lib/format";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { datedPapers, otherPapers, papersSummary, type DatedState } from "./papersPhone.utils";
import {
  Actions,
  DatedCard,
  DatedHead,
  DatedIcon,
  DatedName,
  Dates,
  DateLabel,
  DateValue,
  Dot,
  FileName,
  Foot,
  Left,
  Legend,
  LegendItem,
  MoreButton,
  OtherCard,
  Section,
  Segment,
  Segments,
  SummaryCard,
  SummaryHead,
  SummaryTitle,
  SummaryCount,
  Term,
  TermFill,
} from "./papersPhone.styled";

const BADGE: Record<DatedState, BadgeProps["variant"]> = {
  ok: statusLabel("paper", "fine", { phone: true }).variant,
  due: statusLabel("paper", "ending", { phone: true }).variant,
  expired: statusLabel("paper", "ended", { phone: true }).variant,
  missing: statusLabel("paper", "missing", { phone: true }).variant,
  undated: statusLabel("paper", "undated", { phone: true }).variant,
};

export interface PapersPhoneProps {
  vehicle: Vehicle;
  today: string;
  /** A paper's file is being uploaded or deleted. */
  busy: (key: string) => boolean;
  onView: (filePath: string, label: string) => void;
  /** Opens one paper's sheet, to add, renew or replace it. */
  onOpen: (key: string) => void;
  onDelete: (key: string, filePath: string) => void;
}

/**
 * A vehicle's papers on a phone (the v2 Papers board): how many need doing
 * as one bar of six, then each dated paper as a card with its term and time
 * left, then the RC, which has no end date. Adding, renewing and replacing
 * open the one-paper sheet; dates are set there.
 */
export function PapersPhone({ vehicle: v, today, busy, onView, onOpen, onDelete }: PapersPhoneProps) {
  const sum = papersSummary(v);
  const dated = datedPapers(v, today);
  const others = otherPapers(v);
  const legend = [
    { key: "ok", n: sum.ok, label: "fine" },
    { key: "due", n: sum.due, label: sum.due === 1 ? "ends soon" : "end soon" },
    { key: "expired", n: sum.expired, label: "ended" },
    { key: "missing", n: sum.missing, label: "missing" },
  ] as const;

  return (
    <>
      <SummaryCard data-ui="phone-card" data-testid="papers-summary">
        <SummaryHead>
          <SummaryTitle level={3}>{sum.toFix === 0 ? "All in order" : `${sum.toFix} need attention`}</SummaryTitle>
          <SummaryCount>6 papers</SummaryCount>
        </SummaryHead>
        <Segments aria-hidden="true">
          {sum.states.map((s, i) => (
            <Segment key={i} $state={s} />
          ))}
        </Segments>
        <Legend>
          {legend
            .filter((l) => l.n > 0)
            .map((l) => (
              <LegendItem key={l.key}>
                <Dot $state={l.key} />
                {l.n} {l.label}
              </LegendItem>
            ))}
        </Legend>
      </SummaryCard>

      <Section>With an end date</Section>
      {dated.map((p) => {
        const filePath = v[p.key] as string | undefined;
        const due = p.state === "due" || p.state === "expired";
        return (
          <DatedCard data-ui="phone-card" key={p.key} $state={p.state} data-testid={`papers-${p.key}`}>
            <DatedHead>
              <DatedIcon $state={p.state}>
                {p.state === "ok" ? (
                  <CheckIcon size={20} />
                ) : p.state === "expired" ? (
                  <AlertTriangleIcon size={20} />
                ) : p.state === "missing" ? (
                  <UploadCloudIcon size={20} />
                ) : (
                  <ClockIcon size={20} />
                )}
              </DatedIcon>
              <DatedName>
                <Text as="strong">{p.name}</Text>
                <FileName>{p.file ?? "No file yet"}</FileName>
              </DatedName>
              <Badge variant={BADGE[p.state]}>{p.badge}</Badge>
            </DatedHead>

            {p.end && filePath && (
              <>
                <Dates>
                  <Box>
                    <DateLabel>Valid from</DateLabel>
                    <DateValue>{p.start ? formatDate(p.start) : "Not set"}</DateValue>
                  </Box>
                  <Box>
                    <DateLabel>Until</DateLabel>
                    <DateValue>{formatDate(p.end)}</DateValue>
                  </Box>
                </Dates>
                {p.used !== null && (
                  <Term aria-hidden="true">
                    <TermFill $state={p.state} $used={p.used} />
                  </Term>
                )}
                <Left $state={p.state}>{p.left}</Left>
              </>
            )}

            <Actions>
              {filePath ? (
                <>
                  <Button variant="outline" size="sm" onClick={() => onView(filePath, p.name)}>
                    <EyeIcon size={16} />
                    View
                  </Button>
                  {due || !p.end ? (
                    <Button size="sm" onClick={() => onOpen(p.key)} data-testid={`papers-renew-${p.key}`}>
                      {due ? <RefreshCwIcon size={16} /> : null}
                      {due ? "Renew" : "Set dates"}
                    </Button>
                  ) : null}
                  <PhoneDownloadLink
                    small
                    href={vehicleDocumentUrl(filePath, true)}
                    label={`Download ${p.name}`}
                    testId={`papers-download-${p.key}`}
                  />
                  <Menu
                    label={p.name}
                    trigger={(props) => (
                      <MoreButton
                        {...(props as React.ComponentProps<typeof MoreButton>)}
                        variant="outline"
                        size="icon"
                        aria-label={`More for ${p.name}`}
                      >
                        <MoreHorizontalIcon size={18} />
                      </MoreButton>
                    )}
                    items={[
                      { key: "replace", label: "Replace file", onSelect: () => onOpen(p.key) },
                      {
                        key: "delete",
                        label: "Delete this paper",
                        tone: "danger",
                        disabled: busy(p.key),
                        onSelect: () => onDelete(p.key, filePath),
                      },
                    ]}
                  />
                </>
              ) : (
                <Button size="sm" onClick={() => onOpen(p.key)} data-testid={`papers-add-${p.key}`}>
                  <UploadCloudIcon size={16} />
                  Add
                </Button>
              )}
            </Actions>
          </DatedCard>
        );
      })}

      <Section>No end date</Section>
      <OtherCard data-ui="phone-card">
        {others.map((p) => {
          const filePath = v[p.key as keyof Vehicle] as string | undefined;
          return (
            <ListRow
              key={p.key}
              icon={filePath ? <FileTextIcon size={20} /> : <UploadCloudIcon size={20} />}
              tone={filePath ? "primary" : "neutral"}
              onClick={() => onOpen(p.key)}
              title={p.name}
              lines={[filePath ? (p.file ?? "") : { content: "Not uploaded", tone: "warning" }]}
              actions={
                filePath ? (
                  <>
                    <PhoneDownloadLink
                      small
                      href={vehicleDocumentUrl(filePath, true)}
                      label={`Download ${p.name}`}
                      testId={`papers-download-${p.key}`}
                    />
                    <Button size="sm" variant="secondary" onClick={() => onView(filePath, p.name)} data-testid={`papers-view-${p.key}`}>
                      View
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="secondary" onClick={() => onOpen(p.key)} data-testid={`papers-add-${p.key}`}>
                    Add
                  </Button>
                )
              }
            />
          );
        })}
      </OtherCard>
      <Foot>Photos or PDFs, up to 10 MB each. A paper with an end date shows as due 30 days before it.</Foot>
    </>
  );
}
