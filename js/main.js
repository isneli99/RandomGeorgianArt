(async () => {
  const btn = document.getElementById('go');
  const status = document.getElementById('status');
  const list = document.getElementById('archive-list');

  const { idOf, weightOf, pickUrl } = window.RGAPicker;

  const i18n = window.RGAI18n;

  let manifest;
  let archives = [];
  try {
    const res = await fetch(new URL('archives.json', i18n.root), { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    manifest = await res.json();
    archives = (manifest.archives || []).filter(a => a.paths && a.paths.length);
    if (!archives.length) throw new Error('empty');
  } catch (e) {
    status.textContent = i18n.t('loadError');
    status.classList.add('error');
    return;
  }

  const weights = archives.map(a => weightOf(a, manifest));
  const totalPages = archives.reduce((sum, a) => sum + a.paths.length, 0);

  // ---- Choosing which archives to draw from (remembered in this browser) ----
  // We store what is switched OFF, so archives added later start out included.
  const STORE_KEY = 'rga-excluded';
  const loadExcluded = () => {
    try { const v = JSON.parse(localStorage.getItem(STORE_KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  };
  const saveExcluded = ids => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(ids)); } catch (e) { /* storage blocked: fine */ }
  };
  const excluded = new Set(loadExcluded());
  const several = archives.length > 1;

  const rows = [];   // { i, n, pageShare, box, stats }
  for (let i = 0; i < archives.length; i++) {
    const a = archives[i];
    const n = a.paths.length;
    const row = {
      i, n,
      pageShare: totalPages > 0 ? ((n / totalPages) * 100).toFixed(1) : '0.0',
      box: document.createElement('input'),
      stats: document.createElement('span'),
    };
    const li = document.createElement('li');
    const item = document.createElement('div');
    item.className = 'item';
    const meta = document.createElement('div');
    meta.className = 'meta';
    row.box.type = 'checkbox';
    row.box.id = `archive-${i}`;
    row.box.checked = !excluded.has(idOf(a));
    row.box.addEventListener('change', onToggle);
    const name = document.createElement('label');
    name.className = 'name';
    name.htmlFor = row.box.id;
    const archiveName = { key: `archive.${idOf(a)}`, fallback: a.name };
    const title = document.createElement('span');
    title.textContent = i18n.t(archiveName.key, archiveName);
    name.append(title, a.id === 'artist-pages' && a.names && a.names.length ? ': ' + a.names.join(', ') : '');
    row.stats.className = 'count';
    meta.append(row.stats);
    item.append(name, meta);
    li.append(row.box, item);

    if (several) {                             // "only": switch every other archive off
      const only = document.createElement('button');
      only.type = 'button';
      only.className = 'linkish';
      only.textContent = i18n.t('only');
      only.setAttribute('aria-label', i18n.t('onlyAria', { archive: archiveName }));
      only.addEventListener('click', () => {
        rows.forEach(r => { r.box.checked = (r === row); });
        onToggle();
      });
      meta.append(only);
    }
    if (a.baseUrl) {                           // small link out to the archive itself
      const visit = document.createElement('a');
      visit.className = 'visit';
      visit.href = a.baseUrl;
      visit.rel = 'noopener';
      visit.textContent = i18n.t('visit');
      visit.setAttribute('aria-label', i18n.t('visitAria', { archive: archiveName }));
      meta.append(visit);
    }
    list.append(li);
    rows.push(row);
  }

  if (several) {
    document.getElementById('archive-actions').hidden = false;
    document.getElementById('select-all').addEventListener('click', () => {
      rows.forEach(r => { r.box.checked = true; });
      onToggle();
    });
  }

  const selectedRows = () => rows.filter(r => r.box.checked);

  // Odds shown next to each archive are among the archives currently switched on.
  function updateStats() {
    const total = selectedRows().reduce((sum, r) => sum + weights[r.i], 0);
    for (const r of rows) {
      const on = r.box.checked && total > 0;
      r.stats.textContent = i18n.t(`${on ? 'stats' : 'statsOff'}.${r.n === 1 ? 'one' : 'many'}`, {
        n: r.n,
        share: r.pageShare,
        chance: on ? ((weights[r.i] / total) * 100).toFixed(1) : 0,
      });
    }
  }

  // The stand-alone link (random/) follows the checkboxes, so a bookmark can carry your choice.
  const bookmark = document.getElementById('random-link');
  const bookmarkNote = document.getElementById('random-link-note');
  function updateBookmark() {
    const on = selectedRows();
    if (!on.length || on.length === rows.length) {
      bookmark.href = 'random/';
      bookmarkNote.textContent = i18n.t('bookmarkAll');
      return;
    }
    bookmark.href = 'random/?only=' + on.map(r => encodeURIComponent(idOf(archives[r.i]))).join(',');
    bookmarkNote.textContent = i18n.t('bookmarkChosen');
  }

  function refresh() {
    updateStats();
    const none = selectedRows().length === 0;
    btn.disabled = none;
    status.textContent = none ? i18n.t('pickOne') : '';
    status.classList.toggle('error', none);
    updateBookmark();
  }

  function onToggle() {
    saveExcluded(rows.filter(r => !r.box.checked).map(r => idOf(archives[r.i])));
    refresh();
  }

  refresh();

  btn.addEventListener('click', () => {
    const url = pickUrl(selectedRows().map(r => archives[r.i]), manifest);
    if (!url) { refresh(); return; }
    btn.disabled = true;
    status.textContent = i18n.t('opening');
    window.location.assign(url);
  });

  window.addEventListener('pageshow', refresh);
})();
