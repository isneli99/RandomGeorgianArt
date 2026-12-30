/* Fading decorative cutouts for the Random Georgian Art page.
 *
 *
 * Images and their credits live in decor.json. An image with no valid credit is
 * skipped on purpose, so nothing goes on the site without a recorded source.
 */
(() => {
  'use strict';

  const CONFIG = {
    manifest: 'decor.json',
    maxAtOnce: { desktop: 8, mobile: 4 },   // how many images can be visible together
    mobileWidth: 700,                       // px; below this we use the mobile numbers
    spawnEveryMs: 3000,                     // how often a new image may start fading in
    fadeMs: [10000, 18000],                  // min/max time for one full fade in + out
    sizePx: [110, 230],                     // min/max image width (smaller on phones)
    peakOpacity: [0.30, 0.45],              // how visible at the brightest moment
    peakOpacityUnderText: 0.16,             // used when it can't avoid the text column
  };

  const css = `
    .decor-layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
    .decor-layer img { position: absolute; opacity: 0; will-change: opacity, transform; user-select: none; }
    main { position: relative; z-index: 1; }
    .decor-credits { margin-top: 1.25rem; font-size: .85rem; color: var(--muted, #a39a89); }
    .decor-credits summary { cursor: pointer; width: fit-content; }
    .decor-credits ul { margin: .4rem 0 0; padding-left: 1.1rem; }
    .decor-credits a { color: var(--bone, #e9e2d3); }
  `;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  async function init() {
    let data;
    try {
      const res = await fetch(new URL(CONFIG.manifest, window.RGAI18n.root), { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      data = await res.json();
    } catch (e) {
      console.warn('decor.js: could not read', CONFIG.manifest, e);
      return;                                   // no manifest: the page just has no decoration
    }

    // Keep only images that point at a credit we actually have on record.
    const creditsById = new Map((data.credits || []).map(c => [c.id, c]));
    const items = [];
    for (const it of data.items || []) {
      if (!it.src) continue;
      if (!creditsById.has(it.credit)) {
        console.warn(`decor.js: skipping ${it.src}: no matching credit "${it.credit}" in ${CONFIG.manifest}`);
        continue;
      }
      items.push({ ...it, src: new URL(it.src, window.RGAI18n.root).href });
    }
    if (!items.length) return;

    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);

    const layer = document.createElement('div');
    layer.className = 'decor-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.prepend(layer);

    // Preload; silently drop any image that fails to load (so it also has no credit line).
    const loaded = (await Promise.all(items.map(it => new Promise(resolve => {
      const im = new Image();
      im.onload = () => resolve(it);
      im.onerror = () => { console.warn('decor.js: could not load', it.src); resolve(null); };
      im.src = it.src;
    })))).filter(Boolean);
    if (!loaded.length) return;

    showCredits(loaded, creditsById);

    const mainEl = document.querySelector('main') || document.body;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = () => window.innerWidth < CONFIG.mobileWidth;
    const onScreen = new Map();                 // src -> {x, y, size}

    // Find a spot that avoids the text column and other images; null if none found.
    function place(size) {
      const vw = window.innerWidth, vh = window.innerHeight;
      const m = mainEl.getBoundingClientRect();
      let fallback = null;
      for (let t = 0; t < 14; t++) {
        const x = rnd(-size * 0.25, vw - size * 0.75);
        const y = rnd(-size * 0.25, vh - size * 0.75);
        const crowded = [...onScreen.values()].some(r =>
          x + size > r.x - 10 && x < r.x + r.size + 10 && y + size > r.y - 10 && y < r.y + r.size + 10);
        if (crowded) continue;
        const overText = x + size > m.left - 12 && x < m.right + 12 && y + size > m.top - 12 && y < m.bottom + 12;
        if (!overText) return { x, y, clear: true };
        fallback = fallback || { x, y, clear: false };
      }
      return fallback;
    }

    function spawn() {
      if (document.hidden) return;
      if (onScreen.size >= (isMobile() ? CONFIG.maxAtOnce.mobile : CONFIG.maxAtOnce.desktop)) return;
      const free = loaded.filter(it => !onScreen.has(it.src));
      if (!free.length) return;
      const it = pick(free);
      const size = Math.round(rnd(...CONFIG.sizePx) * (isMobile() ? 0.7 : 1));
      const spot = place(size);
      if (!spot) return;
      const peak = spot.clear ? rnd(...CONFIG.peakOpacity) : CONFIG.peakOpacityUnderText;
      const img = document.createElement('img');
      img.src = it.src; img.alt = ''; img.width = size; img.draggable = false;
      img.style.left = spot.x + 'px'; img.style.top = spot.y + 'px';
      layer.append(img);
      onScreen.set(it.src, { x: spot.x, y: spot.y, size });
      const tilt = rnd(-14, 14), drift = rnd(-6, 6);
      const anim = img.animate([
        { opacity: 0,    transform: `rotate(${tilt}deg) scale(.94)` },
        { opacity: peak, transform: `rotate(${tilt + drift / 2}deg) scale(1)`, offset: 0.5 },
        { opacity: 0,    transform: `rotate(${tilt + drift}deg) scale(1.04)` },
      ], { duration: rnd(...CONFIG.fadeMs), easing: 'ease-in-out', fill: 'forwards' });
      anim.onfinish = () => { img.remove(); onScreen.delete(it.src); };
    }

    if (reduced) {                              // no motion: a few faint, still images
      loaded.slice(0, 3).forEach(it => {
        const size = 150, spot = place(size);
        if (!spot) return;
        const img = document.createElement('img');
        img.src = it.src; img.alt = ''; img.width = size;
        img.style.left = spot.x + 'px'; img.style.top = spot.y + 'px';
        img.style.opacity = spot.clear ? 0.25 : 0.12;
        layer.append(img);
        onScreen.set(it.src, { x: spot.x, y: spot.y, size });
      });
      return;
    }

    spawn();
    setTimeout(spawn, 1200);
    setInterval(spawn, CONFIG.spawnEveryMs);
  }

  // Credits for every image that is actually in use, in a small "Image credits" disclosure.
  function showCredits(loaded, creditsById) {
    const usedIds = [...new Set(loaded.map(it => it.credit))];
    const details = document.createElement('details');
    details.className = 'decor-credits';
    const summary = document.createElement('summary');
    summary.textContent = window.RGAI18n.t('credits');
    const ul = document.createElement('ul');
    for (const id of usedIds) {
      const c = creditsById.get(id);
      const count = loaded.filter(it => it.credit === id).length;
      const li = document.createElement('li');
      const src = document.createElement('a');
      src.href = c.sourceUrl; src.rel = 'noopener'; src.textContent = `\u201C${c.title}\u201D`;
      const by = document.createElement('span');
      by.textContent = window.RGAI18n.t('creditBy', { author: c.author });
      li.append(src, by);
      if (c.license) {
        li.append(', ');
        if (c.licenseUrl) {
          const lic = document.createElement('a');
          lic.href = c.licenseUrl; lic.rel = 'noopener'; lic.textContent = c.license;
          li.append(lic);
        } else li.append(c.license);
      }
      if (c.note) li.append(` (${c.note})`);
      const total = document.createElement('span');
      total.textContent = window.RGAI18n.t(`images.${count === 1 ? 'one' : 'many'}`, { n: count });
      li.append(total);
      ul.append(li);
    }
    details.append(summary, ul);
    (document.querySelector('footer') || document.querySelector('main') || document.body).append(details);
  }

  init();
})();
