{
  // The page is written in English. Each lang/*.json file holds the same lines, by key.
  // A line that a file leaves out (mostly people's names) stays in English.
  const LANGUAGES = ['en', 'zh', 'hi', 'es', 'ar', 'fr', 'bn', 'pt', 'id', 'ru'];
  const FONTS = {
    zh: 'family=Noto+Sans+SC:wght@900&family=Noto+Serif+SC&family=ZCOOL+KuaiLe',
    hi: 'family=Khand:wght@700&family=Noto+Sans+Devanagari&family=Baloo+2:wght@600',
    ar: 'family=Lalezar&family=Noto+Naskh+Arabic&family=Baloo+Bhaijaan+2:wght@600',
    bn: 'family=Anek+Bangla:wght@800&family=Hind+Siliguri&family=Baloo+Da+2:wght@600',
    ru: 'family=Oswald:wght@600&family=PT+Mono&family=Balsamiq+Sans:wght@700&family=PT+Serif',
  };
  const BREAKS = new Set(['t0+.1', 'a7+.1', 'a7+.2', 'h4+.1', 'b5.art']); // here "/" starts a new line
  const UI = { 'ui.play': 'Play the score', 'ui.stop': 'Stop the score', 'ui.nosound': 'No sound here', 'ui.lang': 'Language' };

  const root = document.documentElement;
  const menu = document.getElementById('language');
  const lines = [...document.querySelectorAll('[data-t]')].map(el => ({ el, key: el.dataset.t, alt: el.alt, nodes: [...el.childNodes] }));
  const files = { en: {} };
  let words = {}, latest = 0;

  self.say = key => words[key] ?? UI[key];

  // *stars* are italics
  const write = (el, key, text) => {
    const parts = [];
    const inBar = el.closest('.bar');
    text.split('*').forEach((piece, i) => {
      const box = i % 2 ? document.createElement('em') : document.createDocumentFragment();
      (BREAKS.has(key) ? piece.split('/') : [piece]).forEach((line, j) => {
        if (j) box.append(inBar ? (menu.value === 'zh' ? '' : ' ') : document.createElement('br'));
        box.append(line);
      });
      parts.push(box);
    });
    el.replaceChildren(...parts);
  };

  const load = async lang => {
    if (files[lang]) return files[lang];
    const reply = await fetch(`lang/${lang}.json`);
    if (!reply.ok) throw new Error(`lang/${lang}.json: ${reply.status}`);
    return files[lang] = await reply.json();
  };

  const loadFonts = lang => {
    if (!FONTS[lang] || document.getElementById('fonts-' + lang)) return;
    const link = document.createElement('link');
    link.id = 'fonts-' + lang; link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?${FONTS[lang]}&display=swap`;
    document.head.append(link);
  };

  const show = async lang => {
    const turn = ++latest;
    loadFonts(lang);
    let next;
    try { next = await load(lang); } catch (error) { console.warn(error); lang = 'en'; next = {}; }
    if (turn !== latest) return;
    // Keep the reader at the same picture while the text changes length.
    const anchor = scrollY > 40 && [...document.querySelectorAll('.p, .card, .end h2')].find(e => e.getBoundingClientRect().bottom > 80);
    const before = anchor && anchor.getBoundingClientRect().top;
    words = next;
    menu.value = lang;
    root.lang = lang === 'zh' ? 'zh-Hans' : lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    for (const { el, key, alt, nodes } of lines) {
      if (el.tagName === 'IMG') el.alt = words[key] ?? alt;
      else if (words[key]) write(el, key, words[key]);
      else el.replaceChildren(...nodes);
    }
    menu.setAttribute('aria-label', say('ui.lang'));
    document.dispatchEvent(new Event('wordschange'));
    if (anchor) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
  };

  menu.addEventListener('change', () => {
    try { localStorage.setItem('other-room-language', menu.value); } catch {}
    show(menu.value);
  });

  // First visit: follow the browser. After that: the reader's own choice.
  let first;
  try { first = localStorage.getItem('other-room-language'); } catch {}
  if (!LANGUAGES.includes(first)) first = navigator.languages.map(l => l.toLowerCase().split('-')[0]).find(l => LANGUAGES.includes(l));
  if (first && first !== 'en') {
    root.classList.add('waiting');
    const ready = () => root.classList.remove('waiting');
    setTimeout(ready, 2500);
    show(first).finally(ready);
  } else menu.value = 'en';
}
