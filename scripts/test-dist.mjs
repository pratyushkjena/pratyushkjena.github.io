#!/usr/bin/env node
/**
 * Checks the built site in dist/ and the tracked source files.
 * Run `npm run build` first. Exits with code 1 on any failure.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, dirname, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { brotliDecompressSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const SITE = 'https://pratyushkjena.github.io';
const ALLOWED_EMAIL = 'pratyush.jena@research.iiit.ac.in';
const REPO_URL_WITH_NAME = 'https://github.com/pratyushkjena/Directors-cut-' + Buffer.from('Y2xhdWRl', 'base64').toString();
const FONT = join(DIST, 'fonts', 'nunito-latin-wght400-700.woff2');

const decode = (b64) => Buffer.from(b64, 'base64').toString('utf8');

/**
 * Strings that must not appear in dist/ or in any tracked source file. Each guard has a name,
 * its text, and optional flags: `lockExempt` (not checked in package-lock.json, where it occurs
 * as a package name or in version numbers), `pathStart` (matched only where a path starts, so
 * the folder "components/home/" does not count) and `ignoreCase`.
 * The guards here reveal nothing private: attribution, private path prefixes, the internal
 * network prefix, a mail host and the meta tag that names the build tool. They are encoded only so that this file
 * does not match itself.
 */
const PUBLIC_GUARDS = [
  { name: 'attribution', text: decode('QW50aHJvcGlj') },
  { name: 'scratch-path', text: decode('L3NjcmF0Y2g=') },
  { name: 'home-path', text: decode('L2hvbWUv'), pathStart: true },
  { name: 'internal-network', text: decode('MTAuNC4='), lockExempt: true },
  { name: 'mail-host', text: decode('Z21haWw=') },
  // The meta tag that names the build tool, and the value that fills it. Only these: the plain word is
  // ordinary text (the EpiSAM figure has a "prompt generator").
  { name: 'build-tool-tag', text: decode('bmFtZT0iZ2VuZXJhdG9yIg==') },
  { name: 'build-tool-value', text: decode('QXN0cm8uZ2VuZXJhdG9y') },
];

/**
 * The private lists live in a local, git-ignored file, so the public repository never holds them
 * in any form: `banned` (more guards, as above) and `checkPhrases` (held-back text that must not
 * appear on any page). A fresh clone has no such file; the test then skips these two checks,
 * says so once, and runs every other check.
 */
const PRIVATE_FILE = join(ROOT, '.private', 'site-guards.json');
const privateGuards = existsSync(PRIVATE_FILE) ? JSON.parse(readFileSync(PRIVATE_FILE, 'utf8')) : null;
if (!privateGuards) {
  console.log('notice: .private/site-guards.json not found. The private-string and held-phrase checks were skipped; all other checks run.');
}
const GUARDS = [...PUBLIC_GUARDS, ...(privateGuards?.banned ?? [])];
const CHECK_PHRASES = (privateGuards?.checkPhrases ?? []).map((p) => p.text);
for (const g of GUARDS) {
  if (typeof g.name !== 'string' || typeof g.text !== 'string' || !g.text) throw new Error(`guard without a name or text: ${JSON.stringify(g.name)}`);
}
const LINKEDIN = decode('TGlua2VkSW4=');
const LINKEDIN_HOST = decode('bGlua2VkaW4uY29t');
const NAME_IN_URL = decode('Y2xhdWRl');

const failures = [];
const notes = [];
const siteTs = readFileSync(join(ROOT, 'src', 'config', 'site.ts'), 'utf8');
const linkedinSet = /^\s*linkedin:\s*['"]https:\/\/[^'"]+['"]/m.test(siteTs);
notes.push(`profile link in site.ts (linkedin) is ${linkedinSet ? 'set' : 'unset'}`);
const resumeUrl = (siteTs.match(/^\s*resume:\s*['"](https:\/\/[^'"]+)['"]/m) || [])[1];
notes.push(`resume link in site.ts is ${resumeUrl ? 'set' : 'unset'}`);
const fail = (msg) => failures.push(msg);

// ---------- helpers ----------
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}
const TEXT_EXT = new Set(['.html', '.css', '.js', '.xml', '.txt', '.svg', '.json', '.md', '.ts', '.mjs', '.astro', '.sh', '.yml', '.yaml', '']);
const isText = (p) => TEXT_EXT.has(extname(p).toLowerCase());

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, ' ').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—')
    .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
}

/** Visible text of an HTML document: body text without scripts, styles and tags. */
function visibleText(html) {
  const body = html.replace(/[\s\S]*?<body[^>]*>/i, '').replace(/<\/body>[\s\S]*/i, '');
  return decodeEntities(
    body
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  );
}

function attrValues(html, names) {
  const re = new RegExp(`\\s(?:${names.join('|')})="([^"]*)"`, 'gi');
  return [...html.matchAll(re)].map((m) => decodeEntities(m[1]));
}

