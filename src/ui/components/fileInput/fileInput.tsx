import type { FileInputProps } from "./fileInput.types";

/** The platform's file chooser. Hide it with `className="hidden"` and open it from a Button through its `ref`. */
export function FileInput(props: FileInputProps) {
  return <input data-ui="file-input" {...props} type="file" />;
}
