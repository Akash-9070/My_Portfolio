/* The size of the model as a weight. It grows heavy, drops, and crushes the bars to the true ratio, 5.7 / 16.1.
   On impact every bar rounds to one of 16 levels, which is what 4-bit compression does. */
{
  const el = document.getElementById('crush'), canvas = el.querySelector('canvas'), size = el.querySelector('.size'), num = el.querySelector('.size-n'), was = el.querySelector('.was');
  const { inOut, span, clamp, ease, lerp } = Site, mouse = Site.pointer(el.querySelector('.stage')), rnd = Site.rng(19), END = 5.7 / 16.1;
  const val = i => clamp(.5 + .23 * Math.sin(i * .19) + .15 * Math.sin(i * .53 + 1) + .1 * Math.sin(i * 1.37 + 2) + .06 * Math.sin(i * 2.9), .06, .97);
  let s = 1, v = 0, hit = -9, down = false, chips = [], press = 0, px = 0;
  Site.add('crush', {
    pinned: true, still: 1, draw(p, t, dt) {
      const { c, w, h } = Site.fit(canvas, 2), rem = Site.rem(), n = Math.round(w / (rem * (w < 821 ? .8 : 1.15))), bw = w / n, full = h * .56, go = p > .46;
      // the weight falls freely, lands, and bounces a little
      if (Site.still) { s = END; hit = -9; down = true; } else if (go) {
        for (let k = 0; k < 4; k++) { const q = dt / 4; if (s > END) v -= 9.5 * q; else v += (END - s) * 900 * q; if (s < END) v *= Math.exp(-q * 26); s += v * q;
          if (!down && s <= END + .01) { down = true; hit = t; chips = Array.from({ length: w < 821 ? 110 : 240 }, () => { const x = rnd() * w, side = (x / w - .5) * 2; return { x, y: h - full * (END + rnd() * .25), vx: side * (180 + rnd() * 620) + (rnd() - .5) * 300, vy: -(260 + rnd() * 1000) * Math.min(1.1, h / 800), a: rnd() * 6, w: (rnd() - .5) * 18, z: (.25 + rnd() * .75) * bw * .74, l: 1 }; }); } }
        if (down && Math.abs(v) < .02 && Math.abs(s - END) < .002) { s = END; v = 0; }
      } else { v = 0; s += (1 - s) * (1 - Math.exp(-dt * 7)); down = false; }
      const since = t - hit, jolt = Site.still ? 0 : Math.exp(-since * 7) * (since >= 0 ? 1 : 0), heavy = inOut(p, .06, .44), shiver = down || Site.still ? 0 : inOut(p, .3, .45) * (1 - s < .02 ? 1 : 0);
      const front = Site.still ? 9 : down ? since * 3.2 : -1, plate = h - full * s, sx = Math.sin(t * 95) * (jolt * 14 + shiver * 1.8), sy = Math.cos(t * 83) * (jolt * 16 + shiver * 1.4);
      press += ((mouse.x !== null ? 1 : 0) - press) * (1 - Math.exp(-dt * 8)); if (mouse.x !== null) px += (mouse.x - px) * (1 - Math.exp(-dt * 14));
      c.clearRect(0, 0, w, h); c.save(); c.translate(sx, sy);
      // sixteen levels, ruled across once it has landed
      if (down) { c.fillStyle = `rgba(255,255,255,${.3 * clamp(front)})`; for (let k = 1; k < 16; k++) c.fillRect(0, h - k / 16 * full * END * .97, w, 1); }
      for (let i = 0; i < n; i++) {
        const x = (i + .5) * bw, l = clamp((front - Math.abs(x / w - .5) * 2) * 3), v0 = val(i + (Site.still || down ? 0 : 0)), wave = down ? Math.sin(since * 16 - Math.abs(x / w - .5) * 16) * Math.exp(-since * 2.6) * .16 : Math.sin(t * 1.5 + i * .7) * .012 * (1 - heavy), v1 = Math.ceil(v0 * 16) / 16;
        const near = Math.exp(-(((x - px) / (w * .06)) ** 2)) * press * (down ? 1 : .35), y = clamp(lerp(v0, v1, ease(l)) + wave, .03, 1) * (1 - near * .55) * full * s * .97;
        c.fillStyle = l > .5 ? '#FFC72C' : '#fff'; c.fillRect(i * bw + bw * .13, h - y, bw * .74, y + 20);
      }
      // the plate under the number
      c.fillStyle = '#14172B'; c.fillRect(-30, plate - rem * .5, w + 60, rem * .5);
      if (since < 3 && since >= 0) { c.fillStyle = '#fff'; for (const q of chips) { q.vy += 2100 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.w * dt; if (q.y > h + 40) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillRect(-q.z / 2, -q.z / 2, q.z, q.z); c.restore(); } }
      c.restore();
      // where the top used to be
      const mark = Site.still ? 1 : clamp((since - .35) * 2) * (down ? 1 : 0), y0 = h - full;
      if (mark > 0) { c.strokeStyle = `rgba(255,255,255,${.8 * mark})`; c.lineWidth = 2; c.setLineDash([10, 9]); c.beginPath(); c.moveTo(0, y0); c.lineTo(w * mark, y0); c.stroke(); c.setLineDash([]); }
      was.style.opacity = mark; was.style.bottom = full + 8 + 'px';
      const k = clamp((1 - s) / (1 - END)), squash = clamp(-v * .035, 0, .12) * (down ? -1 : 1) - jolt * .28;
      num.textContent = (16.1 - 10.4 * k).toFixed(1) + ' GB'; num.style.fontVariationSettings = `"wght" ${Math.round(lerp(180, 900, Site.still ? 1 : heavy))}, "wdth" ${Math.round(lerp(76, 122, Site.still ? 1 : heavy))}`;
      num.style.transform = `scale(${1 - squash * .35},${1 + squash})`; size.style.transform = `translate3d(${sx}px,${plate - rem * .5 - h + sy}px,0)`;
    }
  });
}
