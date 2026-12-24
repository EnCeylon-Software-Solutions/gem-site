import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site, url }) =>
  new Response(
    `User-agent: *
Allow: /
Disallow: /admin
Disallow: /checkout
Disallow: /cart
Disallow: /account

Sitemap: ${new URL("/sitemap.xml", site ?? url).href}
`,
    { headers: { "Content-Type": "text/plain" } },
  );
