/* 8,000 marks, one per generated document. They start as an invoice, are read line by line into JSON,
   fall when the data is ruled out, then return as a grid and spiral into the score. */
{
  const el = document.getElementById('challenge'), canvas = el.querySelector('canvas'), arts = [...el.querySelectorAll('article')];
  const N = 8000, { span, ease, clamp } = Site, rnd = Site.rng(11);
  const delay = Float32Array.from({ length: N }, rnd), wob = Float32Array.from({ length: N }, rnd);
  const INK = 0, HOT = 1;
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
    // pair the two in reading order, so each line of the invoice pours into the next line of JSON
    const jit = Site.rng(8); for (const f of [doc, json]) { const o = Array.from({ length: N }, (_, i) => [f.y[i] + jit() * H * .05, i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (const k of ['x', 'y', 'c']) f[k] = f[k].map((_, i) => f[k][o[i]]); }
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
  const moves = [[.10, .27], [.36, .46], [.56, .68], [.785, .915]];
  const shows = [[0, .34], [.36, .55], [.57, .78], [.80, 1]];

  // the marks move in the shader: A to B by q, each with its own delay; the pointer pushes them aside
  const vert = `attribute vec3 a,b;attribute vec2 r;uniform vec3 uView,uM;uniform vec4 uReg,uSize;uniform float uQ,uMode;varying vec3 vC;varying vec2 vH;
void main(){bool read=uMode<.5,fall=uMode>.5&&uMode<1.5,spin=uMode>2.5;
float l=read?clamp(uQ*4.2-r.x*3.2,0.,1.):spin?clamp(uQ*1.22-r.x*.22,0.,1.):clamp(uQ*1.6-r.x*.6,0.,1.),e=fall?l*l:l*l*(3.-2.*l);vec2 p=mix(a.xy,b.xy,e);float arc=sin(l*3.14159);
if(read){p.x+=arc*(.1+r.y*.42)*uReg.z*(r.y>.5?1.:-.55);p.y-=arc*uReg.w*(.04+.12*fract(r.y*7.));}
if(spin&&l>0.&&l<1.){vec2 c=uReg.zw*.5,o=p-c;float g=arc*(5.6*exp(-length(o)/(.3*min(uReg.z,uReg.w)))+1.1);o=mat2(cos(g),sin(g),-sin(g),cos(g))*o*(1.-arc*.3);p=c+o;}
if(uMode>1.5&&uMode<2.5&&uQ>0.&&uQ<1.){float s=arc*46.;p+=vec2(sin(r.y*6.28+p.y*.01),cos(r.y*6.28+p.x*.01))*s;}
p+=uReg.xy;vec2 o=p-uM.xy;float f=exp(-dot(o,o)/(uM.z*uM.z));p+=normalize(o+.001)*f*uM.z*.8;
vec2 s=mix(uSize.xy,uSize.zw,e);float m=max(s.x,s.y);vH=s/m*.5;vC=(l<.5?a.z:b.z)>.5||f>.35||(read&&l>.001&&l<.55)?vec3(.91,.255,.169):vec3(.078,.09,.169);
gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0.,1.);gl_PointSize=m*uView.z;}`;
  const frag = 'varying vec3 vC;varying vec2 vH;void main(){vec2 d=abs(gl_PointCoord-.5);if(d.x>vH.x||d.y>vH.y)discard;gl_FragColor=vec4(vC,1.);}';
  const both = new Float32Array(N * 2); for (let i = 0; i < N; i++) { both[i * 2] = delay[i]; both[i * 2 + 1] = wob[i]; }
  const order = new Float32Array(N * 2); for (let i = 0; i < N; i++) { order[i * 2] = i / N; order[i * 2 + 1] = wob[i]; }
  const pack = f => { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) { o[i * 3] = f.x[i]; o[i * 3 + 1] = f.y[i]; o[i * 3 + 2] = f.c[i]; } return o; };
  const dots = Dots(canvas, { n: N, attrs: { r: [2, both] }, vert, frag }), mouse = Site.pointer(el.querySelector('.stage')); let shown = -1, mx = -999, my = -999, push = 0;

  Site.add('challenge', {
    pinned: true, still: 1, draw(p, t, dt) {
      const w = canvas.clientWidth, h = canvas.clientHeight, k = w + 'x' + h + document.fonts.check('600 20px Archivo');
      if (k !== key) { key = k; build(w, h); shown = -1; }
      Site.captions(arts, shows, p); if (!dots) return;
      let m = 0; while (m < 3 && p > moves[m][1]) m++;
      if (m !== shown) { shown = m; dots.set('a', 3, pack(forms[m])); dots.set('b', 3, pack(forms[m + 1])); dots.set('r', 2, m ? both : order); }
      const size = f => f.s ? [f.s, f.s] : [f.gw, f.gh], on = mouse.x !== null; if (on) { if (push < .02) { mx = mouse.x; my = mouse.y; } const f = 1 - Math.exp(-dt * 16); mx += (mouse.x - mx) * f; my += (mouse.y - my) * f; } push += ((on ? 1 : 0) - push) * (1 - Math.exp(-dt * 7));
      dots.draw({ uQ: span(p, moves[m][0], moves[m][1]), uMode: m, uReg: [region.x, region.y, region.w, region.h], uSize: [...size(forms[m]), ...size(forms[m + 1])], uM: [mx, my, Math.max(.01, push * Math.min(w, h) * .085)] });
    }
  });
}
