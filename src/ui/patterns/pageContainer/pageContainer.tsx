import type { HTMLAttributes } from "react";
import { Root, type PageWidth } from "./pageContainer.styles";

export interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** `narrow` for a single form, `default` for lists, `full` to fill the screen. */
  width?: PageWidth;
}

export function PageContainer({ width = "default", ...props }: PageContainerProps) {
  return <Root data-ui="page-container" $width={width} {...props} />;
}
