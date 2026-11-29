import type { ImageProps } from "./image.types";

/**
 * An image shown as it is. Used for files served by our own proxy routes
 * (document and attachment previews), which `next/image` cannot optimise.
 */
export function Image({ alt, ...props }: ImageProps) {
  // eslint-disable-next-line @next/next/no-img-element -- proxied, user-uploaded files; nothing to optimise
  return <img data-ui="image" alt={alt} {...props} />;
}
