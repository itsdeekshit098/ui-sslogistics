"use client";

import { forwardRef, useId } from "react";
import { Card, Ends, Eyebrow, Fill, Heading, Note, Progress, Subtitle, Tile, TileLabel, Tiles, TileValue, Title, Top, Track, Value } from "./recordHero.styles";
import type { RecordHeroProps } from "./recordHero.types";

/**
 * The navy head of a record page on a phone: what the record is, its name,
 * one big figure or two tiles, a line for what is overdue (or a plain fact),
 * and how far along it is. Loans, fundings and clients use it.
 */
export const RecordHero = forwardRef<HTMLElement, RecordHeroProps>(function RecordHero(
  { eyebrow, badge, title, subtitle, value, tiles = [], note, progress, testId, ...props },
  ref,
) {
  const endsId = useId();
  const hasHead = eyebrow != null || badge != null || title != null || subtitle != null || value != null;
  return (
    <Card ref={ref} data-ui="record-hero" data-testid={testId} {...props}>
      {hasHead && (
        <Top>
          <Heading>
            {eyebrow != null && <Eyebrow>{eyebrow}</Eyebrow>}
            {title != null && <Title>{title}</Title>}
            {subtitle != null && <Subtitle>{subtitle}</Subtitle>}
            {value != null && <Value>{value}</Value>}
          </Heading>
          {badge}
        </Top>
      )}
      {tiles.length > 0 && (
        <Tiles $count={tiles.length} data-count={tiles.length}>
          {tiles.map((t) => (
            <Tile key={t.id}>
              <TileValue>{t.value}</TileValue>
              <TileLabel>{t.label}</TileLabel>
            </Tile>
          ))}
        </Tiles>
      )}
      {note && (
        <Note $tone={note.tone ?? "danger"} role={note.tone === "plain" ? undefined : "status"}>
          {note.icon}
          {note.content}
        </Note>
      )}
      {progress && (
        <Progress>
          <Track role="progressbar" aria-labelledby={endsId} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress.percent)}>
            <Fill $percent={progress.percent} />
          </Track>
          {(progress.start != null || progress.end != null) && (
            <Ends id={endsId}>
              <span>{progress.start}</span>
              <span>{progress.end}</span>
            </Ends>
          )}
        </Progress>
      )}
    </Card>
  );
});
