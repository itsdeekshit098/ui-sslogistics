"use client";

import { Fragment } from "react";
import { Button } from "@ui/components/button";
import { AlertTriangleIcon, CheckIcon, ChevronRightIcon, ClockIcon, PlusIcon } from "@ui/icons";
import { ListRow } from "@ui/mobile/listRow";
import { Text } from "@ui/components/text";
import { keepParts } from "@ui/utils/keepParts";
import { Segment, Segments } from "@/components/documentModal/papersPhone.styled";
import { todayInIndia } from "@/lib/dateOnly";
import type { Vehicle } from "@/components/vehiclesPage/vehiclesPage.types";
import { papersCard } from "./vehicleDetailPhone.utils";
import { AddBlock, AddButton, AddButtons, AddHint, Card, Count, Counts, FineButton, FineLine, FineWords, Head, PaperRow, SeeAll, Summary, Title, When } from "./papersCard.styled";

export interface PapersCardProps {
  vehicle: Vehicle;
  /** Opens one paper's sheet (its `*_url` key). Omitted for roles that may not upload: they read the card only. */
  onOpenPaper?: (key: string) => void;
  /** Opens a paper's upload, to renew it or add it. Omitted like `onOpenPaper`. */
  onUploadPaper?: (key: string) => void;
  /** Opens all six papers. Omitted like `onOpenPaper`. */
  onOpenPapers?: () => void;
}

/**
 * A vehicle's papers on its phone page, by what needs doing: how many have
 * ended, end soon or were never added; a row for each to renew; the missing
 * ones to tap; and the fine ones in one line.
 */
export function PapersCard({ vehicle, onOpenPaper, onUploadPaper, onOpenPapers }: PapersCardProps) {
  const { counts, bar, due, missing, fineLine, allFine } = papersCard(vehicle, todayInIndia());

  return (
    <Card data-ui="phone-card" data-testid="vehicle-papers">
      <Head>
        <Title level={2}>Papers</Title>
        {onOpenPapers && (
          <SeeAll variant="link" onClick={onOpenPapers} aria-label="See all papers" data-testid="vehicle-papers-all">
            See all
          </SeeAll>
        )}
      </Head>

      {allFine ? (
        <ListRow icon={<CheckIcon size={20} />} tone="success" title="All 6 are fine" lines={[allFine.next]} testId="vehicle-papers-fine" />
      ) : (
        <>
          <Summary>
            <Counts data-testid="vehicle-papers-summary">
              {counts.map((c, i) => (
                <Fragment key={c.state}>
                  {i > 0 && " · "}
                  <Count $state={c.state}>{c.text}</Count>
                </Fragment>
              ))}
            </Counts>
            <Segments aria-hidden="true">
              {bar.map((state, i) => (
                <Segment key={i} $state={state} />
              ))}
            </Segments>
          </Summary>

          {due.map((p) => (
            <PaperRow
              key={p.key}
              testId={`vehicle-paper-${p.key}`}
              icon={p.state === "expired" ? <AlertTriangleIcon size={20} /> : <ClockIcon size={20} />}
              tone={p.state === "expired" ? "danger" : "warning"}
              title={p.name}
              lines={[
                <When key="when" $state={p.state}>
                  <Text>{p.when}</Text>
                  <Text>{p.date}</Text>
                </When>,
              ]}
              onClick={onOpenPaper && (() => onOpenPaper(p.key))}
              actions={
                onUploadPaper && (
                  <Button size="sm" variant="tonal" aria-label={`Renew ${p.name}`} onClick={() => onUploadPaper(p.key)} data-testid={`vehicle-renew-${p.key}`}>
                    Renew
                  </Button>
                )
              }
            />
          ))}

          {onUploadPaper && missing.length > 0 && (
            <AddBlock $ruled={due.length > 0}>
              <AddHint>Tap to add</AddHint>
              <AddButtons>
                {missing.map((p) => (
                  <AddButton key={p.key} variant="outline" aria-label={`Add ${p.name}`} onClick={() => onUploadPaper(p.key)} data-testid={`vehicle-add-${p.key}`}>
                    <PlusIcon size={18} />
                    {p.name}
                  </AddButton>
                ))}
              </AddButtons>
            </AddBlock>
          )}

          {fineLine &&
            (onOpenPapers ? (
              <FineButton type="button" onClick={onOpenPapers} data-testid="vehicle-papers-fine">
                <CheckIcon size={18} />
                <FineWords>{keepParts(fineLine)}</FineWords>
                <ChevronRightIcon size={18} />
              </FineButton>
            ) : (
              <FineLine data-testid="vehicle-papers-fine">
                <CheckIcon size={18} />
                <FineWords>{keepParts(fineLine)}</FineWords>
              </FineLine>
            ))}
        </>
      )}
    </Card>
  );
}
