/* The blackboard photo starts close on the chalk engine and pulls back. Then the chalk lifts off and becomes the 3D engine from the top of the page. */
{
  const img = document.querySelector('.photos img'), box = img.parentElement, canvas = document.createElement('canvas'), { lerp, ease, clamp } = Site; const clean = new Image(); let cloud = null, spin = 0, tip = 0, lift = 0;
  clean.alt = ''; clean.style.opacity = 0; // the same board with the drawing wiped off
  if (!Site.still) Site.near(box, () => { clean.src = 'assets/img/board-clean.webp'; Site.load('assets/data/chalk.js?v=4').catch(() => {}); });
  canvas.setAttribute('aria-hidden', 'true'); if (!Site.still) box.append(clean, canvas); const mouse = Site.pointer(box);
  function build() {
    const n = CHALK.length / 2, a = Float32Array.from(CHALK, v => v / 9999), r = new Float32Array(n), k = Site.rng(12); for (let i = 0; i < n; i++) r[i] = k();
    return Dots(canvas, {
      n, attrs: { a: [2, a], b: [3, Float32Array.from(CHALK_ENGINE, v => v / 11000)], r: [1, r] },
      vert: `attribute vec2 a;attribute vec3 b;attribute float r;uniform vec3 uView;uniform vec4 uImg,uTo;uniform float uQ,uYaw,uTip,uT;varying float vA;
void main(){float l=clamp(uQ*2.-r,0.,1.);l=l*l*(3.-2.*l);vec2 from=uImg.xy+a*uImg.zw;float c=cos(uYaw),s=sin(uYaw);vec3 q=vec3(c*b.x+s*b.z,b.y,c*b.z-s*b.x);float d=cos(uTip),e=sin(uTip);q=vec3(q.x,d*q.y-e*q.z,e*q.y+d*q.z);
float z=1./(1.-q.z*.22);vec2 to=uTo.xy+vec2(q.x,-q.y)*uTo.z*z,p=mix(from,to,l);float m=sin(l*3.14159);p+=m*uTo.z*.4*vec2(sin(r*40.+uT),cos(r*61.+uT*.8)-.6);
vA=min(1.,uQ*8.)*mix(.95,.22+.78*smoothstep(-.35,.45,q.z),l);gl_Position=vec4(p.x/uView.x*2.-1.,1.-p.y/uView.y*2.,0.,1.);gl_PointSize=uView.z*mix(1.5,1.7,l)*uTo.w;}`,
      frag: 'varying float vA;void main(){gl_FragColor=vec4(1.,1.,.96,1.)*vA;}'
    });
  }
  Site.add('photos', {
    still: 1, draw(p, t, dt) {
      const r = box.getBoundingClientRect(), vh = innerHeight, seen = Site.span((vh - r.top) / r.height, .25, 1); img.style.transform = clean.style.transform = `scale(${lerp(1.9, 1, ease(seen))})`; if (Site.still || !window.CHALK || !clean.complete) return;
      const go = seen >= .99 && r.bottom > vh * .12; lift = clamp(lift + (go ? dt / 3 : -dt / 1.4)); clean.style.opacity = clamp(lift * 3 - .35);
      cloud ??= build() || false; if (!cloud) return;
      const w = box.clientWidth, h = box.clientHeight, iw = 2600, ih = 1950, s = Math.max(w / iw, h / ih);
      spin += ((mouse.x !== null ? (mouse.x / w - .5) * 2.6 : Math.sin(t * .5) * .6) - spin) * (1 - Math.exp(-dt * 4)); tip += ((mouse.y !== null ? (mouse.y / h - .5) * .9 : .22) - tip) * (1 - Math.exp(-dt * 5));
      cloud.draw({ uImg: [(w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s], uTo: [w * .315, h * .345, Math.min(w * .245, h * .36), Math.max(1, w / 700)], uQ: lift, uYaw: spin - 1.05, uTip: tip, uT: t });
    }
  });
}
