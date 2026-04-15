// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: cloudflare({
    platformProxy: {
      enabled: false,
    },
  }),

  vite: {
    plugins: [tailwindcss()],
    ssr: {
      noExternal: ['react', 'react-dom'],
    },
    server: {
      watch: {
        ignored: ['**/.worktrees/**'],
      },
    },
  },

  integrations: [react()],
});