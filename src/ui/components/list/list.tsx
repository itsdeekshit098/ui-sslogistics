import { createElement } from "react";
import type {
  DescriptionDetailsProps,
  DescriptionListProps,
  DescriptionTermProps,
  ListItemProps,
  ListProps,
} from "./list.types";

/** A list with no look of its own (no bullets: the page's reset removes them). */
export function List<E extends "ul" | "ol" = "ul">({ as, ...props }: ListProps<E>) {
  return createElement(as ?? "ul", { "data-ui": "list", ...props } as Record<string, unknown>);
}

export function ListItem(props: ListItemProps) {
  return <li data-ui="list-item" {...props} />;
}

/** Term/value pairs: a `dl` holding `dt` and `dd`. */
export function DescriptionList(props: DescriptionListProps) {
  return <dl data-ui="description-list" {...props} />;
}

export function DescriptionTerm(props: DescriptionTermProps) {
  return <dt data-ui="description-term" {...props} />;
}

export function DescriptionDetails(props: DescriptionDetailsProps) {
  return <dd data-ui="description-details" {...props} />;
}
