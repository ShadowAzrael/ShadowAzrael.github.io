import { defineConfig } from 'astro/config';
import { remarkCallouts } from './src/lib/markdown/remark-callouts';

export default defineConfig({
  site: 'https://shadowazrael.github.io',
  output: 'static',
  trailingSlash: 'ignore',
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark-dimmed',
      },
      defaultColor: false,
      wrap: true,
    },
    remarkPlugins: [remarkCallouts],
  },
  vite: {
    build: {
      cssCodeSplit: true,
    },
  },
});
