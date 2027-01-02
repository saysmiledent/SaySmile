import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// GitHub Pages: https://saysmiledent.github.io/SaySmile/
export default defineConfig({
  site: 'https://saysmiledent.github.io',
  base: '/SaySmile',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !/\/SaySmile\/(?:en\/tutorials\/$|embed\/)/.test(page),
      i18n: { defaultLocale: 'ru', locales: { ru: 'ru', fa: 'fa', en: 'en' } },
    }),
  ],
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru', 'fa', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
