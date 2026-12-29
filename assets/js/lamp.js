/* The robot lamp. It sleeps until the visitor arrives, wakes, looks about, then follows. A click makes it hop. Joint angles are solved so the head reaches a point and faces the pointer. */
{
  const el = document.getElementById('contact'), canvas = el.querySelector('canvas'), lit = el.querySelector('.lit'), text = el.querySelector('.lamp-text');
  const { lerp, clamp } = Site;
  // a second copy of the words, in ink on yellow, seen only inside the pool of light
  const copy = text.cloneNode(true); copy.querySelectorAll('a').forEach(a => a.tabIndex = -1); lit.append(copy);
  let mx = null, my = null, lx = null, ly = null, S = null, L;
  el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  let since = Site.still ? 99 : -1, hop = 9; el.addEventListener('pointerdown', e => { if (!e.target.closest('a')) hop = 0; });
  el.addEventListener('pointerleave', () => { mx = my = null; });
  function build() {
    if (!Studio) return false; S = Studio.make(canvas, { ground: '#171B3A', sky: '#7C88C8', fov: 26, film: false, light: .72 }); if (!S) return false;
    const T = THREE, { metal, paint, mesh, rod } = Studio, yel = paint('#FFC72C', .42), alu = metal('#DfE3EC', .28), ink = paint('#0E1126', .5), red = paint('#E8412B', .45), glow = new T.MeshBasicMaterial({ color: '#FFF3C4', toneMapped: false });
    const root = new T.Group(); S.scene.add(root);
    mesh(new T.CylinderGeometry(11, 12, 3.4, 64), yel, 0, 1.7, 0, root); mesh(new T.CylinderGeometry(5.6, 6.2, 5, 48), ink, 0, 5.8, 0, root);
    const joint = p => { const g = new T.Group(); p.add(g); const c = mesh(new T.CylinderGeometry(3.3, 3.3, 7, 40), red, 0, 0, 0, g); c.rotation.x = Math.PI / 2; const k = mesh(new T.CylinderGeometry(1.5, 1.5, 7.6, 32), alu, 0, 0, 0, g); k.rotation.x = Math.PI / 2; return g; };
    const arm = (g, len) => { for (const z of [-2.1, 2.1]) rod([0, 0, z], [0, len, z], 1.15, 1.15, alu, g); rod([0, len * .3, -2.1], [0, len * .3, 2.1], .8, .8, ink, g); rod([0, len * .7, -2.1], [0, len * .7, 2.1], .8, .8, ink, g); };
    const yaw = new T.Group(); yaw.position.y = 10.5; root.add(yaw);
    const sh = joint(yaw), A = 27, B = 24; arm(sh, A); const elb = joint(sh); elb.position.y = A; arm(elb, B); const wrist = new T.Group(); wrist.position.y = B; elb.add(wrist);
    const head = new T.Group(); S.scene.add(head); // faces +z
    const nk = mesh(new T.SphereGeometry(3.2, 32, 20), red, 0, 0, 0, head);
    const shade = mesh(new T.LatheGeometry([[2.6, -3], [5, -2], [6.4, 2], [10.6, 13], [10, 13], [5.9, 2.4], [0, 1.6]].map(q => new T.Vector2(...q)), 56), yel, 0, 0, 2, head); shade.rotation.x = Math.PI / 2; yel.side = T.DoubleSide;
    const lamplight = new T.Color('#FFF3C4'), off = new T.Color('#5C5A66'); const bulb = new T.Mesh(new T.SphereGeometry(4.4, 32, 20), glow); bulb.position.z = 7.5; head.add(bulb);
    mesh(new T.CylinderGeometry(1.5, 1.5, 3, 24), ink, 0, 9.4, 11, head).rotation.x = Math.PI / 2; // camera on the rim
    const cone = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#FFC72C', transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    L = { glow, lamplight, off, root, yaw, sh, elb, head, A, B, T, ray: new T.Raycaster(), wall: new T.Plane(new T.Vector3(0, 0, 1), 0), hit: new T.Vector3(), H: new T.Vector3() };
    S.key.intensity = 1.3; S.key.position.set(-60, 90, 90); const sc = S.key.shadow.camera; sc.left = sc.bottom = -80; sc.right = sc.top = 80; sc.far = 400; sc.updateProjectionMatrix();
    return true;
  }
  const beam = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), poly = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  beam.setAttribute('aria-hidden', 'true'); beam.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; poly.setAttribute('fill', '#FFC72C'); poly.setAttribute('fill-opacity', '.26'); beam.append(poly); canvas.before(beam);

  Site.add('contact', {
    still: 1, warm: 0, draw(p, t, dt) {
      if (S === null && !build()) S = false; if (!S) return;
      const { w, h } = S.size(), tall = Site.stacked(), v = L.H, mail = text.querySelector('.mail').getBoundingClientRect(), box = el.getBoundingClientRect();
      // with no pointer about, sweep slowly along the address
      const idleX = mail.left - box.left + mail.width * (.42 + .34 * Math.sin((t || 0) * .55)), idleY = mail.top - box.top + mail.height * .5 + Math.sin((t || 0) * .8) * h * .02;
      // waking up: a flicker, a stretch, a look round, then work
      if (!Site.still) { if (box.top > innerHeight * .8) since = -1; else if (since < 0 && box.top < innerHeight * .4) since = 0; if (since >= 0) since += dt; hop += dt; }
      const s = since, up = s < 0 ? 0 : Site.ease(clamp((s - .55) / .8)), over = s > .55 && s < 2.4 ? Math.sin((s - .55) * 5) * Math.exp(-(s - .55) * 1.6) * 7 : 0, lamp = s < .25 ? 0 : s < .33 ? .7 : s < .5 ? 0 : s < .56 ? 1 : s < .7 ? .2 : clamp((s - .7) * 5) * (hop > .1 && hop < .17 ? .25 : 1);
      const look = s < .6 ? [w * (tall ? .62 : .66), h * 1.05] : s < 1.35 ? [w * .5, h * .06] : s < 2 ? [w * .97, h * .3] : null;
      const gx = look ? look[0] : mx ?? idleX, gy = look ? look[1] : my ?? idleY, k = Site.still ? 1 : 1 - Math.exp(-dt * (look ? 6 : 7));
      lx = lx === null ? gx : lerp(lx, gx, k); ly = ly === null ? gy : lerp(ly, gy, k);
      const free = tall ? h - Site.edges([...text.children], el).bottom - 14 : h, view = tall ? Math.max(92, h / free * 71) : 92, dist = view / (2 * Math.tan(S.cam.fov * Math.PI / 360)); S.cam.position.set(0, 0, dist); S.cam.lookAt(0, 0, 0); S.cam.updateMatrixWorld();
      const halfW = view / 2 * S.cam.aspect, bx = tall ? halfW * .42 : halfW * .72, by = -view / 2 - 1; const air = hop < .5 ? Math.sin(hop / .5 * Math.PI) * 9 : 0, land = hop > .5 && hop < 1.1 ? Math.sin((hop - .5) * 16) * Math.exp(-(hop - .5) * 6) * 5 : 0; L.root.position.set(bx, by + air, 0); L.glow.color.copy(L.off).lerp(L.lamplight, lamp);
      const tx = (lx / w * 2 - 1) * halfW, ty = (1 - ly / h * 2) * view / 2;
      // where the head should be: leaning a little toward the light, never past the arm's reach
      const sx = bx, sy = by + 10.5 + air, side = tx > bx ? 1 : -1; let ax = clamp((tx - bx) * .16, -15, 13) + side * 3, ay = 37 + clamp((ty - sy - 40) * .16, -9, 8); ay = lerp(16, ay, up) + over + land; ax = lerp(-15, ax, up);
      const reach = Math.hypot(ax, ay), max = L.A + L.B - .6; if (reach > max) { ax *= max / reach; ay *= max / reach; }
      const D = Math.hypot(ax, ay), base = Math.atan2(ax, ay), a1 = Math.acos(clamp((L.A ** 2 + D * D - L.B ** 2) / (2 * L.A * D), -1, 1)), a2 = Math.acos(clamp((L.B ** 2 + D * D - L.A ** 2) / (2 * L.B * D), -1, 1));
      const u = L.bend = L.bend === undefined ? -side : lerp(L.bend, -side, k * .6), s1 = base + a1 * u, s2 = s1 - (a1 + a2) * u;
      L.sh.rotation.z = -s1; L.elb.rotation.z = -(s2 - s1);
      L.root.updateMatrixWorld(true); v.set(0, L.B, 0).applyMatrix4(L.elb.matrixWorld); L.head.position.copy(v);
      L.hit.set(tx, ty, tall ? 26 : 34); L.head.lookAt(L.hit); L.head.updateMatrixWorld(true);
      S.render();
      // the pool of light, and the beam that joins it to the lamp
      const R = Math.min(w, h) * (tall ? .17 : .19) * lamp, P = (z) => { const q = new L.T.Vector3(0, 0, z).applyMatrix4(L.head.matrixWorld).project(S.cam); return [(q.x + 1) * w / 2, (1 - q.y) * h / 2]; }, [ex, ey] = P(15), dx = lx - ex, dy = ly - ey, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len, r0 = 11 / view * h * .9;
      lit.style.clipPath = `circle(${R}px at ${lx}px ${ly}px)`;
      const near = clamp((len - R * .7) / (R * .8)); poly.style.opacity = near * lamp;
      poly.setAttribute('d', `M${ex + nx * r0} ${ey + ny * r0}L${lx + nx * R} ${ly + ny * R}A${R} ${R} 0 0 1 ${lx - nx * R} ${ly - ny * R}L${ex - nx * r0} ${ey - ny * r0}Z`);
    }
  });
}
