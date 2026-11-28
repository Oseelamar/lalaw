(() => {
  const d = document;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const STEPS = [
    ['The first call', 'You call. We listen.', 'A free case review today, by phone, online or in person. In English or Spanish, any hour of the day.'],
    ['The first days', 'Your car, sorted.', 'We get your car into the shop and you into a rental, without the back-and-forth.'],
    ['Through treatment', 'Care, arranged.', "We line up doctors, treatment and transport, so your recovery doesn't wait on the case."],
    ['While we build the case', 'Insurers, handled.', "We pull the police report from LAPD, the Sheriff or CHP, and take every adjuster's call."],
    ['The finish', 'You get paid.', 'We negotiate hard, and go to trial when we have to. No fee unless we win.']
  ];
  const n = i => String(i + 1).padStart(2, '0');

  // Render
  d.querySelectorAll('[data-steps]').forEach(ol => {
    ol.innerHTML = STEPS.map((s, i) => `<li class="vs"><span class="vs__n">${n(i)}</span><div><h3>${s[1]}</h3><p>${s[2]}</p></div></li>`).join('');
  });
  d.querySelector('[data-hsteps]').innerHTML = STEPS.map((s, i) =>
    `<li class="hs"><div class="hs__bar"><span class="vs__n">${n(i)}</span></div><h3>${s[1]}</h3><p>${s[2]}</p></li>`).join('');
  d.querySelector('[data-csteps]').innerHTML = STEPS.map((s, i) =>
    `<li class="cs"><div class="cs__t"><span class="cs__w">${s[0]}</span><h3>${s[1]}</h3><p>${s[2]}</p></div><span class="vs__n">${n(i)}</span></li>`).join('');

  const vh = () => innerHeight;
  const LINE = () => vh() * .58; // the point on screen the progress follows (as on RTM)

  // RTM vertical lists (01, 02, 05)
  const lists = [...d.querySelectorAll('[data-steps]')].map(ol => ({
    ol, items: [...ol.querySelectorAll('.vs')],
    photos: ol.hasAttribute('data-photo-steps') ? ol.closest('section').querySelectorAll('[data-photos] img') : null,
    photoN: ol.closest('section').querySelector('[data-photo-n]'),
    dial: ol.hasAttribute('data-dial-steps') ? ol.closest('section').querySelector('[data-dial]') : null,
    cur: -1
  }));
  const vTick = () => {
    const line = LINE();
    lists.forEach(L => {
      let active = 0;
      L.items.forEach((st, i) => {
        const r = st.getBoundingClientRect();
        const mk = st.querySelector('.vs__n').getBoundingClientRect();
        const c = mk.top + mk.height / 2;
        const on = line >= c;
        st.classList.toggle('is-on', on || i === 0);
        st.style.setProperty('--f', clamp((line - c) / r.height).toFixed(3));
        if (on) active = i;
      });
      if (active === L.cur) return; L.cur = active;
      if (L.photos) { L.photos.forEach((p, k) => p.classList.toggle('is-on', k === active)); L.photoN.textContent = n(active); }
      if (L.dial) L.dial.style.setProperty('--p', active);
    });
  };

  // 03 Across: pinned, the line runs left to right
  const ac = d.querySelector('[data-across]');
  const hs = [...ac.querySelectorAll('.hs')];
  const acTick = () => {
    if (innerWidth <= 820) {
      const line = LINE();
      hs.forEach((h, i) => {
        const mk = h.querySelector('.vs__n').getBoundingClientRect();
        const c = mk.top + mk.height / 2;
        h.classList.toggle('is-on', line >= c || i === 0);
        h.style.setProperty('--f', clamp((line - c) / h.getBoundingClientRect().height).toFixed(3));
      });
      return;
    }
    const r = ac.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh())) * (hs.length - 1) * 1.08;
    hs.forEach((h, i) => {
      h.classList.toggle('is-on', p >= i - .02);
      h.style.setProperty('--f', clamp(p - i).toFixed(3));
    });
  };

  // 04 Centre line
  const cl = d.querySelector('[data-csteps]');
  const cs = [...cl.querySelectorAll('.cs')];
  const cTick = () => {
    const line = LINE();
    const r = cl.getBoundingClientRect();
    cl.style.setProperty('--f', clamp((line - r.top - 20) / (r.height - 80)).toFixed(4));
    cs.forEach((c, i) => {
      const mk = c.querySelector('.vs__n').getBoundingClientRect();
      c.classList.toggle('is-on', line >= mk.top + mk.height / 2 || i === 0);
    });
  };

  // Switcher
  const links = [...d.querySelectorAll('.switch a')];
  const tags = links.map(a => d.querySelector(a.getAttribute('href')));
  const mark = () => {
    let k = 0;
    tags.forEach((t, i) => { if (t.getBoundingClientRect().top < vh() * .4) k = i; });
    links.forEach((a, i) => a.classList.toggle('is-on', i === k));
  };

  const all = () => { vTick(); acTick(); cTick(); mark(); };
  addEventListener('scroll', all, { passive: true });
  addEventListener('resize', all);
  all();
})();
