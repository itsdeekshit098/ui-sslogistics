import { Plate } from "./numberPlate.styles";
import { spacedPlate } from "../../utils/spacedPlate";
import type { NumberPlateProps } from "./numberPlate.types";

/** A vehicle number drawn as its yellow registration plate, spaced as the plate is. */
export function NumberPlate({ children, size = "sm", className }: NumberPlateProps) {
  return (
    <Plate data-ui="number-plate" $size={size} className={className}>
      {typeof children === "string" ? spacedPlate(children) : children}
    </Plate>
  );
}
