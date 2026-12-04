// @ts-check
import { defineConfig } from 'astro/config';
import { rehypeFigures } from './src/lib/rehype-figures.mjs';

export default defineConfig({
  site: 'https://pratyushkjena.github.io',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // One shared stylesheet file, cached across pages.
    inlineStylesheets: 'never',
  },
  devToolbar: { enabled: false },
  // Images are processed at build time with sharp; metadata is not copied to the output.
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
  markdown: {
    // Code in posts: both themes are written as CSS variables; the post styles pick one.
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: false,
    },
    rehypePlugins: [rehypeFigures],
    // Footnotes: a word instead of the arrow glyph (the font has no arrows); the heading is for screen readers.
    remarkRehype: {
      footnoteBackContent: 'Back',
      footnoteLabelProperties: { className: ['vh'] },
    },
  },
});
