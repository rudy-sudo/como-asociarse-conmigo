// Use the directory URLs on the web and explicit files in the offline preview.
if (location.protocol === 'http:' || location.protocol === 'https:') {
  document.querySelectorAll('a[href$="index.html"]').forEach(link => {
    link.href = new URL('.', link.href);
  });
}

const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');
const lang = document.querySelector('#langBtn');

function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.hidden = false;
toggle.addEventListener('click', () => {
  const opening = !menu.classList.contains('open');
  setMenu(opening);
  if (opening) menu.querySelector('a').focus();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('.bar')) setMenu(false);
});
matchMedia('(max-width:950px)').addEventListener('change', () => setMenu(false));

if (lang) {
  const title = document.title;
  function language(et) {
    document.body.classList.toggle('et', et);
    document.documentElement.lang = et ? 'et' : 'es-MX';
    document.title = et ? 'Kuidas töötada koos Rudy Laddagaga' : title;
    menu.setAttribute('aria-label', et ? 'Peamenüü' : 'Principal');
    document.querySelector('.chapters').setAttribute('aria-label', et ? 'Sisukord' : 'Índice');
  }
  let saved;
  try { saved = localStorage.getItem('laddaga-lang'); } catch {}
  language(saved ? saved === 'et' : navigator.language.startsWith('et'));
  lang.hidden = false;
  lang.addEventListener('click', () => {
    const et = !document.body.classList.contains('et');
    language(et);
    try { localStorage.setItem('laddaga-lang', et ? 'et' : 'es'); } catch {}
  });
}

const indexLinks = [...document.querySelectorAll('.chapters a, .index a')];
if (indexLinks.length) {
  const sections = indexLinks.map(link => document.querySelector(link.hash));
  const track = document.querySelector('.chapters .shell');
  const chapter = document.createElement('button');
  if (track) {
    track.id = 'chapter-links';
    chapter.type = 'button';
    chapter.className = 'index-toggle';
    chapter.setAttribute('aria-controls',track.id);
    chapter.innerHTML = '<span></span><b></b>';
    track.before(chapter);
    const setOpen = value => chapter.setAttribute('aria-expanded',String(value));
    setOpen(false);
    chapter.addEventListener('click', () => setOpen(chapter.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', e => {
      if (!chapter.contains(e.target)) setOpen(false);
    });
    document.addEventListener('focusin', e => {
      if (!e.target.closest('.chapters')) setOpen(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && chapter.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        chapter.focus();
      }
    });
    lang?.addEventListener('click', refreshIndex);
    function refreshIndex() {
      chapter.firstChild.textContent = document.documentElement.lang === 'et' ? 'Sisukord' : 'Índice';
      active = undefined;
      updateReading();
    }
    chapter.firstChild.textContent = document.documentElement.lang === 'et' ? 'Sisukord' : 'Índice';
  }
  const progress = document.createElement('div');
  progress.className = 'progress';
  document.body.append(progress);
  let active;
  function updateReading() {
    const full = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (full > 0 ? scrollY / full : 0) + ')';
    const next = sections.findLastIndex(section => section.getBoundingClientRect().top <= 110);
    if (active === next) return;
    indexLinks[active]?.removeAttribute('aria-current');
    active = next;
    const current = indexLinks[next];
    if (track) chapter.lastChild.innerHTML = current?.innerHTML || '';
    if (!current) return;
    current.setAttribute('aria-current', 'location');

  }
  addEventListener('scroll', updateReading, {passive:true});
  addEventListener('resize', updateReading);
  addEventListener('load', updateReading);
  updateReading();
}
