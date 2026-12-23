import type { HTMLAttributes } from 'react';

export type EmptyStateProps = HTMLAttributes<HTMLParagraphElement>;

/** The feature supplies translated content and styling; no data fetching or business state. */
export function EmptyState(props: EmptyStateProps) {
  return <p {...props} />;
}
