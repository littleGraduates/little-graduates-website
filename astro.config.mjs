import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import responsiveImages from './src/integrations/responsive-images.mjs';

export default defineConfig({
  site: 'https://thelittlegraduates.in',
  output: 'static',
  integrations: [sitemap(), responsiveImages()],
  trailingSlash: 'ignore',
});
