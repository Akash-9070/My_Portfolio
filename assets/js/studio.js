/* Shared 3D set-up: renderer, photo-studio reflections and a few part helpers. */
const Studio = (() => {
  if (!window.THREE) return null;
  const T = THREE;
  T.ColorManagement.legacyMode = false; T.ColorManagement.enabled = true; // read hex colours as sRGB
  function make(canvas, { ground = '#C98A00', sky = '#FFE9A8', fov = 28, film = true, light = 1.12 } = {}) {
    let r; try { r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { canvas.hidden = true; return null; }
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = film ? T.ACESFilmicToneMapping : T.LinearToneMapping; r.toneMappingExposure = light;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(fov, 1, 1, 6000);
    // reflections: a coloured room with bright softboxes and black cards
    const room = new T.Scene(), box = (w, h, d, x, y, z, c, k = 1) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); room.add(m); };
    const shell = new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.ShaderMaterial({
      side: T.BackSide, uniforms: { a: { value: new T.Color(ground) }, b: { value: new T.Color(sky) } },
      vertexShader: 'varying float y;void main(){y=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 a,b;varying float y;void main(){gl_FragColor=vec4(mix(a,b,smoothstep(-.4,.7,y)),1.);}'
    })); room.add(shell);
    box(34, 1, 16, 0, 38, 8, '#fff', 9); box(2, 30, 14, -40, 8, 14, '#fff', 5); box(2, 24, 6, 40, 6, 20, '#fff', 4);
    box(60, 5, 1, 0, 10, 44, '#080912'); box(60, 4, 1, 0, -14, 40, '#080912'); box(30, 20, 1, 0, 6, -46, '#fff', 2);
    const reflect = () => { const gen = new T.PMREMGenerator(r); scene.environment = gen.fromScene(room, .02).texture; gen.dispose(); }; reflect();
    canvas.addEventListener('webglcontextrestored', () => { reflect(); Site.redraw(); }); // phones can drop a scene when memory is short
    const key = new T.DirectionalLight('#fff', 1.7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .6; scene.add(key, key.target);
    let W = 0, H = 0, Q = 1, n = 0; if (!Site.still) r.shadowMap.autoUpdate = false;
    function size() {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (w !== W || h !== H || Q !== Site.quality) { W = w; H = h; Q = Site.quality; const dpr = devicePixelRatio || 1; r.setPixelRatio(Math.max(Math.min(dpr, .9), Math.min(dpr, w < 821 ? 1.6 : 1.75) * Q)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
      return { w, h };
    }
    return { r, scene, cam, key, size, render: () => { if (n++ % 2 === 0) r.shadowMap.needsUpdate = true; r.render(scene, cam); } };
  }
  const metal = (color, rough = .3, metalness = 1, more = {}) => new T.MeshStandardMaterial({ color, roughness: rough, metalness, ...more });
  const paint = (color, rough = .5, more = {}) => metal(color, rough, 0, more);
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent?.add(m); return m; }
  // a rod between two points
  function rod(a, b, r1, r2, mat, parent) {
    const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), m = mesh(new T.CylinderGeometry(r2, r1, d.length(), 20), mat, 0, 0, 0, parent);
    m.position.copy(A).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return m;
  }
  return { make, metal, paint, mesh, rod };
})();
