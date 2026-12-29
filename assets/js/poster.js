/* A picture of the engine, placed exactly where the live one will be, shown if loading takes more than a moment. */
{
  const el = document.getElementById('engine'), img = el.querySelector('.poster'), stage = el.querySelector('.stage'), name = el.querySelector('.giant'), intro = el.querySelector('.engine-intro');
  const place = () => {
    if (img.hidden) return; const w = stage.clientWidth, h = innerHeight > stage.clientHeight ? stage.clientHeight : Math.min(innerHeight, stage.clientHeight), up = Site.stacked(), m = Math.min(w, h) * .05, y0 = Math.min(Site.edges([name], stage).bottom - h * (up ? 0 : .012), h * .5), y1 = Math.max(y0 + h * .2, Site.edges([intro], stage).top - h * .015);
    const PAD = 1.2, a = img.naturalWidth / img.naturalHeight || 1.5, k = Math.min((w - 2 * m) / a, y1 - y0) * .87 * PAD; // the picture has a margin round the engine
    img.style.cssText = `width:${k * a}px;height:${k}px;left:${w / 2 - k * a / 2}px;top:${(y0 + y1) / 2 - k / 2}px`;
  };
  img.addEventListener('load', place); addEventListener('resize', place); document.fonts?.ready.then(place); place();
  setTimeout(() => { if (!img.hidden && !el.classList.contains('ready')) { place(); img.classList.add('show'); } }, 450);
}
