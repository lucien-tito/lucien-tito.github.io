(() => {
  document.querySelectorAll('[data-loop]').forEach((t) => { t.insertAdjacentHTML('beforeend', t.innerHTML); [...t.children].slice(t.children.length / 2).forEach((c) => c.setAttribute('aria-hidden', 'true')); });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* titre lettre par lettre */
  const h1 = $('h1.split');
  if (h1) {
    let i = 0;
    const wrapNode = (node) => {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((word) => {
        if (!word.trim()) { frag.append(word); return; }
        const w = document.createElement('span'); w.className = 'w';
        [...word].forEach((c) => {
          const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
          s.style.transitionDelay = (0.15 + i++ * 0.045) + 's'; w.append(s);
        });
        frag.append(w);
      });
      return frag;
    };
    [...h1.childNodes].forEach((n) => {
      if (n.nodeType === 3) n.replaceWith(wrapNode(n));
      else { const t = n.textContent; n.textContent = ''; n.append(wrapNode({ textContent: t })); }
    });
    requestAnimationFrame(() => setTimeout(() => { h1.classList.add('in'); $('.hero').classList.add('in'); }, 80));
  }

  /* apparitions au défilement */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .story, .stack').forEach((el, k) => {
    if (el.classList.contains('reveal')) el.style.transitionDelay = ((k % 4) * 0.08) + 's';
    io.observe(el);
  });

  /* compteurs */
  const cio = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to; cio.unobserve(el);
    if (reduce || to < 3) { el.textContent = to; return; }
    const t0 = performance.now(), d = 1400;
    const step = (t) => { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    el.textContent = 0; requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$('.count').forEach((c) => cio.observe(c));

  /* barre de progression, nav, parallaxe */
  const bar = $('.progress'), nav = $('#top'), par = $$('[data-parallax]');
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle('solid', y > innerHeight * 0.75);
    if (!reduce && y < innerHeight * 1.2) par.forEach((p) => { p.style.transform = `translateY(${y * +p.dataset.parallax}px)`; });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* menu mobile */
  const burger = $('.burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', open);
  });
  $$('.links a').forEach((a) => a.addEventListener('click', () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }));

  /* cartes : inclinaison et halo */
  if (!reduce && matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach((c) => {
      c.addEventListener('mousemove', (e) => {
        const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
        c.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 6}deg) translateY(-4px)`;
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });
  }

  /* filtres de la galerie */
  const items = $$('.gallery .g');
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    $$('.filters button').forEach((x) => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    items.forEach((g) => g.classList.toggle('hide', f !== 'tout' && g.dataset.cat !== f));
  }));

  /* visionneuse */
  const lb = $('.lightbox'), lbImg = $('img', lb), lbCap = $('figcaption', lb);
  let list = [], idx = 0;
  const show = (i) => { idx = (i + list.length) % list.length; const g = list[idx]; const im = $('img', g);
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lbCap.innerHTML = $('figcaption', g)?.innerHTML || ''; };
  const open = (g) => { list = $$('.g').filter((x) => !x.classList.contains('hide')); show(list.indexOf(g)); lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); };
  const close = () => { lb.hidden = true; document.body.style.overflow = ''; };
  $$('.g').forEach((g) => { g.tabIndex = 0; g.addEventListener('click', () => open(g)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter') open(g); }); });
  $('.lb-close', lb).addEventListener('click', close);
  $('.lb-prev', lb).addEventListener('click', () => show(idx - 1));
  $('.lb-next', lb).addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  addEventListener('keydown', (e) => { if (lb.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
})();
