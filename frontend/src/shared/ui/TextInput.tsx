import { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

export type TextInputProps = InputHTMLAttributes<HTMLInputElement>;

/** A native input: labels, direction, validation and form ownership stay with callers. */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  props,
  ref,
) {
  return <input ref={ref} {...props} />;
});
