import type { Args, Control } from "./uiGallery.types";

export function defaultsOf(controls: Record<string, Control>): Args {
  return Object.fromEntries(Object.entries(controls).map(([key, control]) => [key, control.default]));
}

interface JsxOptions {
  /** The control whose value is the element's text, rather than a prop. */
  children?: string;
  /** Props written by hand that the generator should not print. */
  skip?: string[];
  /** Required props: printed even when they still hold their default. */
  always?: string[];
  /** JSX to print between the tags, for a component that wraps something. */
  body?: string;
  /** Extra props to print as-is, such as `onClick={…}`. */
  extra?: string[];
}

/**
 * The JSX for a story, from the current options. A prop is printed only when
 * it differs from its default, so the snippet stays as short as what a
 * developer would actually type.
 */
export function jsx(
  tag: string,
  args: Args,
  controls: Record<string, Control>,
  { children, skip = [], always = [], extra = [], body }: JsxOptions = {},
): string {
  const props: string[] = [];
  for (const [key, control] of Object.entries(controls)) {
    if (key === children || skip.includes(key)) continue;
    const value = args[key];
    if (value === control.default && !always.includes(key)) continue;
    if (typeof value === "boolean") props.push(value ? key : `${key}={false}`);
    else if (typeof value === "number") props.push(`${key}={${value}}`);
    else props.push(`${key}="${value}"`);
  }
  props.push(...extra);

  const head =
    props.length > 2 ? `<${tag}\n  ${props.join("\n  ")}\n` : `<${tag}${props.length ? " " + props.join(" ") : ""}`;
  const text = children ? String(args[children] ?? "") : "";
  if (text) return `${head}>${text}</${tag}>`;
  if (body) return `${head}>\n  ${body}\n</${tag}>`;
  return props.length > 2 ? `${head}/>` : `${head} />`;
}

/** The six meanings a component can express (see `styles/tone.ts`). */
export const TONES = ["neutral", "primary", "info", "success", "warning", "danger"] as const;
