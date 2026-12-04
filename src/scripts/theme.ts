/* Theme toggle. The page is complete without it.
   The choice overrides the system preference, is kept in localStorage,
   and theme-dependent images follow it. */

import { labels } from '../config/site';

type Theme = 'light' | 'dark';

const root = document.documentElement;
const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function stored(): Theme | null {
  try {
    const t = localStorage.getItem('theme');
    return t === 'light' || t === 'dark' ? t : null;
  } catch {
    return null;
  }
}

function current(): Theme {
  return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

const toggle = document.querySelector<HTMLButtonElement>('[data-site-header] button');
const toggleLabel = toggle?.querySelector<HTMLElement>('[data-theme-label]') ?? null;

function render(): void {
  // The button names the theme it switches to.
  if (toggleLabel) toggleLabel.textContent = current() === 'dark' ? labels.themeTo.light : labels.themeTo.dark;
}

// Theme-dependent images: <source data-scheme="dark"> follows the theme attribute,
// not only the system preference (which is what their media query says without JS).
function syncPictures(): void {
  const dark = current() === 'dark';
  document
    .querySelectorAll<HTMLSourceElement>('picture[data-themed] source[data-scheme="dark"]')
    .forEach((s) => {
      s.media = dark ? 'all' : 'not all';
    });
}

function apply(theme: Theme, persist: boolean): void {
  root.setAttribute('data-theme', theme);
  if (persist) {
    try {
      localStorage.setItem('theme', theme);
    } catch {
      /* storage can be unavailable; the choice then lasts for this page only */
    }
  }
  render();
  syncPictures();
}

syncPictures();

if (toggle) {
  toggle.hidden = false;
  render();
  toggle.addEventListener('click', () => apply(current() === 'dark' ? 'light' : 'dark', true));
}

// With no stored choice, keep following the system setting while the page is open.
media?.addEventListener('change', (e) => {
  if (!stored()) apply(e.matches ? 'dark' : 'light', false);
});
