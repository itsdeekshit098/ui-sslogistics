import type { ReactNode } from "react";
import type { Tone } from "../../styles/tone";
import { Bar, BarLabel, BarValue, Box, BoxTitle, Edge, Line, LineList, Row, RowSub, RowText, RowTitle, Stack, Value } from "./recordParts.styles";

/** The facts of a record, a line each: an icon, the fact, a detail, a small button. */
export function FactList({ children }: { children: ReactNode }) {
  return <Stack data-ui="fact-list">{children}</Stack>;
}

export interface FactRowProps {
  icon: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  subTone?: Tone;
  action?: ReactNode;
}

export function FactRow({ icon, title, sub, subTone, action }: FactRowProps) {
  return (
    <Row>
      {icon}
      <RowText>
        <RowTitle>{title}</RowTitle>
        {sub && <RowSub $tone={subTone}>{sub}</RowSub>}
      </RowText>
      {action}
    </Row>
  );
}

export interface FigureLine {
  label: ReactNode;
  value: ReactNode;
  tone?: Tone;
  /** The last line, larger, with a rule above it. */
  total?: boolean;
}

type Lines = (FigureLine | false | null | undefined)[];

/** A word on the left and a figure on the right, a line each. Falsy lines are left out. */
export function FigureLines({ lines }: { lines: Lines }) {
  return (
    <LineList>
      {lines.map(
        (line, i) =>
          line && (
            <Line key={i} $total={line.total}>
              <dt>{line.label}</dt>
              <dd>
                <Value $tone={line.tone}>{line.value}</Value>
              </dd>
            </Line>
          ),
      )}
    </LineList>
  );
}

/** Sums in a grey box. */
export function FigureBox({ title, lines, "data-testid": testId }: { title?: ReactNode; lines: Lines; "data-testid"?: string }) {
  return (
    <Box data-ui="figure-box" data-testid={testId}>
      {title && <BoxTitle>{title}</BoxTitle>}
      <FigureLines lines={lines} />
    </Box>
  );
}

export interface FigureBarItem {
  label: ReactNode;
  value: ReactNode;
  tone?: Tone;
}

/** The running result under a form: a few figures in a row, the one that matters last and largest. */
export function FigureBar({ items, "data-testid": testId }: { items: FigureBarItem[]; "data-testid"?: string }) {
  return (
    <Bar data-ui="figure-bar" data-testid={testId}>
      {items.map((item, i) => (
        <div key={i}>
          <BarLabel>{item.label}</BarLabel>
          <BarValue $big={i === items.length - 1} $tone={item.tone}>
            {item.value}
          </BarValue>
        </div>
      ))}
    </Bar>
  );
}

/** The record a dialog is about, in an outlined box: its icon, its name, a line, and a button. */
export function RecordBox({ icon, title, sub, subTone, action, "data-testid": testId }: { icon?: ReactNode; title: ReactNode; sub?: ReactNode; subTone?: Tone; action?: ReactNode; "data-testid"?: string }) {
  return (
    <Edge data-ui="record-box" data-testid={testId}>
      {icon}
      <RowText>
        <RowTitle>{title}</RowTitle>
        {sub && <RowSub $tone={subTone}>{sub}</RowSub>}
      </RowText>
      {action}
    </Edge>
  );
}
