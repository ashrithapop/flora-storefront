import type { AuthUser } from '@flora/contracts';
import type { ReactNode } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { buttonClass } from './Button.js';
import { EmptyState } from './States.js';

/**
 * For running a protected app without the shell. Only use it when
 * `import.meta.env.DEV` is true, so production never logs anyone in.
 */
export const standaloneUser: AuthUser = {
  id: 'standalone-dev',
  username: 'sample.customer',
  name: 'Sample Customer',
  email: 'customer@example.com',
  memberSince: '2025-03-14',
};

export interface StandaloneAppProps {
  name: string;
  basePath: string;
  children: ReactNode;
}

/**
 * Runs one microfrontend without the shell, for development. Never use this
 * inside an exposed App, because the shell already provides the router.
 */
export function StandaloneApp({ name, basePath, children }: StandaloneAppProps) {
  const routePath = basePath === '/' ? '/' : `${basePath}/*`;
  return (
    <BrowserRouter>
      <main className="ui:mx-auto ui:max-w-7xl ui:p-4 ui:sm:p-8">
        <Routes>
          <Route path={routePath} element={children} />
          <Route
            path="*"
            element={
              <EmptyState
                headingLevel={1}
                title="This page is in another app"
                action={
                  <Link to={basePath} className={buttonClass()}>
                    Open {name}
                  </Link>
                }
              >
                You're running {name} on its own. Run the shell to use the whole shop.
              </EmptyState>
            }
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
