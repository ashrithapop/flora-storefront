import { Button, EmptyState, Skeleton } from '@flora/ui';
import { Component, Suspense } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface RemoteBoundaryProps {
  name: string;
  children: ReactNode;
}

/**
 * Contains a remote's loading and runtime errors so the rest of the shop keeps
 * working. Give each remote its own `key` so an error doesn't carry over to
 * another page.
 */
export class RemoteBoundary extends Component<RemoteBoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`The ${this.props.name} app failed.`, error, info.componentStack);
  }

  override render() {
    const { name, children } = this.props;

    if (this.state.failed) {
      return (
        <div role="alert">
          <EmptyState
            headingLevel={1}
            title={`${name} isn't available right now`}
            action={
              // React.lazy caches failed imports, so only a reload can retry.
              <Button onClick={() => window.location.reload()}>Try again</Button>
            }
          >
            You can still use the rest of the shop.
          </EmptyState>
        </div>
      );
    }

    return <Suspense fallback={<Skeleton label={`Loading ${name}…`} />}>{children}</Suspense>;
  }
}
