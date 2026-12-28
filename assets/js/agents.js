/* The agent tree. The question and answer come from a recorded run of the system. */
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
  let mode = null, nodes, paths, fitted = '', crowded = false;
  const mk = (n, a, parent) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); parent.append(e); return e; };
  function build(L) {
    svg.textContent = ''; svg.setAttribute('preserveAspectRatio', Site.stacked() ? 'xMidYMin' : 'xMidYMid'); svg.setAttribute('viewBox', `0 0 ${L.vb}`.replace(',', ' ')); nodes = {}; paths = [];
    const H = L.h / 2;
    for (const [a, b, t] of links) {
      const A = L.n[a], B = L.n[b], y1 = A[1] + H, y2 = B[1] - H, m = (y1 + y2) / 2, d = `M${A[0]} ${y1}V${m}H${B[0]}V${y2}`;
      mk('path', { d, fill: 'none', stroke: '#C9CBD8', 'stroke-width': 3 }, svg);
      const e = mk('path', { d, fill: 'none', stroke: '#14172B', 'stroke-width': 4, pathLength: 1, 'stroke-dasharray': '1 1' }, svg);
      paths.push([e, t]);
    }
    for (const k in L.n) {
      const [x, y, w, s, t] = L.n[k], big = k === 'q' || k === 'a';
      const r = mk('rect', { x: x - w / 2, y: y - H, width: w, height: L.h, stroke: '#14172B', 'stroke-width': 3 }, svg);
      const f = mk('rect', { x: x - w / 2 + 1.5, y: y - H + 1.5, width: w - 3, height: L.h - 3, fill: k === 'a' ? '#FFC72C' : big ? '#fff' : '#A6DAF8' }, svg);
      r.setAttribute('fill', '#fff');
      const T = mk('text', { x, y: y + 1, 'text-anchor': 'middle', 'dominant-baseline': 'central' }, svg); T.textContent = s; T.style.fontSize = L.size + 'px';
      nodes[k] = { f, r, T, t, x, w, k };
    }
  }
  Site.add('agents', {
    pinned: true, still: 1, draw(p) {
      const up = Site.stacked(), m = up ? tall : innerHeight < 560 || innerWidth < 900 ? low : wide; if (m !== mode) { mode = m; build(m); fitted = ''; }
      const key = innerWidth + 'x' + innerHeight + document.fonts.status;
      if (key !== fitted && !Site.still) {
        fitted = key; const stage = svg.parentElement;
        // upright: use the space above the first two texts, and step aside for the results if they need the room
        if (up) { const t = Site.edges(arts.slice(0, 2), stage).top - 64 - 20; svg.style.height = t + 'px'; crowded = Site.edges([arts[2]], stage).top < 64 + Math.min(t, svg.clientWidth * m.vb[1] / m.vb[0]); } else { svg.style.height = ''; crowded = false; }
      }
      svg.style.opacity = crowded && p > .7 ? 0 : 1;
      Site.captions(arts, [[0, .28], [.29, .7], [.71, 1]], p);
      for (const [e, t] of paths) e.setAttribute('stroke-dashoffset', 1 - ease(span(p, t, t + .07)));
      for (const k in nodes) {
        const n = nodes[k], l = ease(span(p, n.t, n.t + .05)); n.f.setAttribute('width', Math.max(0, (n.w - 3) * l));
        if (k === 'a') n.r.style.opacity = n.T.style.opacity = n.f.style.opacity = l;
      }
      bars.style.setProperty('--g', Site.still ? 1 : ease(span(p, .72, .84)));
    }
  });
}
