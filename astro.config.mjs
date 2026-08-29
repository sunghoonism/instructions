// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import rehypeTableScroll from './src/lib/rehype-table-scroll.mjs';

// 배포 후 실제 도메인으로 바꾸세요. (sitemap / canonical URL 생성에 사용)
export const SITE = 'https://lecture-archive.pages.dev';

export default defineConfig({
  site: SITE,
  integrations: [mdx(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    rehypePlugins: [rehypeTableScroll],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
    },
  },
});
