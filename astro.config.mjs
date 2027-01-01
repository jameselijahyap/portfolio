// ASTRO SETTINGS: Astro reads this file every time it starts.
import { defineConfig } from 'astro/config';

export default defineConfig({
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