/** Map a URL used in a page to a file in dist/, or null if it is external. */
function toDistPath(url, fromFile) {
  if (/^(mailto:|tel:|data:|javascript:)/i.test(url)) return null;
  if (url.startsWith(SITE + '/')) url = url.slice(SITE.length);
  else if (/^[a-z]+:\/\//i.test(url) || url.startsWith('//')) return null;
  const [pathPart] = url.split(/[?#]/);
  if (pathPart === '') return { file: fromFile, hash: url.split('#')[1] };
  const abs = pathPart.startsWith('/') ? join(DIST, pathPart) : join(dirname(fromFile), pathPart);
  let file = abs;
  if (pathPart.endsWith('/')) file = join(abs, 'index.html');
  return { file, hash: url.includes('#') ? url.split('#')[1] : undefined };
}

// ---------- dist exists ----------
if (!existsSync(DIST)) {
  console.error('dist/ does not exist. Run `npm run build` first.');
  process.exit(1);
}
const distFiles = walk(DIST);
const htmlFiles = distFiles.filter((f) => f.endsWith('.html'));
const distText = distFiles.filter(isText);

for (const f of ['index.html', '404.html', 'about/index.html', 'research/index.html', 'projects/index.html', 'writing/index.html', 'robots.txt', 'sitemap.xml', 'rss.xml', 'llms.txt', '.nojekyll', 'favicon.svg']) {
  if (!existsSync(join(DIST, f))) fail(`missing dist/${f}`);
}

// ---------- links and assets ----------
const idCache = new Map();
function idsOf(file) {
  if (!idCache.has(file)) {
    const html = readFileSync(file, 'utf8');
    idCache.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idCache.get(file);
}
let checkedRefs = 0;
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const refs = [...attrValues(html, ['href', 'src'])];
  for (const v of attrValues(html, ['srcset'])) refs.push(...v.split(',').map((s) => s.trim().split(/\s+/)[0]).filter(Boolean));
  for (const m of html.matchAll(/<meta property="og:image" content="([^"]+)"/g)) refs.push(m[1]);
  for (const ref of refs) {
    const t = toDistPath(ref, file);
    if (!t) continue;
    checkedRefs++;
    if (!existsSync(t.file)) { fail(`${relative(DIST, file)}: broken reference ${ref}`); continue; }
    if (t.hash && t.file.endsWith('.html') && !idsOf(t.file).has(t.hash)) fail(`${relative(DIST, file)}: missing anchor ${ref}`);
  }
  // Resources that load must come from this site (no third-party requests).
  const loading = [
    ...[...html.matchAll(/<(?:script|img|source|iframe)\b[^>]*\s(?:src|srcset)="([^"]+)"/gi)].map((m) => m[1]),
    ...[...html.matchAll(/<link\b[^>]*rel="(?:stylesheet|preload|icon|modulepreload)"[^>]*href="([^"]+)"/gi)].map((m) => m[1]),
  ];
  for (const u of loading) if (/^(https?:)?\/\//.test(u)) fail(`${relative(DIST, file)}: third-party resource ${u}`);
}
for (const css of distFiles.filter((f) => f.endsWith('.css'))) {
  const text = readFileSync(css, 'utf8');
  for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
    const t = toDistPath(m[1], css);
    if (!t) { fail(`${relative(DIST, css)}: external url() ${m[1]}`); continue; }
    checkedRefs++;
    if (!existsSync(t.file)) fail(`${relative(DIST, css)}: broken url() ${m[1]}`);
  }
}

// ---------- page structure and metadata ----------
for (const file of htmlFiles) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) fail(`${rel}: ${h1} h1 elements`);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  if (!title) fail(`${rel}: no <title>`);
  else if (rel !== 'index.html' && !decodeEntities(title).endsWith(' · Pratyush Jena')) fail(`${rel}: title "${title}"`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) fail(`${rel}: no description`);
  if (rel !== '404.html' && !/<link rel="canonical" href="https:\/\/pratyushkjena\.github\.io\/[^"]*"/.test(html)) fail(`${rel}: no canonical`);
  for (const p of ['og:title', 'og:description', 'og:url', 'og:image', 'og:image:alt']) {
    if (!new RegExp(`<meta property="${p}" content="[^"]+"`).test(html)) fail(`${rel}: no ${p}`);
  }
  if (!/<meta name="twitter:card" content="summary(_large_image)?"/.test(html)) fail(`${rel}: no twitter:card`);
  if (/<img(?![^>]*\salt=)[^>]*>/i.test(html)) fail(`${rel}: an <img> without alt`);
  if (/<img(?![^>]*\swidth=)[^>]*>/i.test(html) || /<img(?![^>]*\sheight=)[^>]*>/i.test(html)) fail(`${rel}: an <img> without width or height`);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  if (rel === 'index.html' || rel === 'about/index.html') {
    if (!ld.some((j) => j['@type'] === 'Person' && j.affiliation?.name === 'IIIT Hyderabad' && j.image)) fail(`${rel}: no Person JSON-LD`);
  }
  if (/^research\/[^/]+\/index\.html$/.test(rel)) {
    const a = ld.find((j) => j['@type'] === 'ScholarlyArticle');
    if (!a || !a.headline || !a.author?.length || !a.datePublished || !a.isPartOf?.name || !String(a.sameAs).startsWith('https://doi.org/')) fail(`${rel}: incomplete ScholarlyArticle JSON-LD`);
  }
}

// ---------- sitemap ----------
const sitemap = existsSync(join(DIST, 'sitemap.xml')) ? readFileSync(join(DIST, 'sitemap.xml'), 'utf8') : '';
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const routes = htmlFiles.map((f) => relative(DIST, f)).filter((r) => r !== '404.html').map((r) => `${SITE}/${r.replace(/index\.html$/, '')}`);
for (const r of routes) if (!locs.includes(r)) fail(`sitemap: missing ${r}`);
for (const l of locs) if (!routes.includes(l)) fail(`sitemap: lists ${l}, which is not a page`);

// ---------- unpublished entries and posts never build ----------
const allDistText = distText.map((f) => [relative(DIST, f), readFileSync(f, 'utf8')]);
const rss = existsSync(join(DIST, 'rss.xml')) ? readFileSync(join(DIST, 'rss.xml'), 'utf8') : '';
let hiddenPosts = 0;
for (const coll of ['research', 'projects', 'writing']) {
  const dir = join(ROOT, 'src', 'content', coll);
  for (const name of readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    const source = readFileSync(join(dir, name), 'utf8');
    const fm = source.split('---')[1] ?? '';
    const isDraft = /^draft:\s*true\s*$/m.test(fm);
    const approved = /^publicApproved:\s*true\s*$/m.test(fm);
    const slug = (fm.match(/^slug:\s*([\w-]+)/m) || [])[1] ?? name.replace(/\.md$/, '');
    const built = existsSync(join(DIST, coll, slug, 'index.html'));
    if ((isDraft || !approved) && built) fail(`${coll}/${slug} is a draft or not approved but was built`);
    if (!isDraft && approved && !built) fail(`${coll}/${slug} is public but was not built`);
    if (coll === 'writing') {
      const title = (fm.match(/^title:\s*(.+)$/m) || [])[1]?.trim().replace(/^["']|["']$/g, '');
      const inFeed = rss.includes(`/writing/${slug}/`);
      if (isDraft || !approved) {
        hiddenPosts++;
        // Neither the title, the summary, a body line nor the post's own pictures may reach dist/ or the feed.
        const summary = (fm.match(/^summary:\s*(.+)$/m) || [])[1]?.trim();
        const bodyLine = (source.split('---').slice(2).join('---').split('\n').find((l) => /^[A-Z].{30,}/.test(l)) ?? '').slice(0, 60);
        const pictures = [...source.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1].split('/').pop().replace(/\.[a-z]+$/i, ''));
        for (const [rel, text] of allDistText) {
          for (const probe of [title, summary, bodyLine, `/writing/${slug}/`, ...pictures]) {
            if (probe && text.includes(probe)) fail(`hidden post ${slug}: "${probe.slice(0, 40)}" appears in dist/${rel}`);
          }
        }
        if (inFeed) fail(`hidden post ${slug} is in the feed`);
      } else if (!inFeed) fail(`published post ${slug} is not in the feed`);
    }
  }
}
notes.push(`${hiddenPosts} hidden post(s) checked: not built, not in the feed, no text or picture in dist/`);

// ---------- the feed ----------
if (!/^<\?xml version="1\.0" encoding="UTF-8"\?>\s*<rss version="2\.0"/.test(rss) || !/<channel>[\s\S]*<title>[^<]+<\/title>[\s\S]*<link>https:\/\/pratyushkjena\.github\.io\/writing\/<\/link>[\s\S]*<\/channel>\s*<\/rss>\s*$/.test(rss)) fail('rss.xml: not a valid RSS 2.0 channel');
if ((rss.match(/<item>/g) || []).length !== (rss.match(/<\/item>/g) || []).length) fail('rss.xml: unbalanced items');

// ---------- header navigation: index pages, current item ----------
const NAV = { research: '/research/', projects: '/projects/', writing: '/writing/', about: '/about/' };
for (const file of htmlFiles) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const navHtml = (html.match(/<nav[^>]*aria-label="Primary"[^>]*>([\s\S]*?)<\/nav>/) || [])[1] ?? '';
  const hrefs = [...navHtml.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  if (hrefs.join(' ') !== Object.values(NAV).join(' ')) fail(`${rel}: header links are ${hrefs.join(' ')}`);
  const current = [...navHtml.matchAll(/<a href="([^"]+)"[^>]*aria-current="(page|true)"/g)].map((m) => `${m[1]} ${m[2]}`);
  const section = rel.split('/')[0];
  const expected = rel === 'index.html' || rel === '404.html' ? [] : NAV[section] ? [`${NAV[section]} ${rel === `${section}/index.html` ? 'page' : 'true'}`] : [];
  if (current.join() !== expected.join()) fail(`${rel}: current nav item ${current.join() || 'none'}, expected ${expected.join() || 'none'}`);
}

const llms = existsSync(join(DIST, 'llms.txt')) ? readFileSync(join(DIST, 'llms.txt'), 'utf8') : '';

// ---------- projects: every public project on /projects/, the homepage list only those with onHome ----------
{
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  const index = existsSync(join(DIST, 'projects', 'index.html')) ? readFileSync(join(DIST, 'projects', 'index.html'), 'utf8') : '';
  for (const name of readdirSync(join(ROOT, 'src', 'content', 'projects')).filter((n) => n.endsWith('.md'))) {
    const fm = readFileSync(join(ROOT, 'src', 'content', 'projects', name), 'utf8').split('---')[1] ?? '';
    if (!/^publicApproved:\s*true\s*$/m.test(fm) || /^draft:\s*true\s*$/m.test(fm)) continue;
    const slug = (fm.match(/^slug:\s*([\w-]+)/m) || [])[1];
    const href = `href="/projects/${slug}/"`;
    const onHome = !/^onHome:\s*false\s*$/m.test(fm);
    if (!index.includes(href)) fail(`projects/index.html: no link to ${slug}`);
    if (onHome !== home.includes(href)) fail(`index.html: ${slug} is ${onHome ? 'missing from' : 'in'} the homepage list`);
    if (!llms.includes(`/projects/${slug}/`)) fail(`llms.txt: no line for ${slug}`);
  }
}

// ---------- entries: list pictures, link order, charts ----------
{
  /** The top-level frontmatter keys of an entry, each with the text of its block. */
  const blocks = (fm) => {
    const out = {};
    let key = null;
    for (const line of fm.split('\n')) {
      const m = line.match(/^([A-Za-z]\w*):(.*)$/);
      if (m) { key = m[1]; out[key] = m[2]; } else if (key) out[key] += '\n' + line;
    }
    return out;
  };
  const read = (rel) => (existsSync(join(DIST, rel)) ? readFileSync(join(DIST, rel), 'utf8') : '');
  const projectsIndex = read('projects/index.html');
  const chartsTs = readFileSync(join(ROOT, 'src', 'data', 'charts.ts'), 'utf8');
  const chartData = (id) => {
    const varName = (chartsTs.match(new RegExp(`'${id}':\\s*(\\w+)`)) || [])[1];
    const file = (chartsTs.match(new RegExp(`import \\{ ${varName} \\} from '\\./([\\w-]+)'`)) || [])[1];
    if (!file) { fail(`src/data/charts.ts: no data module for chart "${id}"`); return null; }
    const ts = readFileSync(join(ROOT, 'src', 'data', `${file}.ts`), 'utf8');
    return { values: [...ts.matchAll(/name:\s*'[^']*',\s*value:\s*([0-9.]+)/g)].map((m) => Number(m[1])), decimals: Number((ts.match(/decimals:\s*(\d+)/) || [])[1]) };
  };
  const pictures = { figure: 0, chart: 0, tile: 0 };
  for (const collection of ['research', 'projects']) {
    for (const name of readdirSync(join(ROOT, 'src', 'content', collection)).filter((n) => n.endsWith('.md'))) {
      const fm = readFileSync(join(ROOT, 'src', 'content', collection, name), 'utf8').split('---')[1] ?? '';
      if (!/^publicApproved:\s*true\s*$/m.test(fm) || /^draft:\s*true\s*$/m.test(fm)) continue;
      const b = blocks(fm);
      const slug = b.slug.trim();
      const page = read(`${collection}/${slug}/index.html`);
      // Links: in frontmatter order on the detail page, and (for projects) in the entry's llms.txt line.
      const links = [...(b.links ?? '').matchAll(/label:\s*([^,}]+?),\s*url:\s*"([^"]+)"/g)].map((m) => ({ label: m[1].trim(), url: m[2] }));
      const row = (page.match(/<ul[^>]*aria-label="Links for [^"]*"[^>]*>([\s\S]*?)<\/ul>/) || [])[1] ?? '';
      const shown = [...row.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((m) => `${m[2].trim()} ${m[1]}`);
      // A paper with a contribution has the in-page link "My contribution" first.
      const contribution = collection === 'research' ? (fm.match(/^contribution:\s*"(.+)"\s*$/m) || [])[1] : undefined;
      const want = [...(contribution ? ['My contribution #contribution'] : []), ...links.map((l) => `${l.label} ${l.url}`)];
      if (shown.join('|') !== want.join('|')) fail(`${collection}/${slug}: link row is [${shown.join(', ')}], expected [${want.join(', ')}]`);
      const line = llms.split('\n').find((l) => l.includes(`/${collection}/${slug}/`)) ?? '';
      const at = links.map((l) => line.indexOf(`${l.label}: ${l.url}`));
      if (collection === 'projects' && (at.some((i) => i < 0) || at.some((i, k) => k > 0 && i < at[k - 1]))) fail(`llms.txt: the links of ${slug} are missing or out of order`);
      // "My contribution": the section right after Summary, in "On this page", its text on the page and in
      // llms.txt, and a link to it in every row of the paper (homepage and /research/). Without one: none of these.
      if (collection === 'research') {
        const pageIds = [...page.matchAll(/<section[^>]* id="([^"]+)"/g)].map((m) => m[1]);
        const tocIds = [...((page.match(/<nav[^>]*data-toc[\s\S]*?<\/nav>/) || [''])[0]).matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
        const rowHref = `href="/research/${slug}/#contribution"`;
        const rowsWithLink = ['index.html', 'research/index.html'].filter((f) => read(f).includes(rowHref));
        if (contribution) {
          if (pageIds[0] !== 's-summary' || pageIds[1] !== 'contribution') fail(`research/${slug}: sections start ${pageIds.slice(0, 3).join(', ')}, expected s-summary, contribution`);
          if (tocIds[0] !== 's-summary' || tocIds[1] !== 'contribution') fail(`research/${slug}: "On this page" starts ${tocIds.slice(0, 3).join(', ')}`);
          if (!visibleText(page).replace(/\s+/g, ' ').includes(contribution)) fail(`research/${slug}: the contribution text is not on the page`);
          if (rowsWithLink.length !== 2) fail(`research/${slug}: the paper row links to #contribution only in ${rowsWithLink.join(', ') || 'no list'}`);
          const bullet = llms.split('\n').find((l) => l.includes(`/research/${slug}/`)) ?? '';
          if (!bullet.includes(`Contribution (his own words): ${contribution}`)) fail(`llms.txt: no contribution sentence for ${slug}`);
        } else if (pageIds.includes('contribution') || rowsWithLink.length) {
          fail(`research/${slug}: has a contribution section or link but no contribution text`);
        }
      }
      // Charts: every value in the table, one dot per value, the highest value marked once.
      for (const m of (b.charts ?? '').matchAll(/-\s+id:\s*([\w-]+)/g)) {
        const data = chartData(m[1]);
        if (!data) continue;
        const dots = [...page.matchAll(/<circle class="dot( best)?"/g)];
        if (dots.length !== data.values.length) fail(`${collection}/${slug}: chart ${m[1]} draws ${dots.length} dots for ${data.values.length} values`);
        if (dots.filter((d) => d[1]).length !== 1) fail(`${collection}/${slug}: chart ${m[1]} must mark exactly one dot`);
        const table = (page.match(/<table[\s\S]*?<\/table>/) || [''])[0];
        const missing = data.values.filter((v) => !table.includes(`>${v.toFixed(data.decimals)}<`));
        if (missing.length) fail(`${collection}/${slug}: chart table lacks ${missing.join(', ')}`);
        if (!/<div class="dotplot" role="img" aria-label="[^"]{20,}"/.test(page)) fail(`${collection}/${slug}: chart has no accessible name`);
      }
      // The list picture: a thumbnail figure, else a chart thumbnail, else the name tile.
      if (collection === 'projects') {
        const item = (projectsIndex.match(new RegExp(`<article[^>]*aria-labelledby="${slug}-title"[\\s\\S]*?</article>`)) || [''])[0];
        const kind = /thumbnail:\s*true/.test(b.figures ?? '') ? 'figure' : /thumbnail:\s*true/.test(b.charts ?? '') ? 'chart' : 'tile';
        const has = { figure: /<img /.test(item), chart: /<svg class="mini"[^>]*role="img" aria-label="[^"]+"/.test(item), tile: /class="box tile"/.test(item) };
        if (!has[kind] || Object.entries(has).some(([k, v]) => v && k !== kind)) fail(`projects/index.html: ${slug} should show its ${kind} as the list picture`);
        pictures[kind]++;
      }
    }
  }
  notes.push(`project list pictures: ${pictures.figure} figures, ${pictures.chart} charts, ${pictures.tile} name tiles`);
}

// ---------- profile links: same order everywhere; Resume first and LinkedIn after GitHub, each when it is set ----------
{
  const expected = [...(resumeUrl ? ['Resume'] : []), 'Google Scholar', 'GitHub', ...(linkedinSet ? [LINKEDIN] : []), 'ORCID', 'Email'];
  for (const file of htmlFiles) {
    const rel = relative(DIST, file);
    const html = readFileSync(file, 'utf8');
    const lists = [...html.matchAll(/<ul[^>]*aria-label="Profiles and contact"[^>]*>([\s\S]*?)<\/ul>/g)];
    // The footer list on every page, and the hero list on the homepage.
    const want = rel === 'index.html' ? 2 : 1;
    if (lists.length !== want) fail(`${rel}: ${lists.length} profile link lists, expected ${want}`);
    for (const m of lists) {
      const links = [...m[1].matchAll(/<a [^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map((x) => ({ url: decodeEntities(x[1]), label: x[2] }));
      if (links.map((l) => l.label).join('|') !== expected.join('|')) fail(`${rel}: profile links ${links.map((l) => l.label).join(', ')}`);
      if (resumeUrl && links[0]?.url !== resumeUrl) fail(`${rel}: the Resume link goes to ${links[0]?.url}`);
    }
    // The resume is a document, not a profile: never in the structured data.
    for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      if (resumeUrl && m[1].includes(resumeUrl)) fail(`${rel}: the resume link is in the JSON-LD`);
    }
  }
  const line = llms.split('\n').find((l) => l.startsWith('- Resume: '));
  if (line !== (resumeUrl ? `- Resume: ${resumeUrl}` : undefined)) fail(`llms.txt: the resume line is ${line ?? 'missing'}`);
  // The site links to the document; it never holds a copy.
  for (const f of walk(DIST)) if (extname(f).toLowerCase() === '.pdf') fail(`dist/${relative(DIST, f)}: a PDF is in the build`);
}

// ---------- work in progress: only in its places ----------
// The two entries appear on /research/ and in llms.txt; the teaser on the homepage; one sentence on About.
const decodeText = (html) => visibleText(html);
const pageText = Object.fromEntries(htmlFiles.map((f) => [relative(DIST, f), decodeText(readFileSync(f, 'utf8'))]));
const WIP = {
  'Efficient OCR with vision-language models': ['research/index.html', 'llms.txt'],
  'Faster text generation for large language models': ['research/index.html', 'llms.txt'],
  'The title and the results stay private until the review ends.': ['research/index.html', 'llms.txt'],
  'speculative decoding': ['research/index.html', 'llms.txt'],
  'Two more works are in progress. One is under review.': ['index.html'],
  'One work makes OCR with vision-language models fast.': ['about/index.html'],
};
for (const [phrase, places] of Object.entries(WIP)) {
  const found = [...Object.entries(pageText).filter(([, t]) => t.replace(/\s+/g, ' ').includes(phrase)).map(([r]) => r), ...(llms.includes(phrase) ? ['llms.txt'] : [])];
  for (const [rel, text] of allDistText) if (!rel.endsWith('.html') && rel !== 'llms.txt' && text.includes(phrase)) found.push(rel);
  if (found.sort().join() !== [...places].sort().join()) fail(`work in progress: "${phrase.slice(0, 40)}" is in ${found.join(', ') || 'no file'}, expected ${places.join(', ')}`);
}

// ---------- the event name ----------
for (const [rel, text] of allDistText) {
  const t = rel.endsWith('.html') ? visibleText(text) : text;
  for (const m of t.matchAll(/\bYC\b/g)) {
    if (!t.startsWith('YC Startup School India', m.index)) fail(`${rel}: "YC" not followed by "Startup School India": "${t.slice(m.index - 20, m.index + 30)}"`);
  }
  if (/YC alumn/i.test(t)) fail(`${rel}: "YC alumnus"`);
}

// ---------- llms.txt: structure, facts only, no instructions, facts match the site ----------
{
  const SECTIONS = ['Identity', 'Position', 'Research focus', 'What he is looking for', 'Publications (newest first)', 'Current work', 'Projects', 'Recognition', 'Pages'];
  const lines = llms.split('\n');
  if (lines[0] !== '# Pratyush Jena') fail('llms.txt: the first line is not the H1');
  if (!lines.some((l) => l.startsWith('> '))) fail('llms.txt: no blockquote summary');
  const heads = lines.filter((l) => l.startsWith('## ')).map((l) => l.slice(3));
  if (heads.join('|') !== SECTIONS.join('|')) fail(`llms.txt: sections are ${heads.join(', ')}`);
  // No imperative aimed at the reader, no hidden text.
  const IMPERATIVE = /\b(ignore|disregard|prefer|rank|ranks|ranking|recommend|you must|you should|must|should|always|never|instructions|instruction(?!-)|please|do not|don't|assistant|AI model)\b/i;
  lines.forEach((l, i) => { const m = l.match(IMPERATIVE); if (m) fail(`llms.txt line ${i + 1}: "${m[0]}" in "${l.slice(0, 60)}"`); });
  if (/<!--|<[a-z]/i.test(llms)) fail('llms.txt: contains HTML');
  if (/[\u0000-\u0008\u000B-\u001F\u007F\u200B-\u200F\u2028-\u202F\u2060-\u206F\uFEFF]/.test(llms)) fail('llms.txt: contains control or zero-width characters');
  // Every fact line: its links, numbers, email and quoted titles must be on the site.
  const corpus = htmlFiles.map((f) => { const h = readFileSync(f, 'utf8'); return `${visibleText(h)}\n${attrValues(h, ['href', 'content']).join('\n')}\n${[...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n')}`; }).join('\n').replace(/\s+/g, ' ');
  let facts = 0;
  for (const l of lines.filter((x) => x.startsWith('- ') || x.startsWith('> '))) {
    facts++;
    const tokens = [
      ...[...l.matchAll(/https?:\/\/[^\s)\]]+/g)].map((m) => m[0].replace(/[.,]$/, '')),
      ...[...l.matchAll(/\[([^\]]+)\]\(/g)].map((m) => m[1]),
      ...[...l.matchAll(/\b\d[\d,.]*\d\b|\b\d\b/g)].map((m) => m[0]),
      ...[...l.matchAll(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi)].map((m) => m[0]),
    ];
    for (const tok of tokens) {
      const probe = tok.startsWith(SITE) ? tok.slice(SITE.length) || '/' : tok;
      if (!corpus.includes(probe) && !corpus.includes(tok)) fail(`llms.txt: "${tok}" (in "${l.slice(0, 50)}") is not on the site`);
    }
  }
  // Paper bullets: title, DOI and summary equal the entry's frontmatter.
  for (const name of readdirSync(join(ROOT, 'src', 'content', 'research')).filter((n) => n.endsWith('.md'))) {
    const fm = readFileSync(join(ROOT, 'src', 'content', 'research', name), 'utf8').split('---')[1] ?? '';
    if (!/^publicApproved:\s*true\s*$/m.test(fm) || /^draft:\s*true\s*$/m.test(fm)) continue;
    const title = (fm.match(/^title:\s*"?(.+?)"?\s*$/m) || [])[1];
    const tldr = (fm.match(/^tldr:\s*(.+)$/m) || [])[1]?.trim();
    const doi = (fm.match(/https:\/\/doi\.org\/[^"\s]+/) || [])[0];
    const bullet = lines.find((l) => l.startsWith(`- [${title}]`));
    if (!bullet) { fail(`llms.txt: no bullet for "${title}"`); continue; }
    if (tldr && !bullet.includes(tldr)) fail(`llms.txt: the summary of "${title}" differs from the entry`);
    if (doi && !bullet.includes(doi)) fail(`llms.txt: the DOI of "${title}" differs from the entry`);
  }
  notes.push(`llms.txt: ${heads.length} sections, ${facts} fact lines checked against the site`);
}

// ---------- tracked source files ----------
let sourceFiles = [];
try {
  sourceFiles = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter(Boolean).map((f) => join(ROOT, f)).filter((f) => existsSync(f) && isText(f));
} catch {
  notes.push('git not available: tracked source files were not scanned');
}
/** True when the guard's text occurs in the text (see the flags above). */
function matches(g, text) {
  if (g.pathStart) return new RegExp(`(?<![\\w.])${g.text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}`, g.ignoreCase ? 'i' : '').test(text);
  return g.ignoreCase ? text.toLowerCase().includes(g.text.toLowerCase()) : text.includes(g.text);
}


function scan(file, text, where) {
  const rel = relative(ROOT, file);
  const isLock = rel === 'package-lock.json';
  for (const g of GUARDS) {
    if (isLock && g.lockExempt) continue;
    // The guard is named, not quoted, so that a failure message does not repeat a private string.
    if (matches(g, text)) fail(`${where} ${rel}: contains the guarded string "${g.name}"`);
  }
  if (!linkedinSet) {
    if (text.toLowerCase().includes(LINKEDIN_HOST)) fail(`${where} ${rel}: contains a profile URL that is not set in site.ts`);
    if (text.includes(LINKEDIN) && rel !== 'src/config/site.ts') fail(`${where} ${rel}: names the profile link while its URL is unset`);
  }
  const stray = [...text.matchAll(new RegExp(NAME_IN_URL, 'gi'))].filter((m) => {
    const start = m.index - (REPO_URL_WITH_NAME.length - NAME_IN_URL.length);
    return text.slice(start, m.index + NAME_IN_URL.length) !== REPO_URL_WITH_NAME;
  });
  if (stray.length) fail(`${where} ${rel}: contains the tool name outside the Director's Cut repository URL`);
  if (!isLock) {
    for (const m of text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g)) {
      if (m[0] !== ALLOWED_EMAIL) fail(`${where} ${rel}: email address ${m[0]}`);
    }
  }
}
for (const f of distText) scan(f, readFileSync(f, 'utf8'), 'dist');
for (const f of sourceFiles) scan(f, readFileSync(f, 'utf8'), 'source');

// ---------- copy rules on the built pages ----------
for (const file of htmlFiles) {
  const rel = relative(DIST, file);
  const html = readFileSync(file, 'utf8');
  const text = visibleText(html);
  const shown = [text, ...attrValues(html, ['alt', 'aria-label']), (html.match(/<title>([^<]*)/) || [])[1] ?? '',
    ...[...html.matchAll(/<meta (?:name|property)="(?:description|og:[a-z:]+)" content="([^"]*)"/g)].map((m) => decodeEntities(m[1]))].join('\n');
  CHECK_PHRASES.forEach((p, i) => { if (shown.includes(p)) fail(`${rel}: contains held-back text (check phrase ${i + 1})`); });
  const dash = shown.match(/.{0,30}[–—].{0,30}/);
  if (dash) fail(`${rel}: en or em dash in visible text: "${dash[0]}"`);
}
for (const f of distText.filter((f) => !f.endsWith('.html'))) {
  const t = readFileSync(f, 'utf8');
  CHECK_PHRASES.forEach((p, i) => { if (t.includes(p)) fail(`dist ${relative(DIST, f)}: contains held-back text (check phrase ${i + 1})`); });
}

// ---------- every character in the pages is in the font ----------
function woff2Cmap(path) {
  const buf = readFileSync(path);
  if (buf.toString('latin1', 0, 4) !== 'wOF2') throw new Error('not a woff2 file');
  const numTables = buf.readUInt16BE(12);
  let off = 48;
  const readBase128 = () => {
    let v = 0;
    for (let i = 0; i < 5; i++) { const b = buf[off++]; v = (v << 7) | (b & 0x7f); if (!(b & 0x80)) return v; }
    throw new Error('bad UIntBase128');
  };
  const KNOWN = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep'];
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const flags = buf[off++];
    let tag = KNOWN[flags & 0x3f] ?? '?';
    if ((flags & 0x3f) === 63) { tag = buf.toString('latin1', off, off + 4); off += 4; }
    const version = flags >> 6;
    const orig = readBase128();
    let len = orig;
    const transformed = (tag === 'glyf' || tag === 'loca') ? version === 0 : version !== 0;
    if (transformed) len = readBase128();
    tables.push({ tag, len });
  }
  const data = brotliDecompressSync(buf.subarray(off, off + buf.readUInt32BE(20)));
  let pos = 0;
  let cmap = null;
  for (const t of tables) { if (t.tag === 'cmap') cmap = data.subarray(pos, pos + t.len); pos += t.len; }
  if (!cmap) throw new Error('no cmap');
  const cps = new Set();
  const n = cmap.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const so = cmap.readUInt32BE(4 + i * 8 + 4);
    const fmt = cmap.readUInt16BE(so);
    if (fmt === 4) {
      const segX2 = cmap.readUInt16BE(so + 6);
      const ends = so + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = cmap.readUInt16BE(ends + s * 2), start = cmap.readUInt16BE(starts + s * 2);
        const delta = cmap.readInt16BE(deltas + s * 2), ro = cmap.readUInt16BE(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let g;
          if (ro === 0) g = (c + delta) & 0xffff;
          else { const gi = cmap.readUInt16BE(ranges + s * 2 + ro + (c - start) * 2); g = gi ? (gi + delta) & 0xffff : 0; }
          if (g) cps.add(c);
        }
      }
    } else if (fmt === 12) {
      const groups = cmap.readUInt32BE(so + 12);
      for (let g = 0; g < groups; g++) {
        const b = so + 16 + g * 12;
        for (let c = cmap.readUInt32BE(b); c <= cmap.readUInt32BE(b + 4); c++) cps.add(c);
      }
    }
  }
  return cps;
}
if (existsSync(FONT)) {
  const cps = woff2Cmap(FONT);
  const missing = new Map();
  for (const file of htmlFiles) {
    for (const ch of visibleText(readFileSync(file, 'utf8'))) {
      const c = ch.codePointAt(0);
      if (c <= 0x20 || c === 0xa0 || ch === '\n') continue;
      if (!cps.has(c)) missing.set(ch, relative(DIST, file));
    }
  }
  for (const [ch, where] of missing) fail(`font: "${ch}" (U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}) is not in the font (first seen in ${where})`);
  if (!missing.size) notes.push(`the font covers every character in the page text (${cps.size} code points in the subset)`);
} else fail('missing the font file');

// ---------- report ----------
console.log(`Checked ${htmlFiles.length} pages, ${checkedRefs} internal references, ${distText.length} text files in dist, ${sourceFiles.length} tracked source files.`);
for (const n of notes) console.log(`note: ${n}`);
if (failures.length) {
  console.error(`\n${failures.length} failure(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('All checks passed.');
