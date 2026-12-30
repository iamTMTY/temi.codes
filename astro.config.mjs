// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // The project pages are gone. Their old addresses open that project on the homepage.
  redirects: {
    '/projects': '/',
    ...Object.fromEntries(
      [
        'melofy',
        'kutlass',
        'a11y-auditor',
        'auto-slug',
        'gallery',
        'strapi-mcp-server',
      ].map((id) => [`/projects/${id}`, `/#${id}`]),
    ),
  },
});
