/* Ten digits the model knows. The 7 is traced back to its examples, then turns to dust. Clicking another forgets it, or brings it back.
   An illustration, not results. */
{
  const el = document.getElementById('unlearning'), canvas = el.querySelector('canvas'), { inOut, clamp, ease } = Site, TAU = Math.PI * 2, PER = 520, PICK = 7;
  const rows = [[1, 2, 3], [4, 5, 6, 7], [8, 9, 0]], mouse = Site.pointer(canvas), gone = new Float32Array(10), glow = new Float32Array(10), flip = new Uint8Array(10); let key = '', pts = [], at = [], seeds = [];
  function build(w, h) {
    const rnd = Site.rng(77), fs = Math.min(w * .3, h * .38), o = document.createElement('canvas'), z = Math.ceil(fs * 1.1); o.width = o.height = z; const g = o.getContext('2d', { willReadFrequently: true }); pts = []; at = [];
    rows.forEach((r, j) => r.forEach((d, i) => { at[d] = [w * (.5 + (i - (r.length - 1) / 2) * .245), h * (.19 + j * .31)]; }));
    at.forEach(([x, y], d) => {
      g.clearRect(0, 0, z, z); g.font = `800 ${fs}px Archivo, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d, z / 2, z / 2);
      const a = g.getImageData(0, 0, z, z).data, hits = []; for (let v = 0; v < z; v += 2) for (let u = 0; u < z; u += 2) if (a[(v * z + u) * 4 + 3] > 130) hits.push([u - z / 2, v - z / 2]);
      for (let i = 0; i < PER; i++) { const q = hits[Math.floor((i + rnd()) / PER * hits.length)] || [0, 0]; pts.push({ d, x: x + q[0], y: y + q[1], n: rnd(), a: rnd() * TAU, r: .7 + rnd() * .6 }); }
    });
    seeds = Array.from({ length: 22 }, () => ({ x: w * (.03 + rnd() * .94), y: h * (.03 + rnd() * .94), n: rnd(), i: PICK * PER + Math.floor(rnd() * PER) }));
  }
  const under = () => { if (mouse.x === null) return -1; let b = -1, m = canvas.clientWidth * .13; at.forEach(([x, y], d) => { const q = Math.hypot(mouse.x - x, mouse.y - y); if (q < m) { m = q; b = d; } }); return b; };
  canvas.addEventListener('click', () => { const d = under(); if (d >= 0) flip[d] ^= 1; });
  Site.add('unlearning', {
    still: .52, draw(p, t, dt) {
      const { c, w, h } = Site.fit(canvas, 2), k = w + 'x' + h + document.fonts.check('800 20px Archivo'); if (k !== key) { key = k; build(w, h); }
      const pick = inOut(p, .27, .38), auto = p > .46, hot = under(), R = Math.min(w, h) * .0052; canvas.style.cursor = hot >= 0 ? 'pointer' : '';
      for (let d = 0; d < 10; d++) { const to = (d === PICK && auto ? 1 : 0) ^ flip[d]; gone[d] = Site.still ? (d === PICK ? .38 : 0) : clamp(gone[d] + (to ? dt / 1.7 : -dt / 1.2)); glow[d] += ((d === hot ? 1 : 0) - glow[d]) * (Site.still ? 1 : 1 - Math.exp(-dt * 12)); }
      c.clearRect(0, 0, w, h);
      // threads from the 7 back to the examples that taught it
      const th = pick * (1 - clamp(gone[PICK] * 3)); if (th > 0) { c.strokeStyle = c.fillStyle = `rgba(255,199,44,${th})`; c.lineWidth = 1.5; c.beginPath(); for (const s of seeds) { const q = pts[s.i], e = ease(clamp(pick * 1.6 - s.n * .6)); c.moveTo(q.x, q.y); c.lineTo(q.x + (s.x - q.x) * e, q.y + (s.y - q.y) * e); if (e > .95) c.rect(s.x - R * 1.6, s.y - R * 1.6, R * 3.2, R * 3.2); } c.stroke(); c.fill(); }
      for (const q of pts) {
        const f = gone[q.d], l = ease(clamp(f * 2 - q.n * .55 - (q.x - at[q.d][0]) / w * -1.1 - .12)), warm = Math.max(glow[q.d], q.d === PICK ? pick : 0); let x = q.x, y = q.y, r = R * q.r * (1 + warm * .25);
        if (glow[q.d] > .02) { x += Math.sin(t * 19 + q.a) * glow[q.d] * R * .9; y += Math.cos(t * 23 + q.a) * glow[q.d] * R * .9; }
        if (l > 0) { const s = l * l; x += s * w * (.12 + q.n * .3) + Math.sin(l * 7 + q.a) * l * w * .03; y -= s * h * (.05 + ((q.a * 7) % 1) * .3) + Math.cos(l * 6 + q.a) * l * h * .025; r *= 1 - l; }
        if (r < .2) continue; c.fillStyle = warm > .5 ? '#FFC72C' : '#fff'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      }
    }
  });
}
