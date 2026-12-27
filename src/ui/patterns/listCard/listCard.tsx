import type { HTMLAttributes, ReactNode } from "react";
import { Bar, Body, Card, Foot, Head, HeadNote, HeadTitle, Pager, SearchSlot, Tools } from "./listCard.styles";

/** The fewest rows a page can hold; a shorter list never pages. */
const SMALLEST_PAGE = 10;

/** A desktop list's one white card. Put a `ListBar` or `ListHead`, a table and a `ListFoot` in it. */
export function ListCard(props: HTMLAttributes<HTMLElement>) {
  return <Card data-ui="list-card" {...props} />;
}

export interface ListBarProps {
  /** Tabs or filter chips. */
  children?: ReactNode;
  /** The search box and buttons at the right end. */
  tools?: ReactNode;
  /** The children are `Tabs`, whose line sits on the bar's own edge. */
  tabs?: boolean;
}

export function ListBar({ children, tools, tabs = false }: ListBarProps) {
  return (
    <Bar data-ui="list-bar" $tabs={tabs}>
      {children}
      {tools && <Tools $tabs={tabs}>{tools}</Tools>}
    </Bar>
  );
}

/** Keeps every list's search box the same width. */
export function ListSearch({ children, wide = false }: { children: ReactNode; /** Room for a long placeholder. */ wide?: boolean }) {
  return <SearchSlot $wide={wide}>{children}</SearchSlot>;
}

/** A card's own title, a line under it, and a button at the end. */
export function ListHead({ title, note, action, plain = false }: { title: ReactNode; note?: ReactNode; action?: ReactNode; /** No rule under it: the card holds words, not a table. */ plain?: boolean }) {
  return (
    <Head $plain={plain}>
      <div>
        <HeadTitle>{title}</HeadTitle>
        {note && <HeadNote>{note}</HeadNote>}
      </div>
      {action}
    </Head>
  );
}

/** Padding for a card that holds something other than a table. */
export function ListBody(props: HTMLAttributes<HTMLDivElement>) {
  return <Body data-ui="list-body" {...props} />;
}

/** The quiet line under a table: totals, or what the list is for. */
export function ListFoot(props: HTMLAttributes<HTMLDivElement>) {
  return <Foot data-ui="list-foot" {...props} />;
}

/** Where a list's `Pagination` sits. Give it `total` so a list that fits one page has no pager at all. */
export function ListPager({ total, children }: { total: number; children: ReactNode }) {
  return total > SMALLEST_PAGE ? <Pager>{children}</Pager> : null;
}
