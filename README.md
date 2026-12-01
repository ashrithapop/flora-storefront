# Petal & Stem

A flower shop frontend built from microfrontends (MFEs) with React, TypeScript, Tailwind CSS, Vite and Module Federation.

It uses sample data. There is no backend, login or real payment.

## Run it

You need Node 22.12 or later.

```sh
npm install
npm run dev
```

Open <http://localhost:3000>. Ports 3000–3004 must be free. Press Ctrl+C to stop all the apps.

| Command | What it does |
|---|---|
| `npm run dev` | Builds the shared packages and starts all five apps |
| `npm run dev:home` | Starts one app on its own (also `shell`, `categories`, `profile` and `checkout`) |
| `npm run build` | Builds everything for production |
| `npm run build:home` | Builds one app and the shared packages (same app names as above) |
| `npm run preview` | Serves the production builds. Run `npm run build` first. |
| `npm run typecheck` | Type-checks the whole workspace |
| `npm test` | Runs the store tests |

`npm run dev` doesn't watch the shared packages. After changing anything in `packages/`, run `npm run build:packages`, then restart the dev servers.

## Architecture

```
                 shell :3000
      header, sidebar, router, error handling
       |           |            |           |
     home     categories     profile     checkout
     :3001       :3002        :3003        :3004
       |           |            |           |
       +------ shared @flora/* packages ----+
```

| App | Paths | Owns |
|---|---|---|
| `shell` | all | Header, sidebar, top-level routes and loading the other apps |
| `home` | `/` | Hero, featured flowers, occasions and bestsellers |
| `categories` | `/categories/*` | Categories, search results, filters and product details |
| `profile` | `/profile/*` | Profile, Favourites and My Orders |
| `checkout` | `/checkout/*` | Cart, checkout and confirmation |

| Package | Contains |
|---|---|
| `@flora/contracts` | Shared types, link paths, and money and date formatting |
| `@flora/api` | The mock catalogue and profile API |
| `@flora/store` | Cart, favourites and orders, saved in `localStorage` |
| `@flora/ui` | Shared components, illustrations, hooks and design tokens |

### Rules to follow

- **Keep apps separate.** Apps can import `@flora/*` packages, but not another app's source code.
- **Use one router.** The shell provides it. An exposed `App` contains `<Routes>` but never a router. Import from `react-router`, not `react-router-dom`.
- **Use the shared paths.** Create links with `paths` from `@flora/contracts`.
- **Share one store.** Import only from `@flora/store`, never from its internal files. `vite.shared.ts` makes it a singleton, so a change in one app shows up in the others straight away.
- **Keep the async entry.** `main.tsx` must only import `bootstrap.tsx`, so shared packages are ready before React loads.
- **Keep `shareStrategy: 'loaded-first'`.** With it, the shell contacts a remote only when its page opens, so an offline remote can't stop the shell from starting.

If a remote fails, `RemoteBoundary` shows an error in the page area, and the rest of the shop keeps working. "Try again" reloads the page because React remembers failed lazy imports.

### Tailwind prefixes

Each app's CSS is built separately. Without prefixes, one app's `.hidden` could override another app's `md:flex`. Each app therefore has its own prefix, which goes **before** any variant:

| shell | home | categories | profile | checkout | `@flora/ui` |
|---|---|---|---|---|---|
| `shell:` | `home:` | `cat:` | `prof:` | `chk:` | `ui:` |

```tsx
<div className="home:grid home:md:grid-cols-2" />
```

- Write class names in full. Tailwind can't find names built from pieces, such as `` `home:${name}` ``.
- Change shared colours, fonts, corner radii and shadows in `packages/ui/theme.css`. `packages/ui/src/base.css` can't use those tokens, so update its matching values too.
- Only the shell and each app's standalone `bootstrap.tsx` may import `@flora/ui/base.css`, which resets styles for the whole page.

### Running one app on its own

Each remote also runs without the shell. Open it at its usual path, such as <http://localhost:3003/profile/orders>. Links to other apps show a short notice.

Browsers store data separately for each port, so a standalone app doesn't share its cart, favourites or orders with the shell.

## Add a microfrontend

1. Copy a remote that has nested routes, such as `apps/profile`. Change its package name, page title, standalone name and base path, and the `name` and port in `vite.config.ts`. Update `.env.example` to match.
2. Choose a new Tailwind prefix using only lowercase letters. Update both imports in `styles.css` and all the class names.
3. Add its base path and links to `packages/contracts/src/routes.ts`.
4. In the shell, add the remote to `vite.config.ts`, `.env.example` and `src/remotes.d.ts`. Then add a lazy import and a route in `src/App.tsx`, with a `RemoteBoundary` that has its own `key`. Add a link to `Sidebar.tsx` if it needs a tab.
5. Add the app to the scripts in the root `package.json`, then run `npm install`.

## Connect a real backend

Replace the function bodies in `packages/api/src/index.ts` and keep their signatures the same. The pages already handle loading and errors.

Cart, favourites and orders are stored in the browser by `@flora/store`. Moving them to a server means changing the store too. The server must also check prices and create the orders, because customers can change anything stored in their browser.

## Deploy

Each `apps/*/dist` folder is a static site that can be deployed separately.

1. **Set the URLs before building.** Copy each app's `.env.example` to `.env`.
   - For each remote, set `VITE_PUBLIC_URL` to the URL where its files will be hosted.
   - For the shell, set each `VITE_*_REMOTE_URL` to the full URL of that remote's `remoteEntry.js`.
   - These values are fixed at build time. If a remote's URL changes, rebuild both that remote and the shell. If its URL stays the same, you only need to redeploy the remote.
2. **Allow cross-origin requests (CORS).** Each remote's host must let the shell's origin load its files. `VITE_SHELL_ORIGIN` only configures Vite's dev and preview servers.
3. **Send page requests to `index.html`.** Do this for the shell so that refreshing a page such as `/profile/orders` works. Requests for missing files should still return a 404.
4. **Set caching.** Use `Cache-Control: no-cache` for `remoteEntry.js` and `index.html`. Files in `assets/` have hashed names, so they can be cached for a long time. Keep the previous release's assets for a while, because open tabs may still need them.

### Shared package changes

- Use compatible React, React Router, Zustand and `@flora/store` versions in every app. If you upgrade one to a new major version, also update its `requiredVersion` in `vite.shared.ts` and redeploy all the apps together.
- The shell may provide the shared `@flora/store` at runtime, so deploying only a remote might not update the store. When you change the store, increase its version, update the packages that depend on it, and redeploy all the apps. If the saved data format changes, also increase the store's `persist` version and add a migration.
- Each app includes its own copy of `@flora/ui`, but all copies use the same `ui:` class names. If you change its styles, redeploy all the apps together so that old and new styles don't mix.
