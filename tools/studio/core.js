// Offline renderer: averages many shadow-mapped lights, lens and pixel offsets
// into one float image, which gives soft shadows, sky light and depth of field.
import * as T from "three";
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const halton = (i, b) => {
  let f = 1, r = 0;
  for (; i > 0; i = Math.floor(i / b)) r += (f /= b) * (i % b);
  return r;
};
const lattice = new Float32Array(65536).map(rng(5));
// Tileable value noise; p is the period in cells.
export function noise(x, y, p = 256) {
  const xi = Math.floor(x), yi = Math.floor(y), s = (t) => t * t * (3 - 2 * t);
  const m = (v) => ((v % p) + p) % p, g = (a, b) => lattice[(m(b) % 256) * 256 + (m(a) % 256)];
  const u = s(x - xi), v = s(y - yi);
  return (g(xi, yi) * (1 - u) + g(xi + 1, yi) * u) * (1 - v) + (g(xi, yi + 1) * (1 - u) + g(xi + 1, yi + 1) * u) * v;
}
export const fbm = (x, y, o = 5, p = 8) => {
  let a = 0.5, r = 0;
  for (let i = 0; i < o; i++, a /= 2, x *= 2, y *= 2, p *= 2) r += a * noise(x, y, p);
  return r;
};
export function texture(w, h, fn, srgb = true) {
  const d = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = fn(x / w, y / h), i = (y * w + x) * 4;
      for (let k = 0; k < 3; k++) d[i + k] = Math.max(0, Math.min(255, (c.length ? c[k] : c) * 255));
      d[i + 3] = 255;
    }
  const t = new T.DataTexture(d, w, h);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 16;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}
