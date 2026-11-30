import type { FormProps } from "./form.types";

export function Form(props: FormProps) {
  return <form data-ui="form" {...props} />;
}
