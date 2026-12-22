#!/usr/bin/env node
/**
 * Browser checks on the built site (run `npm run build` first):
 * every page at seven widths has no horizontal overflow, no console errors,
 * no failed and no third-party requests, and no broken images; the theme toggle
 * works and persists; keyboard focus is visible and never under the sticky header;
 * anchor targets stop below the header; "On this page" marks the section in view;
 * the plain-text summary and the feed are served and "Copy summary" works;
 * reduced motion is honoured; and axe-core finds no WCAG 2.1 A/AA violations in either theme.
 *
 * Uses playwright-core with an installed Chromium (see README). Temporary browser
 * files go to $TMPDIR.
 */
import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const WIDTHS = [320, 375, 390, 768, 1024, 1440, 1920];
const AXE = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

function serve() {
  const server = createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://x');
    let p = join(DIST, decodeURIComponent(url.pathname));
    if (!p.startsWith(DIST)) { res.writeHead(403).end(); return; }
    if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
    if (!existsSync(p)) {
      res.writeHead(404, { 'Content-Type': TYPES['.html'] }).end(readFileSync(join(DIST, '404.html')));
      return;
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(readFileSync(p));
  });
  // A random port above 20000; other servers run on this machine, so try another port if it is taken.
  return new Promise((ok, no) => {
    let tries = 0;
    const attempt = () => {
      const port = 20000 + Math.floor(Math.random() * 40000);
      server.once('error', (err) => (err.code === 'EADDRINUSE' && ++tries < 10 ? attempt() : no(err)));
      server.listen(port, '127.0.0.1', () => ok({ server, origin: `http://127.0.0.1:${port}` }));
    };
    attempt();
  });
}

function routes() {
  const xml = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
  const paths = [...xml.matchAll(/<loc>https:\/\/pratyushkjena\.github\.io([^<]*)<\/loc>/g)].map((m) => m[1]);
  return [...paths, '/404.html'];
}

const failures = [];
const fail = (m) => failures.push(m);

/** Open a page, record problems, scroll through it so lazy images load. */
async function visit(context, origin, path, width) {
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`page error: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`failed request: ${r.url()}`));
  page.on('request', (r) => { if (!r.url().startsWith(origin) && !r.url().startsWith('data:')) problems.push(`third-party request: ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !(path === '/404.html' && r.url().endsWith('/404.html'))) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
  await page.goto(origin + path, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Scroll instantly (the page scrolls smoothly by default), then wait for every image.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 40)); }
    window.scrollTo({ top: 0, behavior: 'instant' });
    const pending = [...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); }));
    await Promise.race([Promise.all(pending), new Promise((r) => setTimeout(r, 5000))]);
  });
  await page.waitForLoadState('networkidle');
  const layout = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const over = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > vw + 0.5 && getComputedStyle(el).position !== 'absolute') over.push(`${el.tagName.toLowerCase()}.${el.className}`);
    }
    const broken = [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.currentSrc || i.src);
    return { scrollWidth: document.documentElement.scrollWidth, vw, over: over.slice(0, 5), broken };
  });
  if (layout.scrollWidth > layout.vw) problems.push(`horizontal overflow: ${layout.scrollWidth} > ${layout.vw} (${layout.over.join(', ')})`);
  for (const b of layout.broken) problems.push(`broken image: ${b}`);
  for (const p of problems) fail(`${path} @${width}: ${p}`);
  return page;
}

