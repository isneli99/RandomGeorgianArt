/* English / Georgian toggle.
 *
 * Static text:   <p data-i18n="intro">English fallback</p>
 * Script text:   RGAI18n.set(element, 'key', { n: 3 })     (set(element, null) empties it)
 * Aria labels:   RGAI18n.aria(element, 'key', vars)
 * Toggle:        <button type="button" data-lang-toggle></button>
 *
 * Load this before any script that uses it. All wording lives in STRINGS below.
 */
(() => {
  'use strict';

  const STRINGS = {
    // main page
    'title.main':     { en: 'Random Georgian Art', ka: 'შემთხვევითი ქართული ხელოვნება' },
    'intro':          { en: 'Click this button to land on a random Georgian artist\u2019s page!', ka: 'დააჭირეთ ღილაკს და შემთხვევითი ქართველი ხელოვანის გვერდზე აღმოჩნდებით!' },
    'open':           { en: 'Open a random artist', ka: 'შემთხვევითი ხელოვანის ნახვა' },
    'loading':        { en: 'Loading archives\u2026', ka: 'არქივები იტვირთება\u2026' },
    'opening':        { en: 'Opening\u2026', ka: 'იხსნება\u2026' },
    'loadError':      { en: 'Could not load archives.json. If you opened this file directly, serve the folder instead (for example with: python3 -m http.server).', ka: 'archives.json ვერ ჩაიტვირთა. თუ ფაილი პირდაპირ გახსენით, გაუშვით საქაღალდე სერვერით (მაგალითად: python3 -m http.server).' },
    'pickOne':        { en: 'Pick at least one archive to draw from.', ka: 'აირჩიეთ მინიმუმ ერთი არქივი.' },
    'noscript':       { en: 'This page needs JavaScript to pick a random page.', ka: 'შემთხვევითი გვერდის ასარჩევად საჭიროა JavaScript.' },
    'legend':         { en: 'Draw from these archives', ka: 'აირჩიეთ არქივები' },
    'selectAll':      { en: 'Select all', ka: 'ყველას მონიშვნა' },
    'only':           { en: 'only', ka: 'მხოლოდ ეს' },
    'onlyAria':       { en: 'Draw only from {archive}', ka: 'მხოლოდ ამ არქივიდან: {archive}' },
    'visit':          { en: 'visit \u2197', ka: 'საიტზე გადასვლა \u2197' },
    'visitAria':      { en: 'Visit {archive}', ka: 'საიტზე გადასვლა: {archive}' },
    'stats.one':      { en: '({n} page, ~{share}% of total, ~{chance}% chance)', ka: '({n} გვერდი, მთლიანის ~{share}%, შანსი ~{chance}%)' },
    'stats.many':     { en: '({n} pages, ~{share}% of total, ~{chance}% chance)', ka: '({n} გვერდი, მთლიანის ~{share}%, შანსი ~{chance}%)' },
    'statsOff.one':   { en: '({n} page, ~{share}% of total, not included)', ka: '({n} გვერდი, მთლიანის ~{share}%, არ არის არჩეული)' },
    'statsOff.many':  { en: '({n} pages, ~{share}% of total, not included)', ka: '({n} გვერდი, მთლიანის ~{share}%, არ არის არჩეული)' },
    'bookmark':       { en: 'Bookmark this link', ka: 'შეინახეთ ეს ბმული' },
    'bookmarkAll':    { en: 'to jump straight to a random artist.', ka: 'რომ პირდაპირ შემთხვევით ხელოვანზე გადახვიდეთ.' },
    'bookmarkChosen': { en: 'to jump straight to a random artist from your chosen archives.', ka: 'რომ პირდაპირ თქვენი არქივებიდან შემთხვევით ხელოვანზე გადახვიდეთ.' },
    'suggestLink':    { en: 'Suggest an artist', ka: 'შემოგვთავაზეთ ხელოვანი' },
    'today':          { en: 'Artist of the day', ka: 'დღის ხელოვანი' },
    'credits':        { en: 'Image credits', ka: 'სურათების წყაროები' },
    'creditBy':       { en: ' by {author}', ka: ', ავტორი: {author}' },
    'images.one':     { en: ' \u2013 {n} image', ka: ' \u2013 {n} სურათი' },
    'images.many':    { en: ' \u2013 {n} images', ka: ' \u2013 {n} სურათი' },

    // suggest page
    'title.suggest':  { en: 'Suggest an artist \u00B7 Random Georgian Art', ka: 'შემოგვთავაზეთ ხელოვანი \u00B7 შემთხვევითი ქართული ხელოვნება' },
    'suggestIntro':   { en: 'Know a Georgian artist you\u2019d like to see here? Let us know! We\u2019ll review each suggestion :)', ka: 'გინდათ საყვარელი ხელოვანი დავამატოთ? გვაცნობეთ :) ყოველ მოთხოვნას გავითვალისწინებთ!' },
    'artistName':     { en: 'Artist\u2019s name', ka: 'სახელი' },
    'artistLink':     { en: 'Link to their page', ka: 'გვერდის ბმული' },
    'note':           { en: 'Anything else? (optional)', ka: 'კიდევ რამე? (არასავალდებულო)' },
    'send':           { en: 'Send suggestion', ka: 'გაგზავნა' },
    'sending':        { en: 'Sending\u2026', ka: 'იგზავნება\u2026' },
    'sent':           { en: 'Thank you! Your suggestion was sent.', ka: 'გმადლობთ! თქვენი შეთავაზება გაიგზავნა.' },
    'sendError':      { en: 'That didn\u2019t send. Please try again later.', ka: 'ვერ გაიგზავნა. სცადეთ მოგვიანებით.' },
    'back':           { en: '\u2190 Back to the main page', ka: '\u2190 მთავარ გვერდზე დაბრუნება' },

    // archive names (an archive without an entry shows its name from archives.json)
    'archive.art-gov-ge':               { en: 'Web Archive of Contemporary Georgian Visual Art (art.gov.ge)', ka: 'თანამედროვე ქართული ვიზუალური ხელოვნების ვებარქივი (art.gov.ge)' },
    'archive.contemporary-art-archive': { en: 'Contemporary Art Archive, Tbilisi (contemporary.artarchive.network)', ka: 'თანამედროვე ხელოვნების არქივი, თბილისი (contemporary.artarchive.network)' },
    'archive.artworks-masters':         { en: 'Artworks.ge masters (artworks.ge)', ka: 'Artworks.ge – დიდოსტატები (artworks.ge)' },
    'archive.artist-pages':             { en: 'Artists\u2019 personal pages', ka: 'ხელოვანების პირადი გვერდები' },
  };

  const STORE_KEY = 'rga-lang';
  let lang = 'en';
  try { if (localStorage.getItem(STORE_KEY) === 'ka') lang = 'ka'; } catch (e) { /* storage blocked */ }

  // A variable may itself be translatable: { key, fallback }.
  function t(key, vars = {}) {
    const text = STRINGS[key] ? STRINGS[key][lang] : (vars.fallback ?? key);
    return text.replace(/\{(\w+)\}/g, (match, name) => {
      const v = vars[name];
      if (v === undefined) return match;
      return v && typeof v === 'object' ? t(v.key, v) : v;
    });
  }

  const read = json => (json ? JSON.parse(json) : {});

  function render(el) {
    const d = el.dataset;
    if (d.i18n) el.textContent = t(d.i18n, read(d.i18nVars));
    if (d.i18nAria) el.setAttribute('aria-label', t(d.i18nAria, read(d.i18nAriaVars)));
  }

  function set(el, key, vars) {
    if (!key) { delete el.dataset.i18n; el.textContent = ''; return; }
    el.dataset.i18n = key;
    el.dataset.i18nVars = JSON.stringify(vars || {});
    render(el);
  }

  function aria(el, key, vars) {
    el.dataset.i18nAria = key;
    el.dataset.i18nAriaVars = JSON.stringify(vars || {});
    render(el);
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n], [data-i18n-aria]').forEach(render);
    // The toggle names the language you would switch to, in that language.
    document.querySelectorAll('[data-lang-toggle]').forEach(b => {
      b.lang = lang === 'en' ? 'ka' : 'en';
      b.textContent = lang === 'en' ? 'ქართული' : 'English';
    });
  }

  document.querySelectorAll('[data-lang-toggle]').forEach(b => b.addEventListener('click', () => {
    lang = lang === 'en' ? 'ka' : 'en';
    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* storage blocked */ }
    apply();
  }));

  window.RGAI18n = { t, set, aria };
  apply();
})();
