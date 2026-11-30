import type { HTMLAttributes } from "react";
import { Root } from "./statStrip.styles";

export function StatStrip(props: HTMLAttributes<HTMLDivElement>) {
  return <Root data-ui="stat-strip" {...props} />;
}
