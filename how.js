(() => {
  const d = document;
  const flat = location.search.includes('flat');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const vh = () => innerHeight;

  // Progress through a pinned section: 0 when it reaches the top, 1 when its end leaves
  const pinned = el => {
    const r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - vh()));
  };

  // 01 · Night rail
  const rail = d.querySelector('[data-rail]');
  const railItems = [...rail.querySelectorAll('.rail li')];
  const railTick = () => {
    const ol = rail.querySelector('.rail');
    const r = ol.getBoundingClientRect();
    const mobile = innerWidth <= 760;
    let p;
    if (flat) p = 1;
    else if (mobile) p = clamp((vh() * .7 - r.top) / r.height);
    else p = clamp((vh() * .95 - r.top) / (r.height + vh() * .25));
    railItems.forEach((li, i) => {
      const f = clamp(p * railItems.length - i);
      li.style.setProperty('--f', f.toFixed(3));
      li.classList.toggle('is-on', p * railItems.length > i);
    });
  };

  // 02 · Pinned story
  const story = d.querySelector('[data-story]');
  const sImgs = story.querySelectorAll('.h2s__media img');
  const sItems = story.querySelectorAll('.h2s__list li');
  const sNum = story.querySelector('[data-snum]');
  let sCur = 0;
  const storyTick = () => {
    const i = Math.min(4, Math.floor(pinned(story) * 5));
    if (i === sCur) return; sCur = i;
    sImgs.forEach((x, k) => x.classList.toggle('is-on', k === i));
    sItems.forEach((x, k) => x.classList.toggle('is-on', k === i));
    sNum.textContent = String(i + 1).padStart(2, '0');
  };

  // 03 · Off your plate
  const plate = d.querySelector('[data-plate]');
  const pItems = plate.querySelectorAll('.plate li');
  const pEnd = plate.querySelector('[data-plate-end]');
  const plateTick = () => {
    const p = flat ? 1 : pinned(plate);
    const n = Math.floor(p * (pItems.length + 1.4));
    pItems.forEach((li, k) => li.classList.toggle('is-moved', k < n));
    pEnd.classList.toggle('is-on', n >= pItems.length);
  };

  // 04 · The spine
  const spine = d.querySelector('[data-spine] .spine');
  const moments = spine.querySelectorAll('.mo');
  const spineTick = () => {
    const r = spine.getBoundingClientRect();
    const line = vh() * .6;
    spine.style.setProperty('--f', flat ? 1 : clamp((line - r.top) / r.height).toFixed(4));
    moments.forEach(m => {
      const dot = m.querySelector('.mo__dot').getBoundingClientRect();
      m.classList.toggle('is-on', flat || dot.top < line);
    });
  };

  // Switcher
  const links = [...d.querySelectorAll('.switch a')];
  const tags = links.map(a => d.querySelector(a.getAttribute('href')));
  const markLink = () => {
    let k = 0;
    tags.forEach((t, i) => { if (t.getBoundingClientRect().top < vh() * .4) k = i; });
    links.forEach((a, i) => a.classList.toggle('is-on', i === k));
  };

  const all = () => { railTick(); storyTick(); plateTick(); spineTick(); markLink(); };
  addEventListener('scroll', all, { passive: true });
  addEventListener('resize', all);
  all();
})();
