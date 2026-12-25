// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

import react from "@astrojs/react";

// The live domain, e.g. SITE_URL=https://www.example-gems.com npm run build
// Used for canonical URLs, og:url, the sitemap and robots.txt.
const site = process.env.SITE_URL;
if (!site) {
  console.warn("\n[gem-site] SITE_URL is not set: canonical and og:url tags will be left out. Set it to the live domain before deploying.\n");
}

// https://astro.build/config
export default defineConfig({
  site,
  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [react()],
});