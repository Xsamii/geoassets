import type { HTMLAttributes } from 'react';

export type LoadingProps = HTMLAttributes<HTMLParagraphElement>;

/** A status message with caller-owned translated content and styling. */
export function Loading({ role = 'status', ...props }: LoadingProps) {
  return <p role={role} {...props} />;
}
