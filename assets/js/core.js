/* Shared scroll engine. Each scene gives a draw(p, time, seconds) function, where p runs 0 to 1
   as its section passes. Only scenes on screen are drawn. */
const Site = (() => {
  const root = document.documentElement, still = root.classList.contains('still'); // set in the page head
  const scenes = [];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const inOut = (p, a, b) => ease(span(p, a, b));

  // still: the value of p to show when motion is turned off
  function add(id, { draw, still: s = 1, pinned = false, warm = null }) {
    const el = document.getElementById(id);
    if (el) scenes.push({ el, draw, pinned, s, warm, p: null, drawn: '' });
  }

  // 3D scenes further down are built and drawn once while the visitor is reading, so nothing freezes when they arrive
  function prepare() {
    const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);
    const next = () => { const s = scenes.find(s => s.warm !== null); if (!s) return; if (performance.now() - moved < 350 && !document.hidden) return setTimeout(next, 200); const q = s.warm; s.warm = null; if (s.p === null && s.el.offsetHeight) s.draw(q, 0, .016, s); setTimeout(() => idle(next), 120); };
    if (!still) setTimeout(() => idle(next), 500);
  }
  // run something once, shortly before an element is reached
  const near = (el, f) => { if (!window.IntersectionObserver) return f(); const o = new IntersectionObserver(e => { if (e.some(q => q.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '200% 0px' }); o.observe(el); };
  const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });

  // size a canvas to its box; returns its 2D context scaled to CSS pixels
  function fit(canvas, max = 2) {
    const r = Math.min(devicePixelRatio || 1, max), w = canvas.clientWidth, h = canvas.clientHeight;
    const W = Math.round(w * r), H = Math.round(h * r);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const c = canvas.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0);
    return { c, w, h };
  }

  // upright screens stack words and picture; wide ones put them side by side (matches the CSS)
  const stacked = () => innerWidth / innerHeight <= .95;
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  // highest top and lowest bottom among some elements, inside their stage
  const edges = (nodes, stage) => { const s = stage.getBoundingClientRect().top; let top = 1e9, bottom = 0; for (const n of nodes) { const r = n.getBoundingClientRect(); if (r.height) { top = Math.min(top, r.top - s); bottom = Math.max(bottom, r.bottom - s); } } return { top, bottom }; };

  // show one of several stacked text blocks at a time; ranges are [from, to] in p
  function captions(nodes, ranges, p, fade = .025) {
    if (still) return;
    nodes.forEach((n, i) => {
      const [a, b] = ranges[i];
      const o = Math.min(a <= 0 ? 1 : span(p, a, a + fade), b >= 1 ? 1 : 1 - span(p, b - fade, b));
      n.style.opacity = o; n.style.visibility = o > .01 ? 'visible' : 'hidden';
    });
  }

  // where the pointer is inside an element; gone when it leaves, or a moment after a tap
  function pointer(el) {
    const m = { x: null, y: null }; let off;
    const at = e => { const r = el.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; clearTimeout(off); if (e.pointerType === 'touch') off = setTimeout(() => { m.x = m.y = null; }, 2600); };
    el.addEventListener('pointermove', at); el.addEventListener('pointerdown', at); el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') m.x = m.y = null; }); return m;
  }

  // if frames keep arriving late, 3D scenes are drawn with fewer pixels
  let late = 0, frames = 0;
  function govern(gap) { if (gap > 600 || document.hidden) return; late += (Math.min(gap, 80) - late) * .06; if (++frames > (late > 30 ? 24 : 70) && late > 20.5 && Site.quality > .5) { Site.quality *= late > 34 ? .7 : .84; frames = 0; late = 16; } }

  let last = 0;
  function frame(ms) {
    if (!still) govern(ms - last);
    const dt = Math.min(.05, (ms - last) / 1000 || .016), vh = innerHeight; last = ms;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      if (!r.height || r.bottom < -80 || r.top > vh + 80) { s.p = null; continue; }
      if (still) {
        const key = r.width + 'x' + vh + (s.ready ? 1 : 0);
        if (s.drawn !== key) { s.drawn = key; s.draw(s.s, 0, 0, s); }
        continue;
      }
      const raw = s.pinned ? clamp(-r.top / Math.max(1, r.height - vh)) : clamp((vh - r.top) / (r.height + vh));
      s.p = s.p === null ? raw : s.p + (raw - s.p) * (1 - Math.exp(-dt * 10));
      s.draw(s.p, ms / 1000, dt, s);
    }
    bar();
  }
  const top = document.querySelector('.bar'), toned = [...document.querySelectorAll('section[data-tone]')];
  let lastY = scrollY, moved = 0; addEventListener('scroll', () => { moved = performance.now(); }, { passive: true });
  function bar() {
    if (Math.abs(scrollY - lastY) > 6) { top.classList.toggle('away', scrollY > lastY && scrollY > innerHeight * .5); lastY = scrollY; }
    let tone = 'ink';
    for (const t of toned) { const r = t.getBoundingClientRect(); if (r.top <= 32 && r.bottom > 32) tone = t.dataset.tone; }
    top.dataset.tone = tone; top.classList.toggle('on', scrollY > innerHeight * .7);
  }
  function loop(ms) { if (!Site.paused) frame(ms); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  // small repeatable random numbers, so every visit looks the same
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const redraw = () => scenes.forEach(s => { s.drawn = ''; s.p = null; });
  document.fonts?.ready.then(redraw);
  return { add, fit, captions, clamp, lerp, span, ease, inOut, rng, still, redraw, pointer, quality: 1, prepare, near, load, stacked, rem, edges, frame, paused: false };
})();
