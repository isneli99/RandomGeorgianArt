/* Stand-alone "random artist" link: bookmark https://<site>/random/ and every visit
 * redirects to a random page from the archives.
 *
 * Which archives are used (first match wins):
 *   ?only=art-gov-ge,contemporary-art-archive   only these archives (ids from archives.json)
 *   ?exclude=artist-pages                       everything except these
 *   ?all                                        everything, ignoring choices saved on the main page
 *   (nothing)                                   the archives ticked on the main page in this browser
 *   ?help                                       list the archive ids instead of redirecting
 * The draw is the same as on the main page (see picker.js).
 * Parameters only choose among archives already in archives.json, never a web address.
 */
(async function run() {
  const box = document.getElementById('box');
  const title = document.getElementById('title');
  const msg = document.getElementById('msg');
  const params = new URLSearchParams(location.search);
  const csv = name => (params.get(name) || '').split(',').map(s => s.trim()).filter(Boolean);
  const { idOf, pickUrl } = window.RGAPicker;
  const { t, root } = window.RGAI18n;

  function show(heading, text, archives, isError) {
    document.title = heading;
    title.textContent = heading;
    msg.replaceChildren(document.createTextNode(text + ' '));
    const back = document.createElement('a');
    back.href = '../'; back.textContent = t('rnd.backLink');
    msg.append(back, '.');
    if (archives) {
      const ul = document.createElement('ul');
      for (const a of archives) {
        const li = document.createElement('li');
        const code = document.createElement('code');
        code.textContent = idOf(a);
        li.append(code, ` \u2013 ${t(`archive.${idOf(a)}`, { fallback: a.name })}`);
        ul.append(li);
      }
      box.append(ul);
      const hint = document.createElement('p');
      hint.append(t('rnd.useLike'));
      const ex = document.createElement('code');
      ex.textContent = '?only=' + idOf(archives[0]);
      hint.append(ex, t('rnd.commas'));
      const ex2 = document.createElement('code');
      ex2.textContent = '?exclude=' + idOf(archives[archives.length - 1]);
      hint.append(ex2, '.');
      box.append(hint);
    }
    if (isError) box.classList.add('error');
  }

  let manifest, archives;
  try {
    const res = await fetch(new URL('archives.json', root), { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    manifest = await res.json();
    archives = (manifest.archives || []).filter(a => a.paths && a.paths.length);
    if (!archives.length) throw new Error('empty');
  } catch (e) {
    show(t('rnd.loadTitle'), t('rnd.loadText'), null, true);
    return;
  }

  if (params.has('help')) {
    show(t('rnd.idsTitle'), t('rnd.idsText'), archives, false);
    return;
  }

  // ---- which archives are in the draw ----
  const only = params.has('only') ? csv('only') : (params.has('archives') ? csv('archives') : null);
  const exclude = params.has('exclude') ? csv('exclude') : null;
  let pool = archives;
  if (only || exclude) {
    if (only) pool = pool.filter(a => only.includes(idOf(a)));
    if (exclude) pool = pool.filter(a => !exclude.includes(idOf(a)));
    if (!pool.length) {
      show(t('rnd.noneTitle'), t('rnd.noneText'), archives, true);
      return;
    }
  } else if (!params.has('all')) {
    // Same saved choices as the main page's checkboxes (stored there as the ones switched OFF).
    try {
      const off = JSON.parse(localStorage.getItem('rga-excluded'));
      if (Array.isArray(off)) {
        const kept = archives.filter(a => !off.includes(idOf(a)));
        if (kept.length) pool = kept;           // if everything was switched off, ignore it
      }
    } catch (e) { /* storage blocked: use everything */ }
  }

  // Only ever send people to normal web addresses.
  let url = null;
  for (let tries = 0; tries < 25 && !url; tries++) {
    const candidate = pickUrl(pool, manifest);
    if (/^https?:\/\//i.test(candidate)) url = candidate;
  }
  if (!url) {
    show(t('rnd.emptyTitle'), t('rnd.emptyText'), null, true);
    return;
  }

  // this page stays out of history, so Back doesn't bounce straight to a new random page.
  location.replace(url);
})();
