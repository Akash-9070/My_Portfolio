/* Ten classes the model knows. One is traced, then removed. The clusters are an illustration, not results. */
{
  const el = document.getElementById('unlearning'), canvas = el.querySelector('canvas'), { inOut, clamp, ease } = Site, rnd = Site.rng(77), TAU = Math.PI * 2;
  const g = () => (rnd() + rnd() + rnd() + rnd() - 2) / 1.15, pts = [];
  const cs = [[.5, .5]]; for (let i = 0; i < 9; i++) cs.push([.5 + .375 * Math.cos(i / 9 * TAU - 1.2) * (i % 2 ? 1 : .93), .5 + .375 * Math.sin(i / 9 * TAU - 1.2) * (i % 2 ? .92 : 1)]);
  cs.forEach(([x, y], k) => { for (let i = 0; i < 190; i++) pts.push({ k, x: x + g() * .062, y: y + g() * .062, d: rnd(), a: rnd() * TAU, r: .6 + rnd() * .75 }); });
  Site.add('unlearning', {
    still: .52, draw(p, t) {
      const { c, w, h } = Site.fit(canvas, 2), pick = inOut(p, .3, .42), go = inOut(p, .46, .66), R = Math.min(w, h) * .0085;
      c.clearRect(0, 0, w, h);
      // threads from the picked class out to its strongest examples
      if (pick > 0 && go < 1) {
        c.strokeStyle = `rgba(255,199,44,${.9 * pick * (1 - go)})`; c.lineWidth = 1.5; c.beginPath();
        for (let i = 0; i < 190; i += 5) { const q = pts[i]; c.moveTo(w * .5, h * .5); c.lineTo(w * (.5 + (q.x - .5) * 1.9 * pick), h * (.5 + (q.y - .5) * 1.9 * pick)); }
        c.stroke();
      }
      for (const q of pts) {
        let x = q.x, y = q.y, r = R * q.r, col = '#fff';
        if (q.k === 0) {
          const l = ease(clamp(go * 1.8 - q.d * .8)), s = 1 + .9 * pick; x = .5 + (x - .5) * s; y = .5 + (y - .5) * s;
          x += Math.cos(q.a) * l * .12; y += Math.sin(q.a) * l * .12 - l * .06; r *= (1 + .5 * pick) * (1 - l); if (pick > .5) col = '#FFC72C';
        } else if (t) { x += Math.sin(t * .6 + q.a) * .0022; y += Math.cos(t * .7 + q.a) * .0022; }
        if (r < .15) continue; c.fillStyle = col; c.beginPath(); c.arc(x * w, y * h, r, 0, TAU); c.fill();
      }
      if (go > .6) { c.strokeStyle = `rgba(255,255,255,${(go - .6) * 2})`; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.arc(w * .5, h * .5, Math.min(w, h) * .125, 0, TAU); c.stroke(); c.setLineDash([]); }
    }
  });
}
