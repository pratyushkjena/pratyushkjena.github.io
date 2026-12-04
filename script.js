/* Theme toggle. The page is complete without it.
   The choice overrides the system preference, is kept in localStorage,
   and theme-dependent images follow it. */
(function () {
  'use strict';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function stored() {
    try { var t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null; } catch (e) { return null; }
  }

  /* ---------- Theme toggle ---------- */
  var toggle = document.querySelector('.theme-toggle');
  var toggleLabel = toggle && toggle.querySelector('[data-theme-label]');

  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }

  function render() {
    if (!toggleLabel) return;
    // The button names the theme it switches to.
    toggleLabel.textContent = current() === 'dark' ? 'Light' : 'Dark';
  }

  // Theme-dependent images: <source data-scheme="dark"> follows the theme attribute,
  // not only the system preference (which is what their media query says without JS).
  function syncPictures() {
    var dark = current() === 'dark';
    var sources = document.querySelectorAll('picture[data-themed] source[data-scheme="dark"]');
    for (var i = 0; i < sources.length; i++) sources[i].media = dark ? 'all' : 'not all';
  }

  function apply(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (persist) { try { localStorage.setItem('theme', theme); } catch (e) {} }
    render();
    syncPictures();
  }
  syncPictures();

  if (toggle) {
    toggle.hidden = false;
    render();
    toggle.addEventListener('click', function () {
      apply(current() === 'dark' ? 'light' : 'dark', true);
    });
  }

  // With no stored choice, keep following the system setting while the page is open.
  if (media) {
    var onChange = function (e) { if (!stored()) apply(e.matches ? 'dark' : 'light', false); };
    if (media.addEventListener) media.addEventListener('change', onChange);
    else if (media.addListener) media.addListener(onChange);
  }

})();
