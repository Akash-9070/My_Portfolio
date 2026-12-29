/* A small helper that draws many dots on the graphics chip. attrs: { name: [numbers per dot, Float32Array] }. */
const Dots = (canvas, { n, attrs, vert, frag }) => {
  const g = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null;
  const prog = g.createProgram();
  for (const [type, src] of [[g.VERTEX_SHADER, vert], [g.FRAGMENT_SHADER, frag]]) { const s = g.createShader(type); g.shaderSource(s, 'precision highp float;' + src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(s)); return null; } g.attachShader(prog, s); }
  g.linkProgram(prog); g.useProgram(prog); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  const bufs = {}, locs = {};
  const set = (name, size, data) => { const b = bufs[name] ||= g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); const l = g.getAttribLocation(prog, name); if (l >= 0) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, size, g.FLOAT, false, 0, 0); } };
  for (const k in attrs) set(k, ...attrs[k]);
  function draw(uniforms) {
    const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight, W = Math.round(w * r), H = Math.round(h * r); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); uniforms.uView = [w, h, r];
    for (const k in uniforms) { const l = locs[k] ??= g.getUniformLocation(prog, k), v = uniforms[k]; if (l === null) continue; typeof v === 'number' ? g.uniform1f(l, v) : g['uniform' + v.length + 'f'](l, ...v); }
    g.drawArrays(g.POINTS, 0, n);
  }
  return { set, draw };
};
