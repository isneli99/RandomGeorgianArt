/* Artist of the day.
 *
 * Add to index.html:
 *   <section id="artist-of-the-day"></section>              (where it should appear)
 *   <script src="artist-of-the-day.js" defer></script>      (just before </body>)
 *
 * Everyone sees the same artist for the whole day (Tbilisi time), and no artist
 * repeats until every artist has had a turn. Adding or removing artists in
 * archives.json reshuffles the order, so it can change that day's pick.
 */
(() => {
  'use strict';

  const TIME_ZONE = 'Asia/Tbilisi';

  // art.gov.ge addresses are "surname-givenname". These don't follow that pattern.
  const NAME_OVERRIDES = {
    'აბესაძე-დავით-დადინო': 'David (Dadino) Abesadze',
    'გიკაშვილი-ზურაბ': 'Zurab Gikashvili',
    'petre-bliotkin': 'Petre Bliotkin',
    'keti-davlianidze': 'Keti Davlianidze',
    'rusudan-gachechiladze': 'Rusudan Gachechiladze',
    'gigisha-pachkoria': 'Gigisha Pachkoria',
    'niko-pirosmanashvili': 'Niko Pirosmanashvili',
    'valerian-sidamon-eristavi': 'Valerian Sidamon-Eristavi',
    'alexi-meskhishvili-georgi-gogi': 'Georgi (Gogi) Alexi-Meskhishvili',
    'alexi-meskhishvili-ketuta': 'Ketuta Alexi-Meskhishvili',
    'bajbeuk-melikian-alexander': 'Alexander Bajbeuk-Melikian',
    'de-letay-vachnadze-thamar': 'Thamar de Letay-Vachnadze',
    'elistratova-asatiani-irina': 'Irina Elistratova-Asatiani',
    'gamsakhurdia-bardavelidze-nina': 'Nina Gamsakhurdia-Bardavelidze',
    'iakobashvili-temur-aharon-yakobson': 'Temur Iakobashvili (Aharon Yakobson)',
    'lalaeva-ediberidze-ema': 'Ema Lalaeva-Ediberidze',
    'lasareishvili-luka-luka-lazar': 'Luka Lasareishvili',
    'rokhlina-schlesinger-vera': 'Vera Rokhlina-Schlesinger',
    'tarkhan-mouravi-revaz': 'Revaz Tarkhan-Mouravi',
    'tskhadadze-ratiani-tina': 'Tina Tskhadadze-Ratiani',
  };

  // Returns null when the address holds no name (e.g. "15031"), or can't be decoded.
  function nameFromPath(path) {
    let slug;
    try { slug = decodeURIComponent(path.split('/').filter(Boolean).pop()); }
    catch (e) { return null; }
    slug = slug.replace(/-\d+$/, '');                 // "ochiauri-irakli-2"
    if (NAME_OVERRIDES[slug]) return NAME_OVERRIDES[slug];
    if (/^\d+$/.test(slug)) return null;
    const [surname, ...given] = slug.split('-');
    return [...given, surname].map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  // Only entries that are one page per artist, with a name, can be picked.
  function listArtists(manifest) {
    const artists = [];
    for (const a of manifest.archives || []) {
      (a.paths || []).forEach((path, i) => {
        const name = (a.names && a.names[i]) || (a.id === 'art-gov-ge' ? nameFromPath(path) : null);
        const url = (a.baseUrl || '') + path;
        if (name && /^https?:\/\//i.test(url)) artists.push({ name, url, source: a.name });
      });
    }
    return artists.sort((x, y) => (x.url < y.url ? -1 : x.url > y.url ? 1 : 0));
  }

  // Days since 1 Jan 1970, counted by the calendar date in TIME_ZONE.
  function dayNumber(date) {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: TIME_ZONE, year: 'numeric', month: 'numeric', day: 'numeric',
    }).formatToParts(date);
    const get = type => Number(parts.find(p => p.type === type).value);
    return Date.UTC(get('year'), get('month') - 1, get('day')) / 86400000;
  }

  // Small seeded random generator (mulberry32), so every browser shuffles alike.
  function seeded(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // One shuffle per full round through the list.
  function artistForDay(artists, day) {
    const random = seeded(Math.floor(day / artists.length));
    const order = artists.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order[day % artists.length];
  }

  async function init() {
    const section = document.getElementById('artist-of-the-day');
    if (!section) return;
    let artists;
    try {
      const res = await fetch(new URL('archives.json', window.RGAI18n.root), { cache: 'no-cache' });
      if (!res.ok) throw new Error(res.status);
      artists = listArtists(await res.json());
    } catch (e) {
      console.warn('artist-of-the-day.js: could not read archives.json', e);
      return;
    }
    if (!artists.length) return;

    let shownDay;
    function render() {
      const day = dayNumber(new Date());
      if (day === shownDay) return;
      shownDay = day;
      const artist = artistForDay(artists, day);
      const heading = document.createElement('h2');
      heading.textContent = window.RGAI18n.t('today');
      const link = document.createElement('a');
      link.href = artist.url;
      link.rel = 'noopener';
      link.textContent = artist.name;
      const line = document.createElement('p');
      line.append(link);
      section.replaceChildren(heading, line);
    }

    render();
    // Catch the date changing while the page stays open.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
    setInterval(render, 60000);
  }

  init();
})();
