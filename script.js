(() => {
  const lang = document.documentElement.lang;
  const save = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };

  /* ---------- language: / is English, /it/ is Italian; remember the pick ---------- */
  document.querySelectorAll('[data-lang]').forEach((a) =>
    a.addEventListener('click', () => save('ab.lang', a.dataset.lang)));

  const $ = (s) => document.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const year = new Date().getFullYear();
  $('#yr').textContent = year;

  /* ---------- live clock, formatted in the page language ---------- */
  const clock = $('#clock');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- theme: follows the device until the visitor picks one ---------- */
  const root = document.documentElement;
  const themeBtn = $('#theme');
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme || (sysDark.matches ? 'dark' : 'light')) === 'dark';
  const syncTheme = () => themeBtn.setAttribute('aria-pressed', String(isDark()));
  themeBtn.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    applyTheme(next); /* defined in the head of each page */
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

  /* ---------- name: split into letters that lift toward the cursor ---------- */
  const name = $('#wordmark');
  name.querySelectorAll('.line').forEach((line) => {
    line.innerHTML = [...line.textContent].map((c) => `<span class="ch">${c}</span>`).join('');
  });
  requestAnimationFrame(() => name.classList.add('in'));

  const letters = [...name.querySelectorAll('.ch')];
  if (!reduce && matchMedia('(hover: hover)').matches) {
    let frame = 0;
    addEventListener('pointermove', (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const l of letters) {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          const k = Math.max(0, 1 - d / 320);
          l.style.transform = k ? `translateY(${(-0.09 * k).toFixed(3)}em)` : '';
          l.classList.toggle('hot', k > 0.6);
        }
      });
    }, { passive: true });
    document.addEventListener('pointerleave', () => letters.forEach((l) => {
      l.style.transform = '';
      l.classList.remove('hot');
    }));
  }
})();
