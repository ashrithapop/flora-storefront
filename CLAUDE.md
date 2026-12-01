# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Petal & Stem is a flower shop frontend: an npm workspaces monorepo of React 19 + TypeScript microfrontends, built with Vite 8, Module Federation and Tailwind 4. There is no backend. `README.md` covers deployment, adding a microfrontend and connecting a real backend.

## Commands

Run these from the repository root. Use npm, not pnpm or yarn. No linter or formatter is set up.

```sh
npm run dev              # build the packages, then start all six apps; open http://localhost:3000
npm run dev:auth         # one app: shell, home, categories, profile, checkout or auth
npm run build            # production build of everything
npm run build:auth       # one app and the shared packages (same app names)
npm run build:packages   # shared packages only
npm run preview          # serve the production builds; run `npm run build` first
npm run typecheck
npm test                 # all tests: Vitest in contracts, api and store; Jest in every app

# Packages (Vitest): one package, one file, or one test by name
npx vitest run --root packages/store
npx vitest run --root packages/api src/auth.test.ts
npx vitest run --root packages/store -t "is added only once"

# Apps (Jest): one app, one file, or one test by name
npx jest -c apps/auth/jest.config.cjs
npx jest -c apps/auth/jest.config.cjs LoginPage
npx jest -c apps/auth/jest.config.cjs -t "requires both fields"
```

- **Apps and other packages import each package's built `dist/`, not its source.** Nothing watches `packages/`. After changing a package, run `npm run build:packages` and restart the dev servers. The root `dev`, `build`, `typecheck` and `test` scripts build the packages first. Running `vitest` or `jest` directly doesn't. Before using `vitest`, rebuild any *other* package you changed. Before using `jest`, rebuild every package you changed.
- `dev` and `preview` use the same fixed ports (3000–3005, `strictPort`), so they can't run at the same time. If a port is busy, the user may be running the shop. Don't stop their servers.
- Jest uses a simulated browser (jsdom), without Module Federation, real CSS or layout. Check UI changes in a real browser on port 3000. A remote's own port has no shell and separate `localStorage`.

## Architecture

| App | Port | Mounted at | Tailwind prefix |
|---|---|---|---|
| `shell` (host) | 3000 | all paths | `shell:` |
| `home` | 3001 | `/` (exact path only) | `home:` |
| `categories` (includes products) | 3002 | `/categories/*` | `cat:` |
| `profile` | 3003 | `/profile/*` | `prof:` |
| `checkout` (includes the cart) | 3004 | `/checkout/*` | `chk:` |
| `auth` | 3005 | `/auth/*` | `auth:` |

The shell owns the header, sidebar, logout and the only router. It lazy-loads each remote's `./App` (a default export with no props) inside a `RemoteBoundary`, so one failed remote doesn't break the others.

| Package | Role |
|---|---|
| `@flora/contracts` | Shared types, the `paths` link builders, `safeNext`, and money and date formatting |
| `@flora/api` | Mock catalogue and demo accounts. Each app bundles its own copy. |
| `@flora/store` | Zustand stores for the session, cart, favourites and orders. **One copy is shared at runtime.** |
| `@flora/ui` | Shared components, form fields, `RequireLogin`, hooks and design tokens. Each app bundles its own copy; its classes use the `ui:` prefix. |

### Microfrontend rules

- Apps may import `@flora/*` packages, but never another app's source. Only the shell loads remotes.
- All federation settings are in `vite.shared.ts`. Remote names must match in the remote's `vite.config.ts`, the shell's `vite.config.ts` and `apps/shell/src/remotes.d.ts`.
- Keep `shareStrategy: 'loaded-first'`. The default can contact every remote at startup, so an offline one could break the shell. Keep `dts: false` too, and add remote types by hand in `remotes.d.ts`.
- Exposed `App` components must not include a router. Those with several pages use nested `<Routes>`. Home has one page and no routes.
- Import from `react-router`, not `react-router-dom`. Create links with `paths`, including links within the same app.
- `main.tsx` must only run `import('./bootstrap')`, so shared packages are ready before React loads. In a remote, `bootstrap.tsx` is only for running it standalone; the shell never runs it.
- Import only from `@flora/store`, never from its internal files. Otherwise, an app could get its own copy of the state.
- Don't keep state in memory in `@flora/api`, because each app has its own copy.
- Workspace dependencies use exact versions. If you change a package's version, update every `package.json` that depends on it, run `npm install`, and check that `package-lock.json` still links it to the workspace (`"link": true`). Otherwise, npm could look for it in the public registry. For `@flora/store`, update `requiredVersion` in `vite.shared.ts` too.

### Tailwind

- Put the app's prefix **before** any variant: `home:md:flex`, not `md:home:flex`. Classes without the app's prefix get no styles. Prefixes stop separately built CSS files from overriding each other.
- Write class names in full, because Tailwind can't find names like `` `home:${x}` ``. Each app scans only its own `src/`, so don't use another app's prefix or use `ui:` classes outside `packages/ui`.
- Design tokens are in `packages/ui/theme.css`. `packages/ui/src/base.css` (the page-wide reset) repeats some of their values, so update both. Import `base.css` only in `bootstrap.tsx`, never in an exposed `App`.

