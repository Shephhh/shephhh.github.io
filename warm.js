(function () {
  'use strict';
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || !/^https?:$/.test(location.protocol)) return;
  const KEY = 'elemental-mp-warmed';
  let warmed = false;
  try {
    if (sessionStorage.getItem(KEY) === '1') warmed = true;
  } catch (_) {}
  if (warmed) return;
  const EVENTS = ['pointerenter', 'focusin', 'touchstart'];
  const OPTS = { capture: true, passive: true };
  function warm(event) {
    if (warmed) return;
    const target = event.target;
    if (!target || typeof target.closest !== 'function' || !target.closest('a[href*="play.html"]')) return;
    warmed = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (_) {}
    for (let i = 0; i < EVENTS.length; i++) document.removeEventListener(EVENTS[i], warm, OPTS);
    try {
      fetch('https://elemental-run-eu.onrender.com/healthz', { mode: 'no-cors', priority: 'low', cache: 'no-store' }).catch(function () {});
    } catch (_) {}
  }
  for (let i = 0; i < EVENTS.length; i++) document.addEventListener(EVENTS[i], warm, OPTS);
})();
