import type { AnchorProps } from "./anchor.types";

/** A plain link to somewhere outside the app (`mailto:`, WhatsApp, a file). In-app links use `next/link`. */
export function Anchor(props: AnchorProps) {
  return <a data-ui="anchor" {...props} />;
}
