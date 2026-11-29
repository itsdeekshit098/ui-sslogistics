import type { HTMLAttributes } from "react";
import { Root } from "./panel.styles";

export interface PanelProps extends HTMLAttributes<HTMLElement> {
  /** Add the standard padding. Leave off when a table or list runs to the edge. */
  padded?: boolean;
}

export function Panel({ padded = false, ...props }: PanelProps) {
  return <Root data-ui="panel" $padded={padded} {...props} />;
}
