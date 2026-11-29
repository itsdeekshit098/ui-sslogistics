import type { FrameProps } from "./frame.types";

/** Another page shown inside this one: the PDF preview. Always give it a `title`. */
export function Frame(props: FrameProps) {
  return <iframe data-ui="frame" {...props} />;
}
