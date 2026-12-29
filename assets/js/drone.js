/* A drone finding a landing pad by sound. Units are centimetres, and the microphone delays are worked out from the real distances. */
if (Studio) {
  const el = document.getElementById('drone'), canvas = el.querySelector('.stage>canvas'), stage = el.querySelector('.stage'), arts = [...el.querySelectorAll('article')], trace = el.querySelector('.traces'), tr = trace.querySelector('canvas');
  const { inOut, lerp, clamp, ease } = Site, T = THREE, TAU = Math.PI * 2;
  let S = null, seen = '', spot, high = 100, craft, props = [], rings = [], mics = [];
  const MIC = [[-38, -38], [38, -38], [38, 38], [-38, 38]].map(([x, z]) => new T.Vector3(x, 7, z));
  // in the dark, only what a chirp has just passed over can be seen
  const PINGS = 9, sonar = { uP: { value: Array.from({ length: PINGS }, () => new T.Vector4()) }, uS: { value: new Float32Array(PINGS) }, uDark: { value: 0 } }, mine = [], ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const GLSL = `varying vec3 vWp;uniform vec4 uP[${PINGS}];uniform float uS[${PINGS}];uniform float uDark;float echo(float len){float e=0.;for(int i=0;i<${PINGS};i++){float d=distance(vWp,uP[i].xyz)-uP[i].w;e+=uS[i]*exp(d/len)*step(d,0.);}return min(e,1.);}`;
  const hear = m => { m.onBeforeCompile = s => { Object.assign(s.uniforms, sonar); s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vWp;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('void main() {', GLSL + '\nvoid main() {').replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,mix(vec3(.09,.106,.227),gl_FragColor.rgb*1.12+.05,max(.035,echo(46.))),uDark);'); }; };
  let dots, last = 0;
  function build() {
    S = Studio.make(canvas, { ground: '#5E9CC4', sky: '#F4FBFF', fov: 30, film: false, light: .54 }); if (!S) return false;
    const { metal, paint, mesh, rod } = Studio, ink = paint('#1C2038', .42), yel = paint('#FFC72C', .45), white = paint('#F6F7FA', .55), alu = metal('#D9DDE4', .3), red = paint('#E8412B', .45);
    const pad = new T.Group(); S.scene.add(pad);
    mesh(new T.CylinderGeometry(56, 56, 3, 72), white, 0, -1.5, 0, pad);
    const flat = (g, m, y) => { const o = mesh(g, m, 0, y, 0, pad); o.rotation.x = -Math.PI / 2; o.castShadow = false; };
    flat(new T.RingGeometry(27, 32, 72), yel, .15); flat(new T.CircleGeometry(6, 40), yel, .15);
    for (const m of MIC) { mesh(new T.CylinderGeometry(3.4, 4.2, 2.4, 28), ink, m.x, 1.2, m.z, pad); rod([m.x, 2, m.z], [m.x, 6, m.z], .8, .8, alu, pad); const b = mesh(new T.SphereGeometry(2.3, 24, 16), red.clone(), m.x, 7, m.z, pad); mics.push(b); }
    craft = new T.Group(); S.scene.add(craft);
    const body = mesh(new T.CapsuleGeometry(5.6, 8, 10, 28), white, 0, 10, 0, craft); body.rotation.x = Math.PI / 2; body.scale.set(1.12, 1, .62);
    mesh(new T.BoxGeometry(7, 1.4, 11), ink, 0, 13.2, 0, craft); mesh(new T.SphereGeometry(1.9, 24, 16), ink, 0, 8.6, 9.8, craft);
    mesh(new T.CylinderGeometry(2.2, 2.6, 2.2, 28), red, 0, 5.6, 0, craft);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      rod([sx * 4, 11, sz * 4], [sx * 21, 13, sz * 19], 1.25, .95, ink, craft); mesh(new T.CylinderGeometry(2.1, 2.1, 3.6, 28), alu, sx * 21, 14.6, sz * 19, craft);
      const pr = new T.Group(); pr.position.set(sx * 21, 17, sz * 19); craft.add(pr);
      for (const a of [0, Math.PI]) { const b = mesh(new T.BoxGeometry(11.5, .35, 1.9), yel, 0, 0, 0, pr); b.geometry.translate(6, 0, 0); b.rotation.set(.22, a, 0, 'YXZ'); }
      pr.dir = sx * sz; props.push(pr);
    }
    for (const s of [-1, 1]) { rod([s * 6, 1, -9], [s * 6, 1, 9], .7, .7, ink, craft); for (const z of [-5, 5]) rod([s * 4, 8, z], [s * 6, 1, z], .6, .6, ink, craft); }
    for (let i = 0; i < PINGS; i++) { const m = new T.Mesh(new T.TorusGeometry(1, .012, 8, 96), new T.MeshBasicMaterial({ color: '#E8412B', transparent: true, fog: false, toneMapped: false })); S.scene.add(m); rings.push(m); }
    S.scene.traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.heard) { o.material.heard = true; hear(o.material); } });
    // the ground is a field of points, silent until a chirp crosses it
    const r = Site.rng(41), at = []; for (let x = -300; x <= 300; x += 6.5) for (let z = -260; z <= 200; z += 6.5) { const a = x + (r() - .5) * 5, b = z + (r() - .5) * 5; if (Math.hypot(a, b) > 60) at.push(a, -2 + Math.sin(a * .045) * Math.cos(b * .05) * 7 * Math.min(1, (Math.hypot(a, b) - 60) / 60), b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(at, 3));
    dots = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...sonar, uPx: { value: 2 } }, vertexShader: 'varying vec3 vWp;uniform float uPx;void main(){vWp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);gl_PointSize=uPx;}', fragmentShader: GLSL + 'void main(){float a=min(1.,echo(46.)*1.5)*uDark*exp(-max(0.,length(vWp.xz)-60.)/130.);if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.65,.855,.973),vec3(1.,.78,.17),a*a),a);}' })); dots.frustumCulled = false; S.scene.add(dots);
    stage.addEventListener('pointerdown', e => {
      if (e.target.closest('a')) return; const b = canvas.getBoundingClientRect(), hit = new T.Vector3(); ray.setFromCamera(new T.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), S.cam);
      if (!ray.ray.intersectPlane(ground, hit) || hit.length() > 420) { const v = ray.ray.at(S.cam.position.length(), hit); v.y = Math.max(0, v.y); } mine.push({ at: hit, t: last }); if (mine.length > 3) mine.shift();
    });
    return true;
  }
  const warm = new T.Color('#FFC72C'), alarm = new T.Color('#E8412B'), speaker = new T.Vector3();
  Site.add('drone', {
    pinned: true, still: .22, warm: .45, draw(p, t, dt) {
      if (S === null && !build()) S = false; if (!S) return;
      const { w, h } = S.size(), tall = Site.stacked(), half = Math.tan(S.cam.fov * Math.PI / 360), key = w + 'x' + h + document.fonts.status;
      if (key !== seen) {
        seen = key; const words = Site.edges(arts, stage), tr0 = Site.edges([trace], stage).top;
        spot = Site.still ? { x: tall ? 0 : w * .2, y: h * .04, w: tall ? w : w * .6, h: h * .92 } : tall ? { x: 0, y: words.bottom + 6, w, h: Math.min(h * .98, tr0 - 10) - words.bottom - 6 } : { x: w * .43, y: h * .03, w: w * .56, h: h * .94 };
        spot.h = Math.max(110, spot.h); high = clamp(spot.h / spot.w * 150 - 50, 34, 104);
      }
      const down = inOut(p, .3, .93), near = inOut(p, .42, .8), dark = inOut(p, .285, .335) * (1 - inOut(p, .685, .74)); last = t;
      const y = lerp(high, .2, down * .55 + .45 * ease(down)), hover = Math.min(1, y / 20);
      craft.position.set(lerp(-Math.min(30, high * .3), 0, near) + Math.sin(t * .9) * 1.6 * hover, y + Math.sin(t * 1.3) * 1.2 * hover, lerp(22, 0, near) + Math.cos(t * .7) * 1.4 * hover);
      craft.rotation.set(Math.sin(t * .8) * .03 * hover, lerp(.7, .35, down), lerp(-.12, 0, near) + Math.sin(t) * .025 * hover);
      const power = 1 - inOut(p, .95, 1); for (const q of props) q.rotation.y += dt * 38 * q.dir * (.12 + .88 * power);
      el.style.setProperty('--dark', dark.toFixed(3)); el.dataset.tone = dark > .5 ? 'paper' : 'ink'; sonar.uDark.value = dark; dots.material.uniforms.uPx.value = S.r.getPixelRatio() * (w < 821 ? 1.7 : 2.2);
      // fit the pad and the whole descent into the free space
      const k = Math.min(spot.w / 150, spot.h / (high + 50)), dist = h / (2 * half * k), mid = (high + 12) / 2;
      S.cam.position.set(.169, .147, .974).multiplyScalar(dist).setY(.147 * dist + mid); S.cam.lookAt(0, mid, 0); S.cam.near = dist * .1; S.cam.far = dist * 4;
      S.cam.setViewOffset(w, h, w / 2 - spot.x - spot.w / 2, h / 2 - spot.y - spot.h / 2, w, h);
      S.key.position.set(-90, 260, 130); const sc = S.key.shadow.camera; sc.left = sc.bottom = -170; sc.right = sc.top = 170; sc.near = 10; sc.far = 600; sc.updateProjectionMatrix();
      speaker.copy(craft.position); speaker.y += 5;
      const ds = MIC.map(m => m.distanceTo(speaker)), beat = (t || .55) * .5;
      const N = 6; rings.forEach((m, i) => {
        // six from the drone (two in the dark, so there is dark between them), three from the visitor
        const own = i >= N ? mine[i - N] : null, q = own ? (t - own.t) / 2.2 : (beat + i / N) % 1, r = 6 + q * (own ? 230 : 165), loud = own ? 1 - inOut(q, .6, 1) : i % 3 ? 0 : 1 - q * q; m.visible = i < N || !!own && q < 1; const from = own ? own.at : speaker;
        sonar.uP.value[i].set(from.x, from.y, from.z, r); sonar.uS.value[i] = m.visible ? loud * Math.max(power, own ? 1 : 0) : 0; m.scale.setScalar(r); m.position.copy(from); m.material.color.copy(alarm).lerp(warm, dark); m.quaternion.copy(S.cam.quaternion); m.material.opacity = (1 - clamp(q)) ** 1.6 * (own ? 1 : power * (i % 3 ? 1 - dark : 1 - dark * .35)); });
      mics.forEach((m, i) => { let on = 0; for (let k = 0; k < N; k++) { if (dark > .5 && k % 3) continue; const r = 6 + ((beat + k / N) % 1) * 165, g = r - ds[i]; if (g > 0 && g < 24) on = Math.max(on, 1 - g / 24); } m.scale.setScalar(1 + on * .65 * power); m.material.emissive.set('#E8412B').multiplyScalar(on * .7); });
      S.render();
      Site.captions(arts, [[0, .3], [.32, .7], [.72, 1]], p);
      if (!tr.clientWidth) return;
      // chirps: each trace starts later the further its microphone is from the drone
      const { c, w: W, h: H } = Site.fit(tr, 2), min = Math.min(...ds), row = H / 4; c.clearRect(0, 0, W, H); c.strokeStyle = dark > .5 ? '#fff' : '#14172B'; c.lineWidth = 2; c.lineJoin = 'round';
      ds.forEach((v, i) => { const x0 = 16 + (v - min) * W * .0125, L = W * .4; c.beginPath(); for (let x = 0; x <= W; x += 1) { const u = (x - x0) / L, a = u > 0 && u < 1 ? Math.sin(u * Math.PI) ** .7 * Math.sin(u * u * 58 + u * 16) : 0, n = Math.sin(x * 1.9 + i * 7 + t * 20) * .07; const Y = row * (i + .5) - (a + n) * row * .4; x ? c.lineTo(x, Y) : c.moveTo(x, Y); } c.stroke(); });
      c.strokeStyle = '#E8412B'; c.lineWidth = 3; c.beginPath(); ds.forEach((v, i) => { const x = 16 + (v - min) * W * .0125; c.moveTo(x, row * i + 3); c.lineTo(x, row * (i + 1) - 3); }); c.stroke();
    }
  });
}
