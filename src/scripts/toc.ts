/* "On this page": mark the section in view (aria-current="true" on its link).
   The section in view is the last one whose top has passed a line 96px below the
   sticky header. The distance is a little more than the gap between two sections, so a
   section is marked once its heading nears the top, and a section reached by its link
   (it lands just below the header) is marked, not the one after it. At the bottom of the page, a section reached by its link stays marked,
   else the last section is marked. Without this script the links still work. */

const nav = document.querySelector<HTMLElement>('[data-toc]');

if (nav && 'IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const footer = document.querySelector<HTMLElement>('footer');

  const line = (): number => (header?.getBoundingClientRect().bottom ?? 0) + 96;

  const update = (): void => {
    const y = line();
    let active = 0;
    targets.forEach((t, i) => {
      if (t && t.getBoundingClientRect().top <= y) active = i;
    });
    const root = document.documentElement;
    const atBottom = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    if (atBottom) {
      const hashed = targets.findIndex((t) => t && `#${t.id}` === location.hash);
      const target = hashed >= 0 ? targets[hashed] : null;
      const visible = target ? target.getBoundingClientRect().top < window.innerHeight : false;
      active = visible ? hashed : targets.length - 1;
    }
    links.forEach((a, i) => {
      if (i === active) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  // The observed area is everything above the line, so a section's state changes exactly
  // when its top crosses the line (sections are separated by margins, so a thin band
  // at the line could sit in a gap and miss a jump).
  let observer: IntersectionObserver | null = null;
  const observe = (): void => {
    observer?.disconnect();
    const top = Math.round(line());
    const above = Math.max(10000, document.documentElement.scrollHeight);
    observer = new IntersectionObserver(update, {
      rootMargin: `${above}px 0px -${Math.max(0, window.innerHeight - top)}px 0px`,
    });
    targets.forEach((t) => t && observer?.observe(t));
  };

  // The footer coming fully into view means the bottom of the page.
  if (footer) new IntersectionObserver(update, { threshold: [0, 0.5, 1] }).observe(footer);

  observe();
  update();
  window.addEventListener('resize', observe);
  window.addEventListener('hashchange', update);
}

export {};
