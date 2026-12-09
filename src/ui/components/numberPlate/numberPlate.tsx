import { Plate } from "./numberPlate.styles";
import type { NumberPlateProps } from "./numberPlate.types";

/** "TS09UD0456" → "TS 09 UD 0456": a space wherever letters meet digits, as on the plate itself. */
function spaced(number: string): string {
  return number
    .replace(/\s+/g, "")
    .replace(/([A-Za-z])(\d)|(\d)([A-Za-z])/g, (_, a, b, c, d) => (a ? `${a} ${b}` : `${c} ${d}`))
    .toUpperCase();
}

/** A vehicle number drawn as its yellow registration plate, spaced as the plate is. */
export function NumberPlate({ children, size = "sm", className }: NumberPlateProps) {
  return (
    <Plate data-ui="number-plate" $size={size} className={className}>
      {typeof children === "string" ? spaced(children) : children}
    </Plate>
  );
}
