/* A small helper that draws many dots on the graphics chip. attrs: { name: [numbers per dot, Float32Array] }.
   It starts on the first draw, and starts again if the device drops it (phones do this when memory is short). */
const Dots = (canvas, { n, attrs, vert, frag }) => {
  const data = { ...attrs }; let g = null, prog, bufs, locs, dead = false;
  function upload(name) { const [size, a] = data[name], b = bufs[name] = bufs[name] || g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); const l = g.getAttribLocation(prog, name); if (l >= 0) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, size, g.FLOAT, false, 0, 0); } }
  function start() {
    g = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g || g.isContextLost()) { dead = !g; g = null; return; }
    prog = g.createProgram(); bufs = {}; locs = {};
    for (const [type, src] of [[g.VERTEX_SHADER, vert], [g.FRAGMENT_SHADER, frag]]) { const s = g.createShader(type); g.shaderSource(s, 'precision highp float;' + src); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) { console.error(g.getShaderInfoLog(s)); dead = true; g = null; return; } g.attachShader(prog, s); }
    g.linkProgram(prog); g.useProgram(prog); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); for (const k in data) upload(k);
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); g = null; dead = true; });
  canvas.addEventListener('webglcontextrestored', () => { dead = false; Site.redraw(); });
  return {
    set(name, size, a) { data[name] = [size, a]; if (g) upload(name); },
    draw(uniforms) {
      if (!g && !dead) start(); if (!g) return;
      const r = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight, W = Math.round(w * r), H = Math.round(h * r); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); uniforms.uView = [w, h, r];
      for (const k in uniforms) { if (!(k in locs)) locs[k] = g.getUniformLocation(prog, k); const l = locs[k], v = uniforms[k]; if (l === null) continue; if (typeof v === 'number') g.uniform1f(l, v); else g['uniform' + v.length + 'f'](l, ...v); }
      g.drawArrays(g.POINTS, 0, n);
    }
  };
};
