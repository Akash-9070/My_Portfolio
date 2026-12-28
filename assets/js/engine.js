/* The KJ66 assembly. "in" is where each part sits when assembled, "out" when pulled apart (mm along the engine's axis). */
if (Studio && window.ENGINE_DATA) {
  const el = document.getElementById('engine'), canvas = el.querySelector('canvas'), S = Studio.make(canvas, { ground: '#6E5A2A', sky: '#EEF1FA', light: 1 });
  const { inOut, lerp, clamp, ease, span } = Site, T = THREE;
  const names = [...el.querySelectorAll('.giant span')], intro = el.querySelector('.engine-intro'), stops = [...el.querySelectorAll('.stops article')];
  const PLACE = {
    cover: { in: -94, out: 96 }, compressor: { in: -39, out: 66, spin: 1 }, diffuser: { in: 0, out: 62 }, plate: { in: 0, out: 34 }, outer: { in: 0, out: 6 },
    fuel: { in: 0, out: -72 }, inner: { in: 0, out: -158 }, back: { in: 0, out: -226 },
    shaft: { in: 0, out: 130, drop: 128, spin: 1 }, bearingA: { in: 0, out: 2, drop: 128 }, tunnel: { in: 0, out: -30, drop: 128 }, bearingB: { in: 0, out: -58, drop: 128 }, spacer: { in: 0, out: -100, drop: 128 },
    housing: { in: 48, out: -222 }, vanes: { in: 96, out: -226 }, turbine: { in: 37, out: -316, spin: 1 }, ring: { in: 98, out: -276 }, cone: { in: 140, out: -268 }
  };
  if (S) {
    const bin = Uint8Array.from(atob(ENGINE_DATA.b64), c => c.charCodeAt(0)).buffer, parts = {}, root = new T.Group(), axis = new T.Group();
    delete ENGINE_DATA.b64;
    const alu = Studio.metal('#E6E8EC', .24), steel = Studio.metal('#C3C6CE', .34), dark = Studio.metal('#8E8A8C', .36), brass = Studio.metal('#F0A24A', .26);
    // thin sheet that has been hot: straw, violet and blue along its length
    const heat = (from, to) => { const m = Studio.metal('#fff', .3, 1, { side: T.DoubleSide, vertexColors: true }); m.heat = [from, to]; return m; };
    const mats = { cover: alu, compressor: alu, diffuser: alu, plate: heat(-1, 2), outer: heat(1, 0), inner: heat(.9, 0), back: heat(1, .4), fuel: brass, shaft: steel, tunnel: alu, bearingA: steel, bearingB: steel, spacer: steel, housing: steel, vanes: dark, turbine: dark, ring: heat(.75, .1), cone: heat(.6, 0) };
    const ramp = ['#D9D6D2', '#E3C27E', '#C98A5A', '#8E6A9E', '#6C8AC8', '#B9C4D4'].map(c => new T.Color(c)), tmp = new T.Color();
    const temper = v => { const f = clamp(v) * (ramp.length - 1.001), i = f | 0; return tmp.copy(ramp[i]).lerp(ramp[i + 1], f - i); };
    for (const d of ENGINE_DATA.parts) {
      const q = new Uint16Array(bin, d.o, d.nv * 3), pos = new Float32Array(d.nv * 3); for (let i = 0; i < pos.length; i++) pos[i] = d.lo[i % 3] + q[i] / 65535 * d.sz[i % 3];
      const io = d.o + Math.ceil(d.nv * 6 / 4) * 4, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3));
      g.setIndex(new T.BufferAttribute(d.w ? new Uint32Array(bin, io, d.nt * 3) : new Uint16Array(bin, io, d.nt * 3), 1)); g.computeVertexNormals();
      const m = mats[d.n];
      if (m.heat) { const col = new Float32Array(d.nv * 3); for (let i = 0; i < d.nv; i++) { const u = (pos[i * 3 + 2] - d.lo[2]) / d.sz[2]; temper(m.heat[0] < 0 ? .3 : lerp(m.heat[0], m.heat[1], 1 - u)).toArray(col, i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); }
      const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; parts[d.n] = o; axis.add(o);
    }
    root.add(axis); S.scene.add(root);
    // which parts each stop is about, and when it is on screen
    const all = Object.keys(PLACE), STOPS = [['cover', 'compressor', 'diffuser'], ['plate', 'outer', 'fuel', 'inner', 'back'], ['housing', 'vanes', 'turbine'], ['ring', 'cone']], AT = [.40, .54, .68, .81];
    const corners = {}; for (const d of ENGINE_DATA.parts) { const R = Math.max(d.sz[0], d.sz[1]) / 2; corners[d.n] = []; for (let i = 0; i < 24; i++) corners[d.n].push(new T.Vector3(R * Math.cos(i / 6 * Math.PI), R * Math.sin(i / 6 * Math.PI), d.lo[2] + (i > 11) * d.sz[2])); }
    // which stop each part belongs to; finished groups slide away so they never sit behind the next words
    const group = k => Math.max(0, STOPS.findIndex(s => s.includes(k)));
    let spin = 0, spots = null, seen = '';
    const v = new T.Vector3(), stage = el.querySelector('.stage');
    // free space on the page for each view: whole engine, pulled apart, and beside each stop's words
    function measure(w, h) {
      const up = Site.stacked(), name = Site.edges([el.querySelector('.giant')], stage).bottom, words = Site.edges([intro], stage).top, m = Math.min(w, h) * .05;
      const y0 = Math.min(name - h * (up ? 0 : .012), h * .5), box = (x, y, X, Y) => ({ x, y, w: Math.max(40, X - x), h: Math.max(40, Y - y) });
      spots = { hero: { ...box(m, y0, w - m, Math.max(y0 + h * .2, words - h * .015)), fit: .87 }, open: { ...box(m, h * .1, w - m, h * .92), fit: .86 }, stops: stops.map(s => up ? box(-w * .04, 56, w * 1.04, Site.edges([s], stage).top - 14) : box(w * .36, h * .1, w * .97, h * .9)) };
    }
    // scale and centre that fit some parts, as they are turned now, into a box
    function view(names, b) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z = 0, n = 0;
      for (const k of names) for (const c of corners[k]) { v.copy(c).add(parts[k].position).applyQuaternion(root.quaternion); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z += v.z; n++; }
      return { k: Math.log(Math.min(b.w / (x1 - x0), b.h / (y1 - y0)) * (b.fit || .94)), x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: z / n, cx: b.x + b.w / 2, cy: b.y + b.h / 2 };
    }
    const mix = (a, b, q) => { if (q <= 0) return a; const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], q); return o; };
    el.classList.add('ready');
    Site.add('engine', {
      pinned: true, still: .0, draw(p, t, dt) {
        const { w, h } = S.size(), tall = Site.stacked(), half = Math.tan(S.cam.fov * Math.PI / 360), key = w + 'x' + h + document.fonts.status;
        if (key !== seen) { seen = key; names.forEach(n => n.style.transform = ''); measure(w, h); }
        const open = inOut(p, .05, .27) * (1 - inOut(p, .9, .99)), tour = inOut(p, .3, .38) * (1 - inOut(p, .875, .95));
        const gone = AT.map((_, i) => i < 3 ? inOut(p, AT[i + 1] - .075, AT[i + 1] - .015) : 0);
        for (const k in PLACE) { const a = PLACE[k]; parts[k].position.set(0, -(a.drop || 0) * open * (1 + tour * 5), lerp(a.in, a.out, open) + 420 * tour * gone[group(k)]); }
        spin += dt * lerp(2.4, .5, open) * (1 + 7 * inOut(p, .95, 1)); for (const k in PLACE) if (PLACE[k].spin) parts[k].rotation.z = spin;
        const turn = lerp(lerp(-.92, -1.12, open), lerp(-.95, -1.12, inOut(p, .4, .85)), tour) + Math.sin(t * .4) * .03 * (1 - open);
        root.rotation.set(lerp(.2, .24, open), turn, tall ? lerp(-.6, lerp(-1.32, -.62, tour), open) : lerp(-.2, lerp(-.36, -.12, tour), open), 'ZXY');
        let f = mix(view(all, spots.hero), view(all, spots.open), open);
        if (tour > 0) { let g = view(STOPS[0], spots.stops[0]); for (let i = 1; i < 4; i++) g = mix(g, view(STOPS[i], spots.stops[i]), inOut(p, AT[i] - .075, AT[i] - .015)); f = mix(f, g, tour); }
        const dist = h / (2 * half * Math.exp(f.k)), see = Math.max(w, h) / Math.exp(f.k);
        root.position.set(-f.x, -f.y, -f.z); S.cam.position.set(0, 0, dist); S.cam.near = dist * .1; S.cam.far = dist * 4;
        S.cam.setViewOffset(w, h, w / 2 - f.cx, h / 2 - f.cy, w, h);
        S.key.position.set(-dist * .25, dist * .55, dist * .6); const sc = S.key.shadow.camera, e = see * .62; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = dist * 2.2; sc.updateProjectionMatrix();
        S.render();
        if (!Site.still) {
          const back = inOut(p, .93, .995), o = inOut(p, .04, .22) * (1 - back);
          names[0].style.transform = `translate3d(${-o * 100}vw,0,0)`; names[1].style.transform = `translate3d(${o * 100}vw,0,0)`;
          const i = 1 - inOut(p, .03, .1); intro.style.opacity = i; intro.style.visibility = i > .01 ? 'visible' : 'hidden';
          Site.captions(stops, AT.map((a, k) => [a - .03, k < 3 ? AT[k + 1] - .04 : .895]), p, .02);
        }
      }
    });
    Site.redraw();
  }
}
