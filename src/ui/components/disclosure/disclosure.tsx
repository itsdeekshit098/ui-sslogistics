import type { DisclosureProps, DisclosureSummaryProps } from "./disclosure.types";

/** A section that opens and closes by its heading (`details`), with the browser's own keyboard and screen-reader behaviour. */
export function Disclosure(props: DisclosureProps) {
  return <details data-ui="disclosure" {...props} />;
}

/** The always-visible heading of a `Disclosure`. */
export function DisclosureSummary(props: DisclosureSummaryProps) {
  return <summary data-ui="disclosure-summary" {...props} />;
}
