#!/usr/bin/env node
/**
 * Colour token check: reads src/styles/tokens.css, computes the WCAG contrast ratio of
 * every text token on every background token in both themes, prints the table and
 * fails below the minimums. Also checks that the two dark blocks (theme attribute and
 * system setting) hold the same values.
 */
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(ROOT, 'src', 'styles', 'tokens.css'), 'utf8');

/** The custom properties with hex values in the first block that starts with `opener`. */
function block(opener) {
  const start = css.indexOf(opener);
  if (start < 0) throw new Error(`tokens.css: no block "${opener}"`);
  const open = css.indexOf('{', start);
  let depth = 0;
  let end = open;
  for (; end < css.length; end++) {
    if (css[end] === '{') depth++;
    if (css[end] === '}' && --depth === 0) break;
  }
  const body = css.slice(open + 1, end);
  return Object.fromEntries([...body.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2].toUpperCase()]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const themes = {
  light: block(':root {'),
  dark: block(':root[data-theme="dark"]'),
};
const system = block(':root:not([data-theme])');

const BACKGROUNDS = ['ground', 'surface', 'raised'];
/** Minimum ratio of each foreground token on every background, per theme. */
const MIN = {
  light: { ink: 7, 'ink-2': 4.5, 'ink-3': 4.5, accent: 4.5, 'accent-hover': 4.5, focus: 3 },
  dark: { ink: 7, 'ink-2': 4.5, 'ink-3': 4.5, accent: 7, 'accent-hover': 7, focus: 3 },
};
/** Rules and the link underline: minimum against ground only (reported against all). */
const MIN_ON_GROUND = { rule: 1.5, 'rule-strong': 3, underline: 0 };

const failures = [];
for (const [name, t] of Object.entries(themes)) {
  for (const k of [...BACKGROUNDS, ...Object.keys(MIN[name]), ...Object.keys(MIN_ON_GROUND)]) {
    if (!t[k]) failures.push(`${name}: token --${k} is missing or not a hex colour`);
  }
  for (const [k, v] of Object.entries(t)) {
    if (v === '#000000' || v === '#FFFFFF') failures.push(`${name}: --${k} is pure ${v}`);
  }
}
for (const [k, v] of Object.entries(themes.dark)) {
  if (system[k] !== v) failures.push(`dark: --${k} is ${v} with the theme attribute but ${system[k]} with the system setting`);
}

const pad = (s, n) => String(s).padEnd(n);
for (const [name, t] of Object.entries(themes)) {
  console.log(`\n${name} theme`);
  console.log(`${pad('token', 14)}${pad('hex', 10)}${BACKGROUNDS.map((b) => pad(`on ${b} ${t[b]}`, 22)).join('')}minimum`);
  const rows = [...Object.entries(MIN[name]), ...Object.entries(MIN_ON_GROUND)];
  for (const [k, min] of rows) {
    if (!t[k]) continue;
    const ratios = BACKGROUNDS.map((b) => contrast(t[k], t[b]));
    const groundOnly = k in MIN_ON_GROUND;
    const checked = groundOnly ? ratios.slice(0, 1) : ratios;
    const ok = checked.every((r) => r >= min);
    if (!ok) failures.push(`${name}: --${k} ${t[k]} is below ${min}:1 (${checked.map((r) => r.toFixed(2)).join(', ')})`);
    console.log(`${pad(k, 14)}${pad(t[k], 10)}${ratios.map((r) => pad(`${r.toFixed(2)}:1`, 22)).join('')}${min ? `${min}:1${groundOnly ? ' on ground' : ''}` : 'reported'}${ok ? '' : '  FAIL'}`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} failure(s):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('\nAll token contrast checks passed.');
