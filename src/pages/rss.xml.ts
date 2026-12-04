import type { APIRoute } from 'astro';
import { site, groups, files } from '../config/site';
import { getPosts, postUrl } from '../lib/content';
import { escapeHtml } from '../lib/typeset';

/** The RSS feed of published posts, newest first. Drafts never reach it. */
export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const items = posts
    .map((p) => {
      const url = `${site.url}${postUrl(p)}`;
      const tags = p.data.tags.map((t) => `      <category>${escapeHtml(t)}</category>\n`).join('');
      return `    <item>\n      <title>${escapeHtml(p.data.title)}</title>\n      <link>${url}</link>\n      <guid isPermaLink="true">${url}</guid>\n      <pubDate>${p.data.date.toUTCString()}</pubDate>\n      <description>${escapeHtml(p.data.summary)}</description>\n${tags}    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(`${site.name} · ${groups.writing.title}`)}</title>
    <link>${site.url}${groups.writing.href}</link>
    <description>${escapeHtml(groups.writing.description)}</description>
    <language>en</language>
    <atom:link href="${site.url}${files.rss}" rel="self" type="application/rss+xml" />
${items ? `${items}\n` : ''}  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
