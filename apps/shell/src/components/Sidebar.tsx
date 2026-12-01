import { basePaths, paths } from '@flora/contracts';
import { endSession, useSessionStore } from '@flora/store';
import { Icon } from '@flora/ui';
import type { IconName } from '@flora/ui';
import { useEffect, useId, useState } from 'react';
import { NavLink, useLocation } from 'react-router';
import { useLoginNext } from './useLoginNext';

interface NavItemProps {
  to: string;
  icon: IconName;
  label: string;
  /** Highlight only when the path matches exactly. */
  end?: boolean;
  onNavigate?: () => void;
}

function NavItem({ to, icon, label, end = false, onNavigate }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `shell:flex shell:min-h-11 shell:flex-1 shell:items-center shell:gap-3 shell:rounded-full shell:px-4 shell:transition-colors ${
          isActive
            ? 'shell:bg-leaf-700 shell:font-semibold shell:text-white'
            : 'shell:text-ink shell:hover:bg-leaf-100'
        }`
      }
    >
      <Icon name={icon} />
      {label}
    </NavLink>
  );
}

/** This is part of the shell, so logout works even if the Auth app is offline. */
function AccountItems({ onNavigate }: { onNavigate?: () => void }) {
  const isLoggedIn = useSessionStore((state) => state.user !== null);
  const next = useLoginNext();

  function handleLogout() {
    endSession();
    // The Log out button is about to disappear. In the mobile menu, closing it
    // restores focus. Otherwise, move focus to the page.
    if (onNavigate) onNavigate();
    else document.getElementById('main')?.focus({ preventScroll: true });
  }

  return (
    <ul
      aria-label="Account"
      className="shell:mt-4 shell:flex shell:flex-col shell:gap-1 shell:border-t shell:border-sand shell:pt-4"
    >
      {isLoggedIn ? (
        <li className="shell:flex">
          <button
            type="button"
            onClick={handleLogout}
            className="shell:flex shell:min-h-11 shell:flex-1 shell:items-center shell:gap-3 shell:rounded-full shell:px-4 shell:transition-colors shell:hover:bg-leaf-100"
          >
            <Icon name="logout" />
            Log out
          </button>
        </li>
      ) : (
        <>
          <li className="shell:flex">
            <NavItem to={paths.login(next)} icon="login" label="Log in" onNavigate={onNavigate} />
          </li>
          <li className="shell:flex">
            <NavItem
              to={paths.signUp(next)}
              icon="userPlus"
              label="Sign up"
              onNavigate={onNavigate}
            />
          </li>
        </>
      )}
    </ul>
  );
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const inProfile =
    pathname === basePaths.profile || pathname.startsWith(`${basePaths.profile}/`);
  const [expanded, setExpanded] = useState(inProfile);
  const profileLinksId = useId();

  // Open the section when the customer enters My Profile. They can still close it.
  useEffect(() => {
    if (inProfile) setExpanded(true);
  }, [inProfile]);

  return (
    <nav aria-label="Main">
      <ul className="shell:flex shell:flex-col shell:gap-1">
        <li className="shell:flex">
          <NavItem to={paths.home()} icon="home" label="Home" end onNavigate={onNavigate} />
        </li>
        <li className="shell:flex">
          <NavItem
            to={paths.categories()}
            icon="grid"
            label="Categories"
            onNavigate={onNavigate}
          />
        </li>
        <li>
          <div className="shell:flex shell:items-center shell:gap-1">
            <NavItem
              to={paths.profile()}
              icon="user"
              label="My Profile"
              end
              onNavigate={onNavigate}
            />
            <button
              type="button"
              aria-label="My Profile sections"
              aria-expanded={expanded}
              aria-controls={profileLinksId}
              onClick={() => setExpanded((value) => !value)}
              className="shell:grid shell:size-11 shell:shrink-0 shell:place-items-center shell:rounded-full shell:hover:bg-leaf-100"
            >
              <Icon
                name="chevron"
                size={18}
                className={`shell:transition-transform ${expanded ? 'shell:rotate-90' : ''}`}
              />
            </button>
          </div>
          <ul
            id={profileLinksId}
            hidden={!expanded}
            className="shell:mt-1 shell:ml-5 shell:space-y-1 shell:border-l shell:border-sand shell:pl-2"
          >
            <li className="shell:flex">
              <NavItem
                to={paths.favourites()}
                icon="heart"
                label="Favourites"
                onNavigate={onNavigate}
              />
            </li>
            <li className="shell:flex">
              <NavItem
                to={paths.orders()}
                icon="receipt"
                label="My Orders"
                onNavigate={onNavigate}
              />
            </li>
          </ul>
        </li>
      </ul>
      <AccountItems onNavigate={onNavigate} />
    </nav>
  );
}
