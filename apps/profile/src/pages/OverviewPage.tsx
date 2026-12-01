import { formatCalendarDate, paths } from '@flora/contracts';
import { useFavouritesStore, useOrdersStore, useSessionStore } from '@flora/store';
import { Icon, usePageTitle } from '@flora/ui';
import type { IconName } from '@flora/ui';
import { Link } from 'react-router';

interface SectionLinkProps {
  to: string;
  icon: IconName;
  title: string;
  text: string;
}

function SectionLink({ to, icon, title, text }: SectionLinkProps) {
  return (
    <Link
      to={to}
      className="prof:group prof:flex prof:items-center prof:gap-4 prof:rounded-card prof:bg-white prof:p-6 prof:shadow-card"
    >
      <span className="prof:grid prof:size-12 prof:shrink-0 prof:place-items-center prof:rounded-full prof:bg-blush-100 prof:text-blush-600">
        <Icon name={icon} />
      </span>
      <span>
        <span className="prof:block prof:font-display prof:text-xl prof:text-leaf-900 prof:group-hover:underline">
          {title}
        </span>
        <span className="prof:block prof:text-muted">{text}</span>
      </span>
    </Link>
  );
}

export function OverviewPage() {
  usePageTitle('My Profile');
  const user = useSessionStore((state) => state.user);
  const favouriteCount = useFavouritesStore((state) => state.productIds.length);
  const orderCount = useOrdersStore((state) => state.orders.length);

  // RequireLogin guarantees a user here. This check is for TypeScript.
  if (!user) return null;

  const details = [
    { label: 'Username', value: user.username },
    { label: 'Email', value: user.email },
    { label: 'Member since', value: formatCalendarDate(user.memberSince) },
  ];

  return (
    <div className="prof:space-y-6">
      <h1 className="prof:font-display prof:text-4xl prof:text-leaf-900">My Profile</h1>
      <section className="prof:rounded-card prof:bg-leaf-100 prof:p-6 prof:sm:p-8">
        <h2 className="prof:font-display prof:text-2xl prof:wrap-anywhere prof:text-leaf-900">
          {user.name}
        </h2>
        <dl className="prof:mt-5 prof:grid prof:gap-5 prof:sm:grid-cols-2">
          {details.map(({ label, value }) => (
            <div key={label}>
              <dt className="prof:text-sm prof:text-muted">{label}</dt>
              <dd className="prof:wrap-anywhere">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="prof:grid prof:gap-4 prof:md:grid-cols-2">
        <SectionLink
          to={paths.favourites()}
          icon="heart"
          title="Favourites"
          text={`${favouriteCount} saved`}
        />
        <SectionLink
          to={paths.orders()}
          icon="receipt"
          title="My Orders"
          text={`${orderCount} ${orderCount === 1 ? 'order' : 'orders'}`}
        />
      </div>
    </div>
  );
}
