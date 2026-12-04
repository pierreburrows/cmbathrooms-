(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Year
  $('#year').textContent = new Date().getFullYear();

  // Nav: solid on scroll, FAB after hero
  const nav = $('#nav'), fab = $('#fab');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('nav--solid', y > 40);
    fab.classList.toggle('fab--show', y > window.innerHeight * 0.6);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  const burger = $('#burger');
  const closeMenu = () => {
    nav.classList.remove('nav--open');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('nav--open');
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('#menu a').forEach(a => a.addEventListener('click', closeMenu));

  // Scroll reveal
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  }

  // Before / after compare
  const cmp = $('#compare'), range = $('#compareRange');
  if (cmp && range) {
    const set = v => cmp.style.setProperty('--pos', `${v}%`);
    range.addEventListener('input', () => set(range.value));
    const fromPointer = (x) => {
      const r = cmp.getBoundingClientRect();
      const v = Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100));
      range.value = v; set(v);
    };
    let dragging = false;
    cmp.addEventListener('pointerdown', e => { dragging = true; fromPointer(e.clientX); });
    window.addEventListener('pointermove', e => { if (dragging) fromPointer(e.clientX); });
    window.addEventListener('pointerup', () => dragging = false);
    // little intro wiggle when it first appears
    if (!reduce) {
      const io = new IntersectionObserver((en) => {
        if (en[0].isIntersecting) {
          io.disconnect();
          let t = 0; const start = performance.now();
          const tick = (now) => {
            t = (now - start) / 1400;
            if (t >= 1 || dragging) { if (!dragging) { set(50); range.value = 50; } return; }
            const v = 50 + Math.sin(t * Math.PI * 2) * 18 * (1 - t);
            set(v); range.value = v;
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      }, { threshold: 0.6 });
      io.observe(cmp);
    }
  }

  // Lightbox
  const lb = $('#lightbox'), lbImg = $('#lbImg');
  const pics = $$('.gallery__item img');
  let idx = 0;
  const show = i => {
    idx = (i + pics.length) % pics.length;
    lbImg.src = pics[idx].src; lbImg.alt = pics[idx].alt;
  };
  const open = i => { show(i); lb.classList.add('lightbox--open'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; };
  const close = () => { lb.classList.remove('lightbox--open'); lb.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
  $$('.gallery__item').forEach((b, i) => b.addEventListener('click', () => open(i)));
  $('#lbClose').addEventListener('click', close);
  $('#lbPrev').addEventListener('click', () => show(idx - 1));
  $('#lbNext').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('lightbox--open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
  // swipe in lightbox
  let sx = 0;
  lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
})();
