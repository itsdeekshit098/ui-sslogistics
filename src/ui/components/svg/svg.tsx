import type {
  SvgDefsProps,
  SvgLinearGradientProps,
  SvgPathProps,
  SvgProps,
  SvgStopProps,
} from "./svg.types";

/**
 * For a drawing that is not an icon (the home page's route map). A glyph is an
 * icon from `@ui/icons`; reach for this only for artwork.
 */
export function Svg(props: SvgProps) {
  return <svg data-ui="svg" {...props} />;
}

export function SvgPath(props: SvgPathProps) {
  return <path {...props} />;
}

export function SvgDefs(props: SvgDefsProps) {
  return <defs {...props} />;
}

export function SvgLinearGradient(props: SvgLinearGradientProps) {
  return <linearGradient {...props} />;
}

export function SvgStop(props: SvgStopProps) {
  return <stop {...props} />;
}
