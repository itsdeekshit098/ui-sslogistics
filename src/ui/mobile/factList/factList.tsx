"use client";

import { forwardRef } from "react";
import { Item, Label, List, Value } from "./factList.styles";
import type { FactListProps } from "./factList.types";

/**
 * Label-and-figure lines in a card on a phone ("Interest so far ₹49,350"):
 * a record's terms or its running totals. Put it in a `SectionCard`.
 */
export const FactList = forwardRef<HTMLDListElement, FactListProps>(function FactList({ items, testId, ...props }, ref) {
  return (
    <List ref={ref} data-ui="fact-list" data-testid={testId} {...props}>
      {items.map((item) => (
        <Item key={item.id}>
          <Label>{item.label}</Label>
          <Value $tone={item.tone ?? "default"}>{item.value}</Value>
        </Item>
      ))}
    </List>
  );
});
