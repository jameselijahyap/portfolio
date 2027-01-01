// ASTRO SETTINGS: Astro reads this file every time it starts.
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Your site's web address. BaseLayout.astro uses it to write the full links
  // that share previews need. Change it here when you buy your own domain.
  site: 'https://portfolio.jameshyap.workers.dev',

  build: {
    // Makes illustration.html rather than illustration/index.html.
    // This keeps web addresses the same: /illustration, with no slash on the end.
    format: 'file',
  },
  image: {
    // For every <Image>, make several sizes, from small up to the original.
    // "constrained" = never stretch a photo bigger than the original file.
    layout: 'constrained',
  },
});
