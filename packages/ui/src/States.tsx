import type { ReactNode } from 'react';
import { Button } from './Button.js';

export interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  /** Use 1 when this is the page's only heading. */
  headingLevel?: 1 | 2;
}

export function EmptyState({ title, children, action, headingLevel = 2 }: EmptyStateProps) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2';
  return (
    <div className="ui:flex ui:flex-col ui:items-center ui:gap-3 ui:rounded-card ui:border ui:border-dashed ui:border-sand ui:bg-white ui:px-6 ui:py-14 ui:text-center">
      <Heading className="ui:font-display ui:text-2xl ui:text-leaf-900">{title}</Heading>
      {children && <div className="ui:max-w-md ui:text-muted">{children}</div>}
      {action && <div className="ui:mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert">
      <EmptyState
        title="We couldn't load this"
        action={<Button onClick={onRetry}>Try again</Button>}
      >
        Something went wrong. Please try again.
      </EmptyState>
    </div>
  );
}

export function Skeleton({ label = 'Loading…' }: { label?: string }) {
  return (
    <div role="status" className="ui:flex ui:flex-col ui:gap-4">
      <span className="ui:sr-only">{label}</span>
      <div className="ui:h-9 ui:w-56 ui:max-w-full ui:animate-pulse ui:rounded-full ui:bg-sand/60" />
      <div className="ui:h-64 ui:animate-pulse ui:rounded-card ui:bg-sand/60" />
    </div>
  );
}