const { server, origin } = await serve();
const browser = await chromium.launch({ headless: true });
let pagesChecked = 0;
try {
  // 1. Every route at every width, light theme.
  for (const width of WIDTHS) {
    const context = await browser.newContext({ colorScheme: 'light' });
    for (const path of routes()) {
      const page = await visit(context, origin, path, width);
      pagesChecked++;
      await page.close();
    }
    await context.close();
  }

  // 2. Theme toggle and persistence on a detail page with a themed figure.
  {
    const context = await browser.newContext({ colorScheme: 'light', viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(origin + '/projects/cognita-mini/');
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.click('.theme-toggle');
    const after = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      stored: localStorage.getItem('theme'),
      label: document.querySelector('[data-theme-label]')?.textContent,
    }));
    await page.evaluate(async () => { for (const i of document.images) { i.loading = 'eager'; } window.scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 300)); });
    const darkImages = await page.evaluate(() => [...document.querySelectorAll('picture[data-themed] img')].map((i) => i.currentSrc));
    await page.reload();
    const persisted = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.goto(origin + '/about/');
    const elsewhere = await page.evaluate(() => document.documentElement.dataset.theme);
    if (before !== 'light' || after.theme !== 'dark' || after.stored !== 'dark' || after.label !== 'Light') fail(`theme toggle: ${JSON.stringify({ before, ...after })}`);
    if (!darkImages.length || darkImages.some((s) => !s.includes('dark'))) fail(`theme toggle: figures did not switch to the dark variant: ${darkImages.join(', ')}`);
    if (persisted !== 'dark' || elsewhere !== 'dark') fail(`theme persistence: reload ${persisted}, next page ${elsewhere}`);
    console.log(`theme: ${before} -> ${after.theme}, stored ${after.stored}, after reload ${persisted}, on /about/ ${elsewhere}, ${darkImages.length} themed figures on dark`);
    await context.close();
  }

  // 3. Keyboard: order, visible focus, and the focused element is never under the sticky header.
  //    Every focusable element of the page is reached, forwards; then a few steps backwards.
  for (const [path, width, height] of [['/research/inscription-binarization/', 1440, 900], ['/', 390, 844], ['/about/', 1024, 768]]) {
    const context = await browser.newContext({ colorScheme: 'light', viewport: { width, height }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(origin + path);
    await page.evaluate(() => document.fonts.ready);
    const total = await page.evaluate(() => document.querySelectorAll('a[href], button:not([hidden])').length);
    const order = [];
    let covered = 0;
    const step = async (key) => {
      await page.keyboard.press(key);
      return page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const header = document.querySelector('[data-site-header]');
        const inHeader = header?.contains(el) ?? false;
        // Covered: the header is what shows at the top edge of the focused element.
        const x = Math.min(innerWidth - 1, Math.max(0, r.left + Math.min(8, r.width / 2)));
        const top = document.elementFromPoint(x, Math.max(0, r.top + 1));
        return {
          text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
          visible: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
          onScreen: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight,
          underHeader: !inHeader && Boolean(header && top && header.contains(top)),
        };
      });
    };
    for (let i = 0; i < total + 2; i++) {
      const f = await step('Tab');
      if (!f) break;
      order.push(f.text);
      if (!f.visible || !f.onScreen) fail(`${path} @${width}: focus not visible on "${f.text}"`);
      if (f.underHeader) { covered++; fail(`${path} @${width}: "${f.text}" is focused under the sticky header`); }
    }
    for (let i = 0; i < 6; i++) {
      const f = await step('Shift+Tab');
      if (f?.underHeader) { covered++; fail(`${path} @${width}: "${f.text}" is focused under the sticky header (backwards)`); }
    }
    console.log(`keyboard ${path} @${width}: ${order.length} stops, ${covered} under the header; first: ${order.slice(0, 8).join(' | ')}`);
    if (order[0] !== 'Skip to content') fail(`${path}: first tab stop is "${order[0]}", not the skip link`);
    await context.close();
  }

  // 3b. Anchors: every "On this page" target and #current-work stops below the sticky header.
  for (const [path, width] of [['/research/inscription-binarization/', 1440], ['/research/inscription-binarization/', 390], ['/about/', 1440], ['/research/patram-bench/', 1024]]) {
    const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(origin + path);
    const ids = await page.evaluate(() => [...document.querySelectorAll('[data-toc] a')].map((a) => a.hash.slice(1)));
    for (const id of ids) {
      await page.evaluate((i) => { location.hash = i; }, id);
      await page.waitForTimeout(80);
      const r = await page.evaluate((i) => {
        const t = document.getElementById(i).getBoundingClientRect();
        const hb = document.querySelector('[data-site-header]').getBoundingClientRect().bottom;
        const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
        return { top: t.top, hb, atBottom };
      }, id);
      if (r.top < r.hb - 0.5) fail(`${path} @${width}: #${id} stops under the header (${Math.round(r.top)} < ${Math.round(r.hb)})`);
    }
    console.log(`anchors ${path} @${width}: ${ids.length} targets below the header`);
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(origin + '/');
    await page.click('a[href="/research/#current-work"]');
    await page.waitForLoadState('load');
    await page.waitForTimeout(150);
    const r = await page.evaluate(() => ({ url: location.pathname + location.hash, top: document.getElementById('current-work').getBoundingClientRect().top, hb: document.querySelector('[data-site-header]').getBoundingClientRect().bottom }));
    if (r.url !== '/research/#current-work' || r.top < r.hb - 0.5 || r.top > 200) fail(`current work link: ${JSON.stringify(r)}`);
    console.log(`homepage "Current work" link: ${r.url}, target top ${Math.round(r.top)}px, header bottom ${Math.round(r.hb)}px`);
    await context.close();
  }

  // 3b2. "My contribution": the link in a paper row and the in-page link in the page header land the
  // section just below the sticky header; from 1000px up "On this page" marks it.
  for (const [width, from, selector] of [
    [1440, '/research/', 'a[href="/research/inscription-binarization/#contribution"]'],
    [390, '/', 'a[href="/research/inscription-binarization/#contribution"]'],
    [1440, '/research/patram-bench/', 'header.detail-header a[href="#contribution"]'],
    [390, '/research/episam/', 'header.detail-header a[href="#contribution"]'],
  ]) {
    const context = await browser.newContext({ viewport: { width, height: width < 700 ? 844 : 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(origin + from);
    await page.click(selector);
    await page.waitForLoadState('load');
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => ({
      url: location.pathname + location.hash,
      top: Math.round(document.getElementById('contribution').getBoundingClientRect().top),
      hb: Math.round(document.querySelector('[data-site-header]').getBoundingClientRect().bottom),
      marked: document.querySelector('[data-toc] a[aria-current]')?.textContent?.trim() ?? null,
    }));
    if (!r.url.endsWith('#contribution') || r.top < r.hb || r.top > r.hb + 60) fail(`"My contribution" from ${from} @${width}: ${JSON.stringify(r)}`);
    if (width >= 1000 && r.marked !== 'My contribution') fail(`"My contribution" from ${from} @${width}: "On this page" marks ${r.marked}`);
    console.log(`"My contribution" from ${from} @${width}: ${r.url}, section top ${r.top}px, header bottom ${r.hb}px, marked ${r.marked}`);
    await context.close();
  }

  // 3c. "On this page" marks the section in view (from 1000px up, where the list is sticky).
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(origin + '/research/inscription-binarization/');
    const current = () => page.evaluate(() => document.querySelector('[data-toc] a[aria-current]')?.textContent?.trim() ?? null);
    const seen = { top: await current() };
    const sticky = await page.evaluate(() => getComputedStyle(document.querySelector('[data-toc]')).position);
    for (const name of ['Result', 'Approach', 'My contribution', 'Award']) {
      await page.click(`[data-toc] a:text-is("${name}")`);
      await page.waitForTimeout(250);
      seen[name] = await current();
      if (seen[name] !== name) fail(`on this page: after clicking ${name} the marked item is ${seen[name]}`);
    }
    // Jumps without a click (scrolling): the marked item is the last section whose top is above the line.
    for (const f of [0.2, 0.45, 0.7]) {
      const r = await page.evaluate(async (frac) => {
        window.scrollTo({ top: Math.round((document.documentElement.scrollHeight - innerHeight) * frac), behavior: 'instant' });
        await new Promise((ok) => setTimeout(ok, 250));
        const line = document.querySelector('[data-site-header]').getBoundingClientRect().bottom + 96; // as in src/scripts/toc.ts
        const links = [...document.querySelectorAll('[data-toc] a')];
        let want = links[0];
        for (const a of links) if (document.getElementById(a.hash.slice(1)).getBoundingClientRect().top <= line) want = a;
        return { want: want.textContent.trim(), got: document.querySelector('[data-toc] a[aria-current]')?.textContent.trim() };
      }, f);
      seen[`at ${f}`] = r.got;
      if (r.got !== r.want) fail(`on this page: scrolled to ${f} of the page, marked ${r.got}, expected ${r.want}`);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(250);
    seen.backToTop = await current();
    const tocVisible = await page.evaluate(() => { window.scrollTo({ top: 2400, behavior: 'instant' }); return new Promise((r) => setTimeout(() => { const b = document.querySelector('[data-toc]').getBoundingClientRect(); r(b.top >= 56 && b.bottom <= innerHeight); }, 200)); });
    if (seen.top !== 'Summary' || seen.backToTop !== 'Summary') fail(`on this page: at the top the marked item is ${seen.top} / ${seen.backToTop}`);
    if (sticky !== 'sticky' || !tocVisible) fail(`on this page: not sticky in view (${sticky}, ${tocVisible})`);
    console.log(`on this page: ${JSON.stringify(seen)}, position ${sticky}, in view mid-page ${tocVisible}`);
    await context.close();
  }

  // 3d. The plain-text summary and the feed; "Copy summary" puts the summary on the clipboard.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await context.newPage();
    const llms = await page.request.get(origin + '/llms.txt');
    const rss = await page.request.get(origin + '/rss.xml');
    const llmsText = await llms.text();
    if (llms.status() !== 200 || !llmsText.startsWith('# Pratyush Jena')) fail(`/llms.txt: ${llms.status()}`);
    if (rss.status() !== 200 || !(await rss.text()).includes('<rss version="2.0"')) fail(`/rss.xml: ${rss.status()}`);
    await page.goto(origin + '/about/');
    const button = page.locator('[data-copy-summary] button');
    await button.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    const status = await page.locator('[data-copy-summary] [role="status"]').textContent();
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    if (status !== 'Copied' || clip !== llmsText) fail(`copy summary: status "${status}", clipboard ${clip === llmsText ? 'matches' : 'differs'}`);
    await page.waitForTimeout(2200);
    const after = await page.locator('[data-copy-summary] [role="status"]').textContent();
    if (after !== '') fail(`copy summary: status still "${after}" after two seconds`);
    console.log(`llms.txt ${llms.status()} (${llms.headers()['content-type']}), rss.xml ${rss.status()}, copy summary: "${status}", clipboard matches llms.txt, cleared after 2 s`);
    await context.close();
  }

  // 4. Reduced motion: no smooth scrolling, no transitions.
  {
    const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(origin + '/');
    const rm = await page.evaluate(() => ({
      scroll: getComputedStyle(document.documentElement).scrollBehavior,
      transition: getComputedStyle(document.querySelector('a')).transitionDuration,
    }));
    if (rm.scroll !== 'auto' || !/^0s/.test(rm.transition)) fail(`reduced motion: ${JSON.stringify(rm)}`);
    console.log(`reduced motion: scroll-behavior ${rm.scroll}, link transition ${rm.transition}`);
    await context.close();
  }

  // 5. axe-core, WCAG 2.1 A and AA, both themes.
  for (const scheme of ['light', 'dark']) {
    const context = await browser.newContext({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });
    let total = 0;
    for (const path of routes()) {
      const page = await context.newPage();
      await page.goto(origin + path);
      await page.evaluate(() => document.fonts.ready);
      await page.addScriptTag({ content: AXE });
      const result = await page.evaluate(async () =>
        // @ts-ignore axe is injected above
        (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map((v) => `${v.id} (${v.nodes.length})`),
      );
      total += result.length;
      for (const v of result) fail(`axe ${scheme} ${path}: ${v}`);
      await page.close();
    }
    console.log(`axe ${scheme}: ${routes().length} pages, ${total} violation types`);
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

console.log(`Checked ${pagesChecked} page loads (${routes().length} routes x ${WIDTHS.length} widths).`);
if (failures.length) {
  console.error(`\n${failures.length} failure(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('All browser checks passed.');
