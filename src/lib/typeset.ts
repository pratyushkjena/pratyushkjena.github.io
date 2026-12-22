/**
 * Small typesetting helpers for copy that lives in data files.
 * Text inside {{ }} is kept on one line (rendered as <span class="nw">).
 * Text inside [[ ]] is kept on one line only on screens narrower than 400px
 * (rendered as <span class="nw-sm">), to fix one known short line on phones.
 * [label](https://address) makes a link to another site (a person's or a group's page),
 * and [label](/path/) a link to a page of this site.
 */

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);
}

/** [label](https://address) or [label](/path/). */
const LINK = /\[([^\[\]]+?)\]\((https:\/\/[^\s)]+|\/[^\s)]*)\)/g;

/** Escape the text; turn [label](address) into a link, and {{phrase}} and [[phrase]] into no-break spans. */
export function typeset(text: string): string {
  return escapeHtml(text)
    .replace(LINK, '<a href="$2">$1</a>')
    .replace(/\{\{(.+?)\}\}/g, '<span class="nw">$1</span>')
    .replace(/\[\[(.+?)\]\]/g, '<span class="nw-sm">$1</span>');
}

/** The text without {{ }} and [[ ]] markers, for metadata and plain contexts. */
export function plain(text: string): string {
  return text.replace(/\{\{(.+?)\}\}/g, '$1').replace(/\[\[(.+?)\]\]/g, '$1');
}

/** Escape the text and keep all of it on one line. */
export function noBreak(text: string): string {
  return `<span class="nw">${escapeHtml(text)}</span>`;
}

/** Escape the text and keep each listed phrase on one line. */
export function keepTogether(text: string, phrases: readonly string[] = []): string {
  let html = escapeHtml(text);
  for (const phrase of phrases) {
    const p = escapeHtml(phrase);
    if (html.includes(p)) html = html.replace(p, `<span class="nw">${p}</span>`);
  }
  return html;
}

/** Hyphenated names that must not break at their hyphen (for example "DM-" / "VIO"). */
const NAMES = /\b(Cognita-Mini|Patram-Bench|DM-VIO|TUM-VI|OWL-ViT|U-Net|NAF-DPM|SAM-H|ViT-B|F-measure)\b/g;

/** A day and its month ("20 December") stay together. */
const DATES = /\b(\d{1,2} (?:January|February|March|April|May|June|July|August|September|October|November|December))\b/g;

/** Keep hyphenated names and day-month pairs in already-escaped HTML on one line; tags are left alone. */
export function keepNames(html: string): string {
  return html
    .split(/(<[^>]*>)/)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(NAMES, '<span class="nw">$1</span>').replace(DATES, '<span class="nw">$1</span>')))
    .join('');
}

/** Escape plain text and keep its hyphenated names on one line. */
export function prose(text: string): string {
  return keepNames(escapeHtml(text));
}

const SEP = ' <span class="sep" aria-hidden="true">·</span> ';

/** Join already-escaped HTML parts with the quiet middle-dot separator, as running text. */
export function joinMeta(parts: string[]): string {
  return parts.filter(Boolean).join(SEP);
}

/**
 * The same, for a meta line that may wrap: each part carries its separator in
 * front, and the separator at the start of a line is clipped (see .ml in base.css),
 * so a wrapped line never ends or starts with a dot.
 */
export function metaList(parts: string[]): string {
  const items = parts
    .filter(Boolean)
    .map((p) => `<span class="ml__i"><span class="sep" aria-hidden="true">·</span>${p}</span>`)
    .join(' ');
  return `<span class="ml"><span class="ml__in">${items}</span></span>`;
}
