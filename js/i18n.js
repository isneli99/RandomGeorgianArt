/* Wording used by scripts. Fixed page text lives in the HTML files:
 * Georgian at the root (index.html), English under en/.
 *
 * The language comes from <html lang="...">. Use RGAI18n.t('key', { n: 3 }).
 * RGAI18n.root is the site's top folder, so scripts work from any page.
 * Load this before any script that uses it.
 */
(() => {
  'use strict';

  const STRINGS = {
    'loading': { en: 'Loading archives\u2026', ka: 'არქივები იტვირთება\u2026' },
    'opening': { en: 'Opening\u2026', ka: 'იხსნება\u2026' },
    'loadError': { en: 'Could not load archives.json. If you opened this file directly, serve the folder instead (for example with: python3 -m http.server).', ka: 'archives.json ვერ ჩაიტვირთა. თუ ფაილი პირდაპირ გახსენით, გაუშვით საქაღალდე სერვერით (მაგალითად: python3 -m http.server).' },
    'pickOne': { en: 'Pick at least one archive to draw from.', ka: 'აირჩიეთ მინიმუმ ერთი არქივი.' },
    'only': { en: 'only', ka: 'მხოლოდ ეს' },
    'onlyAria': { en: 'Draw only from {archive}', ka: 'მხოლოდ ამ არქივიდან: {archive}' },
    'visit': { en: 'visit \u2197', ka: 'საიტზე გადასვლა \u2197' },
    'visitAria': { en: 'Visit {archive}', ka: 'საიტზე გადასვლა: {archive}' },
    'stats.one': { en: '({n} page, ~{share}% of total, ~{chance}% chance)', ka: '({n} გვერდი, მთლიანის ~{share}%, შანსი ~{chance}%)' },
    'stats.many': { en: '({n} pages, ~{share}% of total, ~{chance}% chance)', ka: '({n} გვერდი, მთლიანის ~{share}%, შანსი ~{chance}%)' },
    'statsOff.one': { en: '({n} page, ~{share}% of total, not included)', ka: '({n} გვერდი, მთლიანის ~{share}%, არ არის არჩეული)' },
    'statsOff.many': { en: '({n} pages, ~{share}% of total, not included)', ka: '({n} გვერდი, მთლიანის ~{share}%, არ არის არჩეული)' },
    'bookmarkAll': { en: 'to jump straight to a random artist.', ka: 'რომ პირდაპირ შემთხვევით ხელოვანზე გადახვიდეთ.' },
    'bookmarkChosen': { en: 'to jump straight to a random artist from your chosen archives.', ka: 'რომ პირდაპირ თქვენი არქივებიდან შემთხვევით ხელოვანზე გადახვიდეთ.' },
    'today': { en: 'Artist of the day', ka: 'დღის ხელოვანი' },
    'credits': { en: 'Image credits', ka: 'სურათების წყაროები' },
    'creditBy': { en: ' by {author}', ka: ', ავტორი: {author}' },
    'images.one': { en: ' \u2013 {n} image', ka: ' \u2013 {n} სურათი' },
    'images.many': { en: ' \u2013 {n} images', ka: ' \u2013 {n} სურათი' },
    'sending': { en: 'Sending\u2026', ka: 'იგზავნება\u2026' },
    'sent': { en: 'Thank you! Your suggestion was sent.', ka: 'გმადლობთ! თქვენი შეთავაზება გაიგზავნა.' },
    'sendError': { en: 'That didn\u2019t send. Please try again later.', ka: 'ვერ გაიგზავნა. სცადეთ მოგვიანებით.' },
    'archive.art-gov-ge': { en: 'Web Archive of Contemporary Georgian Visual Art (art.gov.ge)', ka: 'თანამედროვე ქართული ვიზუალური ხელოვნების ვებარქივი (art.gov.ge)' },
    'archive.contemporary-art-archive': { en: 'Contemporary Art Archive, Tbilisi (contemporary.artarchive.network)', ka: 'თანამედროვე ხელოვნების არქივი, თბილისი (contemporary.artarchive.network)' },
    'archive.artworks-masters': { en: 'Artworks.ge masters (artworks.ge)', ka: 'Artworks.ge – დიდოსტატები (artworks.ge)' },
    'archive.artist-pages': { en: 'Artists\u2019 personal pages', ka: 'ხელოვანების პირადი გვერდები' },
    'rnd.backLink': { en: 'Open the main page', ka: 'გახსენით მთავარი გვერდი' },
    'rnd.useLike': { en: 'Use them like ', ka: 'გამოიყენეთ ასე: ' },
    'rnd.commas': { en: ' (separate several with commas), or ', ka: ' (რამდენიმე გამოყავით მძიმით), ან ' },
    'rnd.loadTitle': { en: 'Couldn’t load the archives', ka: 'არქივები ვერ ჩაიტვირთა' },
    'rnd.loadText': { en: 'Something went wrong reading archives.json.', ka: 'archives.json-ის წაკითხვა ვერ მოხერხდა.' },
    'rnd.idsTitle': { en: 'Archive ids', ka: 'არქივების ID-ები' },
    'rnd.idsText': { en: 'These are the archives you can choose between.', ka: 'შეგიძლიათ აირჩიოთ ეს არქივები.' },
    'rnd.noneTitle': { en: 'No matching archive', ka: 'შესაბამისი არქივი ვერ მოიძებნა' },
    'rnd.noneText': { en: 'Nothing is left after applying your choices.', ka: 'თქვენი არჩევანის შემდეგ არქივი აღარ დარჩა.' },
    'rnd.emptyTitle': { en: 'Nothing to open', ka: 'გასახსნელი არაფერია' },
    'rnd.emptyText': { en: 'None of the chosen archives has a usable web address.', ka: 'არჩეულ არქივებში გამოსადეგი ბმული არ არის.' },
  };

  const lang = document.documentElement.lang === 'en' ? 'en' : 'ka';
  const root = new URL('../', document.currentScript.src);

  // A variable may itself be translatable: { key, fallback }.
  function t(key, vars = {}) {
    const text = STRINGS[key] ? STRINGS[key][lang] : (vars.fallback ?? key);
    return text.replace(/\{(\w+)\}/g, (match, name) => {
      const v = vars[name];
      if (v === undefined) return match;
      return v && typeof v === 'object' ? t(v.key, v) : v;
    });
  }

  window.RGAI18n = { t, lang, root };
})();
