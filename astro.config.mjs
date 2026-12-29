import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import responsiveImages from './src/integrations/responsive-images.mjs';

export default defineConfig({
  site: 'https://thelittlegraduates.in',
  output: 'static',
  integrations: [sitemap(), responsiveImages()],
  trailingSlash: 'ignore',
  // About 5 KB compressed. Inline, so a phone can draw the page without a second trip to the server.
  build: { inlineStylesheets: 'always' },
});
