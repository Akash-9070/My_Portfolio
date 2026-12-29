/* Dots drawn at random from the solver's density. They start as a warm, shapeless cloud and settle into the stripes. */
{
  const el = document.getElementById('thesis'), canvas = el.querySelector('canvas'), S = window.STRIPES, { inOut, clamp, ease } = Site, rnd = Site.rng(31);
  const n = S.x.length, cdf = []; let s = 0; for (const v of S.fortran) cdf.push(s += v);
  const g = () => (rnd() + rnd() + rnd() + rnd() + rnd() + rnd() - 3) / .72, peak = Math.max(...S.fortran), dots = [];
  for (let i = 0; i < 9000; i++) {
    const u = rnd() * s; let a = 0, b = n - 1; while (a < b) { const m = (a + b) >> 1; cdf[m] < u ? a = m + 1 : b = m; }
    const x = S.x[a] + (rnd() - .5) * .02, w = Math.sqrt(Math.max(.05, 1 - (x / 4.6) ** 2));
    dots.push([x, g() * .3 * w, g() * 2.9, g() * .62, rnd()]);
  }
  const warm = new Float32Array(dots.length * 2), cold = new Float32Array(dots.length * 2), r = new Float32Array(dots.length); dots.forEach((d, i) => { cold[i * 2] = d[0]; cold[i * 2 + 1] = d[1] * 1.55; warm[i * 2] = d[2]; warm[i * 2 + 1] = d[3]; r[i] = d[4]; });
  const wrap = document.createElement('div'), under = document.createElement('canvas'); wrap.className = 'cloud'; canvas.replaceWith(wrap); wrap.append(under, canvas); under.setAttribute('aria-hidden', 'true');
  const cloud = Dots(under, {
    n: dots.length, attrs: { warm: [2, warm], cold: [2, cold], r: [1, r] },
    vert: `attribute vec2 warm,cold;attribute float r;uniform vec3 uView;uniform vec4 uP;uniform float uQ,uT,uS;
void main(){float l=clamp(uQ*1.5-r*.5,0.,1.);l=l*l*(3.-2.*l);float k=(1.-l)*.05+.004;vec2 p=mix(warm,cold,l)+k*vec2(sin(uT*2.+r*50.),cos(uT*2.3+r*70.));p=vec2(uView.x*.5+p.x*uP.x,uP.y+p.y*uP.z);gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0.,1.);gl_PointSize=uS*uView.z;}`,
    frag: 'void main(){gl_FragColor=vec4(.078,.09,.169,1.);}'
  });
  Site.add('thesis', {
    still: 1, draw(p, t) {
      const { c, w, h } = Site.fit(canvas, 2), q = inOut(p, .3, .52), wide = Math.min(9.4, 7.6 * Math.max(1, 900 / w * .9)), X = x => w / 2 + x / wide * w, u = Site.rem() / 16;
      cloud?.draw({ uP: [w / wide, h * .34, h * .3, 0], uQ: q, uT: t, uS: (w < 821 ? 1.7 : 2.3) * u });
      c.clearRect(0, 0, w, h);
      const base = h - 4, amp = h * .27, line = (a, to) => { c.beginPath(); for (let i = 0; i < n * to; i++) { const x = X(S.x[i]), y = base - a[i] / peak * amp; i ? c.lineTo(x, y) : c.moveTo(x, y); } };
      const f = inOut(p, .46, .58), py = inOut(p, .56, .68);
      c.lineJoin = c.lineCap = 'round';
      if (f > 0) { line(S.fortran, f); c.strokeStyle = '#14172B'; c.lineWidth = (w < 821 ? 6 : 9) * u; c.stroke(); }
      if (py > 0) { line(S.python, py); c.strokeStyle = '#E8412B'; c.lineWidth = (w < 821 ? 2 : 3) * u; c.stroke(); }
    }
  });
}