### Accounts and saved data

Read `packages/store/src/{storage,session,auth}.ts` together before changing any of this. Mistakes here can show one customer's data to another or overwrite it.

- Change the session only with `startSession` and `endSession`. They update the session, then call `rehydrate()` on each account store. **Never use `setState` to clear a store when switching accounts:** it would save empty data over the new account's data.
- Account data uses `createKeyedStorage`, which works out the key from the current session on every read and write (`flora.cart.<userId>`). Guests have only a cart (`flora.cart`), which is added to the account's cart at login.
- A store's `merge` must fall back to fixed defaults, never to `current` data, which may belong to the last account. Add any new account store to `loadAccountData()`. That function also keeps other open tabs up to date.
- To avoid circular imports, `storage.ts` must not import the session, and `session.ts` must not import the cart, favourites or orders stores.
- Login is required for My Profile, saving a favourite, checkout and order confirmation. Browsing and `/checkout/cart` are open to guests. Wrap protected pages in `RequireLogin` inside the remote.
- `next` comes from the URL, so always read it with `safeNext`. In the auth app, only `GuestOnly` redirects after login or sign-up, so the forms must not navigate as well.
- `placeOrder` needs the ID of the user who submitted the form, and throws if that account is no longer logged in.
- Accounts are for demos only. Never store or return plain-text passwords. Login and reset errors must not reveal whether an account exists. Never put reset codes in URLs or router state.
- Only start the sample customer (`standaloneUser`) when `import.meta.env.DEV` is true.

## Conventions

- Store prices as whole cents and display them with `formatMoney`. Orders keep their own copy of item names and prices, so catalogue changes don't affect past orders.
- Store calendar dates as `YYYY-MM-DD`. Use `toCalendarDate` and `formatCalendarDate`, because `new Date('YYYY-MM-DD')` can show the previous day in some time zones.
- With `useAsync(key, load)`, include every value `load` uses in `key`. Otherwise, the page can show old data.
- Keep search, filters and sorting in the URL. Ignore values the app doesn't recognise.
- Use the shared form fields, and keep the existing form behaviour: errors linked to their fields, focus on the first error, and a ref to block double submission. `useAuthForm` does this in the auth app; Checkout has its own version.
- Keep the existing accessibility support: keyboard use, focus handling, accessible names and screen reader announcements. Layouts must work at 375, 768 and 1440px without sideways scrolling.
- In `packages/*`, relative imports need a `.js` extension, even for TypeScript files. In `apps/*/src`, leave it out.
- Flower images are original SVGs in `packages/ui/src/FlowerIllustration.tsx`. Don't use external image services.

## Working in this repository

- Only run commands the task needs. Skip optional diagnostics, and combine checks where possible.
- Keep `README.md` and this file up to date when commands, ports, apps or the rules above change.

## Testing

- Write tests for every new file, except files with no behaviour to test, such as config, styles, types and files that only re-export code.
  - **Apps use Jest.** Put tests in the app's `test/` folder, with the same layout as `src/`. For example, `src/pages/LoginPage.tsx` is tested in `test/pages/LoginPage.test.tsx`.
  - **Packages use Vitest.** Put tests next to the file as `<name>.test.ts`.
- When you change code, update its tests to match. Add tests if the changed behaviour doesn't have any. Never remove, skip or weaken a test just to make it pass.
- `jest.shared.cjs` and `jest/` hold the Jest setup for all apps. Each app's `jest.config.cjs` only loads the shared settings. Babel compiles the code without checking types, so `npm run typecheck` checks each app's `test/` folder too.
- In app tests, use the helpers in `jest/utils.tsx`:
  - `renderAt` renders a component in a router. Check navigation with `currentUrl`.
  - `runBootstrap` tests `bootstrap.tsx`. `testUser`, `makeProduct` and `makeOrder` provide test data.
- Mock `@flora/api`, but use the real `@flora/store`. The stores and browser storage are reset before each test.
- `resetMocks` removes what every `jest.fn()` does before each test. Set it again in the test or in `beforeEach`. In `jest.mock` factories, use plain functions for components.
- Mock remotes such as `flora_home/App` with `{ virtual: true }`, because they aren't installed packages.
- `packages/ui` has no tests yet, and `npm test` skips any workspace without a `test` script. Before adding its first test:
  - Add a `vitest.config.ts` that uses jsdom, and a `"test": "vitest run"` script. Use `packages/store` as an example. React Testing Library is already installed.
  - Add a `tsconfig.build.json` that excludes both `.test.ts` and `.test.tsx` files, and use it in the `build` script. Otherwise, the tests are built into `dist/`.

## Committing code

- Before every commit, run `npm run typecheck` and `npm test`. Both must pass, with no tests skipped to get there.
- There's no linter yet. Once one is added, put its command under **Commands** and run it before every commit too. Until then, don't report linting as passed.
- If a check fails or can't run, don't commit. Fix the problem, or tell the user what went wrong.
