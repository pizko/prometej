// Прометей01 — главная: появление блоков, меню, превью фото в списке услуг.
(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // hero: строки заголовка и фото
  requestAnimationFrame(() => document.querySelector('.hero')?.classList.add('is-in'));

  // появление при прокрутке
  const targets = document.querySelectorAll('.rv, .brk, .case__media');
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach((el) => io.observe(el));
  }

  // мобильное меню
  const burger = document.querySelector('[data-burger]');
  const nav = document.getElementById('nav');
  if (burger && nav) {
    const set = (open) => { burger.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); };
    burger.addEventListener('click', () => set(burger.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  }

  // услуги: фото следует за курсором (только мышь)
  const peek = document.querySelector('.svc__peek');
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (peek && fine && !reduce) {
    const img = peek.querySelector('img');
    document.querySelectorAll('.svc__list .row').forEach((row) => {
      const src = row.dataset.img; const pre = new Image(); pre.src = src;
      row.addEventListener('mouseenter', () => { img.src = src; peek.classList.add('on'); });
      row.addEventListener('mouseleave', () => peek.classList.remove('on'));
    });
    let x = 0, y = 0, raf = 0;
    const w = () => peek.offsetWidth, h = () => peek.offsetHeight;
    window.addEventListener('mousemove', (e) => {
      x = Math.min(e.clientX + 32, window.innerWidth - w() - 16); y = Math.max(16, Math.min(e.clientY - h() / 2, window.innerHeight - h() - 16));
      if (!raf) raf = requestAnimationFrame(() => { peek.style.transform = `translate3d(${x}px, ${y}px, 0)`; raf = 0; });
    }, { passive: true });
  }
})();
