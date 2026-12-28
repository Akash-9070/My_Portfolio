/* Weights rounding to 16 levels, which is what 4-bit compression does. */
{
  const el = document.getElementById('listing'), canvas = el.querySelector('canvas'), num = el.querySelector('.size-n');
  const { inOut, clamp, ease } = Site;
  const val = i => clamp(.5 + .23 * Math.sin(i * .19) + .15 * Math.sin(i * .53 + 1) + .1 * Math.sin(i * 1.37 + 2) + .06 * Math.sin(i * 2.9), .04, .97);
  Site.add('listing', {
    still: 1, draw(p, t) {
      const { c, w, h } = Site.fit(canvas, 2), n = Math.round(w / (Site.rem() * (w < 821 ? .56 : .75))), bw = w / n;
      const q = inOut(p, .5, .7);
      c.clearRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.28)';
      for (let k = 1; k <= 16; k++) c.fillRect(0, h - k / 16 * h * .92, w * clamp(q * 1.3), 1);
      for (let i = 0; i < n; i++) {
        const l = ease(clamp(q * 2.2 - i / n * 1.2)), v = val(i + (Site.still ? 0 : (1 - q) * t * .9)), s = Math.ceil(v * 16) / 16, y = (v + (s - v) * l) * h * .92;
        c.fillStyle = l > .98 ? '#FFC72C' : '#fff';
        c.fillRect(i * bw, h - y, bw * .74, y);
      }
      num.textContent = (16.1 - 10.4 * q).toFixed(1) + ' GB';
    }
  });
}
