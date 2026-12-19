// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { styledComponentsSSR } from './src/integrations/styled-components-ssr';
import { legalDateGuard } from './src/integrations/legal-date-guard';

// https://astro.build/config
export default defineConfig({
  integrations: [react(), legalDateGuard()],
  vite: {
    plugins: [styledComponentsSSR()],
    resolve: {
      alias: {
        'styled-components': 'styled-components/dist/styled-components.esm.js',
      },
    },
  },
});