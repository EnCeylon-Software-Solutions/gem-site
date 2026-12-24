import type { APIRoute } from "astro";
import { gems } from "@/lib/gems";
import { posts } from "@/lib/posts";

// Rebuilt on every deploy, so new and sold gems are always reflected.
export const GET: APIRoute = ({ site, url }) => {
  const base = site ?? url;
  const paths = ["/", "/shop", "/about", "/contact", "/blog", ...gems.map((g) => `/gems/${g.slug}`), ...posts.map((p) => `/blog/${p.slug}`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${new URL(p, base).href}</loc></url>`).join("\n")}
</urlset>`;
  return new Response(body, { headers: { "Content-Type": "application/xml" } });
};
