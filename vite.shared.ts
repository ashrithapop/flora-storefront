import { federation } from '@module-federation/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const DEFAULT_SHELL_ORIGIN = 'http://localhost:3000';

/**
 * Every app must use one copy of these packages. The plugin also shares their
 * common subpaths, such as react/jsx-runtime and zustand/middleware.
 */
const shared = {
  react: { singleton: true, requiredVersion: '^19.3.1' },
  'react-dom': { singleton: true, requiredVersion: '^19.3.1' },
  'react-router': { singleton: true, requiredVersion: '^7.18.7' },
  zustand: { singleton: true, requiredVersion: '^5.1.0' },
  '@flora/store': { singleton: true, requiredVersion: '^1.0.0' },
};

const common = {
  shared,
  // Type generation may need the older TypeScript compiler API.
  // The shell declares its remote types in src/remotes.d.ts instead.
  dts: false,
  // Contact a remote only when its page opens, so one that is offline
  // can't stop the shell from starting.
  shareStrategy: 'loaded-first' as const,
};

export interface RemoteOptions {
  /** Must match the remote name in the shell's Vite config. */
  name: string;
  port: number;
}

export function defineRemoteConfig({ name, port }: RemoteOptions) {
  return defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, process.cwd(), 'VITE_');
    const origin = `http://localhost:${port}`;
    const publicUrl = (env.VITE_PUBLIC_URL || origin).replace(/\/?$/, '/');
    const cors = { origin: [env.VITE_SHELL_ORIGIN || DEFAULT_SHELL_ORIGIN, origin] };

    return {
      // Chunks and assets must load from this remote, not from the shell.
      base: command === 'build' ? publicUrl : '/',
      plugins: [
        react(),
        tailwindcss(),
        federation({
          ...common,
          name,
          filename: 'remoteEntry.js',
          exposes: { './App': './src/App.tsx' },
        }),
      ],
      server: { port, strictPort: true, origin, cors },
      preview: { port, strictPort: true, cors },
      build: { target: 'es2022' },
    };
  });
}

export interface ShellRemote {
  /** Must match the name in the remote's own Vite config. */
  name: string;
  envKey: string;
  defaultUrl: string;
}

export function defineShellConfig(port: number, remotes: ShellRemote[]) {
  return defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), 'VITE_');

    return {
      plugins: [
        react(),
        tailwindcss(),
        federation({
          ...common,
          name: 'flora_shell',
          filename: 'remoteEntry.js',
          remotes: Object.fromEntries(
            remotes.map(({ name, envKey, defaultUrl }) => [
              name,
              { type: 'module', name, entry: env[envKey] || defaultUrl },
            ]),
          ),
        }),
      ],
      server: { port, strictPort: true, origin: `http://localhost:${port}` },
      preview: { port, strictPort: true },
      build: { target: 'es2022' },
    };
  });
}
