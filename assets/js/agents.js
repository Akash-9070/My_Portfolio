/* The agent tree. The question and answer come from a recorded run of the system. Each agent has eyes: they follow the work,
   or the pointer, and look straight at the visitor when the system would ask a person for help. */
{
  const el = document.getElementById('agents'), svg = el.querySelector('svg'), arts = [...el.querySelectorAll('article')], bars = el.querySelector('.bars');
  const { span, ease, clamp } = Site, NS = 'http://www.w3.org/2000/svg';
  // id: x, y, width, label, moment it lights up
  const wide = {
    vb: [720, 640], h: 54, n: {
      q: [360, 34, 700, 'What is the GDP per person of China and the United States?', .02], sup: [360, 170, 170, 'Supervisor', .3],
      fin: [110, 306, 170, 'Finance', .44], mat: [360, 306, 170, 'Maths', .58], res: [610, 306, 170, 'Research', .38],
      web: [520, 442, 160, 'Web search', .42], tab: [660, 442, 104, 'Tables', .46], a: [360, 588, 700, 'China about $12,482. United States about $80,474.', .66]
    }
  };
  const tall = {
    vb: [560, 560], h: 56, n: {
      q: [280, 30, 556, 'GDP per person, China and the US?', .02], sup: [280, 142, 180, 'Supervisor', .3],
      fin: [84, 260, 164, 'Finance', .44], mat: [280, 260, 150, 'Maths', .58], res: [476, 260, 164, 'Research', .38],
      web: [350, 378, 170, 'Web search', .42], tab: [500, 378, 116, 'Tables', .46], a: [280, 520, 556, 'About $12,482 and $80,474', .66]
    }
  };
  // short, wide screens: the same tree, tighter, with larger words
  const low = {
    vb: [560, 470], h: 56, size: 25, n: {
      q: [280, 30, 556, 'GDP per person, China and the US?', .02], sup: [280, 124, 190, 'Supervisor', .3],
      fin: [84, 220, 164, 'Finance', .44], mat: [280, 220, 150, 'Maths', .58], res: [476, 220, 164, 'Research', .38],
      web: [350, 316, 176, 'Web search', .42], tab: [502, 316, 116, 'Tables', .46], a: [280, 438, 556, 'About $12,482 and $80,474', .66]
    }
  };
  tall.size = 26; wide.size = 17;
  const links = [['q', 'sup', .24], ['sup', 'res', .33], ['sup', 'fin', .4], ['res', 'web', .4], ['res', 'tab', .42], ['sup', 'mat', .53], ['mat', 'a', .61]];
  const mouse = Site.pointer(el.querySelector('.stage')); let mode = null, nodes, paths, looks = null, scaleL, fitted = '', crowded = false;
  const mk = (n, a, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); parent.append(e); return e; };
  function build(L) {
    svg.textContent = ''; svg.setAttribute('preserveAspectRatio', Site.stacked() ? 'xMidYMin' : 'xMidYMid'); svg.setAttribute('viewBox', `0 0 ${L.vb}`.replace(',', ' ')); nodes = {}; paths = []; looks = null; scaleL = L;
    const H = L.h / 2;
    for (const [a, b, t] of links) {
      const A = L.n[a], B = L.n[b], y1 = A[1] + H, y2 = B[1] - H, m = (y1 + y2) / 2, d = `M${A[0]} ${y1}V${m}H${B[0]}V${y2}`;
      mk('path', { d, fill: 'none', stroke: '#C9CBD8', 'stroke-width': 3 }, svg);
      const e = mk('path', { d, fill: 'none', stroke: '#14172B', 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': '1 1' }, svg);
      paths.push({ e, t, len: e.getTotalLength(), a, b, back: L.size * .42 });
    }
    for (const k in L.n) {
      const [x, y, w, s, t] = L.n[k], big = k === 'q' || k === 'a';
      const G = mk('g', {}, svg), eyes = [], R = L.size * .8; let lids = null;
      if (!big) { lids = mk('g', {}, G); for (const s of [0, 1]) { const ex = x - w / 2 + R * 1.5 + s * R * 2, ey = y - H - R * .5, g = mk('g', {}, lids); mk('circle', { cx: 0, cy: 0, r: R, fill: '#fff', stroke: '#14172B', 'stroke-width': 3 }, g); const pupil = mk('circle', { cx: 0, cy: 0, r: R * .46, fill: '#14172B' }, g); eyes.push({ g, pupil, x: ex, y: ey, R }); } }
      const r = mk('rect', { x: x - w / 2, y: y - H, width: w, height: L.h, stroke: '#14172B', 'stroke-width': 3 }, G);
      const f = mk('rect', { x: x - w / 2 + 1.5, y: y - H + 1.5, width: w - 3, height: L.h - 3, fill: k === 'a' ? '#FFC72C' : big ? '#fff' : '#A6DAF8' }, G);
      r.setAttribute('fill', '#fff');
      const T = mk('text', { x, y: y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, G); T.textContent = s; T.style.fontSize = L.size + 'px';
      nodes[k] = { f, r, T, t, x, y, w, k, G, eyes, lids, n: Object.keys(nodes).length };
    }
    for (const q of paths) q.dot = mk('circle', { r: L.size * .5, fill: '#E8412B', stroke: '#14172B', 'stroke-width': 3 }, svg);
  }
  Site.add('agents', {
    pinned: true, still: 1, draw(p, t, dt) {
      const up = Site.stacked(), m = up ? tall : innerHeight < 560 || innerWidth < 900 ? low : wide; if (m !== mode) { mode = m; build(m); fitted = ''; }
      const key = innerWidth + 'x' + innerHeight + document.fonts.status;
      if (key !== fitted && !Site.still) {
        fitted = key; const stage = svg.parentElement;
        // upright: use the space above the first two texts, and step aside for the results if they need the room
        if (up) { const t = Site.edges(arts.slice(0, 2), stage).top - 64 - 20; svg.style.height = t + 'px'; crowded = Site.edges([arts[2]], stage).top < 64 + Math.min(t, svg.clientWidth * m.vb[1] / m.vb[0]); } else { svg.style.height = ''; crowded = false; }
      }
      svg.style.opacity = crowded && p > .7 ? 0 : 1;
      Site.captions(arts, [[0, .28], [.29, .7], [.71, 1]], p);
      // the task rolls down each line; once through, work keeps flowing until there is an answer
      const busy = p < .7 && !Site.still; let work = null;
      paths.forEach((q, i) => {
        const l = ease(span(p, q.t, q.t + .07)); q.e.setAttribute('stroke-dashoffset', 1 - l); let at = -1;
        if (l > 0 && l < 1) at = l; else if (l >= 1 && busy) { const c = (t * .55 + i * .37) % 1.7; at = c < 1 ? ease(c) : -1; if (i % 2 && at >= 0) at = 1 - at; }
        q.dot.style.display = at < 0 || Site.still ? 'none' : ''; if (at >= 0) { const o = q.e.getPointAtLength(q.len * at); q.dot.setAttribute('cx', o.x); q.dot.setAttribute('cy', o.y); if (l < 1) work = o; }
      });
      let to = work; if (!to) { let last = -1; for (const k in nodes) if (p >= nodes[k].t && nodes[k].t > last) { last = nodes[k].t; to = nodes[k]; } }
      const ask = p > .71, m2 = !Site.still && mouse.x !== null ? svg.getScreenCTM() : null, box = m2 && svg.parentElement.getBoundingClientRect(); if (m2) to = { x: (mouse.x + box.left - m2.e) / m2.a, y: (mouse.y + box.top - m2.f) / m2.d };
      for (const k in nodes) {
        const n = nodes[k], l = ease(span(p, n.t, n.t + .05)), jump = Math.sin(l * Math.PI) * scaleL.size * .9 + (ask && n.eyes.length ? Math.max(0, Math.sin(t * 3 - n.n * .7)) ** 6 * scaleL.size * .3 : 0);
        if (!Site.still) n.G.setAttribute('transform', `translate(0 ${-jump})`);
        if (n.lids) {
          const awake = Site.still ? 1 : ease(span(p, n.t - .015, n.t + .03)), c = (t * .8 + n.n * 1.37) % 4.1, shut = Site.still ? 1 : c < .16 ? Math.abs(c / .08 - 1) : 1; n.lids.setAttribute('transform', `translate(0 ${(1 - awake) * scaleL.size * 1.5})`);
          for (const e of n.eyes) { const dx = to ? to.x - e.x : 0, dy = to ? to.y - e.y : 0, d = Math.hypot(dx, dy) || 1, far = ask && !m2 ? 0 : Math.min(1, d / 60) * e.R * .48, f = Site.still ? 1 : 1 - Math.exp(-dt * 14); e.px = (e.px || 0) + (dx / d * far - (e.px || 0)) * f; e.py = (e.py || 0) + (dy / d * far - (e.py || 0)) * f; e.pupil.setAttribute('cx', e.px); e.pupil.setAttribute('cy', e.py); e.pupil.setAttribute('r', e.R * (ask ? .56 : .46)); e.g.setAttribute('transform', `translate(${e.x} ${e.y}) scale(1 ${Math.max(.08, shut)})`); }
        }
         n.f.setAttribute('width', Math.max(0, (n.w - 3) * l));
        if (k === 'a') n.r.style.opacity = n.T.style.opacity = n.f.style.opacity = l;
      }
      bars.style.setProperty('--g', Site.still ? 1 : ease(span(p, .72, .84)));
    }
  });
}
