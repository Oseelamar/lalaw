(() => {
  const d = document;
  const flat = location.search.includes('flat');
  const ease = t => 1 - Math.pow(1 - t, 4);
  const full = v => '$' + Math.round(v).toLocaleString('en-US');
  const short = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(1) + 'M' : '$' + Math.round(v / 1e3) + 'K';
  const fmt = (el, v) => (el.dataset.fmt === 'short' ? short(v) : full(v));

  // Count a number up (or between two values) with a long, soft ease-out
  const run = (el, from, to, dur) => {
    if (flat) { el.textContent = fmt(el, to); return; }
    const t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(el, from + (to - from) * ease(t));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // 01 · Odometer reels: each digit is a column that spins down to its value
  d.querySelectorAll('[data-reel]').forEach(el => {
    el.innerHTML = [...el.dataset.reel].map(ch => {
      if (!/\d/.test(ch)) return `<span class="reel-sep">${ch}</span>`;
      const nums = Array.from({ length: 20 }, (_, k) => `<span>${k % 10}</span>`).join('');
      return `<span class="reel" data-d="${ch}"><span class="reel__col">${nums}</span></span>`;
    }).join('');
  });
  const spin = root => root.querySelectorAll('[data-reel]').forEach((num, n) => {
    num.querySelectorAll('.reel').forEach((r, i) => {
      const col = r.firstElementChild;
      col.style.transitionDelay = (flat ? 0 : n * 0.12 + i * 0.06) + 's';
      col.style.transform = `translateY(-${10 + +r.dataset.d}em)`;
    });
  });

  // Start each section's motion when it comes into view
  const start = sec => {
    sec.classList.add('is-in');
    spin(sec);
    sec.querySelectorAll('[data-count]').forEach((el, i) => {
      setTimeout(() => run(el, 0, +el.dataset.count, +(el.dataset.dur || 1700)), flat ? 0 : i * 120);
    });
  };
  const secs = d.querySelectorAll('[data-watch]');
  if (flat) secs.forEach(start);
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { start(e.target); io.unobserve(e.target); }
    }), { threshold: .3 });
    secs.forEach(s => io.observe(s));
  }

  // 05 · Case by case: pinned; each case takes the stage and the figure counts from the last one
  const CASES = [[2200000, 'UPS truck accident'], [1200000, 'T-bone auto accident'], [900000, 'Commercial truck accident'], [525000, 'Lyft passenger crash'], [505000, 'Underinsured motorist claim']];
  const pin = d.querySelector('[data-pin]');
  const pf = pin.querySelector('[data-pfig]'), pc = pin.querySelector('[data-pcase]'), pn = pin.querySelector('[data-pn]');
  const imgs = pin.querySelectorAll('.r5__photo img'), ticks = pin.querySelectorAll('.r5__ticks i');
  let cur = 0, shown = CASES[0][0];
  const pinTick = () => {
    const r = pin.getBoundingClientRect();
    const p = Math.min(.999, Math.max(0, -r.top / (r.height - innerHeight)));
    const i = Math.floor(p * CASES.length);
    if (i === cur) return;
    cur = i;
    run(pf, shown, CASES[i][0], 900); shown = CASES[i][0];
    pc.textContent = CASES[i][1];
    pn.textContent = String(i + 1).padStart(2, '0') + ' / 05';
    imgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
    ticks.forEach((x, k) => x.classList.toggle('is-on', k <= i));
  };

  // Switcher
  const links = [...d.querySelectorAll('.switch a')];
  const tags = links.map(a => d.querySelector(a.getAttribute('href')));
  const mark = () => {
    let k = 0;
    tags.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .4) k = i; });
    links.forEach((a, i) => a.classList.toggle('is-on', i === k));
  };

  const all = () => { pinTick(); mark(); };
  addEventListener('scroll', all, { passive: true });
  addEventListener('resize', all);
  all();
})();
