import '@flora/ui/styles.css';
import './styles.css';

import { paths } from '@flora/contracts';
import { EmptyState, RequireLogin, buttonClass, usePageTitle } from '@flora/ui';
import { Link, NavLink, Route, Routes } from 'react-router';
import { FavouritesPage } from './pages/FavouritesPage';
import { OrderPage } from './pages/OrderPage';
import { OrdersPage } from './pages/OrdersPage';
import { OverviewPage } from './pages/OverviewPage';

const sections = [
  { to: paths.profile(), label: 'Overview', end: true },
  { to: paths.favourites(), label: 'Favourites', end: false },
  { to: paths.orders(), label: 'My Orders', end: false },
];

function ProfileNav() {
  return (
    <nav aria-label="My Profile" className="prof:border-b prof:border-sand">
      <ul className="prof:flex prof:flex-wrap prof:gap-x-6">
        {sections.map(({ to, label, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `prof:flex prof:min-h-11 prof:items-center prof:border-b-2 ${
                  isActive
                    ? 'prof:border-leaf-700 prof:font-semibold prof:text-leaf-700'
                    : 'prof:border-transparent prof:text-muted prof:hover:text-ink'
                }`
              }
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function NotFound() {
  usePageTitle('Page not found');
  return (
    <EmptyState
      headingLevel={1}
      title="We can't find that page"
      action={
        <Link to={paths.profile()} className={buttonClass()}>
          Go to My Profile
        </Link>
      }
    />
  );
}

/** Mounted at /profile/* by the shell, which also provides the router. */
export default function App() {
  return (
    <RequireLogin>
      <div className="prof:space-y-8">
        <ProfileNav />
        <Routes>
          <Route index element={<OverviewPage />} />
          <Route path="favourites" element={<FavouritesPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:id" element={<OrderPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </RequireLogin>
  );
}
