import * as React from "react";
import { Field } from "@/components/shared/field";
import { Select } from "@/components/ui/input";

export interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  hint?: string;
  /** Plain string options (value = label), or `{ value, label }` pairs. */
  options?: readonly (string | { value: string; label: string })[];
  /** Class for the surrounding <Field>. */
  fieldClassName?: string;
}

/** Label + Select + error/hint in one. Pass <option> children instead of `options` for custom lists. */
export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(({ label, error, hint, options, fieldClassName, children, ...p }, ref) => (
  <Field label={label} error={error} hint={hint} className={fieldClassName}>
    <Select ref={ref} aria-invalid={error ? true : p["aria-invalid"]} {...p}>
      {options?.map((o) => (typeof o === "string" ? <option key={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>))}
      {children}
    </Select>
  </Field>
));
SelectField.displayName = "SelectField";
