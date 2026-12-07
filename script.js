(() => {
  /* ---------- i18n ----------
   * English lives in the HTML. Italian strings are below.
   * Elements with data-i18n get their innerHTML swapped;
   * data-i18n-attr="attr:key;attr2:key2" swaps attributes.
   * Order: ?lang=xx > saved choice > device language > English. */
  const IT = {
    'meta.title': 'Alessio Bianchetti — Senior Software Engineer',
    'meta.description': 'Alessio Bianchetti, senior software engineer. TypeScript, Dart e Java, dall’idea al codice in produzione.',
    'logo.label': 'Alessio Bianchetti, pagina iniziale',
    'nav.label': 'Sezioni',
    'lang.label': 'Lingua',
    'theme.label': 'Tema scuro',
    'nav.work': 'Esperienza',
    'nav.profile': 'Chi sono',
    'nav.contact': 'Contatti',
    'hero.meta1': 'Senior Software Engineer',
    'hero.meta3': 'Profilo',
    'hero.statement': 'Ingegnere del software con una vera passione per l’informatica. <b>Sempre a imparare, sempre a costruire.</b>',
    'hero.side': 'Senior Software Developer in BOC Group dal 2015 e fondatore di Althenos. Lavoro da remoto, efficace ovunque.',
    'hero.cta': 'Scarica il CV',
    'q.role': 'Ruolo',
    'q.exp': 'Esperienza',
    'q.years': 'anni',
    'q.based': 'Lavoro',
    'q.based.v': 'Da remoto, ovunque',
    'q.speaks': 'Lingue',
    'work.title': 'Esperienza',
    'work.hint': 'Ruoli e progetti ↓',
    'col.name': 'Dove',
    'col.role': 'Ruolo',
    'col.period': 'Periodo',
    'col.status': 'Stato',
    'p1.role': 'Senior Software Developer',
    'p1.period': '2015 — Oggi',
    'p1.status': 'Attuale',
    'p2.role': 'Fondatore · Studio software',
    'p2.period': 'Oggi',
    'p2.status': 'In costruzione',
    'p3.role': 'Fondatore · No profit',
    'p3.status': 'Archivio',
    'profile.title': 'Chi sono',
    'profile.hint': 'Oltre il CV',
    'profile.lead': 'Ho sempre avuto una vera passione per l’informatica. Mi piace seguire le nuove idee, <span class="acc">provarle tra i primi</span> e trasformarle in software che regge nel tempo.',
    'portrait.alt': 'Immagine del profilo di Alessio Bianchetti',
    's1.k': '01 / Costruire',
    's1.h': 'Lead developer',
    's1.p': 'Guido lo sviluppo di diversi prodotti principali: requisiti, specifiche, architettura e il codice stesso. Revisioni, test e prestazioni comprese.',
    's2.k': '02 / Imparare',
    's2.h': 'Sempre in anticipo',
    's2.p': 'Mi piace sviluppare continuamente nuove competenze e fare da mentore ad altri nel frattempo. Ultimamente: strumenti di IA e MCP.',
    's3.k': '03 / Equilibrio',
    's3.h': 'Lontano dalla tastiera',
    's3.p': 'Gli sport da combattimento mi mantengono attivo, concentrato ed equilibrato: qualità che porto anche nella mia vita professionale.',
    'f.edu': 'Formazione',
    'f.edu.v': 'Laurea magistrale in Informatica, Università di Camerino, 110/110 e lode<br>Master in Business Information Systems, FHNW, summa cum laude',
    'f.stack': 'Stack',
    'f.platforms': 'Piattaforme',
    'f.lang': 'Lingue',
    'f.lang.v': 'Italiano (madrelingua) · Inglese (C2) · Tedesco (A1)',
    'f.mode': 'Modalità',
    'f.mode.v': 'Da remoto',
    'contact.k': 'Contatti',
    'contact.h': 'Costruiamo<br>qualcosa.',
    'footer.tag': 'Fatto a mano. Nessun framework.',
  };

  const SUPPORTED = ['en', 'it'];
  const STORE = 'ab.lang';
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const load = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };

  const meta = document.querySelector('meta[name="description"]');
  const textNodes = [...document.querySelectorAll('[data-i18n]')];
  const attrNodes = [...document.querySelectorAll('[data-i18n-attr]')];
  const parseAttrs = (el) => el.dataset.i18nAttr.split(';').filter(Boolean).map((p) => p.split(':').map((s) => s.trim()));

  /* capture the English already in the page so we can switch back */
  const EN = { 'meta.title': document.title, 'meta.description': meta ? meta.content : '' };
  textNodes.forEach((el) => { if (!(el.dataset.i18n in EN)) EN[el.dataset.i18n] = el.innerHTML; });
  attrNodes.forEach((el) => parseAttrs(el).forEach(([a, k]) => { if (!(k in EN)) EN[k] = el.getAttribute(a); }));
  const dict = { en: EN, it: IT };

  let lang = 'en';
  const listeners = [];
  const t = (key) => dict[lang][key] ?? EN[key] ?? key;

  function detectLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (SUPPORTED.includes(q)) { save(STORE, q); return q; }
    const s = load(STORE);
    if (SUPPORTED.includes(s)) return s;
    for (const l of navigator.languages || [navigator.language]) {
      const base = String(l || '').slice(0, 2).toLowerCase();
      if (SUPPORTED.includes(base)) return base;
    }
    return 'en';
  }

  function setLang(next, persist) {
    lang = SUPPORTED.includes(next) ? next : 'en';
    if (persist) save(STORE, lang);
    document.documentElement.lang = lang;
    textNodes.forEach((el) => { const v = t(el.dataset.i18n); if (el.innerHTML !== v) el.innerHTML = v; });
    attrNodes.forEach((el) => parseAttrs(el).forEach(([a, k]) => el.setAttribute(a, t(k))));
    document.title = t('meta.title');
    if (meta) meta.content = t('meta.description');
    document.querySelectorAll('[data-lang-switch] [data-lang]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    listeners.forEach((fn) => fn());
  }

  document.querySelectorAll('[data-lang-switch] [data-lang]').forEach((b) =>
    b.addEventListener('click', () => setLang(b.dataset.lang, true)));
  setLang(detectLang(), false);

  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = new Date().getFullYear();
  $('#yr').textContent = year;
  $('#yr0').textContent = year;
  $('#yrs').textContent = year - 2016; /* full years since October 2015 */

  /* ---------- live clock, formatted in the page language ---------- */
  const clock = $('#clock');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  tick();
  setInterval(tick, 1000);
  listeners.push(tick);

  /* ---------- theme: follows the device until the visitor picks one ---------- */
  const root = document.documentElement;
  const themeBtn = $('#theme');
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme || (sysDark.matches ? 'dark' : 'light')) === 'dark';
  const syncTheme = () => themeBtn.setAttribute('aria-pressed', String(isDark()));
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    save('ab.theme', next);
    syncTheme();
  });
  sysDark.addEventListener('change', syncTheme);
  syncTheme();

  /* ---------- reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.15 });
    document.querySelectorAll('.rise').forEach((el) => io.observe(el));
  } else {
    document.querySelectorAll('.rise').forEach((el) => el.classList.add('in'));
  }

  /* ---------- wordmark: letters gain weight near the cursor ---------- */
  const letters = [...document.querySelectorAll('#wordmark .line span')];
  if (!reduce && matchMedia('(hover: hover)').matches) {
    let frame = 0;
    addEventListener('pointermove', (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const l of letters) {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const k = Math.max(0, 1 - d / 360);
          l.style.fontWeight = Math.round(300 + 400 * k);
          l.classList.toggle('hot', k > 0.72);
        }
      });
    }, { passive: true });
    document.addEventListener('pointerleave', () => letters.forEach((l) => {
      l.style.fontWeight = '';
      l.classList.remove('hot');
    }));
  }

  /* ---------- work rows: spotlight follows the cursor ---------- */
  document.querySelectorAll('.row').forEach((row) => {
    row.addEventListener('pointermove', (e) => {
      row.style.setProperty('--mx', (e.clientX - row.getBoundingClientRect().left) + 'px');
    });
  });
})();
