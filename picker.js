/* Weighting and random picking, shared by index.html and random/index.html. */
(() => {
  'use strict';

  const idOf = a => a.id || a.name;

  // An archive's own "weight" wins; otherwise manifest.balance decides (default: log).
  function weightOf(a, manifest) {
    if (typeof a.weight === 'number' && a.weight > 0) return a.weight;
    const n = a.paths.length;
    const mode = manifest.balance || 'log';
    if (mode === 'archive') return 1;
    if (mode === 'pooled') return n;
    if (mode === 'sqrt') return Math.sqrt(n);
    if (mode === 'power') {
      const e = manifest.balanceExponent;
      return Math.pow(n, typeof e === 'number' && e > 0 ? e : 0.2);
    }
    return Math.log1p(n);
  }

  const uint32 = () => { const b = new Uint32Array(1); crypto.getRandomValues(b); return b[0]; };

  // Weighted draw of an archive, then an even draw of a page inside it. null if pool is empty.
  function pickUrl(pool, manifest) {
    if (!pool.length) return null;
    const weights = pool.map(a => weightOf(a, manifest));
    let r = (uint32() / 4294967296) * weights.reduce((s, w) => s + w, 0);
    let chosen = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r < 0) { chosen = pool[i]; break; }
    }
    return (chosen.baseUrl || '') + chosen.paths[uint32() % chosen.paths.length];
  }

  window.RGAPicker = { idOf, weightOf, pickUrl };
})();
