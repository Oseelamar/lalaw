(() => {
  const d = document;
  const BADGES = [
    { img: 'img/Best-Law-Firms-Standard-Badge-1-Web.png', aw: 'Best Law Firms 2026', by: 'Best Lawyers', word: '2026', cap: 'Best Law Firms' },
    { img: 'img/justia-lawyer-rating-logo-4.png', aw: '10.0 lawyer rating', by: 'Justia', word: '10.0', cap: 'Justia rating' },
    { img: 'img/mdaf.png', aw: 'Million Dollar Advocates', by: 'Forum member', word: '$1M+', cap: 'Million Dollar Advocates' },
    { img: 'img/top100.png', aw: 'Top 100 Trial Lawyers', by: 'The National Trial Lawyers', word: 'Top 100', cap: 'National Trial Lawyers' },
    { img: 'img/tbls.png', aw: 'Board certified', by: 'Texas Board of Legal Specialization', word: 'Certified', cap: 'Board certified' }
  ];
  const TV = [
    { img: 'img/image-25.png', n: 'Univision' }, { img: 'img/image-25-1.png', n: 'ABC' }, { img: 'img/image-25-2.png', n: 'CNBC' },
    { img: 'img/image-25-3.png', n: 'Fox News' }, { img: 'img/image-25-4.png', n: 'KTLA' }
  ];
  const bi = b => 'badge b' + BADGES.indexOf(b);
  const badgeCell = {
    caption: b => `<div class="cell"><img class="${bi(b)}" src="${b.img}" alt="${b.aw}, ${b.by}" loading="lazy"><span class="cap">${b.cap}</span></div>`,
    card: b => `<div class="cell"><img class="${bi(b)}" src="${b.img}" alt="" loading="lazy"><p class="aw">${b.aw}</p><span class="cap">${b.by}</span></div>`,
    word: b => `<div class="cell"><img class="${bi(b)}" src="${b.img}" alt="" loading="lazy"><p class="big">${b.word}</p><span class="cap">${b.aw} · ${b.by}</span></div>`,
    plaque: b => `<div class="cell"><span class="plaque"><img class="${bi(b)}" src="${b.img}" alt="${b.aw}, ${b.by}" loading="lazy"></span><span class="cap">${b.cap}</span></div>`
  };
  d.querySelectorAll('[data-badges]').forEach(g => g.insertAdjacentHTML('beforeend', BADGES.map(badgeCell[g.dataset.badges]).join('')));

  const tvCell = {
    plain: t => `<div class="cell"><img class="tv" src="${t.img}" alt="${t.n}" loading="lazy"></div>`,
    named: t => `<div class="cell"><img class="tv" src="${t.img}" alt="" loading="lazy"><span class="cap">${t.n}</span></div>`,
    white: t => `<div class="cell"><img class="tv" src="${t.img}" alt="${t.n}" loading="lazy"></div>`,
    big: t => `<div class="cell"><img class="tv" src="${t.img}" alt="${t.n}" loading="lazy"></div>`
  };
  d.querySelectorAll('[data-tv]').forEach(g => {
    if (g.dataset.tv === 'inline') {
      const chip = t => `<span class="chipv"><img src="${t.img}" alt="${t.n}"></span>`;
      g.innerHTML = `As seen on ${chip(TV[0])}, ${chip(TV[1])}, ${chip(TV[2])}, ${chip(TV[3])} and ${chip(TV[4])}.`;
    } else g.insertAdjacentHTML('beforeend', TV.map(tvCell[g.dataset.tv]).join(''));
  });

  const links = [...d.querySelectorAll('.switch a')];
  const tags = links.map(a => d.querySelector(a.getAttribute('href')));
  const mark = () => { let k = 0; tags.forEach((t, i) => { if (t.getBoundingClientRect().top < innerHeight * .4) k = i; }); links.forEach((a, i) => a.classList.toggle('is-on', i === k)); };
  addEventListener('scroll', mark, { passive: true }); mark();
})();
