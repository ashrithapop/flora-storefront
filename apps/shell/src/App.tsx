import { basePaths, paths } from '@flora/contracts';
import { EmptyState, buttonClass, usePageTitle } from '@flora/ui';
import { lazy, useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation, useNavigationType } from 'react-router';
import { Header } from './components/Header';
import { MobileSidebar } from './components/MobileSidebar';
import { RemoteBoundary } from './components/RemoteBoundary';
import { SessionStatus } from './components/SessionStatus';
import { Sidebar } from './components/Sidebar';
import { useMobileMenu } from './components/useMobileMenu';

const HomeApp = lazy(() => import('flora_home/App'));
const CategoriesApp = lazy(() => import('flora_categories/App'));
const ProfileApp = lazy(() => import('flora_profile/App'));
const CheckoutApp = lazy(() => import('flora_checkout/App'));
const AuthApp = lazy(() => import('flora_auth/App'));

function NotFound() {
  usePageTitle('Page not found');
  return (
    <EmptyState
      headingLevel={1}
      title="We can't find that page"
      action={
        <Link to={paths.home()} className={buttonClass()}>
          Go to Home
        </Link>
      }
    >
      The link may be wrong, or the page may have moved.
    </EmptyState>
  );
}

export function App() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const mainRef = useRef<HTMLElement>(null);
  const menu = useMobileMenu();

  // Start each new page at the top and move focus to it. Back and Forward
  // (POP) are left to the browser. Filter changes keep the same path, so they
  // don't move focus.
  const previousPathname = useRef(pathname);
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    if (navigationType === 'POP') return;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, navigationType]);

  return (
    <div className="shell:min-h-dvh shell:bg-cream shell:font-body shell:text-ink">
      <a
        href="#main"
        className="shell:sr-only shell:focus:not-sr-only shell:focus:fixed shell:focus:top-3 shell:focus:left-3 shell:focus:z-50 shell:focus:rounded-full shell:focus:bg-leaf-900 shell:focus:px-5 shell:focus:py-3 shell:focus:text-white"
      >
        Skip to main content
      </a>
      <SessionStatus />
      <Header onOpenMenu={menu.open} />
      <MobileSidebar dialogRef={menu.dialogRef} onClose={menu.close} />
      <div className="shell:mx-auto shell:flex shell:max-w-[100rem]">
        <aside className="shell:sticky shell:top-18 shell:hidden shell:h-[calc(100dvh-4.5rem)] shell:w-64 shell:shrink-0 shell:overflow-y-auto shell:border-r shell:border-sand shell:p-5 shell:lg:block">
          <Sidebar />
        </aside>
        <main
          id="main"
          ref={mainRef}
          tabIndex={-1}
          className="shell:min-w-0 shell:flex-1 shell:scroll-mt-32 shell:p-4 shell:outline-none shell:sm:p-6 shell:lg:p-10"
        >
          <Routes>
            <Route
              path={basePaths.home}
              element={
                <RemoteBoundary key="home" name="Home">
                  <HomeApp />
                </RemoteBoundary>
              }
            />
            <Route
              path={`${basePaths.categories}/*`}
              element={
                <RemoteBoundary key="categories" name="Categories">
                  <CategoriesApp />
                </RemoteBoundary>
              }
            />
            <Route
              path={`${basePaths.profile}/*`}
              element={
                <RemoteBoundary key="profile" name="My Profile">
                  <ProfileApp />
                </RemoteBoundary>
              }
            />
            <Route
              path={`${basePaths.checkout}/*`}
              element={
                <RemoteBoundary key="checkout" name="Checkout">
                  <CheckoutApp />
                </RemoteBoundary>
              }
            />
            <Route
              path={`${basePaths.auth}/*`}
              element={
                <RemoteBoundary key="auth" name="Login">
                  <AuthApp />
                </RemoteBoundary>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
