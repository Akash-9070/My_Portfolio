/* The KJ66 assembly. "in" is where each part sits when assembled, "out" when pulled apart (mm along the engine's axis).
   The scroll tells one story: it inhales the name, comes apart, goes back together, lights up and flies off the page. */
if (Studio && window.ENGINE_DATA) (async () => {
  const el = document.getElementById('engine'), canvas = el.querySelector('canvas'), poster = el.querySelector('.poster'), S = Studio.make(canvas, { ground: '#6E5A2A', sky: '#EEF1FA', light: 1 });
  const { inOut, lerp, clamp, ease, span } = Site, T = THREE;
  const giant = el.querySelector('.giant'), wipe = el.querySelector('.wipe'), intro = el.querySelector('.engine-intro'), stops = [...el.querySelectorAll('.stops article')];
  const PLACE = {
    cover: { in: -94, out: 96 }, compressor: { in: -39, out: 66, spin: 1 }, diffuser: { in: 0, out: 62 }, plate: { in: 0, out: 34 }, outer: { in: 0, out: 6 },
    fuel: { in: 0, out: -72 }, inner: { in: 0, out: -158 }, back: { in: 0, out: -226 },
    shaft: { in: 0, out: 130, drop: 128, spin: 1 }, bearingA: { in: 0, out: 2, drop: 128 }, tunnel: { in: 0, out: -30, drop: 128 }, bearingB: { in: 0, out: -58, drop: 128 }, spacer: { in: 0, out: -100, drop: 128 },
    housing: { in: 48, out: -222 }, vanes: { in: 96, out: -226 }, turbine: { in: 37, out: -316, spin: 1 }, ring: { in: 98, out: -276 }, cone: { in: 140, out: -268 }
  };
  if (S) {
    const parts = {}, root = new T.Group(), axis = new T.Group();
    const alu = Studio.metal('#E6E8EC', .24), steel = Studio.metal('#C3C6CE', .34), dark = Studio.metal('#8E8A8C', .36), brass = Studio.metal('#F0A24A', .26);
    // thin sheet that has been hot: straw, violet and blue along its length
    const heat = (from, to) => { const m = Studio.metal('#fff', .3, 1, { side: T.DoubleSide }); m.heat = [from, to]; return m; };
    // the outer shell is left undrawn near the pointer, on the side facing us, so the real parts inside show
    const lens = { uL: { value: [0, 1, 2, 3].map(() => new T.Vector3()) }, uN: { value: new T.Vector3() }, uA: { value: new T.Vector3() }, uT: { value: 0 } };
    const SHELL = ['cover', 'diffuser', 'plate', 'outer', 'inner', 'back', 'housing', 'ring', 'cone'];
    const ramp = ['#D9D6D2', '#E3C27E', '#C98A5A', '#8E6A9E', '#6C8AC8', '#B9C4D4'].map(c => new T.Color(c));
    const opens = (m, d, hot) => { m.side = T.DoubleSide; m.customProgramCacheKey = () => hot ? 'hot' : 'shell'; m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, lens);
      if (hot) {
        // z along the part, turned into a temperature, turned into a colour
        const [a, b] = hot[0] < 0 ? [.3, .3] : hot; Object.assign(sh.uniforms, { uRamp: { value: ramp }, uHot: { value: new T.Vector4(d.lo[2], d.sz[2], a, b) } });
        sh.vertexShader = sh.vertexShader.replace('void main() {', 'varying float vZ;\nvoid main() {\nvZ=position.z;');
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vZ;uniform vec3 uRamp[6];uniform vec4 uHot;\nvoid main() {').replace('#include <color_fragment>', `float hv=clamp(mix(uHot.z,uHot.w,1.-(vZ-uHot.x)/uHot.y),0.,1.)*4.999;vec3 hc=uRamp[0];for(int i=0;i<5;i++)hc=mix(hc,uRamp[i+1],clamp(hv-float(i),0.,1.));diffuseColor.rgb*=hc;`);
      }
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec3 uL[4],uN,uA;uniform float uT;
float hole(){float m=0.;for(int i=0;i<4;i++){if(uL[i].z<1.)continue;vec2 d=gl_FragCoord.xy-uL[i].xy;float a=atan(d.y,d.x),r=uL[i].z*(1.+.07*sin(a*3.+uT*1.7+float(i))+.05*sin(a*5.-uT*2.3));m+=r*r/max(1.,dot(d,d));}return m;}
void main() {
float cut=hole(),side=dot(-vViewPosition-uA,uN);if(cut>1.&&side>-6.)discard;`).replace('#include <dithering_fragment>', `#include <dithering_fragment>
if(side>-6.)gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.91,.255,.169),smoothstep(.85,.93,cut));`);
    }; return m; };
    const mats = { cover: alu, compressor: alu, diffuser: alu, plate: heat(-1, 2), outer: heat(1, 0), inner: heat(.9, 0), back: heat(1, .4), fuel: brass, shaft: steel, tunnel: alu, bearingA: steel, bearingB: steel, spacer: steel, housing: steel, vanes: dark, turbine: dark, ring: heat(.75, .1), cone: heat(.6, 0) };
    // unpacked in short steps, so the page keeps answering while it loads
    let since = performance.now(); const breathe = async () => { if (performance.now() - since > 24) { await new Promise(r => setTimeout(r, 0)); since = performance.now(); } };
    for (const d of ENGINE_DATA.parts) {
      await breathe();
      // unpack: each number is a character, and points are stored as steps from the one before
      const s = d.s, nv = d.nv, pos = new Float32Array(nv * 3), idx = nv > 65535 ? new Uint32Array(d.nt * 3) : new Uint16Array(d.nt * 3); let c = 0;
      for (let k = 0; k < 3; k++) for (let i = 0, q = 0; i < nv; i++) { const z = s.charCodeAt(c++) - 35; q += (z >> 1) ^ -(z & 1); pos[i * 3 + k] = d.lo[k] + q / 8191 * d.sz[k]; }
      for (let i = 0, top = 0; i < idx.length; i++) { const z = s.charCodeAt(c++) - 35; idx[i] = top - z; if (!z) top++; } d.s = null;
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
      const m = SHELL.includes(d.n) ? opens(mats[d.n].clone(), d, mats[d.n].heat) : mats[d.n];
      const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; parts[d.n] = o; axis.add(o);
    }
    parts.compressor.scale.set(.95, .95, 1); // a hair smaller, so its tips never show through the cover
    root.add(axis); S.scene.add(root); await breathe();
    // fire between the two liners
    const O = new T.Object3D(), tint = new T.Color(), rnd = Site.rng(4), GAS = 130, hot = ['#FFF3C4', '#FFE27A', '#FF8A1F', '#E8412B'].map(c => new T.Color(c));
    const gas = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), new T.MeshBasicMaterial({ toneMapped: false }), GAS), puff = Array.from({ length: GAS }, () => [rnd() * 6.283, 30 + rnd() * 12, rnd(), 3 + rnd() * 4.5, .5 + rnd() * .6]); gas.frustumCulled = false; axis.add(gas); for (let i = 0; i < GAS; i++) gas.setColorAt(i, hot[0]);
    // the flame behind it: flat cones, one inside another
    const flame = ['#E8412B', '#FF8A1F', '#FFF1B8'].map((c, i) => { const g = new T.ConeGeometry(27 - i * 8, 1, 40, 1, true); g.rotateX(-Math.PI / 2); g.translate(0, 0, -.5); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, toneMapped: false, side: i < 2 ? T.BackSide : T.FrontSide })); m.position.z = -16 - i * 1.5; axis.add(m); return m; });
    // air rushing into the intake
    const AIR = 170, air = new T.InstancedMesh(new T.BoxGeometry(1.5, 1.5, 1), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), AIR), gust = Array.from({ length: AIR }, () => [rnd() * 6.283, 70 + rnd() * 250, rnd(), .7 + rnd() * .8]), g0 = new T.Vector3(), g1 = new T.Vector3(); air.frustumCulled = false; axis.add(air);
    const flow = (s, q, out) => { const b = 1 - q, r = lerp(20, s[1], Math.pow(b, 1.7)), a = s[0] + q * q * 2.6; return out.set(Math.cos(a) * r, Math.sin(a) * r, 180 + Math.pow(b, 1.15) * 420); };
    // the name, letter by letter
    giant.innerHTML = [...giant.children].map(w => `<span aria-hidden="true">${[...w.textContent].map(c => `<i>${c}</i>`).join('')}</span>`).join(''); const letters = [...giant.querySelectorAll('i')]; let home = [];
    const mouse = Site.pointer(el.querySelector('.stage')), eye = [0, 1, 2, 3].map(() => ({ x: 0, y: 0 })); let wide = 0, born = null, eyed = false;
    // which parts each stop is about, and when it is on screen
    const all = Object.keys(PLACE), STOPS = [['cover', 'compressor', 'diffuser'], ['plate', 'outer', 'fuel', 'inner', 'back'], ['housing', 'vanes', 'turbine'], ['ring', 'cone']], AT = [.375, .48, .585, .685];
    const corners = {}; for (const d of ENGINE_DATA.parts) { const R = Math.max(d.sz[0], d.sz[1]) / 2; corners[d.n] = []; for (let i = 0; i < 24; i++) corners[d.n].push(new T.Vector3(R * Math.cos(i / 6 * Math.PI), R * Math.sin(i / 6 * Math.PI), d.lo[2] + (i > 11) * d.sz[2])); }
    // which stop each part belongs to; finished groups slide away so they never sit behind the next words
    const group = k => Math.max(0, STOPS.findIndex(s => s.includes(k)));
    let spin = 0, spots = null, seen = '';
    const v = new T.Vector3(), stage = el.querySelector('.stage');
    // free space on the page for each view: whole engine, pulled apart, and beside each stop's words
    function measure(w, h) {
      const up = Site.stacked(), name = Site.edges([el.querySelector('.giant')], stage).bottom, words = Site.edges([intro], stage).top, m = Math.min(w, h) * .05;
      const y0 = Math.min(name - h * (up ? 0 : .012), h * .5), box = (x, y, X, Y) => ({ x, y, w: Math.max(40, X - x), h: Math.max(40, Y - y) });
      spots = { hero: { ...box(m, y0, w - m, Math.max(y0 + h * .2, words - h * .015)), fit: .87 }, end: { ...box(m, h * .14, w - m, h * .86), fit: Site.stacked() ? .95 : .8 }, open: { ...box(m, h * .1, w - m, h * .92), fit: .86 }, stops: stops.map(s => up ? box(-w * .04, 56, w * 1.04, Site.edges([s], stage).top - 14) : box(w * .36, h * .1, w * .97, h * .9)) };
    }
    // scale and centre that fit some parts, as they are turned now, into a box
    function view(names, b) {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z = 0, n = 0;
      for (const k of names) for (const c of corners[k]) { v.copy(c).add(parts[k].position).applyQuaternion(root.quaternion); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); z += v.z; n++; }
      return { k: Math.log(Math.min(b.w / (x1 - x0), b.h / (y1 - y0)) * (b.fit || .94)), x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: z / n, cx: b.x + b.w / 2, cy: b.y + b.h / 2 };
    }
    const mix = (a, b, q) => { if (q <= 0) return a; const o = {}; for (const k in a) o[k] = lerp(a[k], b[k], q); return o; };
    // a point on the engine's axis (mm), as a place on the page
    const seeAt = (z, w, h) => { const q = g1.set(0, 0, z).applyMatrix4(axis.matrixWorld).project(S.cam); return [(q.x + 1) * w / 2, (1 - q.y) * h / 2]; };
    // the section was one screen tall while loading; grow it without moving the page under a visitor who has already scrolled on
    const after = el.nextElementSibling, was = after.getBoundingClientRect().top; document.documentElement.style.overflowAnchor = 'none';
    el.classList.add('ready'); const grew = after.getBoundingClientRect().top - was; if (was < innerHeight * .4) scrollBy({ top: grew, behavior: 'instant' }); requestAnimationFrame(() => { document.documentElement.style.overflowAnchor = ''; });
    const waited = poster.classList.contains('show');
    Site.add('engine', {
      pinned: true, still: .0, draw(p, t, dt) {
        const { w, h } = S.size(), tall = Site.stacked(), half = Math.tan(S.cam.fov * Math.PI / 360), key = w + 'x' + h + document.fonts.status;
        if (key !== seen) { seen = key; letters.forEach(l => { l.style.transform = ''; l.style.visibility = ''; }); const r0 = stage.getBoundingClientRect(); home = letters.map(l => { const r = l.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; }); measure(w, h); }
        // the story, in scroll order
        const pull = inOut(p, .012, .05), rush = pull * (1 - span(p, .15, .185)), open = inOut(p, .165, .3) * (1 - inOut(p, .755, .845)), tour = inOut(p, .285, .345) * (1 - inOut(p, .745, .8));
        const fire = inOut(p, .835, .885), go = span(p, .885, .985), fly = go * go * (1.6 - .6 * go);
        const gone = AT.map((_, i) => i < 3 ? inOut(p, AT[i + 1] - .06, AT[i + 1] - .012) : 0);
        for (const k in PLACE) { const a = PLACE[k]; parts[k].position.set(0, -(a.drop || 0) * open * (1 + tour * (tall ? 5 : 1.6)), lerp(a.in, a.out, open) + 420 * tour * gone[group(k)]); }
        spin += dt * lerp(lerp(2.4, 30, Math.max(pull * (1 - open), fire)), .5, open); for (const k in PLACE) if (PLACE[k].spin) parts[k].rotation.z = spin;
        const lean = ((mouse.x ?? w / 2) / w - .5) * .16 * (1 - open) * (1 - go);
        const turn = lerp(lerp(-.92, -1.12, open), lerp(-.95, -1.12, inOut(p, .375, .7)), tour) + Math.sin(t * .4) * .03 * (1 - open) + lean;
        root.rotation.set(lerp(.2, .24, open) + fire * .05 - fly * .12, turn, (tall ? lerp(-.6, lerp(-1.32, -.62, tour), open) : lerp(-.2, lerp(-.36, -.12, tour), open)) - fire * .05, 'ZXY');
        let f = mix(view(all, p > .5 ? spots.end : spots.hero), view(all, spots.open), open);
        if (tour > 0) { let g = view(STOPS[0], spots.stops[0]); for (let i = 1; i < 4; i++) g = mix(g, view(STOPS[i], spots.stops[i]), gone[i - 1]); f = mix(f, g, tour); }
        const px = Math.exp(f.k), dist = h / (2 * half * px), see = Math.max(w, h) / px;
        // on arrival the parts fly in and lock together
        if (!Site.still) { if (born === null) born = p < .02 && !waited ? t : -9; const b = clamp((t - born) / 1.5), in1 = b < 1 ? 1 - b : 0, e = in1 * in1 * in1; if (b < 1) all.forEach((k, i) => { const o = PLACE[k]; parts[k].position.z += (o.out - o.in) * e * 1.6; parts[k].position.y -= (o.drop || 0) * e * 1.6; parts[k].rotation.z += e * (i % 2 ? 5 : -5); }); else if (b === 1 && in1 === 0) all.forEach(k => { if (!PLACE[k].spin) parts[k].rotation.z = 0; }); }
        // lit, it shakes; then it goes where its nose points, which is past the visitor
        const nose = g0.set(0, 0, 1).applyQuaternion(root.quaternion), far = Math.min(dist * .92 / Math.max(.2, nose.z), w / px * 1.35), jig = fire * (1 - go) * 1.3 + rush * .25;
        root.position.set(-f.x, -f.y, -f.z).addScaledVector(nose, fly * far - fire * (1 - go) * 9); root.position.x += Math.sin(t * 71) * jig; root.position.y += Math.sin(t * 83 + 1) * jig; root.visible = go < 1;
        S.cam.position.set(0, 0, dist); S.cam.near = dist * .04; S.cam.far = dist * 5; S.cam.setViewOffset(w, h, w / 2 - f.cx, h / 2 - f.cy, w, h); S.cam.updateMatrixWorld(); root.updateMatrixWorld(true);
        flame.forEach((m, i) => { m.visible = fire > .02; const s = .55 + fire * .5; m.scale.set(s, s, Math.max(.01, fire * lerp(120, 230, go) * (1 - i * .2) * (1 + Math.sin(t * 47 + i * 2) * .07 + Math.sin(t * 31 + i) * .06))); });
        air.visible = rush > .01; if (air.visible) { for (let i = 0; i < AIR; i++) { const s = gust[i], q = (t * s[3] * .9 + s[2]) % 1, on = Math.max(.001, rush * Math.sin(q * Math.PI)); flow(s, q, g0); flow(s, Math.min(1, q + .035), g1); O.position.copy(g0).lerp(g1, .5); O.lookAt(g1); O.scale.set(on, on, Math.max(.01, g0.distanceTo(g1) * 1.5 * on)); O.updateMatrix(); air.setMatrixAt(i, O.matrix); } air.instanceMatrix.needsUpdate = true; }
        // the see-through spot: follows the pointer, and sweeps along by itself now and then to show it can
        const calm = (1 - pull) * (1 - open), cyc = (t - (born ?? 0) - 2.2) % 9, sweep = Site.still ? .55 : mouse.x === null && cyc > 0 && cyc < 3.4 ? cyc / 3.4 : -1, want = calm > .02 && (mouse.x !== null || sweep >= 0) ? calm * Math.min(1, sweep >= 0 ? Math.sin(sweep * Math.PI) * 2.2 : 1) : 0;
        const [ax, ay] = seeAt(150, w, h), [bx, by] = seeAt(-10, w, h), tx = mouse.x ?? lerp(ax, bx, clamp(sweep)), ty = mouse.y ?? lerp(ay, by, clamp(sweep));
        wide = Math.min(calm, wide + (want - wide) * (Site.still ? 1 : 1 - Math.exp(-dt * 8))); const pr = S.r.getPixelRatio(), R = Math.min(w, h, px * 300) * (tall ? .2 : .19) * wide; if (wide < .03) eyed = false;
        eye.forEach((q, i) => { const k = eyed ? 1 - Math.exp(-dt * [22, 9, 5.5, 3.6][i]) : 1; q.x += (tx - q.x) * k; q.y += (ty - q.y) * k; lens.uL.value[i].set(q.x * pr, (h - q.y) * pr, wide < .03 ? 0 : R * [.62, .5, .38, .28][i] * pr); }); if (wide >= .03) eyed = true;
        g1.set(0, 0, 1).applyQuaternion(root.quaternion); lens.uN.value.set(0, 0, 1).addScaledVector(g1, -g1.z).normalize(); lens.uA.value.set(0, 0, 0).applyMatrix4(axis.matrixWorld).applyMatrix4(S.cam.matrixWorldInverse); lens.uT.value = t;
        gas.visible = open < .02; if (gas.visible) { const big = 1 + Math.max(pull, fire) * .5; for (let i = 0; i < GAS; i++) { const s = puff[i], q = (t * s[4] + s[2]) % 1, r = big * s[3] * Math.sin(Math.min(1, q * 1.5) * Math.PI * .5) * (1 - q * q), a = s[0] + q * .7, c = q * 2.99, j = c | 0; O.position.set(Math.cos(a) * s[1], Math.sin(a) * s[1], 110 - q * 74); O.rotation.set(0, 0, 0); O.scale.setScalar(Math.max(.01, r)); O.updateMatrix(); gas.setMatrixAt(i, O.matrix); gas.setColorAt(i, tint.copy(hot[j]).lerp(hot[j + 1], c - j)); } gas.instanceMatrix.needsUpdate = gas.instanceColor.needsUpdate = true; }
        S.key.position.set(-dist * .25, dist * .55, dist * .6); const sc = S.key.shadow.camera, e = see * .62; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.near = 1; sc.far = dist * 2.2; sc.updateProjectionMatrix();
        S.render(); if (!poster.hidden) { poster.classList.remove('show'); if (Site.still) poster.hidden = true; else setTimeout(() => { poster.hidden = true; }, 350); }
        const back = go > .5 ? '#fff' : ''; if ((el.back || '') !== back && !Site.still) el.style.background = el.back = back; // shows below the scene when a phone hides its address bar
        if (!Site.still) {
          // letters: the nearest goes first. Each speeds up, stretches toward the intake and shrinks into it
          const [ix, iy] = seeAt(184, w, h), order = home.map((q, i) => [Math.hypot(q[0] - ix, q[1] - iy), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
          letters.forEach((l, i) => {
            const n = order.indexOf(i), u = span(p, .032 + n * .0088, .074 + n * .0088), e = u * u * u, dx = ix - home[i][0], dy = iy - home[i][1], bow = Math.sin(e * Math.PI) * .22, buzz = pull * (1 - u) * 2.4, a = Math.atan2(dy, dx), st = 1 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 1.1 * u, z = 1 - e;
            l.style.visibility = u >= 1 ? 'hidden' : ''; l.style.transform = pull <= 0 ? '' : `translate3d(${dx * e - dy * bow + Math.sin(t * 60 + i * 9) * buzz}px,${dy * e + dx * bow * .4 + Math.sin(t * 53 + i * 5) * buzz}px,0) rotate(${a}rad) scale(${z * st},${z / Math.sqrt(st)}) rotate(${-a}rad)`;
          });
          // the next page is already behind the engine; a wedge opens after it and uncovers the words
          const [qx, qy] = seeAt(-16, w, h), dir = Math.atan2(qy - seeAt(160, w, h)[1], qx - seeAt(160, w, h)[0]), far2 = (w + h) * 3, half2 = 1.02 * clamp(go * 5), P = (g, r) => `${qx + Math.cos(g) * r}px ${qy + Math.sin(g) * r}px`;
          wipe.style.clipPath = go >= .97 ? 'none' : go <= .02 ? 'polygon(0 0,0 0,0 0)' : `polygon(${P(0, 0)},${P(dir - half2, far2)},${P(dir, far2 * 1.5)},${P(dir + half2, far2)})`; wipe.style.visibility = go > .02 ? 'visible' : 'hidden';
          const i = 1 - inOut(p, .006, .035); intro.style.opacity = i; intro.style.visibility = i > .01 ? 'visible' : 'hidden';
          Site.captions(stops, AT.map((a, k) => [a - .03, k < 3 ? AT[k + 1] - .034 : .765]), p, .016);
        }
      }
    });
    Site.redraw(); Site.prepare();
  } else el.classList.add('flat');
})(); else document.getElementById('engine').classList.add('flat'); // no 3D here: keep the picture and the words
