import { paths } from '@flora/contracts';
import { EmptyState, buttonClass, usePageTitle } from '@flora/ui';
import { Link } from 'react-router';

export function NotFound({ title }: { title: string }) {
  usePageTitle('Not found');
  return (
    <EmptyState
      headingLevel={1}
      title={title}
      action={
        <Link to={paths.categories()} className={buttonClass()}>
          See all flowers
        </Link>
      }
    >
      It may have moved or no longer be available.
    </EmptyState>
  );
}
