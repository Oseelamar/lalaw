(() => {
  const d = document;
  const flat = location.search.includes('flat');
  // Real Google reviews from thelalawfirm.com (quoted as written; "…" marks a cut)
  const R = [
    { n: 'Cal Bal', c: 'Car accident client', p: 'Immediately took control.',
      q: 'After the car accident, I was overwhelmed about the damages and the long process for the insurance company dragging their feet and giving me a lowball settlement. But the L.A. Law Firm took a step up and immediately took control. They got my car into the shop, handled all the headache from the back and forth with the adjusters, and fought to secure a great settlement.' ,
      s: 'They got my car into the shop, handled all the headache from the back and forth with the adjusters, and fought to secure a great settlement.' },
    { n: 'Greis Garcia', c: 'Car accident client', p: 'So much stress was lifted off my shoulders.',
      q: 'A few months ago, I was involved in a stressful accident that wrecked my car. Thanks to Luis Avila so much stress was lifted off my shoulders and my car was returned to me in no time. They not only helped me navigate through the legal side of the accident but as well as issues surrounding my damaged car.',
      s: 'Thanks to Luis Avila so much stress was lifted off my shoulders and my car was returned to me in no time.' },
    { n: 'The Geralds', c: 'Car accident clients', p: 'Kept me informed throughout the entire process.',
      q: 'I had a great experience working with this law firm after my car accident. They were professional, supportive, and kept me informed throughout the entire process. They took the time to listen to my concerns, answered all my questions, and worked hard to make sure I received the outcome I deserved.',
      s: 'They took the time to listen to my concerns, answered all my questions, and worked hard to make sure I received the outcome I deserved.' },
    { n: 'Gavin Tapia', c: 'Client', p: 'Absolute professionalism.',
      q: 'I cannot thank them enough for their incredible help! After a complicated dispute where my car was wrongfully withheld, I felt completely stuck. Their team stepped in right away, handled the lawsuit with absolute professionalism, and successfully got my car back in no time.',
      s: 'Their team stepped in right away, handled the lawsuit with absolute professionalism, and successfully got my car back in no time.' },
    { n: 'Itamar Azulay', c: 'Auto accident client', p: 'A fantastic settlement.',
      q: 'Best personal injury lawyers out there, Eden and the squad got me a fantastic settlement on my auto accident case.',
      s: 'Best personal injury lawyers out there, Eden and the squad got me a fantastic settlement on my auto accident case.' }
  ];
  const who = r => `<div class="who"><span class="who__av">${r.n[0]}</span><div><b>${r.n}</b><span>${r.c}</span></div><svg class="gicon" viewBox="0 0 48 48" aria-hidden="true"><use href="#g"/></svg></div>`;
  const pad = i => String(i + 1).padStart(2, '0');

  // 01 · RTM cards
  const gc = d.querySelector('[data-gcards]');
  gc.innerHTML = R.map(r => `<article class="gcard">${who(r)}<p class="stars">★★★★★</p><p class="gcard__q">${r.q}</p></article>`).join('');
  const step1 = dir => gc.scrollBy({ left: dir * (gc.firstElementChild.getBoundingClientRect().width + 16), behavior: 'smooth' });
  d.querySelector('[data-prev1]').onclick = () => step1(-1);
  d.querySelector('[data-next1]').onclick = () => step1(1);

  // 02 · Rating + quote: stars fill, quote rises line by line, names as tabs
  const s2 = d.querySelector('[data-rv2]');
  const q2 = s2.querySelector('[data-q2]');
  const tabs = s2.querySelector('[data-tabs2]');
  tabs.innerHTML = R.map((r, i) => `<button type="button"><b>${r.n}</b><span>${r.c}</span></button>`).join('');
  const setQuote = i => {
    q2.classList.remove('is-in');
    // break the quote into display lines of ~7 words so each line can rise on its own
    const words = ('“' + R[i].s + '”').split(' ');
    const per = innerWidth < 820 ? 4 : 7, lines = [];
    for (let k = 0; k < words.length; k += per) lines.push(words.slice(k, k + per).join(' '));
    q2.innerHTML = lines.map((l, k) => `<span class="ln"><span style="transition-delay:${k * .07}s">${l}</span></span>`).join('');
    tabs.querySelectorAll('button').forEach((b, k) => b.classList.toggle('is-on', k === i));
    requestAnimationFrame(() => requestAnimationFrame(() => q2.classList.add('is-in')));
  };
  tabs.querySelectorAll('button').forEach((b, i) => b.onclick = () => setQuote(i));
  setQuote(0);
  const fillStars = () => s2.querySelectorAll('.rv2__stars i').forEach((st, i) => setTimeout(() => st.classList.add('is-on'), flat ? 0 : 200 + i * 160));
  if (flat) fillStars();
  else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { fillStars(); o.disconnect(); } }), { threshold: .4 }).observe(s2);

  // 03 · Card deck: drag or flick the top card away; it returns to the back
  const deck = d.querySelector('[data-deck]');
  deck.innerHTML = R.map(r => `<article class="dcard"><p class="stars">★★★★★</p><p class="dcard__q">“${r.s}”</p>${who(r)}</article>`).join('');
  let order = [...deck.children], top3 = 0;
  const n3 = d.querySelector('[data-n3]');
  const lay = () => order.forEach((c, k) => { c.style.setProperty('--k', Math.min(k, 3)); c.style.zIndex = 10 - k; });
  lay();
  const advance = dir => {
    const c = order[0];
    c.style.setProperty('--dx', dir > 0 ? '-120%' : '120%');
    c.style.setProperty('--rot', dir > 0 ? '-6deg' : '6deg');
    c.classList.add('is-gone');
    setTimeout(() => {
      c.classList.remove('is-gone', 'is-drag'); c.style.transform = '';
      if (dir > 0) order.push(order.shift()); else order.unshift(order.pop());
      top3 = (top3 + (dir > 0 ? 1 : R.length - 1)) % R.length;
      n3.textContent = pad(top3);
      lay();
    }, 420);
  };
  d.querySelector('[data-next3]').onclick = () => advance(1);
  d.querySelector('[data-prev3]').onclick = () => advance(-1);
  let sx = null, dx = 0;
  deck.addEventListener('pointerdown', e => { if (e.target.closest('.dcard') !== order[0]) return; sx = e.clientX; dx = 0; order[0].classList.add('is-drag'); order[0].setPointerCapture(e.pointerId); });
  deck.addEventListener('pointermove', e => { if (sx === null) return; dx = e.clientX - sx; order[0].style.transform = `translateX(${dx}px) rotate(${dx / 30}deg)`; });
  const end = () => {
    if (sx === null) return; sx = null;
    const c = order[0]; c.classList.remove('is-drag');
    if (Math.abs(dx) > 90) advance(dx < 0 ? 1 : -1); else c.style.transform = '';
  };
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);

  // 04 · Read along: pinned; each review's words fill as you scroll, three reviews in turn
  const s4 = d.querySelector('[data-rv4]');
  const stage = s4.querySelector('[data-stage4]');
  const picks = [R[0], R[1], R[2]];
  stage.innerHTML = picks.map(r => `<div class="rv4__q"><blockquote>${('“' + r.s + '”').split(' ').map(w => `<span class="w">${w}</span>`).join(' ')}</blockquote>${who(r)}</div>`).join('');
  const qs = [...stage.children], ticks = s4.querySelectorAll('.rv4__ticks i');
  const tick4 = () => {
    const r = s4.getBoundingClientRect();
    const p = flat ? .999 : Math.min(.999, Math.max(0, -r.top / (r.height - innerHeight)));
    const seg = p * qs.length, i = Math.floor(seg), local = Math.min(1, (seg - i) / .8);
    qs.forEach((q, k) => {
      q.classList.toggle('is-on', k === i);
      const ws = q.querySelectorAll('.w'), lit = k < i ? ws.length : k > i ? 0 : Math.round(local * ws.length);
      ws.forEach((w, j) => w.classList.toggle('on', j < lit));
      q.classList.toggle('is-done', lit >= ws.length);
    });
    ticks.forEach((t, k) => t.classList.toggle('is-on', k <= i));
  };

  // 05 · In their words: closed grid of phrases; open a tile to read the whole review
  const phr = d.querySelector('[data-phr]');
  phr.innerHTML = `<div class="ph ph--score"><svg class="gicon" style="margin:0 0 auto" viewBox="0 0 48 48" aria-hidden="true"><use href="#g"/></svg><div><b>5.0</b><p class="stars" style="color:var(--gold)">★★★★★</p><p>133 reviews on Google</p></div></div>` +
    R.map(r => `<button type="button" class="ph"><span class="ph__mark">“</span><span class="ph__p">${r.p}</span><span class="ph__full">${r.q}</span><span class="who">${who(r).replace(/^<div class="who">|<\/div>$/g, '').replace('<svg class="gicon"', '<span class="ph__more" aria-hidden="true">+</span><svg class="gicon" style="display:none"')}</span></button>`).join('');
  phr.querySelectorAll('button.ph').forEach(b => b.onclick = () => {
    const open = !b.classList.contains('is-open');
    phr.querySelectorAll('.ph.is-open').forEach(o => o.classList.remove('is-open'));
    b.classList.toggle('is-open', open);
    phr.querySelectorAll('.ph__more').forEach(m => m.textContent = m.closest('.ph').classList.contains('is-open') ? '\u2212' : '+');
  });

  // Switcher
  const links = [...d.querySelectorAll('.switch a')];
  const tags = links.map(a => d.querySelector(a.getAttribute('href')));
  const mark = () => { let k = 0; tags.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .4) k = i; }); links.forEach((a, i) => a.classList.toggle('is-on', i === k)); };
  const all = () => { tick4(); mark(); };
  addEventListener('scroll', all, { passive: true }); addEventListener('resize', all); all();
})();
