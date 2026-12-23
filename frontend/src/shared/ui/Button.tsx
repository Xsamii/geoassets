import { forwardRef } from 'react';
import type { ButtonHTMLAttributes } from 'react';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

/** Native button behavior and attributes; form submission is always explicit. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { type = 'button', ...props },
  ref,
) {
  return <button ref={ref} type={type} {...props} />;
});
