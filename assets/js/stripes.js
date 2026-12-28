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
  Site.add('thesis', {
    still: 1, draw(p, t) {
      const { c, w, h } = Site.fit(canvas, 2), q = inOut(p, .3, .52), wide = Math.min(9.4, 7.6 * Math.max(1, 900 / w * .9)), X = x => w / 2 + x / wide * w, cy = h * .34, sy = h * .30;
      c.clearRect(0, 0, w, h); c.fillStyle = '#14172B';
      const u = Site.rem() / 16, r = (w < 821 ? 1.7 : 2.3) * u;
      for (const d of dots) {
        const l = ease(clamp(q * 1.5 - d[4] * .5)), k = 1 - l, wob = t ? k * .05 : 0;
        const x = X(d[2] * k + d[0] * l + Math.sin(t * 2 + d[4] * 50) * wob), y = cy + sy * (d[3] * k + d[1] * l * 1.55 + Math.cos(t * 2.3 + d[4] * 70) * wob);
        c.fillRect(x - r / 2, y - r / 2, r, r);
      }
      const base = h - 4, amp = h * .27, line = (a, to) => { c.beginPath(); for (let i = 0; i < n * to; i++) { const x = X(S.x[i]), y = base - a[i] / peak * amp; i ? c.lineTo(x, y) : c.moveTo(x, y); } };
      const f = inOut(p, .46, .58), py = inOut(p, .56, .68);
      c.lineJoin = c.lineCap = 'round';
      if (f > 0) { line(S.fortran, f); c.strokeStyle = '#14172B'; c.lineWidth = (w < 821 ? 6 : 9) * u; c.stroke(); }
      if (py > 0) { line(S.python, py); c.strokeStyle = '#E8412B'; c.lineWidth = (w < 821 ? 2 : 3) * u; c.stroke(); }
    }
  });
}
