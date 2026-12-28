/* 8,000 marks, one per generated document. They start as an invoice, become JSON,
   fall when the data is ruled out, then return as a grid and finally as the score. */
{
  const el = document.getElementById('challenge'), canvas = el.querySelector('canvas'), arts = [...el.querySelectorAll('article')];
  const N = 8000, { span, ease, clamp } = Site, rnd = Site.rng(11);
  const delay = Float32Array.from({ length: N }, rnd), wob = Float32Array.from({ length: N }, rnd);
  const INK = 0, HOT = 1, COL = ['#14172B', '#E8412B'];
  let forms = null, key = '', region;

  // draw something off screen, then scatter the marks over its inked pixels
  function sample(w, h, paint) {
    const o = document.createElement('canvas'); o.width = w; o.height = h;
    const g = o.getContext('2d', { willReadFrequently: true }); paint(g, w, h);
    const d = g.getImageData(0, 0, w, h).data, hits = [];
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4; if (d[i + 3] > 130) hits.push(x, y, d[i] > 128 ? HOT : INK); }
    const n = hits.length / 3, x = new Float32Array(N), y = new Float32Array(N), c = new Uint8Array(N), r = Site.rng(5);
    // take evenly spaced hits in shuffled order, so nothing clumps
    const order = Uint32Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0;[order[i], order[j]] = [order[j], order[i]]; }
    for (let i = 0; i < N; i++) { const k = Math.min(n - 1, Math.floor((order[i] + r()) / N * n)) * 3; x[i] = hits[k]; y[i] = hits[k + 1]; c[i] = hits[k + 2]; }
    return { x, y, c, s: clamp(Math.sqrt(n / N) * 1.12, 1.5, 9) };
  }
  const F = (wt, px, st = 100) => `${wt} ${px}px Archivo, sans-serif`;

  function build(w, h) {
    const phone = Site.stacked(), top = phone ? Site.edges(arts, canvas).top : 0;
    region = phone ? { x: w * .05, y: 60, w: w * .9, h: Site.still ? h * .86 : Math.max(120, top - 60 - 20) } : { x: w * .47, y: h * .13, w: w * .53 - Math.max(20, w * .045), h: h * .74 };
    const { w: W, h: H } = region, u = Math.min(W / 560, H / 560), ox = (W - 560 * u) / 2, oy = (H - 560 * u) / 2;
    const doc = sample(W | 0, H | 0, g => {
      g.translate(ox, oy); g.scale(u, u); g.strokeStyle = g.fillStyle = '#000'; g.lineWidth = 5;
      g.strokeRect(70, 6, 420, 548);
      g.font = F(800, 58); g.fillText('Invoice', 104, 88);
      g.font = F(600, 29); g.fillText('No. 2041', 104, 146); g.fillText('Two chairs', 104, 262); g.fillText('One desk', 104, 312); g.fillText('Total', 104, 440);
      g.textAlign = 'right'; g.fillText('12 Dec', 456, 146); g.fillText('6,400', 456, 262); g.fillText('9,100', 456, 312);
      g.fillStyle = '#f00'; g.font = F(800, 44); g.fillText('15,500', 456, 443);
      g.fillStyle = '#000'; g.fillRect(104, 184, 352, 5); g.fillRect(104, 372, 352, 5); g.fillRect(104, 492, 200, 8); g.fillRect(104, 512, 130, 8);
    });
    const json = sample(W | 0, H | 0, g => {
      g.translate(ox, oy); g.scale(u, u); g.fillStyle = '#000'; g.font = F(650, 45);
      g.fillText('{', 20, 130); g.fillText('"invoice": 2041,', 62, 208); g.fillText('"date": "12-12",', 62, 286); g.fillText('"total":', 62, 364); g.fillText('}', 20, 442);
      g.fillStyle = '#f00'; g.font = F(800, 45); g.fillText('15500', 240, 364);
    });
    const r = Site.rng(23), pile = { x: new Float32Array(N), y: new Float32Array(N), c: new Uint8Array(N).fill(HOT), s: clamp(w / 700, 1.8, 5) };
    const floor = phone ? H + 10 : h - region.y;
    for (let i = 0; i < N; i++) { const a = (r() + r() + r()) / 1.5 - 1, x = W / 2 + a * W * .62, top = Math.exp(-((a * 1.9) ** 2)) * H * .34; pile.x[i] = x; pile.y[i] = floor - 4 - Math.pow(r(), 1.3) * top; }
    const cols = Math.round(Math.sqrt(N * W / H * 1.35)), rows = Math.ceil(N / cols), grid = { x: new Float32Array(N), y: new Float32Array(N), c: new Uint8Array(N), s: 0, gw: W / cols * .62, gh: H / rows * .66 };
    for (let i = 0; i < N; i++) { grid.x[i] = (i % cols + .5) * W / cols; grid.y[i] = ((i / cols | 0) + .5) * H / rows; }
    const score = sample(W | 0, H | 0, g => {
      g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('fontStretch' in g) g.fontStretch = 'expanded';
      let px = W * .5; g.font = F(850, px); px *= W * .98 / g.measureText('73.48').width; g.font = F(850, px); g.fillText('73.48', W / 2, H * .5);
    });
    forms = [doc, json, pile, grid, score];
  }
  //               into json     fall         grid         score
  const moves = [[.13, .24], [.36, .46], [.56, .68], [.80, .90]];
  const shows = [[0, .34], [.36, .55], [.57, .78], [.80, 1]];

  Site.add('challenge', {
    pinned: true, still: 1, draw(p, t) {
      const { c, w, h } = Site.fit(canvas, 2), k = w + 'x' + h + document.fonts.check('600 20px Archivo');
      if (k !== key) { key = k; build(w, h); }
      Site.captions(arts, shows, p);
      c.clearRect(0, 0, w, h);
      let m = 0; while (m < 3 && p > moves[m][1]) m++;
      const A = forms[m], B = forms[m + 1], q = span(p, moves[m][0], moves[m][1]), fall = m === 1;
      const jit = 1 - Math.abs(q * 2 - 1), ox = region.x, oy = region.y, H = region.h;
      const size = f => f.s ? [f.s, f.s] : [f.gw, f.gh], a = size(A), b = size(B);
      for (let col = 0; col < 2; col++) {
        c.fillStyle = COL[col];
        for (let i = 0; i < N; i++) {
          const l = clamp(q * 1.6 - delay[i] * .6), e = fall ? l * l : ease(l);
          if ((l < .5 ? A.c[i] : B.c[i]) !== col) continue;
          let x = A.x[i] + (B.x[i] - A.x[i]) * e, y = A.y[i] + (B.y[i] - A.y[i]) * e;
          if (!fall && q > 0 && q < 1) { const s = Math.sin(l * Math.PI); x += Math.sin(wob[i] * 6.28 + y * .01) * 46 * s; y += Math.cos(wob[i] * 6.28 + x * .01) * 46 * s; }
          const sw = a[0] + (b[0] - a[0]) * e, sh = a[1] + (b[1] - a[1]) * e;
          c.fillRect(ox + x - sw / 2, oy + y - sh / 2, sw, sh);
        }
      }
    }
  });
}