let gl;
export function renderer() {
  if (!gl) {
    gl = new T.WebGLRenderer({ antialias: false, alpha: true, preserveDrawingBuffer: true });
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = T.PCFShadowMap;
    gl.toneMapping = T.NoToneMapping;
    gl.setClearColor(0, 0);
    gl.autoClear = false;
  }
  return gl;
}
const quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const vs = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const addMat = new T.ShaderMaterial({
  uniforms: { a: { value: null }, k: { value: 1 } }, vertexShader: vs,
  fragmentShader: "uniform sampler2D a;uniform float k;varying vec2 v;void main(){gl_FragColor=texture2D(a,v)*k;}",
  blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor,
  depthTest: false, depthWrite: false,
});
const quad = new T.Mesh(new T.PlaneGeometry(2, 2), addMat);
const quadScene = new T.Scene().add(quad);
/** view: {pos, pitch, focal, focus, lens, frame:[l,t,w,h] in tan units}; lights(i,n) → [{dir,color}] */
export function accumulate(scene, view, w, h, n, lights, shadow) {
  const g = renderer();
  g.setSize(w, h, false);
  const opt = { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter };
  const one = new T.WebGLRenderTarget(w, h, { ...opt, type: T.HalfFloatType }), sum = new T.WebGLRenderTarget(w, h, { ...opt, depthBuffer: false });
  const cam = new T.PerspectiveCamera();
  cam.rotation.x = view.pitch;
  const right = new T.Vector3(1, 0, 0), up = new T.Vector3(0, 1, 0).applyEuler(cam.rotation);
  const lamps = lights(0, n).map(() => {
    const l = new T.DirectionalLight(0xffffff, 1);
    l.castShadow = true;
    l.shadow.mapSize.set(shadow.size ?? 2048, shadow.size ?? 2048);
    Object.assign(l.shadow.camera, { left: -shadow.r, right: shadow.r, top: shadow.r, bottom: -shadow.r, near: 1, far: shadow.r * 6 });
    l.shadow.normalBias = shadow.bias ?? 0.6;
    l.shadow.bias = -0.0004;
    l.target.position.set(...shadow.at);
    scene.add(l, l.target);
    return l;
  });
  g.setRenderTarget(sum); g.setClearColor(0, 0); g.clear();
  const near = 20, far = 6000, [L, Tp, W, H] = view.frame;
  for (let i = 0; i < n; i++) {
    lights(i, n).forEach((s, k) => {
      lamps[k].position.copy(s.dir).multiplyScalar(shadow.r * 3).add(lamps[k].target.position);
      lamps[k].color.setRGB(...s.color);
    });
    const jx = (halton(i + 1, 2) - 0.5) * (W / w) * 1.3, jy = (halton(i + 1, 3) - 0.5) * (H / h) * 1.3;
    const a = halton(i + 1, 5) * Math.PI * 2, r = Math.sqrt(halton(i + 1, 7)) * (view.lens || 0), lx = Math.cos(a) * r, ly = Math.sin(a) * r;
    cam.position.copy(view.pos).addScaledVector(right, lx).addScaledVector(up, ly);
    const sx = -lx / view.focus + jx, sy = -ly / view.focus + jy;
    cam.projectionMatrix.makePerspective((L + sx) * near, (L + W + sx) * near, (Tp + sy) * near, (Tp - H + sy) * near, near, far);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    g.setRenderTarget(one); g.clear(); g.render(scene, cam);
    addMat.uniforms.a.value = one.texture; addMat.uniforms.k.value = 1 / n;
    quad.material = addMat; g.setRenderTarget(sum); g.render(quadScene, quadCam);
  }
  lamps.forEach((l) => { scene.remove(l, l.target); l.shadow.map?.dispose(); l.dispose(); });
  const px = new Float32Array(w * h * 4);
  g.readRenderTargetPixels(sum, 0, 0, w, h, px);
  g.setRenderTarget(null); one.dispose(); sum.dispose();
  return px;
}
const film = (x) => { x = Math.max(0, x); return Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)); };
const srgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
/** layers: [pixels, [r,g,b]] summed, then graded into a WebP data URL. */
export async function develop(layers, w, h, { alpha = false, soft = 0, quality = 0.86, exposure = 1, size = 1 } = {}) {
  const c = new OffscreenCanvas(w, h), x = c.getContext("2d"), im = x.createImageData(w, h), r = rng(1);
  for (let y = 0; y < h; y++)
    for (let q = 0; q < w; q++) {
      const s = ((h - 1 - y) * w + q) * 4, d = (y * w + q) * 4, a = alpha ? Math.min(1, layers[0][0][s + 3]) : 1;
      const grain = (r() - 0.5) * 1.6;
      const v = [0, 1, 2].map((k) => { let t = 0; for (const [p, m] of layers) t += p[s + k] * m[k]; return (t * exposure) / Math.max(a, 0.004); });
      // A touch of grey in strong colours, as film and paint both have.
      const grey = v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
      for (let k = 0; k < 3; k++) im.data[d + k] = srgb(film(v[k] + (grey - v[k]) * soft)) * 255 + grain;
      im.data[d + 3] = a * 255;
    }
  x.putImageData(im, 0, 0);
  let out = c;
  if (size !== 1) { out = new OffscreenCanvas(w * size, h * size); const z = out.getContext("2d"); z.imageSmoothingQuality = "high"; z.drawImage(c, 0, 0, out.width, out.height); }
  const b = await out.convertToBlob({ type: "image/webp", quality });
  return new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.readAsDataURL(b); });
}
export const dome = (i, n, seed = 0) => {
  const u = halton(i + 1 + seed, 2), v = halton(i + 1 + seed, 3) * Math.PI * 2, r = Math.sqrt(u);
  return new T.Vector3(Math.cos(v) * r, Math.sqrt(1 - u), Math.sin(v) * r);
};
export const cone = (dir, spread, i) => {
  const a = halton(i + 1, 2) * Math.PI * 2, r = Math.sqrt(halton(i + 1, 3)) * spread, t = new T.Vector3(0, 1, 0).cross(dir).normalize(), b = dir.clone().cross(t);
  return dir.clone().addScaledVector(t, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).normalize();
};
export const PITCH = (-11.5 * Math.PI) / 180;
