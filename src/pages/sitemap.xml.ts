import type { APIRoute } from 'astro';
import { site, nav } from '../config/site';
import { getPapers, getPosts, getProjects, paperUrl, postUrl, projectUrl } from '../lib/content';

/** Every public page. Entries that are drafts or not approved are never listed. */
export const GET: APIRoute = async () => {
  const paths = [
    '/',
    ...nav.map((n) => n.href),
    ...(await getPapers()).map(paperUrl),
    ...(await getProjects()).map(projectUrl),
    ...(await getPosts()).map(postUrl),
  ];
  const urls = paths.map((p) => `  <url>\n    <loc>${site.url}${p}</loc>\n  </url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
