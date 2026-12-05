// Car accident page: recover tabs, "On this page" scroll-spy with a reading bar, and the comparative-fault bar.
(() => {
  const d = document, flat = location.search.includes('flat');

  // Tabs: the gold ink glides to the chosen tab; panes share one grid cell so the frame never jumps
  d.querySelectorAll('[data-tabs]').forEach(t => {
    const btns = [...t.querySelectorAll('[role=tab]')], panes = [...t.querySelectorAll('.pane')], ink = t.querySelector('.tabs__ink');
    const cols = () => getComputedStyle(t.querySelector('.tabs__row')).gridTemplateColumns.split(' ').length;
    const go = i => {
      btns.forEach((b, k) => b.setAttribute('aria-selected', k === i));
      panes.forEach((p, k) => p.classList.toggle('is-on', k === i));
      const c = cols(), b = btns[i];
      ink.style.width = b.offsetWidth + 'px';
      ink.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop + b.offsetHeight - ink.offsetTop - 2}px)`;
      t.dataset.i = i; void c;
    };
    btns.forEach((b, i) => b.addEventListener('click', () => go(i)));
    t.addEventListener('keydown', e => {
      const i = +(t.dataset.i || 0);
      if (e.key === 'ArrowRight') { go((i + 1) % btns.length); btns[(i + 1) % btns.length].focus(); }
      if (e.key === 'ArrowLeft') { go((i + btns.length - 1) % btns.length); btns[(i + btns.length - 1) % btns.length].focus(); }
    });
    go(0);
    addEventListener('resize', () => go(+(t.dataset.i || 0)));
  });

  // On this page: the link for the section you're reading lights, and the gold bar fills as you read the guide
  const links = [...d.querySelectorAll('[data-toc] a')];
  const secs = links.map(a => d.querySelector(a.getAttribute('href')));
  const bar = d.querySelector('[data-tocbar]'), body = d.querySelector('.guide__body');
  const toc = d.querySelector('.toc'), ol = d.querySelector('[data-toc]'), home = toc && toc.parentNode;

  // Below 1200px the panel moves to the top of the guide as a sticky strip (it sticks until "Get help" ends)
  const mq = matchMedia('(max-width:1200px)');
  let ink = null, cur = -1, lock = -1, lockT;
  const place = () => {
    if (!toc || !body) return;
    const strip = mq.matches;
    if (strip && toc.parentNode !== body) body.prepend(toc);
    if (!strip && toc.parentNode !== home) home.insertBefore(toc, body);
    toc.classList.toggle('is-strip', strip);
    d.documentElement.classList.toggle('is-stripped', strip);
    if (strip && !ink) { ink = d.createElement('li'); ink.className = 'toc__ink'; ink.setAttribute('aria-hidden', 'true'); ol.appendChild(ink); }
    cur = -1;
  };
  // Gold ink glides under the active item and the strip slides so that item sits in view
  const mark = (i, smooth) => {
    if (!mq.matches || !ink) return;
    const a = links[i];
    ink.style.width = a.offsetWidth + 'px';
    ink.style.transform = `translateX(${a.offsetLeft}px)`;
    const x = a.offsetLeft - (ol.clientWidth - a.offsetWidth) / 2;
    ol.scrollTo({ left: Math.max(0, x), behavior: smooth ? 'smooth' : 'auto' });
  };
  // Tapping an item: light it straight away and hold it while the page glides there
  links.forEach((a, i) => a.addEventListener('click', e => {
    const s = secs[i];
    if (!s) return;
    e.preventDefault();
    const under = mq.matches ? toc.getBoundingClientRect().height + (innerWidth <= 720 ? 64 : 72) : 72;
    scrollTo({ top: scrollY + s.getBoundingClientRect().top - under - 28, behavior: 'smooth' });
    history.replaceState(null, '', a.getAttribute('href'));
    lock = i; clearTimeout(lockT);
    if (mq.matches && cur !== i) { links.forEach((l, k) => l.classList.toggle('is-on', k === i)); mark(i, true); cur = i; }
    lockT = setTimeout(() => { lock = -1; spy(); }, 3000);
  }));
  addEventListener('scrollend', () => { if (lock > -1) { clearTimeout(lockT); lock = -1; spy(); } });

  const spy = () => {
    const y = innerHeight * .3;
    let on = 0;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= y) on = i; });
    if (lock > -1) on = lock;
    links.forEach((a, i) => a.classList.toggle('is-on', i === on));
    if (on !== cur) { mark(on, cur > -1); cur = on; }
    if (bar && body) {
      const r = body.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (y - r.top) / (r.height - innerHeight * .4)));
      bar.style.transform = `scaleY(${p.toFixed(4)})`;
    }
  };
  place();
  mq.addEventListener('change', () => { place(); spy(); });
  addEventListener('scroll', spy, { passive: true });
  addEventListener('resize', () => { cur = -1; spy(); });
  spy();

  // Fault bar: the award loses its 30% share and "you receive" counts down from $100,000 to $70,000
  const fb = d.querySelector('[data-fbar]');
  if (fb) {
    const num = fb.querySelector('[data-fnum]');
    const run = () => {
      fb.classList.add('is-in');
      if (flat) return;
      const to = +num.dataset.fnum, from = +(num.dataset.from || 100000);
      num.textContent = '$' + from.toLocaleString('en-US');
      setTimeout(() => {
        const t0 = performance.now(), dur = 1400;
        const step = now => {
          const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
          num.textContent = '$' + Math.round(from - (from - to) * e).toLocaleString('en-US');
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, 500);
    };
    if (flat || !('IntersectionObserver' in window)) run();
    else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { run(); o.disconnect(); } }), { threshold: .45 }).observe(fb);
  }
})();
