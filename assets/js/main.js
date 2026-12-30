(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const S = window.SITE || { gallery: [], reviews: [], social: [] };

  /* preloader: once per visit */
  const loader = $('#loader');
  const finish = () => { if (loader) loader.classList.add('done'); startReveals(); };
  if (loader && root.classList.contains('loading')) setTimeout(finish, 1350);
  else setTimeout(finish, 0);

  /* split headings into words */
  $$('.words').forEach(el => {
    let i = 0;
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(t => {
          if (!t.trim()) return f.append(t);
          const s = document.createElement('span');
          s.className = 'w'; s.textContent = t; s.style.setProperty('--i', i++);
          f.append(s);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  });

  let started = false;
  function startReveals() {
    if (started) return; started = true;
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      $$('[data-count]', e.target).forEach(count);
    }), { threshold: .12 });
    $$('.r,.words,.mask').forEach(el => {
      const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
      if (el.classList.contains('r')) el.style.transitionDelay = (sib % 3) * 110 + 'ms';
      io.observe(el);
    });
    // clear the stagger delay afterwards so hover stays instant
    document.addEventListener('transitionend', e => { if (e.target.classList.contains('r')) e.target.style.transitionDelay = ''; });
  }

  function count(el) {
    const end = +el.dataset.count, from = +(el.dataset.from || 0);
    if (reduce) return;
    const t0 = performance.now();
    (function f(t) {
      const p = Math.min((t - t0) / 1400, 1);
      el.textContent = Math.round(from + (end - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* nav */
  const header = $('header'), burger = $('.burger'), top = $('#top');
  const onScroll = () => {
    document.body.classList.toggle('scrolled', scrollY > 30);
    top && top.classList.toggle('show', scrollY > 700);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const closeMenu = () => { header.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => burger.setAttribute('aria-expanded', header.classList.toggle('open')));
  $$('.menu a').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => e.key === 'Escape' && closeMenu());
  top && top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  const links = $$('.menu a[href^="#"]');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => spy.observe(s));

  /* page transitions */
  const veil = $('#veil');
  addEventListener('pageshow', () => veil && veil.classList.remove('on'));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || reduce || e.ctrlKey || e.metaKey || e.shiftKey || a.target || !/\.html(#.*)?$/.test(a.getAttribute('href'))) return;
    if (a.pathname === location.pathname) return;
    e.preventDefault(); veil.classList.add('on');
    setTimeout(() => location.href = a.href, 330);
  });

  /* tilt + magnetic buttons */
  if (fine && !reduce) {
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 8 + 'deg');
        c.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 8 + 'deg');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
    });
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--mx', (e.clientX - r.left - r.width / 2) * .15 + 'px');
      });
      b.addEventListener('pointerleave', () => b.style.removeProperty('--mx'));
    });
  }

  /* GSAP: hero entrance + timeline */
  const tl = $('.timeline');
  if (window.gsap && window.ScrollTrigger && !reduce) {
    gsap.registerPlugin(ScrollTrigger);
    if ($('.hero')) {
      const d = root.classList.contains('loading') ? 1.3 : .1;
      gsap.from('.hero .eyebrow', { opacity: 0, y: 14, duration: .7, delay: d });
      gsap.from('.hero h1 .ln', { opacity: 0, y: 40, filter: 'blur(10px)', duration: .9, stagger: .16, delay: d + .15, ease: 'power3.out', clearProps: 'filter,transform' });
      gsap.from('.hero .copy>p:not(.eyebrow),.hero .btns .btn,.trust li', { opacity: 0, y: 20, duration: .7, stagger: .08, delay: d + .55, clearProps: 'all' });
    }
    if (tl) {
      const steps = $$('.step', tl);
      ScrollTrigger.create({
        trigger: tl, start: 'top 75%', end: 'bottom 55%', scrub: true,
        onUpdate: s => paint(s.progress, steps)
      });
      paint(0, steps);
    }
  } else if (tl) $$('.step', tl).forEach(s => s.classList.add('active'));
  function paint(p, steps) {
    tl.style.setProperty('--p', p);
    steps.forEach((s, i) => s.classList.toggle('active', p >= i / (steps.length - 1) - .02 && p > 0));
  }

  /* about photo */
  if (S.aboutPhoto && $('#aboutPhoto'))
    $('#aboutPhoto').innerHTML = `<img src="${S.aboutPhoto}" alt="THE PC FIX workshop" loading="lazy">`;

  /* gallery + lightbox */
  const g = $('#gallery');
  if (g) {
    const box = $('#lightbox'), img = $('img', box), cap = $('p', box);
    let list = [], idx = 0;
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const show = i => { idx = (i + list.length) % list.length; img.src = list[idx].src; img.alt = list[idx].title; cap.textContent = list[idx].title + ' · ' + list[idx].category; };
    const render = cat => {
      list = S.gallery.filter(x => cat === 'All' || x.category === cat);
      g.innerHTML = '';
      $('#galleryEmpty').hidden = list.length > 0;
      $('#galleryTopic').textContent = cat === 'All' ? 'repair' : cat;
      $('#galleryAsk').href = 'https://wa.me/919829179799?text=' + encodeURIComponent('Hello THE PC FIX, please share examples of your ' + (cat === 'All' ? 'repair' : cat) + ' work.');
      list.forEach((x, i) => {
        const b = el('button', 'shot'), im = el('img');
        im.src = x.src; im.alt = x.title; im.loading = 'lazy'; b.style.animationDelay = i * 70 + 'ms';
        b.append(im, el('span', '', x.title + ' — View details'));
        b.onclick = () => { show(i); box.showModal(); };
        g.append(b);
      });
    };
    $$('.filters button').forEach(b => b.onclick = () => {
      $$('.filters button').forEach(o => o.setAttribute('aria-pressed', o === b));
      render(b.textContent);
    });
    $('#prev').onclick = () => show(idx - 1);
    $('#next').onclick = () => show(idx + 1);
    $('#close').onclick = () => box.close();
    box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    render('All');
  }

  /* reviews */
  $$('.greview').forEach(a => a.href = S.googleReviewsUrl);
  const rv = $('#reviewList');
  if (rv && S.reviews.length) {
    $('#reviewEmpty').hidden = true;
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    const card = (r, cls) => {
      const c = el('article', 'glass review ' + cls), who = el('div', 'who'), id = el('div');
      id.append(el('h3', '', r.name), el('small', '', 'Google review'));
      who.append(el('span', 'avatar', r.name.charAt(0).toUpperCase()), id);
      c.append(who);
      if (r.rating) { const s = el('div', 'stars', '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating)); s.setAttribute('role', 'img'); s.setAttribute('aria-label', r.rating + ' out of 5'); c.append(s); }
      c.append(el('p', '', r.text + (r.more ? ' …' : '')));
      if (r.more) { const a = el('a', 'full', 'Read full review on Google →'); a.href = S.googleReviewsUrl; a.target = '_blank'; a.rel = 'noopener'; c.append(a); }
      return c;
    };
    // two endless rows moving in opposite directions
    const long = S.reviews.filter(r => r.text.length > 70), short = S.reviews.filter(r => r.text.length <= 70);
    [[long, 'big', 1], [short, 'mini', 2]].forEach(([list, cls, times]) => {
      if (!list.length) return;
      const row = el('div', 'mq'), move = el('div', 'mq-move');
      const set = Array.from({ length: times }, () => list).flat();
      // the set is rendered twice so the loop has no visible seam
      [...set, ...set].forEach((r, i) => {
        const c = card(r, cls);
        if (i >= list.length) { c.classList.add('copy'); c.setAttribute('aria-hidden', 'true'); const a = $('a', c); if (a) a.tabIndex = -1; }
        move.append(c);
      });
      move.style.animationDuration = set.length * (cls === 'big' ? 7 : 4.5) + 's';
      row.append(move); rv.append(row);
    });
    const pause = $('#reviewPause');
    if (pause && !reduce) {
      pause.hidden = false;
      pause.onclick = () => { const off = rv.classList.toggle('stopped'); pause.textContent = off ? '▶ Play' : '❚❚ Pause'; };
    }
  }

  /* floating background parts */
  const bg = $('.ambient');
  if (bg) {
    const ART = {
      cpu: '<rect x="14" y="14" width="36" height="36" rx="6"/><rect x="24" y="24" width="16" height="16" rx="2" class="core"/><path d="M22 14V5M32 14V5M42 14V5M22 59v-9M32 59v-9M42 59v-9M14 22H5M14 32H5M14 42H5M59 22h-9M59 32h-9M59 42h-9"/>',
      ram: '<rect x="4" y="21" width="56" height="21" rx="2"/><path d="M10 26h8v9h-8zM23 26h8v9h-8zM36 26h8v9h-8zM49 26h6v9h-6z" class="core"/><path d="M8 42v5M14 42v5M20 42v5M26 42v5M38 42v5M44 42v5M50 42v5M56 42v5"/>',
      ssd: '<rect x="3" y="23" width="58" height="18" rx="3"/><rect x="12" y="27" width="16" height="10" class="core"/><rect x="33" y="27" width="16" height="10"/><circle cx="56" cy="32" r="2.5"/>',
      fan: '<circle cx="32" cy="32" r="27"/><circle cx="32" cy="32" r="6" class="core"/><path d="M32 26C30 14 36 8 44 9M38 32c12-2 18 4 17 12M32 38c2 12-4 18-12 17M26 32C14 34 8 28 9 20"/>',
      laptop: '<rect x="12" y="14" width="40" height="28" rx="3"/><rect x="17" y="19" width="30" height="18" class="core"/><path d="M4 49h56l-5-7H9z"/>',
      node: '<path d="M4 50h16l24-36h16M20 50h22l8-10"/><circle cx="4" cy="50" r="3" class="core"/><circle cx="60" cy="14" r="3" class="core"/><circle cx="50" cy="40" r="3" class="core"/>'
    };
    const kinds = Object.keys(ART), narrow = innerWidth < 920, n = narrow ? 10 : 22;
    // x positions favour the edges so text stays easy to read
    const xs = [3, 92, 12, 82, 46, 96, 6, 70, 28, 88, 1, 58, 94, 18, 76, 38, 9, 90, 52, 15, 85, 64];
    const items = [];
    for (let i = 0; i < n; i++) {
      const w = document.createElement('span'), size = (narrow ? 30 : 42) + (i * 37) % 48, depth = .08 + (i % 4) * .07;
      w.className = 'fl c' + (i % 3);
      w.style.cssText = `left:${narrow ? (i * 41) % 88 : xs[i]}%;width:${size}px;height:${size}px;--d:${9 + (i * 7) % 11}s;--delay:-${(i * 13) % 17}s;--r:${(i * 53) % 50 - 25}deg`;
      w.innerHTML = `<svg viewBox="0 0 64 64">${ART[kinds[i % kinds.length]]}</svg>`;
      bg.append(w);
      items.push({ w, y: ((i * 0.618) % 1), depth });
    }
    let queued = false;
    const place = () => {
      queued = false;
      const h = innerHeight + 160;
      items.forEach(it => {
        const y = (((it.y * h - (reduce ? 0 : scrollY * it.depth)) % h) + h) % h - 80;
        it.w.style.transform = `translate3d(0,${y}px,0)`;
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(place); } };
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); place();
  }

  /* cursor light: a soft glow that follows the mouse, plus a highlight on the card under it */
  if (fine) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow'; glow.setAttribute('aria-hidden', 'true'); document.body.append(glow);
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const move = () => {
      const k = reduce ? 1 : .16;
      x += (tx - x) * k; y += (ty - y) * k;
      glow.style.transform = `translate3d(${x}px,${y}px,0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(move) : 0;
    };
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      tx = e.clientX; ty = e.clientY;
      if (!glow.classList.contains('on')) { x = tx; y = ty; glow.classList.add('on'); }
      if (!raf) raf = requestAnimationFrame(move);
      const card = e.target.closest && e.target.closest('.glass');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--px', e.clientX - r.left + 'px');
        card.style.setProperty('--py', e.clientY - r.top + 'px');
      }
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('on'));
  }

  /* social */
  $$('.social').forEach(u => S.social.forEach(s => {
    const li = document.createElement('li'), a = document.createElement('a');
    a.href = s.url; a.textContent = s.name; a.target = '_blank'; a.rel = 'noopener'; li.append(a); u.append(li);
  }));

  /* contact form: success is shown only when the server confirms it */
  const form = $('#enquiry');
  if (form) form.addEventListener('submit', async e => {
    e.preventDefault();
    const st = $('#status'), btn = $('button[type=submit]', form);
    const d = Object.fromEntries(new FormData(form));
    btn.disabled = true; st.textContent = 'Sending…';
    try {
      const res = await fetch('contact.php', { method: 'POST', body: new FormData(form) });
      const json = await res.json();
      if (!res.ok || json.ok !== true) throw 0;
      st.textContent = 'Thank you. Your enquiry has been sent.';
      form.reset();
    } catch (_) {
      const msg = `Name: ${d.name}\nPhone: ${d.phone}\nService: ${d.service}\n${d.message}`;
      st.innerHTML = 'We could not send this from the website. ';
      const a = document.createElement('a');
      a.href = 'https://wa.me/919829179799?text=' + encodeURIComponent(msg);
      a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Send it on WhatsApp instead';
      st.append(a);
    }
    btn.disabled = false;
  });
})();
