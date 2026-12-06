import { Plate } from "./numberPlate.styles";
import type { NumberPlateProps } from "./numberPlate.types";

/** A vehicle number drawn as its yellow registration plate. */
export function NumberPlate({ children, size = "sm", className }: NumberPlateProps) {
  return (
    <Plate data-ui="number-plate" $size={size} className={className}>
      {children}
    </Plate>
  );
}
