/* AnchorFlow project page. Plain JavaScript, no dependencies, works from file:// as well. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const h = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...kids);
    return n;
  };
  const dots = pts => pts.map(p => `M${p[0]} ${p[1]}h.01`).join('');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* Group of buttons that behaves like radio buttons, arrow keys included. */
  function radios(box, items, onPick, start = 0) {
    const btns = items.map((it, i) => {
      const b = h('button', { type: 'button', className: it.cls || '' });
      if (it.label) b.setAttribute('aria-label', it.label);
      if (it.label) b.title = it.label;
      it.fill ? it.fill(b) : (b.textContent = it.text);
      b.setAttribute('role', 'radio');
      b.onclick = () => pick(i);
      b.onkeydown = e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); const j = (i + d + btns.length) % btns.length; pick(j); btns[j].focus(); }
      };
      box.append(b);
      return b;
    });
    function pick(i, silent) {
      btns.forEach((b, j) => { b.setAttribute('aria-checked', i === j); b.tabIndex = i === j ? 0 : -1; });
      if (!silent) onPick(i);
    }
    pick(start, true);
    return btns;
  }

  /* ---------- tooltip ---------- */
  const tip = $('#tip');
  function tipFor(node, text) {
    const show = (x, y) => {
      tip.textContent = text; tip.hidden = false;
      const r = tip.getBoundingClientRect();
      tip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x + 14)) + 'px';
      tip.style.top = (y - r.height - 12 < 8 ? y + 18 : y - r.height - 12) + 'px';
    };
    node.addEventListener('pointermove', e => show(e.clientX, e.clientY));
    node.addEventListener('pointerleave', () => { tip.hidden = true; });
    node.addEventListener('focus', () => { const r = node.getBoundingClientRect(); show(r.right, r.top); });
    node.addEventListener('blur', () => { tip.hidden = true; });
    node.setAttribute('tabindex', 0);
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', text.replace(/\n/g, ', '));
  }

  /* ---------- header, code status, citation ---------- */
  const S = window.SITE;
  {
    const wm = $('#wordmark'), W = AF.word;
    wm.setAttribute('viewBox', `0 -735 ${W.w} 755`);
    el('path', { d: W.d, fill: 'var(--ink)' }, wm);
    el('path', { d: dots(W.a), fill: 'none', stroke: 'var(--anchor)', 'stroke-width': 30, 'stroke-linecap': 'square' }, wm);

    const A = $('#authors');
    if (S.authors.length) {
      S.authors.forEach((a, i) => {
        const who = h('span', { className: 'who' }, a.url ? h('a', { href: a.url, textContent: a.name }) : a.name);
        if (S.affiliations.length > 1 && a.affil) who.append(h('sup', { textContent: a.affil.join(',') }));
        A.append(who, ' ');
      });
    } else A.append(h('span', { className: 'todo', textContent: 'Author names: add them in docs/config.js' }));
    S.affiliations.forEach((a, i) => $('#affils').append(h('span', {}, ...(S.affiliations.length > 1 ? [h('sup', { textContent: i + 1 }), ' '] : []), a), ' '));
    $('#venue').textContent = S.venue;

    /* The film plays while it is visible, unless the visitor paused it or prefers less motion. */
    const film = $('#film'), toggle = $('#film-toggle');
    let wanted = !calm, visible = false;
    const sync = () => { wanted && visible ? film.play().catch(() => {}) : film.pause(); };
    const label = () => { toggle.textContent = film.paused ? 'Play' : 'Pause'; toggle.setAttribute('aria-label', toggle.textContent + ' the film'); };
    const flip = () => { wanted = film.paused; visible = true; sync(); };
    film.removeAttribute('controls');
    toggle.hidden = false; label();
    film.addEventListener('play', label); film.addEventListener('pause', label);
    toggle.addEventListener('click', flip); film.addEventListener('click', flip);
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: .25 }).observe(film);
    else { visible = true; sync(); }

    const L = $('#links');
    const add = (icon, text, href) => {
      if (!href) return;
      const a = h('a', { href, className: 'pill' }), g = el('svg', { viewBox: '0 0 16 16', 'aria-hidden': true }, a);
      el('use', { href: '#i-' + icon }, g); a.append(text); L.append(a);
    };
    add('paper', 'Paper', S.links.paper); add('paper', 'arXiv', S.links.arxiv); add('paper', 'OpenReview', S.links.openreview);
    add('github', S.links.code ? 'Code' : 'Code (coming soon)', S.links.code || S.links.github);
    add('cite', 'BibTeX', '#cite');

    const C = $('#code-status');
    if (S.links.code) C.append('The code and pretrained weights are available at ', h('a', { href: S.links.code, textContent: S.links.code }), '.');
    else C.textContent = 'The code and pretrained weights are coming soon. This page will link to them as soon as they are available.';

    $('#bibtex').textContent = S.bibtex;
    const copy = $('#copy');
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(S.bibtex); copy.textContent = 'Copied'; }
      catch { const r = document.createRange(); r.selectNodeContents($('#bibtex')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); copy.textContent = 'Selected, press Ctrl+C or ⌘C'; }
      setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2200);
    };
  }

  /* ---------- editing demo ---------- */
  const N = 256;
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  function mask(d) {
    cx.clearRect(0, 0, N, N); cx.fill(new Path2D(d));
    const p = cx.getImageData(0, 0, N, N).data, m = new Uint8Array(N * N);
    for (let i = 0; i < m.length; i++) m[i] = p[4 * i + 3] > 127 ? 1 : 0;
    return m;
  }
  const targetMask = mask(AF.task.target);
  function match(d) {
    const m = mask(d); let a = 0, b = 0;
    for (let i = 0; i < m.length; i++) { a += m[i] & targetMask[i]; b += m[i] | targetMask[i]; }
    return 100 * a / b;
  }
  /* Displacement that carries the original outline of the arm to the target outline. */
  const ARM = [[160.82, 132.57, 0, 0], [236, 33.92, 12, -10], [183.49, 33.92, 12, -10], [162.01, 68.13, 8.54, -7.11], [141.33, 99.56, 2.2, -1.83], [140.13, 99.56, 1.96, -1.64], [130.59, 68.13, 0, 0]];
  function shift(x, y) {
    let best = [1e9, 0, 0];
    for (let i = 0; i + 1 < ARM.length; i++) {
      const [ax, ay, au, av] = ARM[i], [bx, by, bu, bv] = ARM[i + 1], dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      const d = Math.hypot(ax + t * dx - x, ay + t * dy - y);
      if (d < best[0]) best = [d, au + t * (bu - au), av + t * (bv - av)];
    }
    return best[0] < 4 ? [best[1], best[2]] : [0, 0];
  }

  class Board {
    constructor(svg, out, segs) {
      this.svg = svg; this.out = out;
      this.base = segs.map((s, i) => { const p = segs[(i + segs.length - 1) % segs.length]; return { x: s[0], y: s[1], ix: p[4], iy: p[5], ox: s[2], oy: s[3] }; });
      this.shape = el('path', { class: 'p-fill' }, svg);
      el('path', { class: 'p-target', d: AF.task.target }, svg);
      this.hl = el('path', { class: 'h-line' }, svg); this.hd = el('path', { class: 'h-dot' }, svg);
      this.ring = el('path', { class: 'p-ring' }, svg); this.pts = el('path', { class: 'p-anchor' }, svg);
      this.moved = el('path', { class: 'p-moved' }, svg);
      this.reset();
      svg.addEventListener('pointerdown', e => this.down(e));
      svg.addEventListener('pointermove', e => this.move(e));
      ['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => this.up()));
      svg.addEventListener('touchstart', e => { if (this.hit(e.touches[0], 26)) e.preventDefault(); }, { passive: false });
      svg.addEventListener('keydown', e => this.key(e));
    }
    reset() { this.p = this.base.map(o => ({ ...o })); this.sel = -1; this.moves = 0; this.drag = null; this.draw(true); }
    d(p = this.p) {
      const f = v => v.toFixed(2);
      return p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + `C${f(a.ox)} ${f(a.oy)} ${f(b.ix)} ${f(b.iy)} ${f(b.x)} ${f(b.y)}`; }, `M${f(p[0].x)} ${f(p[0].y)}`) + 'Z';
    }
    draw(score) {
      const d = this.d(), P = this.p, s = P[this.sel];
      this.shape.setAttribute('d', d);
      const a = dots(P.map(o => [o.x, o.y])); this.ring.setAttribute('d', a); this.pts.setAttribute('d', a);
      this.moved.setAttribute('d', s ? dots([[s.x, s.y]]) : '');
      this.hl.setAttribute('d', s ? `M${s.ix} ${s.iy}L${s.x} ${s.y}L${s.ox} ${s.oy}` : '');
      this.hd.setAttribute('d', s ? dots([[s.ix, s.iy], [s.ox, s.oy]]) : '');
      if (score) this.score = match(d);
      const m = this.moves;
      this.out.innerHTML = `<b>${this.score.toFixed(1)}%</b> match after <b>${m}</b> ${m === 1 ? 'move' : 'moves'}`;
    }
    at(e) { const m = this.svg.getScreenCTM(); return [(e.clientX - m.e) / m.a, (e.clientY - m.f) / m.d, 1 / m.a]; }
    hit(e, px) {
      const [x, y, k] = this.at(e); let best = null, bd = px * k; const s = this.p[this.sel];
      this.p.forEach((o, i) => { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = { i, part: 'a' }; } });
      if (s) [['i', s.ix, s.iy], ['o', s.ox, s.oy]].forEach(([part, hx, hy]) => { const d = Math.hypot(hx - x, hy - y); if (d < Math.min(bd, 12 * k)) { bd = d; best = { i: this.sel, part }; } });
      return best;
    }
    down(e) {
      stopDemo();
      const t = this.hit(e, e.pointerType === 'touch' ? 26 : 16);
      if (!t) { this.sel = -1; return this.draw(); }
      const [x, y] = this.at(e); this.sel = t.i; this.drag = { ...t, x, y, from: { ...this.p[t.i] }, live: false };
      this.svg.setPointerCapture(e.pointerId); this.svg.classList.add('dragging'); this.draw();
    }
    move(e) {
      const g = this.drag; if (!g) return;
      const [x, y] = this.at(e), dx = x - g.x, dy = y - g.y;
      if (!g.live && Math.hypot(dx, dy) < .6) return;
      if (!g.live) { g.live = true; this.moves++; }
      this.put(g.i, g.from, dx, dy, g.part); this.draw(true);
    }
    put(i, f, dx, dy, part = 'a') {
      const o = this.p[i];
      if (part === 'a') Object.assign(o, { x: f.x + dx, y: f.y + dy });
      if (part !== 'o') Object.assign(o, { ix: f.ix + dx, iy: f.iy + dy });
      if (part !== 'i') Object.assign(o, { ox: f.ox + dx, oy: f.oy + dy });
    }
    up() { this.drag = null; this.svg.classList.remove('dragging'); }
    key(e) {
      const k = e.key, D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
      if (k === 'n' || k === 'N' || k === 'p' || k === 'P') { stopDemo(); const s = /n/i.test(k) ? 1 : -1; this.sel = (this.sel + s + this.p.length) % this.p.length; this.keyed = false; this.draw(); }
      else if (D && this.sel >= 0) { e.preventDefault(); stopDemo(); if (!this.keyed) { this.moves++; this.keyed = true; } const m = e.shiftKey ? 5 : 1; this.put(this.sel, { ...this.p[this.sel] }, D[0] * m, D[1] * m); this.draw(true); }
    }
    /* Greedy script: move the anchor that raises the match most, stop at 98.5%. */
    plan() {
      const P = this.base.map(o => ({ ...o })), todo = new Map(); let now = match(this.d(P)); const steps = [];
      P.forEach((o, i) => { const [u, v] = shift(o.x, o.y); if (Math.hypot(u, v) > .5) todo.set(i, [u, v]); });
      while (now < 98.5 && todo.size) {
        let b = null;
        for (const [i, [u, v]] of todo) {
          const Q = P.slice(), o = P[i]; Q[i] = { x: o.x + u, y: o.y + v, ix: o.ix + u, iy: o.iy + v, ox: o.ox + u, oy: o.oy + v };
          const s = match(this.d(Q)); if (!b || s > b.s) b = { s, i, u, v, o: Q[i] };
        }
        if (b.s <= now) break;
        P[b.i] = b.o; now = b.s; steps.push(b); todo.delete(b.i);
      }
      return steps;
    }
    async run(steps, alive) {
      for (const s of steps) {
        if (!alive()) return;
        this.sel = s.i; this.moves++; const from = { ...this.p[s.i] }, T = 420, t0 = performance.now();
        await new Promise(done => {
          const f = t => {
            if (!alive()) return done();
            const q = Math.min(1, (t - t0) / T), z = calm ? 1 : q * q * (3 - 2 * q);
            this.put(s.i, from, s.u * z, s.v * z); this.draw(true);
            z < 1 ? requestAnimationFrame(f) : done();
          };
          requestAnimationFrame(f);
        });
        await wait(260);
      }
      if (alive()) { this.sel = -1; this.draw(true); }
    }
  }
  let token = 0;
  const stopDemo = () => { token++; };
  const boards = [new Board($('#play-ours'), $('#read-ours'), AF.task.ours), new Board($('#play-adavec'), $('#read-adavec'), AF.task.adavec)];
  AF.boards = boards;
  async function demo() {
    const me = ++token, alive = () => me === token;
    boards.forEach(b => b.reset());
    await wait(350);
    await Promise.all(boards.map(b => b.run(b.plan(), alive)));
  }
  $('#play-demo').onclick = demo;
  $('#play-reset').onclick = () => { stopDemo(); boards.forEach(b => b.reset()); };
  if (!calm && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      io.disconnect(); const t = token; setTimeout(() => { if (t === token) demo(); }, 1100);
    }, { threshold: .5 });
    io.observe($('#play-ours'));
  }

  /* ---------- method stepper ---------- */
  {
    const M = AF.method, st = $('#stage'), cap = $('#stage-cap');
    const line = s => s.reduce((d, c) => d + `C${c.slice(2).join(' ')}`, `M${s[0][0]} ${s[0][1]}`) + 'Z';
    const an = s => s.map(c => [c[0], c[1]]);
    const layer = () => el('g', { class: 'layer' }, st);
    const L = {};
    L.input = layer(); el('rect', { width: 256, height: 256, fill: '#fff' }, L.input); el('image', { href: 'img/method_input.png', width: 256, height: 256 }, L.input);
    L.field = layer(); el('image', { href: 'img/method_field.webp', width: 256, height: 256 }, L.field);
    L.outline = layer(); el('path', { d: line(M.merged), fill: 'none', stroke: '#c3c9cf', 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke' }, L.outline);
    L.query = layer();
    const Q = M.q.map(([x, y, p]) => ({ p, n: el('circle', { cx: x, cy: y, r: 1.1 + 4.2 * p }, L.query) }));
    const curve = (g, s) => {
      el('path', { d: line(s), fill: 'rgb(195 201 207 / .16)', stroke: '#d5dade', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, g);
      el('path', { d: s.map(c => `M${c[0]} ${c[1]}L${c[2]} ${c[3]}M${c[6]} ${c[7]}L${c[4]} ${c[5]}`).join(''), stroke: '#8a9096', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke', fill: 'none' }, g);
      el('path', { d: dots(s.flatMap(c => [[c[2], c[3]], [c[4], c[5]]])), stroke: '#8a9096', 'stroke-width': 6, 'stroke-linecap': 'round', 'vector-effect': 'non-scaling-stroke', fill: 'none' }, g);
      el('path', { d: dots(an(s)), class: 'p-ring', style: 'stroke-width:14px' }, g);
      el('path', { d: dots(an(s)), class: 'p-anchor', style: 'stroke-width:10px' }, g);
    };
    L.fit = layer(); curve(L.fit, M.fit);
    L.merge = layer(); curve(L.merge, M.merged);
    const gone = an(M.fit).filter(a => !an(M.merged).some(b => Math.hypot(a[0] - b[0], a[1] - b[1]) < .5));
    gone.forEach(g => el('rect', { x: g[0] - 4.5, y: g[1] - 4.5, width: 9, height: 9, fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '3 2', 'vector-effect': 'non-scaling-stroke' }, L.merge));
    L.full = layer(); el('rect', { width: 256, height: 256, fill: '#fff' }, L.full); el('image', { href: 'img/method_full.svg', width: 256, height: 256 }, L.full);

    const tau = $('#tau'), tw = $('#tau-wrap');
    const nq = () => {
      let k = 0; Q.forEach(({ p, n }) => { const on = p >= +tau.value; k += on; n.setAttribute('fill', on ? '#3ea2ff' : '#8a9096'); n.setAttribute('opacity', on ? 1 : .55); });
      $('#tau-out').textContent = (+tau.value).toFixed(2);
      return `${k} of 256 candidates score at least ${(+tau.value).toFixed(2)}.` + (+tau.value === M.tau ? ' This is the default threshold.' : '');
    };
    tau.oninput = () => { cap.textContent = nq(); };
    const steps = [
      ['Take the outline of one component', 'The input is a raster shape, here the body of a peanut emoji. Nothing in the pixels says where one curve should end and the next begin.', ['input'], () => 'Input: a 256 × 256 raster mask.'],
      ['Predict an anchor field', 'AFNet turns the outline into an image that holds two things at once: the contour, as a faint band, and peaks where a designer would likely split it.', ['field'], () => 'Predicted field. Silver is the contour, blue marks likely anchors.'],
      ['Decode anchors and scores', 'A decoder reads the features behind the field and proposes 256 candidate anchors, each with a score. Only candidates above a threshold are kept. Move the slider to change it.', ['outline', 'query'], nq],
      ['Fit curves to the outline', 'The kept anchors are placed on the observed outline and put in order. One cubic Bézier is fitted to each stretch between them. Where the error stays high, an anchor is inserted.', ['fit'], () => `${M.rawK} anchors kept, ${M.fitK - M.rawK} inserted: ${M.fitK} curves.`],
      ['Remove anchors that are not needed', 'If a single curve can replace two neighbors within fixed tolerances, the anchor between them goes.', ['merge'], () => `${M.fitK - M.finalK} anchor removed (dashed square): ${M.finalK} curves remain.`],
      ['Put the image back together', 'Every component goes through the same steps. The paths return to the canvas with their colors and layer order, and a final pass optimizes the whole image.', ['full'], () => `Full image: ${M.paths} paths and ${M.fullK} anchors.`]
    ];
    const ol = $('#steps'), items = steps.map(([t, b], i) => {
      const btn = h('button', { type: 'button', textContent: t }), body = h('div', { className: 'body', textContent: b, id: 'step-' + i });
      btn.setAttribute('aria-controls', 'step-' + i); btn.onclick = () => go(i);
      const li = h('li', {}, btn, body); ol.append(li); return { li, btn };
    });
    function go(i) {
      items.forEach((o, j) => { o.li.classList.toggle('open', i === j); o.btn.setAttribute('aria-expanded', i === j); });
      for (const k in L) L[k].classList.toggle('on', steps[i][2].includes(k));
      tw.classList.toggle('on', i === 2); if (i === 2) tau.value = M.tau;
      cap.textContent = steps[i][3]();
    }
    nq(); go(1);
  }

  /* ---------- shape explorer ---------- */
  const METHODS = [['ours', 'AnchorFlow'], ['adavec', 'AdaVec'], ['autotrace', 'AutoTrace'], ['potrace', 'Potrace'], ['vtracer', 'VTracer']];
  {
    let s = 0, kind = 'clean';
    const grid = $('#shape-grid'), chk = $('#show-field');
    const cell = name => {
      const n = h('span'), svg = el('svg', { viewBox: '0 0 256 256', class: 'board', role: 'img' });
      grid.append(h('figure', { className: 'board-fig' }, h('figcaption', {}, h('b', { textContent: name }), n), svg));
      return { n, svg };
    };
    const inp = cell('Input'), img = el('image', { width: 256, height: 256 }, inp.svg);
    const cells = METHODS.map(([k, name]) => { const c = cell(name); return { k, name, ...c, p: el('path', { class: 'p-fill', 'fill-rule': 'evenodd' }, c.svg), r: el('path', { class: 'p-ring' }, c.svg), a: el('path', { class: 'p-anchor' }, c.svg) }; });
    const draw = () => {
      const D = AF.shapes[s], f = chk.checked;
      img.setAttribute('href', `img/shapes/${D.id}_${kind}${f ? '_field.webp' : '.png'}`);
      inp.n.textContent = f ? 'predicted field' : `${D.gtK} anchors in source`;
      inp.svg.setAttribute('aria-label', `${D.name}, ${kind} input`);
      cells.forEach(c => {
        const m = D[kind][c.k], a = dots(m.a);
        c.p.setAttribute('d', m.d); c.r.setAttribute('d', a); c.a.setAttribute('d', a);
        c.n.textContent = `${m.k} anchors, IoU ${m.iou.toFixed(2)}%`;
        c.svg.setAttribute('aria-label', `${D.name} by ${c.name}: ${m.k} anchors, IoU ${m.iou.toFixed(2)} percent`);
      });
    };
    radios($('#shape-picks'), AF.shapes.map(D => ({ cls: 'pick', label: D.name, fill: b => { const v = el('svg', { viewBox: '0 0 256 256', 'aria-hidden': true }, b); el('path', { d: D.clean.ours.d, 'fill-rule': 'evenodd' }, v); } })), i => { s = i; draw(); });
    radios($('#shape-kind'), [{ text: 'Clean input' }, { text: 'Perturbed input' }], i => { kind = i ? 'perturbed' : 'clean'; draw(); });
    chk.onchange = draw; draw();
  }

  /* ---------- tables ---------- */
  const isUs = n => n === 'Ours', nice = n => (isUs(n) ? 'AnchorFlow' : n);
  function table(node, heads, rows) {
    const best = heads.map((c, j) => c.dir ? rows.map(r => r[j]).reduce((a, b) => (c.dir > 0 ? Math.max(a, b) : Math.min(a, b))) : null);
    node.replaceChildren(
      h('thead', {}, h('tr', {}, ...heads.map(c => h('th', { scope: 'col', textContent: c.t })))),
      h('tbody', {}, ...rows.map(r => h('tr', { className: isUs(r[0]) ? 'us' : '' }, ...r.map((v, j) => j ? h('td', { className: heads[j].dir && v === best[j] ? 'best' : '', textContent: heads[j].f(v) }) : h('th', { scope: 'row', textContent: nice(v) }))))));
  }
  const fx = d => v => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const secs = v => (v < 1 ? v.toFixed(3) : fx(1)(v));
  const ORDER = ['Ours', 'AdaVec', 'PolyFit', 'Potrace', 'AutoTrace', 'VTracer', 'LIVE', 'DiffVG', 'InternSVG', 'OmniSVG'];
  const sorted = rows => rows.slice().sort((a, b) => ORDER.findIndex(o => a[0].startsWith(o)) - ORDER.findIndex(o => b[0].startsWith(o)));
  {
    const H = [{ t: 'Method' }, { t: 'Completed (%)', f: v => String(v) }, { t: 'IoU (%)', dir: 1, f: fx(3) }, { t: 'Chamfer (px)', dir: -1, f: fx(3) }, { t: 'Anchors', dir: -1, f: fx(2) }, { t: 'Count error', dir: -1, f: fx(3) }, { t: 'GOSPA', dir: -1, f: fx(4) }, { t: 'Time (s)', dir: -1, f: secs }];
    const show = i => table($('#bench-table'), H, sorted(AF.tables.single[i ? 'perturbed' : 'clean']));
    radios($('#bench-kind'), [{ text: 'Clean input' }, { text: 'Perturbed input' }], show); show(0);
    const F = [{ t: 'Method' }, { t: 'Anchors', dir: -1, f: fx(1) }, { t: 'MSE', dir: -1, f: fx(6) }, { t: 'LPIPS', dir: -1, f: fx(4) }, { t: 'PSNR (dB)', dir: 1, f: fx(2) }, { t: 'SSIM', dir: 1, f: fx(4) }, { t: 'Time (s)', dir: -1, f: secs }];
    const ds = Object.keys(AF.tables.full), show2 = i => table($('#full-table'), F, sorted(AF.tables.full[ds[i]]));
    radios($('#full-kind'), ds.map(text => ({ text })), show2); show2(0);
  }

  /* ---------- charts ---------- */
  const charts = [];
  const redraw = () => charts.forEach(f => f());
  const frame = (box, H) => { const W = Math.max(280, box.clientWidth - 24); box.replaceChildren(); return [el('svg', { viewBox: `0 0 ${W} ${H}` }, box), W]; };
  const text = (p, x, y, s, a = {}) => { const t = el('text', { x, y, ...a }, p); t.textContent = s; return t; };

  charts.push(() => {
    const [g, W] = frame($('#chart'), 420), small = W < 560, H = 420, m = { l: 50, r: small ? 16 : 30, t: 18, b: 48 };
    const X = v => m.l + v / 140 * (W - m.l - m.r), Y = v => H - m.b - (v - 94.5) / 5.5 * (H - m.t - m.b);
    for (let v = 95; v <= 100; v++) { el('line', { class: 'g', x1: m.l, x2: W - m.r, y1: Y(v), y2: Y(v) }, g); text(g, m.l - 8, Y(v) + 4, v + '%', { 'text-anchor': 'end' }); }
    for (let v = 0; v <= 140; v += small ? 40 : 20) text(g, X(v), H - m.b + 20, v, { 'text-anchor': 'middle' });
    text(g, (m.l + W - m.r) / 2, H - 6, 'Anchors per path', { 'text-anchor': 'middle' });
    const at = { Ours: [-4, 24, 'start'], AdaVec: [11, -6, 'start'], AutoTrace: [2, 22, 'middle'], Potrace: [11, 4, 'start'], VTracer: [11, -6, 'start'], PolyFit: [6, 22, 'end'] };
    const find = (k, n) => AF.tables.single[k].find(r => r[0] === n);
    ['PolyFit', 'VTracer', 'Potrace', 'AutoTrace', 'AdaVec', 'Ours'].forEach(n => {
      const c = find('clean', n), p = find('perturbed', n), us = isUs(n), col = us ? '#000' : '#9aa0a6';
      const x1 = X(c[4]), y1 = Y(c[2]), x2 = X(p[4]), y2 = Y(p[2]);
      el('line', { x1, y1, x2, y2, stroke: col, 'stroke-width': us ? 3 : 2 }, g);
      el('circle', { cx: x1, cy: y1, r: us ? 6 : 5, fill: '#fff', stroke: col, 'stroke-width': us ? 3 : 2 }, g);
      el('circle', { cx: x2, cy: y2, r: us ? 7 : 5.5, fill: col, stroke: '#fff', 'stroke-width': 2 }, g);
      const [dx, dy, a] = at[n];
      const [lx, ly] = us && !small ? [x1 + 10, y1 - 10] : [x2 + dx, y2 + dy];
      text(g, lx, ly, nice(n), { class: 'name' + (us ? ' strong' : ''), 'text-anchor': a });
      [[x1, y1, c, 'clean input'], [x2, y2, p, 'perturbed input']].forEach(([x, y, r, k]) => tipFor(el('circle', { class: 'hit', cx: x, cy: y, r: 14 }, g), `${nice(n)}, ${k}\nIoU ${r[2].toFixed(2)}%\n${r[4]} anchors`));
    });
  });

  /* Table "Per-task editing results" of the paper: [time (s), actions, final IoU (%)] */
  const STUDY = {
    tasks: ['Raise the top bar', 'Extend the X arm', 'Shorten to half', 'Deepen the curve'],
    AnchorFlow: [[17.5, 3, 99.00], [8, 2.5, 98.76], [22, 6, 99.12], [15.5, 4, 99.58]],
    'Designer SVG': [[21, 6.5, 99.20], [13, 4, 99.18], [18.5, 5, 99.17], [10.5, 3, 99.75]],
    AdaVec: [[54, 16, 98.57], [16, 6.5, 98.18], [74, 25.5, 98.19], [18.5, 5, 99.44]],
    LIVE: [[88.5, 20, 95.27], [55, 17.5, 93.20], [86, 25.5, 91.21], [55.5, 16, 98.96]]
  };
  const mark = (g, n, x, y) => {
    if (n === 'AnchorFlow') return el('circle', { cx: x, cy: y, r: 7, fill: '#000', stroke: '#fff', 'stroke-width': 2 }, g);
    if (n === 'Designer SVG') return el('circle', { cx: x, cy: y, r: 5.5, fill: '#fff', stroke: '#000', 'stroke-width': 2 }, g);
    if (n === 'AdaVec') return el('rect', { x: x - 5.5, y: y - 5.5, width: 11, height: 11, fill: '#9aa0a6', stroke: '#fff', 'stroke-width': 1.5 }, g);
    return el('path', { d: `M${x} ${y - 7}l7 12h-14z`, fill: '#9aa0a6', stroke: '#fff', 'stroke-width': 1.5 }, g);
  };
  const WHO = ['LIVE', 'AdaVec', 'Designer SVG', 'AnchorFlow'];
  WHO.slice().reverse().forEach(n => { const s = el('svg', { width: 18, height: 18, viewBox: '0 0 18 18', 'aria-hidden': true }); mark(s, n, 9, 9); $('#study-legend').append(h('span', {}, s, n)); });
  const t2 = (a, y) => (a === y ? 12 : 7);
  const study = (id, j, max, step, unit) => charts.push(() => {
    const small = $(id).clientWidth < 440, gap = small ? 66 : 54, H = small ? 316 : 268, [g, W] = frame($(id), H), l = small ? 10 : 128, r = 14, X = v => l + v / max * (W - l - r);
    for (let v = 0; v <= max; v += step) { el('line', { class: 'g', x1: X(v), x2: X(v), y1: 12, y2: H - 34 }, g); text(g, X(v), H - 14, v, { 'text-anchor': 'middle' }); }
    STUDY.tasks.forEach((t, i) => {
      const y = (small ? 46 : 40) + i * gap, v = WHO.map(n => STUDY[n][i][j]);
      text(g, 0, small ? y - 17 : y + 5, t, { class: 'name' });
      el('line', { x1: X(Math.min(...v)), x2: X(Math.max(...v)), y1: y, y2: y, stroke: '#cfd3d6', 'stroke-width': 2 }, g);
      /* Equal values would hide each other, so ties are drawn one above the other. */
      const at = v.map((a, k) => { const t = v.map((b, q) => (b === a ? q : -1)).filter(q => q >= 0); return t.length > 1 ? y + (t.indexOf(k) - (t.length - 1) / 2) * 15 : y; });
      WHO.forEach((n, k) => mark(g, n, X(v[k]), at[k]));
      WHO.forEach((n, k) => tipFor(el('circle', { class: 'hit', cx: X(v[k]), cy: at[k], r: t2(at[k], y) }, g), `${n}\n${v[k]} ${unit}\nFinal IoU ${STUDY[n][i][2].toFixed(2)}%`));
    });
  });
  study('#study-time', 0, 90, 30, 'seconds'); study('#study-actions', 1, 30, 10, 'actions');
  redraw();
  let rw = innerWidth, rt; addEventListener('resize', () => { if (innerWidth === rw) return; rw = innerWidth; clearTimeout(rt); rt = setTimeout(redraw, 120); });

  /* ---------- full-image comparison ---------- */
  {
    const IM = [['ours', 'AnchorFlow'], ['adavec', 'AdaVec'], ['vtracer', 'VTracer'], ['potrace_color', 'Potrace (color)']];
    let i = 0, k = 0; const box = $('#compare'), svg = $('#cmp-anchors'), side = $('#cmp-methods');
    const r = el('path', { class: 'p-ring' }, svg), a = el('path', { class: 'p-anchor' }, svg);
    const spans = [];
    const draw = () => {
      const D = AF.images[i], [key, name] = IM[k], show = $('#cmp-show').checked;
      $('#cmp-input').src = `img/images/${D.id}_input.png`; $('#cmp-input').alt = `${D.name}, input image from ${D.ds}`;
      $('#cmp-out').src = `img/images/${D.id}_${key}.svg`; $('#cmp-out').alt = `${D.name}, SVG by ${name}`;
      const d = show ? dots(D.m[key].a) : ''; r.setAttribute('d', d); a.setAttribute('d', d);
      $('#cmp-name').textContent = `${name} SVG`;
      IM.forEach(([q], j) => { spans[j][0].textContent = `${D.m[q].k.toLocaleString('en-US')} anchors`; spans[j][1].textContent = `${D.m[q].psnr.toFixed(1)} dB PSNR`; });
    };
    radios(side, IM.map(([, name]) => ({ fill: b => { const s = [h('span'), h('span')]; spans.push(s); b.append(h('span', { textContent: name }), ...s); } })), j => { k = j; draw(); });
    radios($('#image-picks'), AF.images.map(D => ({ cls: 'pick', label: D.name, fill: b => b.append(h('img', { src: `img/images/${D.id}_input.png`, alt: '' })) })), j => { i = j; draw(); });
    $('#cmp-show').onchange = draw;
    const rg = $('#cmp-range'); rg.oninput = () => box.style.setProperty('--x', rg.value + '%');
    draw();
  }
})();
