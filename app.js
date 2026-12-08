(() => {
  const d = document, root = d.documentElement;
  const flat = location.search.includes('flat');
  root.classList.add('js');
  if (flat) root.classList.add('flat');

  // Header reveal: every word sits in its own mask and rises from below; words on the same visual line
  // rise together and each line follows the one above. Works however the heading wraps.
  const wrapWords = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = d.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
          const w = d.createElement('span'); w.className = 'w';
          const i = d.createElement('span'); i.className = 'wi'; i.textContent = part;
          w.appendChild(i); frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') wrapWords(n);
    });
  };
  const heads = [...d.querySelectorAll('.split')];
  heads.forEach(h => { wrapWords(h); h.classList.add('is-split'); });
  const lineUp = () => heads.forEach(h => {
    const ws = [...h.querySelectorAll('.w')];
    let line = -1, lastTop = null, inLine = 0;
    ws.forEach(w => {
      const t = Math.round(w.offsetTop);
      if (lastTop === null || Math.abs(t - lastTop) > 4) { line++; lastTop = t; inLine = 0; }
      w.style.setProperty('--l', line); w.style.setProperty('--x', inLine++);
    });
  });
  lineUp();
  let lw = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; lineUp(); } });

  // Reveal on scroll: headers, eyebrow labels, body copy, staggered groups, clipped photos, counters
  const show = el => {
    el.classList.add('is-in');
    if (el.hasAttribute('data-stagger')) [...el.children].forEach((c, i) => c.style.setProperty('--n', i));
    el.querySelectorAll?.('[data-num]').forEach(countUp);
    if (el.hasAttribute('data-num')) countUp(el);
  };
  const targets = d.querySelectorAll('.rise, .rv, .split, .label, [data-stagger], [data-clip], [data-num]');
  if (flat || !('IntersectionObserver' in window)) targets.forEach(show);
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -12% 0px' });
    targets.forEach(t => io.observe(t));
  }

  // Counters: figures count up from zero the first time they come into view
  function countUp(el) {
    if (el.dataset.done) return; el.dataset.done = 1;
    const tn = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent));
    if (!tn) return;
    const m = tn.textContent.match(/^(\D*)([\d.,]+)(.*)$/); if (!m) return;
    const [, pre, num, post] = m, dec = (num.split('.')[1] || '').length, to = parseFloat(num.replace(/,/g, ''));
    if (flat) return;
    const t0 = performance.now(), dur = +(el.dataset.dur || 1600);
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), v = to * (1 - Math.pow(1 - t, 4));
      tn.textContent = pre + v.toFixed(dec) + post;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  d.querySelectorAll('.res__fig, .res__sm, .proof b, .atty__facts dt').forEach(el => {
    if (/\d/.test(el.textContent) && !/24\/7|1986/.test(el.textContent)) el.setAttribute('data-num', '');
  });
  d.querySelectorAll('[data-num]').forEach(el => { if (!flat && 'IntersectionObserver' in window) {
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { countUp(el); o.disconnect(); } }), { threshold: .6 }).observe(el);
  } });

  // Tile grids (Recognised by, As seen on): contents rise in when the grid comes into view
  d.querySelectorAll('[data-reveal]').forEach(g => {
    if (flat || !('IntersectionObserver' in window)) { g.classList.add('is-in'); return; }
    new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { g.classList.add('is-in'); o.disconnect(); } }), { threshold: .25 }).observe(g);
  });

  // Hero: the photo opens from the centre, on the firm's sign
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-ready')));

  // Nav
  const nav = d.querySelector('[data-nav]');
  const burger = d.querySelector('[data-burger]');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', open);
  });
  // Mobile menu groups: one open at a time
  const mdds = [...d.querySelectorAll('[data-mdd]')];
  mdds.forEach(m => m.querySelector('.mdd__btn').addEventListener('click', () => {
    const o = !m.classList.contains('is-open');
    mdds.forEach(x => { x.classList.toggle('is-open', x === m && o); x.querySelector('.mdd__btn').setAttribute('aria-expanded', x === m && o); });
  }));
  burger.addEventListener('click', () => d.documentElement.classList.toggle('menu-open', nav.classList.contains('is-open')));
  d.querySelectorAll('.mnav a').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); d.documentElement.classList.remove('menu-open');
  }));

  // Nav dropdowns: open on hover (CSS) or click/keyboard; Esc or a click outside closes
  const dds = [...d.querySelectorAll('[data-dd]')];
  const shut = except => dds.forEach(dd => { if (dd !== except) { dd.classList.remove('is-open'); dd.querySelector('.dd__btn').setAttribute('aria-expanded', 'false'); } });
  dds.forEach(dd => {
    const b = dd.querySelector('.dd__btn');
    b.addEventListener('click', e => { e.stopPropagation(); const o = dd.classList.toggle('is-open'); b.setAttribute('aria-expanded', o); shut(dd); });
    dd.addEventListener('mouseleave', () => { dd.classList.remove('is-open'); b.setAttribute('aria-expanded', 'false'); });
  });
  d.addEventListener('click', e => { if (!e.target.closest('[data-dd]')) shut(); });
  d.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = dds.find(x => x.classList.contains('is-open')); shut(); if (o) o.querySelector('.dd__btn').focus(); } });

  // EN / ES: the knob slides to ES, then the Spanish site opens
  d.querySelectorAll('.lang').forEach(l => {
    const en = l.querySelector('[lang=en]'), es = l.querySelector('[data-es]');
    en.addEventListener('click', e => e.preventDefault());
    es.addEventListener('click', e => {
      e.preventDefault(); l.classList.add('is-es'); en.classList.remove('is-on'); es.classList.add('is-on');
      setTimeout(() => { location.href = es.href; }, 420);
    });
    // coming back from the Spanish site: the switch sits on EN again
    addEventListener('pageshow', () => { l.classList.remove('is-es'); es.classList.remove('is-on'); en.classList.add('is-on'); });
  });

  // Cases: notched photo cards in a swipe row; the arrows move one card at a time
  const track = d.querySelector('[data-track]');
  if (track) {
  const move = dir => {
    const w = track.querySelector('.card').getBoundingClientRect().width + 16;
    track.scrollBy({ left: dir * w, behavior: 'smooth' });
  };
  d.querySelector('[data-cprev]').addEventListener('click', () => move(-1));
  d.querySelector('[data-cnext]').addEventListener('click', () => move(1));
  }

  // How it works (RTM): one line joins the markers and fills as you scroll; a marker lights when the line reaches it
  const vsteps = [...d.querySelectorAll('[data-vsteps] .vs')];
  const tick = () => {
    const line = innerHeight * .58;
    vsteps.forEach((st, i) => {
      const r = st.getBoundingClientRect();
      const mk = st.querySelector('.vs__n').getBoundingClientRect();
      const c = mk.top + mk.height / 2;
      st.classList.toggle('is-on', flat || i === 0 || line >= c);
      const f = flat ? 1 : Math.min(1, Math.max(0, (line - c) / r.height));
      const fill = st.querySelector('.vs__line b');
      if (fill) fill.style.transform = 'scaleY(' + f.toFixed(3) + ')';
    });
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();

  // Reviews: a deck of cards. All stack motion runs on the Web Animations API (not CSS transitions),
  // so it plays the same in Safari and Chrome, after a drag as well as after an arrow press.
  const deck = d.querySelector('[data-deck]');
  if (deck) {
  let order = [...deck.children], topI = 0, busy = false;
  const n3 = d.querySelector('[data-n3]');
  const T = c => getComputedStyle(c).transform;
  const lay = () => order.forEach((c, k) => {
    c.style.setProperty('--k', Math.min(k, 3)); c.style.zIndex = 10 - k; c.classList.toggle('is-back', k > 0);
  });
  lay();
  const EASE = 'cubic-bezier(.2,.9,.25,1)';

  // A real deck: the top card flies off while every card behind steps up a place at the same moment
  const advance = (dir, side = 1) => {
    if (busy) return; busy = true;
    const before = new Map(order.map(c => [c, T(c)]));
    const mover = dir > 0 ? order[0] : order[order.length - 1];
    mover.style.transform = '';                       // drop any drag offset (its position is in "before")
    if (dir > 0) order.push(order.shift()); else order.unshift(order.pop());
    lay();
    order.forEach(c => {                               // the rest of the stack glides to its new place
      if (c === mover) return;
      const to = T(c); if (before.get(c) !== to) c.animate([{ transform: before.get(c) }, { transform: to }], { duration: 640, easing: EASE });
    });
    if (dir > 0) {
      const out = `translateX(${side > 0 ? 125 : -125}%) rotate(${side > 0 ? 7 : -7}deg)`;
      mover.style.zIndex = 30; mover.classList.remove('is-back');
      const fly = mover.animate([{ transform: before.get(mover), opacity: 1 }, { transform: out, opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.4,0,.2,1)' });
      fly.onfinish = () => {
        lay();                                         // tucked in at the back, then faded in there
        mover.animate([{ opacity: 0 }, { opacity: getComputedStyle(mover).opacity }], { duration: 420 });
        busy = false;
      };
      topI = (topI + 1) % order.length;
    } else {
      const from = `translateX(125%) rotate(7deg)`;
      mover.style.zIndex = 30;
      const back = mover.animate([{ transform: from, opacity: 0 }, { transform: T(mover), opacity: 1 }], { duration: 600, easing: EASE });
      back.onfinish = () => { lay(); busy = false; };
      topI = (topI + order.length - 1) % order.length;
    }
    n3.textContent = String(topI + 1).padStart(2, '0');
  };

  // Entrance: as soon as the deck comes on screen the cards are dealt onto the stack, one after another
  const deal = () => {
    order.forEach((c, k) => { c.style.transitionDelay = Math.max(0, 3 - Math.min(k, 3)) * .09 + 's'; });
    deck.classList.add('is-in');
    setTimeout(() => { order.forEach(c => { c.style.transitionDelay = ''; }); deck.classList.add('is-dealt'); }, 1300);
  };
  if (flat || !('IntersectionObserver' in window)) deck.classList.add('is-in', 'is-dealt');
  else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { deal(); o.disconnect(); } }), { threshold: .12 }).observe(deck);

  d.querySelector('[data-next3]').addEventListener('click', () => advance(1, 1));
  d.querySelector('[data-prev3]').addEventListener('click', () => advance(-1));
  let sx = null, dx = 0;
  deck.addEventListener('pointerdown', e => {
    if (busy || e.target.closest('.dcard') !== order[0]) return;
    sx = e.clientX; dx = 0; order[0].setPointerCapture(e.pointerId);
  });
  deck.addEventListener('pointermove', e => {
    if (sx === null) return; dx = e.clientX - sx;
    order[0].style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`;
  });
  const endDrag = () => {
    if (sx === null) return; sx = null;
    const c = order[0];
    if (Math.abs(dx) > 90) { advance(1, dx < 0 ? -1 : 1); return; }
    const from = T(c); c.style.transform = '';           // not far enough: spring back
    c.animate([{ transform: from }, { transform: T(c) }], { duration: 420, easing: EASE });
  };
  deck.addEventListener('pointerup', endDrag); deck.addEventListener('pointercancel', endDrag);
  }

  // FAQ: one open at a time, the answer slides
  const acc = d.querySelector('[data-acc]');
  if (acc) {
  const ease = 'cubic-bezier(.22,.8,.2,1)';
  const setOpen = (item, open) => {
    const a = item.querySelector('.acc__a');
    const from = a.offsetHeight;
    item.classList.toggle('is-open', open);
    item.querySelector('.acc__q').setAttribute('aria-expanded', open);
    const to = open ? a.scrollHeight : 0;
    a.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 520, easing: ease });
  };
  acc.querySelectorAll('.acc__i').forEach(item => {
    item.querySelector('.acc__q').addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      acc.querySelectorAll('.acc__i.is-open').forEach(o => o !== item && setOpen(o, false));
      setOpen(item, open);
    });
  });
  }
})();

/* Free case review form -> Web3Forms (emails the firm) */
document.querySelectorAll('form[data-w3f]').forEach(f => {
  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (f.classList.contains('is-sending')) return;
    const btn = f.querySelector('button[type=submit]'), label = btn.innerHTML;
    const data = Object.fromEntries(new FormData(f));
    data.page = document.title + ' (' + location.href.split('?')[0] + ')';
    if (!data.text_consent) data.text_consent = 'No';
    f.classList.remove('is-err'); f.classList.add('is-sending');
    btn.innerHTML = 'Sending…';
    try {
      const r = await fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      const j = await r.json();
      if (!j.success) throw new Error(j.message);
      f.style.minHeight = f.offsetHeight + 'px';   // keep the frame the same size
      f.classList.add('is-sent'); f.reset();
      f.querySelector('.form__done').focus({ preventScroll: true });
    } catch (err) {
      f.classList.add('is-err');
    } finally {
      f.classList.remove('is-sending'); btn.innerHTML = label;
    }
  });
  f.querySelector('.form__again').addEventListener('click', () => {
    f.classList.remove('is-sent', 'is-err'); f.style.minHeight = '';
    f.querySelector('input[name=name]').focus();
  });
});
