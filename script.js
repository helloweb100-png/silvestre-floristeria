/* ==========================================================================
   Silvestre Floristería — script.js
   Un solo bucle rAF escribe el progreso de scroll (--p) en variables CSS.
   Todo lo oculto inicial vive bajo la clase .js y tiene respaldo por
   geometría y por tiempo: ninguna sección puede quedar vacía.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Única constante de WhatsApp (sin 52; el código se antepone abajo) ---- */
  const WHATSAPP_NUM = '4141191979';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = window.matchMedia('(pointer: fine)').matches;
  const isDesk = () => window.innerWidth >= 900;

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  const scrubOn = !reduced;
  if (scrubOn) root.classList.add('scrub');

  /* ======================================================================
     WhatsApp
     ====================================================================== */
  const waUrl = (msg) => 'https://wa.me/52' + WHATSAPP_NUM + '?text=' + encodeURIComponent(msg);

  function initWA() {
    const els = $$('[data-wa]');
    if (!WHATSAPP_NUM) {
      els.forEach((e) => { e.hidden = true; });
      const f = $('#form');
      if (f) {
        f.classList.add('off');
        const b = $('#formBtn');
        if (b) b.disabled = true;
        const s = $('#formStatus');
        if (s) s.textContent = 'El envío por WhatsApp estará disponible muy pronto.';
      }
      return;
    }
    els.forEach((e) => { e.href = waUrl(e.dataset.wa); });
  }

  /* ======================================================================
     Cargador
     ====================================================================== */
  function initLoader() {
    const num = $('#loaderNum');
    const t0 = performance.now();
    function step(now) {
      const p = clamp((now - t0) / 1600);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(2, '0');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    setTimeout(() => root.classList.add('is-ready'), 1800);
    setTimeout(() => { const l = $('#loader'); if (l) l.remove(); }, 2400);
  }

  /* ======================================================================
     Texto: letras del H1 y palabras del manifiesto
     ====================================================================== */
  function splitHero() {
    let i = 0;
    $$('[data-split]').forEach((hl) => {
      const txt = hl.textContent.trim();
      const words = txt.split(/\s+/);
      let html = '';
      words.forEach((w, wi) => {
        html += '<span class="wd">';
        Array.from(w).forEach((c) => { html += '<span class="ch" style="--i:' + (i++) + '">' + c + '</span>'; });
        html += '</span>' + (wi < words.length - 1 ? ' ' : '');
      });
      hl.innerHTML = '<span class="sr">' + txt + '</span><span aria-hidden="true">' + html + '</span>';
    });
  }

  let mfWords = [];
  function splitManifest() {
    const el = $('[data-words]');
    if (!el || !scrubOn) return;
    function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = p;
            s.style.opacity = '.14';
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    }
    walk(el);
    mfWords = $$('.w', el);
  }

  /* ======================================================================
     Revelados con respaldo por geometría
     ====================================================================== */
  let pending = [];
  let io = null;

  function rollStat(el) {
    if (el.dataset.rolled) return;
    el.dataset.rolled = '1';
    $$('.dgi', el).forEach((d, k) => {
      d.style.transitionDelay = (k * 0.12) + 's';
      d.style.transform = 'translateY(-' + (Number(d.dataset.d) * 1.05) + 'em)';
    });
  }

  function show(el) {
    if (el.classList.contains('in')) return;
    const dl = el.dataset.delay;
    if (dl) el.style.transitionDelay = dl;
    el.classList.add('in');
    if (el.classList.contains('stat')) rollStat(el);
    if (io) io.unobserve(el);
  }

  function revealGeo() {
    if (!pending.length) return;
    pending = pending.filter((el) => {
      if (el.classList.contains('in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.97 && r.bottom > 0) { show(el); return false; }
      return true;
    });
  }

  function initReveal() {
    pending = $$('.rv');
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) show(e.target); });
      }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
      pending.forEach((el) => io.observe(el));
    }
    setTimeout(revealGeo, 2000);
    setTimeout(revealGeo, 3000);
    setTimeout(() => { $$('.stat').forEach(rollStat); }, 3800);
  }

  function initStats() {
    $$('.stat').forEach((st) => {
      const num = $('.num', st);
      if (!num) return;
      const n = st.dataset.n || '';
      const suf = (st.dataset.suf || '').trim();
      let html = '';
      Array.from(n).forEach((c) => {
        let col = '';
        for (let k = 0; k < 10; k++) col += '<b>' + k + '</b>';
        html += '<span class="dg"><span class="dgi" data-d="' + c + '">' + col + '</span></span>';
      });
      if (suf) html += '<span class="suf">' + suf + '</span>';
      num.innerHTML = html;
      num.setAttribute('aria-hidden', 'true');
    });
  }

  /* ======================================================================
     Motor de scroll
     ====================================================================== */
  const hooks = {};
  let scrubs = [];
  let dirty = true;
  let lastY = window.scrollY;
  let colDist = 0;

  function updateScrub() {
    if (!scrubOn) return;
    scrubs.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      let p;
      if (s.mode === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh));
      else if (s.mode === 'pass') p = clamp((vh - r.top) / (vh + r.height));
      else p = clamp(-r.top / Math.max(1, r.height));
      if (Math.abs(p - s.p) > 0.0004) {
        s.p = p;
        s.el.style.setProperty('--p', p.toFixed(4));
        if (s.hook && hooks[s.hook]) hooks[s.hook](p, s.el);
      }
    });
  }

  /* Manifiesto: palabras que se encienden */
  hooks.manifest = function (p) {
    const n = mfWords.length;
    mfWords.forEach((w, i) => {
      const v = clamp(p * 1.18 * n - i, 0, 1);
      w.style.opacity = (0.14 + 0.86 * v).toFixed(3);
    });
  };

  /* Proceso: tulipán que se dibuja con el scroll */
  let procPaths = [];
  const RANGES = { 's-stem': [0, 0.25], 's-leaf': [0.25, 0.5], 's-pc': [0.5, 0.65], 's-ps': [0.65, 0.85], 's-out': [0.85, 1] };
  function initProcTulip() {
    const svg = $('#procTulip');
    const sym = $('#i-tulip');
    if (!svg || !sym || !scrubOn) return;
    svg.innerHTML = sym.innerHTML;
    procPaths = $$('path', svg).map((p) => {
      const key = Object.keys(RANGES).find((k) => p.classList.contains(k));
      return { el: p, r: RANGES[key] || [0, 1] };
    });
    procPaths.forEach((o) => { o.el.style.strokeDashoffset = '1'; });
  }
  hooks.proc = function (p) {
    procPaths.forEach((o) => {
      const v = clamp((p - o.r[0]) / (o.r[1] - o.r[0]));
      o.el.style.strokeDashoffset = (1 - v).toFixed(4);
    });
  };

  /* Pie: palabra gigante que se rellena */
  hooks.foot = function (p, el) { el.style.setProperty('--fp', clamp(p * 2).toFixed(3)); };

  /* Colección: pista horizontal */
  const colWrap = $('#colWrap');
  const colTrack = $('#colTrack');
  const colCards = $$('.card');
  function layoutCol() {
    if (!colWrap || !colTrack) return;
    if (!scrubOn || !isDesk()) {
      colWrap.style.height = '';
      colTrack.style.transform = '';
      colCards.forEach((c) => { const im = $('img', c); if (im) im.style.removeProperty('--ix'); });
      colDist = 0;
      return;
    }
    colDist = Math.max(0, colTrack.scrollWidth - vw);
    colWrap.style.height = (vh + colDist) + 'px';
  }
  hooks.col = function (p) {
    if (!scrubOn || !isDesk() || !colDist) return;
    colTrack.style.transform = 'translate3d(' + (-p * colDist).toFixed(1) + 'px,0,0)';
    const bar = $('.col-bar', colWrap);
    if (bar) bar.style.setProperty('--p', p.toFixed(4));
    colCards.forEach((c) => {
      const r = c.getBoundingClientRect();
      const off = ((r.left + r.width / 2) / vw - 0.5) * 2;
      const im = $('img', c);
      if (im) im.style.setProperty('--ix', (off * -8).toFixed(2) + '%');
    });
  };

  /* ======================================================================
     Navegación, progreso, rail, volver arriba
     ====================================================================== */
  const nav = $('#nav');
  const navLinks = $$('.nav-links a');
  const navSecs = navLinks.map((a) => $(a.getAttribute('href')));
  const ring = $('#toTopRing');
  const menu = $('#menu');
  const burger = $('#burger');

  function onScroll() {
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;

    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    const sp = clamp(y / max);
    root.style.setProperty('--sp', sp.toFixed(4));
    if (ring) ring.style.strokeDashoffset = (138.2 * (1 - sp)).toFixed(1);

    if (nav && !(menu && menu.classList.contains('open'))) {
      if (y > 200 && dy > 6) nav.classList.add('hide');
      else if (dy < -4 || y < 200) nav.classList.remove('hide');
    }

    let act = -1;
    navSecs.forEach((s, i) => { if (s && s.getBoundingClientRect().top <= vh * 0.4) act = i; });
    navLinks.forEach((a, i) => a.classList.toggle('act', i === act));

    updateScrub();
    revealGeo();
    stepActive();
    parallaxTiles();
    orqScroll();
  }

  function stepActive() {
    if (!scrubOn) return;
    $$('.step').forEach((s) => {
      const r = s.getBoundingClientRect();
      s.classList.toggle('act', r.top < vh * 0.58 && r.bottom > vh * 0.42);
    });
  }

  function parallaxTiles() {
    $$('.tile img[data-speed]').forEach((im) => {
      const r = im.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const off = (r.top + r.height / 2 - vh / 2) / vh;
      im.style.setProperty('--py', (off * Number(im.dataset.speed)).toFixed(1) + 'px');
    });
  }

  const orqVisual = $('#orqVisual');
  const orqMini = $('#orqMini');
  function orqScroll() {
    if (!orqVisual || !orqMini) return;
    const r = orqVisual.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    orqMini.style.setProperty('--my', (-(r.top + r.height / 2 - vh / 2) * 0.12).toFixed(1));
  }

  function initMenu() {
    if (!burger || !menu) return;
    const label = $('.bl', burger);
    function set(open) {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (label) label.textContent = open ? 'Cerrar' : 'Menú';
      root.style.overflow = open ? 'hidden' : '';
      if (open && nav) nav.classList.remove('hide');
    }
    burger.addEventListener('click', () => set(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { set(false); burger.focus(); } });
  }

  /* ======================================================================
     Cursor + botones magnéticos (solo puntero fino)
     ====================================================================== */
  const cursor = $('#cursor');
  let mx = -100, my = -100, cx = -100, cy = -100;
  let pointerSeen = false;

  function initPointer() {
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY; pointerSeen = true;
    }, { passive: true });
    if (!finePtr) return;
    if (cursor) {
      document.addEventListener('mouseover', (e) => {
        const t = e.target;
        if (!(t instanceof Element)) return;
        cursor.classList.toggle('ver', !!t.closest('[data-cursor="ver"]'));
        cursor.classList.toggle('big', !!t.closest('a,button,.btn,.svc') && !t.closest('[data-cursor="ver"]'));
      });
      document.addEventListener('mouseleave', () => cursor.classList.remove('vis'));
    }
    $$('.btn').forEach((b) => {
      b.addEventListener('mousemove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = clamp(((e.clientX - r.left) / r.width - 0.5) * 16, -8, 8);
        const dy = clamp(((e.clientY - r.top) / r.height - 0.5) * 16, -8, 8);
        b.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }
  function cursorTick() {
    if (!cursor || !finePtr || !pointerSeen) return;
    cx = lerp(cx, mx, 0.18); cy = lerp(cy, my, 0.18);
    cursor.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
    cursor.classList.add('vis');
  }

  /* ======================================================================
     Hero: láminas, inclinación 3D y pétalos
     ====================================================================== */
  const hero = $('#inicio');
  let heroVisible = true;
  const archTilt = $('#archTilt');
  let trx = 0, try_ = 0, crx = 0, cry = 0;

  function initSlides() {
    const slides = $$('.slide');
    if (slides.length < 2 || reduced) return;
    let k = 0;
    setInterval(() => {
      if (document.hidden || !heroVisible) return;
      slides[k].classList.remove('on');
      k = (k + 1) % slides.length;
      slides[k].classList.add('on');
    }, 6000);
  }

  function heroTick(t) {
    if (!archTilt || !heroVisible || reduced) return;
    if (finePtr && pointerSeen) {
      trx = -((my / vh) - 0.5) * 2 * 6;
      try_ = ((mx / vw) - 0.5) * 2 * 6;
    } else if (!finePtr) {
      const a = t * 0.0004;
      try_ = Math.sin(a) * 5;
      trx = Math.sin(a * 2) * 3;
    }
    crx = lerp(crx, trx, 0.06); cry = lerp(cry, try_, 0.06);
    archTilt.style.setProperty('--rx', crx.toFixed(2) + 'deg');
    archTilt.style.setProperty('--ry', cry.toFixed(2) + 'deg');
  }

  /* Pétalos */
  let petalFn = null;
  function initPetals() {
    const cv = $('#petals');
    if (!cv || reduced || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cols = ['228,183,176', '243,238,229', '157,179,155'];
    const canFilter = 'filter' in ctx;
    let W = 0, H = 0, last = 0;
    const ps = [];
    function mk(initial) {
      const z = Math.floor(Math.random() * 3);
      return {
        x: Math.random() * W, y: initial ? Math.random() * H : -30, z: z,
        s: (8 + Math.random() * 14) * (1 - z * 0.15),
        a: 0.25 + Math.random() * 0.45,
        c: cols[Math.floor(Math.random() * 3)],
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.02,
        ph: Math.random() * 6.28, tp: Math.random() * 6.28,
        sp: (0.3 + Math.random() * 0.45) * (1 - z * 0.25), vx: 0, vy: 0
      };
    }
    function resize() {
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    const count = window.innerWidth < 768 ? 14 : 30;
    for (let i = 0; i < count; i++) ps.push(mk(true));
    ps.sort((a, b) => b.z - a.z);

    petalFn = function (now) {
      if (!heroVisible || document.hidden) { last = now; return; }
      const dt = Math.min(48, now - last || 16); last = now;
      const hr = hero.getBoundingClientRect();
      const px = mx - hr.left, py = my - hr.top;
      ctx.clearRect(0, 0, W, H);
      let curZ = -1;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        p.ph += 0.012 * (dt / 16); p.tp += 0.03 * (dt / 16); p.rot += p.vr * (dt / 16);
        p.y += (p.sp * 0.06 * dt) + p.vy;
        p.x += Math.sin(p.ph) * 0.45 * (1 - p.z * 0.2) + p.vx;
        if (finePtr && pointerSeen) {
          const dx = p.x - px, dy = p.y - py;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 130 && d > 0.1) { p.vx += (dx / d) * (130 - d) * 0.004; p.vy += (dy / d) * (130 - d) * 0.002; }
        }
        p.vx *= 0.94; p.vy *= 0.94;
        if (p.y > H + 30 || p.x < -60 || p.x > W + 60) { const n = mk(false); n.z = p.z; p.x = Math.random() * W; p.y = -30; p.vx = 0; p.vy = 0; p.s = n.s; }
        if (p.z !== curZ) { curZ = p.z; if (canFilter) ctx.filter = curZ ? 'blur(' + (curZ * 1.4) + 'px)' : 'none'; }
        const s = p.s;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(Math.cos(p.tp), 1);
        ctx.globalAlpha = p.a * (1 - p.z * 0.18);
        ctx.fillStyle = 'rgb(' + p.c + ')';
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.bezierCurveTo(s * 0.9, -s * 0.5, s * 0.7, s * 0.6, 0, s);
        ctx.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.9, -s * 0.5, 0, -s);
        ctx.fill();
        ctx.restore();
      }
      if (canFilter) ctx.filter = 'none';
    };
  }

  function initHeroVisibility() {
    if (!hero || !('IntersectionObserver' in window)) return;
    new IntersectionObserver((e) => { heroVisible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }

  /* ======================================================================
     Servicios: acordeón con autoavance (escritorio)
     ====================================================================== */
  function initServices() {
    const items = $$('.svc');
    if (!items.length) return;
    let cur = 0, touched = false;
    function set(i) {
      cur = i;
      items.forEach((s, k) => s.classList.toggle('on', k === i));
    }
    items.forEach((s, i) => {
      s.addEventListener('mouseenter', () => { if (isDesk()) { touched = true; set(i); } });
      s.addEventListener('focus', () => { touched = true; set(i); });
      s.addEventListener('click', () => { touched = true; set(i); });
    });
    if (reduced) return;
    setInterval(() => {
      if (touched || !isDesk() || document.hidden) return;
      const r = $('#svcList').getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      set((cur + 1) % items.length);
    }, 5000);
  }

  /* ======================================================================
     Orquídeas y Detalles: inclinaciones con puntero
     ====================================================================== */
  function initTilts() {
    if (!finePtr || reduced) return;
    const ov = $('#orqVisual'), ot = $('#orqTilt');
    if (ov && ot) {
      ov.addEventListener('mousemove', (e) => {
        const r = ov.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        ot.style.setProperty('--ry', (nx * 8).toFixed(2) + 'deg');
        ot.style.setProperty('--rx', (-ny * 8).toFixed(2) + 'deg');
      });
      ov.addEventListener('mouseleave', () => { ot.style.setProperty('--ry', '0deg'); ot.style.setProperty('--rx', '0deg'); });
    }
    $$('.tilt').forEach((t) => {
      t.addEventListener('mousemove', (e) => {
        const r = t.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
        t.style.setProperty('--ty', (nx * 4).toFixed(2) + 'deg');
        t.style.setProperty('--tx', (-ny * 4).toFixed(2) + 'deg');
      });
      t.addEventListener('mouseleave', () => { t.style.setProperty('--ty', '0deg'); t.style.setProperty('--tx', '0deg'); });
    });
  }

  /* ======================================================================
     Ocasiones
     ====================================================================== */
  const occFloat = $('#occFloat');
  const occRows = $$('.occ-row');
  const occImgs = occFloat ? $$('img', occFloat) : [];
  let fx = -999, fy = -999, tx = -999, ty = -999;

  function setOcc(i) {
    occRows.forEach((r) => r.classList.toggle('on', Number(r.dataset.i) === i));
    occImgs.forEach((im, k) => im.classList.toggle('on', k === i));
    if (occFloat) occFloat.classList.toggle('show', i >= 0 && isDesk() && finePtr);
  }
  function initOcc() {
    const list = $('#occList');
    if (!list || !occRows.length) return;
    let touched = false;
    occRows.forEach((r) => {
      const i = Number(r.dataset.i);
      r.addEventListener('mouseenter', () => { if (isDesk() && finePtr) setOcc(i); });
      r.addEventListener('click', (e) => {
        if (isDesk() && finePtr) return;
        touched = true;
        if (i >= 0 && !r.classList.contains('on')) { e.preventDefault(); setOcc(i); }
      });
    });
    list.addEventListener('mouseleave', () => { if (occFloat) occFloat.classList.remove('show'); });
    list.addEventListener('mouseenter', () => { if (occFloat && isDesk() && finePtr) occFloat.classList.add('show'); });
    if (reduced) return;
    let k = 0;
    setInterval(() => {
      if (touched || (isDesk() && finePtr) || document.hidden) return;
      const r = list.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      k = (k + 1) % 6;
      setOcc(k);
    }, 4000);
  }
  function occTick() {
    if (!occFloat || !occFloat.classList.contains('show')) return;
    tx = mx + 34; ty = my - 160;
    if (fx < -900) { fx = tx; fy = ty; }
    fx = lerp(fx, tx, 0.14); fy = lerp(fy, ty, 0.14);
    occFloat.style.transform = 'translate3d(' + fx.toFixed(1) + 'px,' + fy.toFixed(1) + 'px,0)';
  }

  /* ======================================================================
     Preguntas
     ====================================================================== */
  function initFaq() {
    const items = $$('.faq-item');
    items.forEach((it) => {
      const b = $('button', it);
      b.addEventListener('click', () => {
        const open = !it.classList.contains('open');
        items.forEach((o) => { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', 'false'); });
        if (open) { it.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
      });
    });
  }

  /* ======================================================================
     Formulario → WhatsApp
     ====================================================================== */
  function initForm() {
    const f = $('#form');
    if (!f) return;
    const status = $('#formStatus');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUM) return;
      const nombre = f.nombre.value.trim();
      if (!nombre) {
        if (status) status.textContent = 'Escribe tu nombre para continuar.';
        f.nombre.focus();
        return;
      }
      const oc = f.ocasion.value;
      let msg = 'Hola Silvestre Floristería 🌷 Soy ' + nombre + '. Quiero pedir: ' + oc + '.';
      if (f.fecha.value) {
        const p = f.fecha.value.split('-');
        msg += ' Lo necesito para el ' + p[2] + '/' + p[1] + '/' + p[0] + '.';
      }
      const extra = f.mensaje.value.trim();
      if (extra) msg += ' ' + extra;
      if (status) status.textContent = 'Abriendo WhatsApp con tu pedido…';
      window.open(waUrl(msg), '_blank', 'noopener');
    });
  }

  /* ======================================================================
     WhatsApp flotante y volver arriba
     ====================================================================== */
  function initFloat() {
    const tip = $('#waTip');
    if (tip) {
      setTimeout(() => tip.classList.add('show'), 5000);
      setTimeout(() => tip.classList.remove('show'), 11000);
    }
    const tt = $('#toTop');
    if (tt) tt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  }

  /* ======================================================================
     Bucle principal
     ====================================================================== */
  function loop(t) {
    if (dirty) { dirty = false; onScroll(); }
    cursorTick();
    heroTick(t);
    if (petalFn) petalFn(t);
    occTick();
    requestAnimationFrame(loop);
  }

  function measure() {
    vw = window.innerWidth; vh = window.innerHeight;
    layoutCol();
    scrubs.forEach((s) => { s.p = -1; });
    dirty = true;
  }

  function init() {
    initWA();
    initLoader();
    splitHero();
    splitManifest();
    initStats();
    initProcTulip();
    initReveal();
    initMenu();
    initPointer();
    initSlides();
    initPetals();
    initHeroVisibility();
    initServices();
    initTilts();
    initOcc();
    initFaq();
    initForm();
    initFloat();

    scrubs = $$('[data-scrub]').map((el) => ({ el: el, mode: el.dataset.scrub, hook: el.dataset.hook || '', p: -1 }));
    scrubs.forEach((s) => {
      if (s.el.id === 'manifiesto') s.hook = 'manifest';
      if (s.el.id === 'pie') s.hook = 'foot';
    });

    layoutCol();
    window.addEventListener('scroll', () => { dirty = true; }, { passive: true });
    window.addEventListener('resize', () => {
      clearTimeout(init.rt);
      init.rt = setTimeout(measure, 120);
    });
    window.addEventListener('load', () => { measure(); setTimeout(measure, 800); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
