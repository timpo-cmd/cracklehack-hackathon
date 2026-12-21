// Shared modelling helpers.
import * as T from "three";
import { rng, noise, fbm, texture } from "./core.js";
export const V = (x, y, z) => new T.Vector3(x, y, z);
export const col = (hex, l = 0, s = 0, h = 0) => new T.Color(hex).offsetHSL(h, s, l);
export const mat = (o) => new T.MeshStandardMaterial({ roughness: 0.75, side: T.DoubleSide, ...o });
export function mesh(g, m) { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; }
/** A tapering limb through points, with a little surface irregularity. */
export function limb(points, r0, r1, m, { seg = 24, sides = 12, rough = 0.06, profile } = {}) {
  const c = new T.CatmullRomCurve3(points), g = new T.TubeGeometry(c, seg, 1, sides, false), p = g.attributes.position, q = V(), e = V();
  for (let i = 0; i <= seg; i++) {
    c.getPointAt(i / seg, e);
    const t = i / seg, r = profile ? profile(t) : r0 + (r1 - r0) * t;
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j, n = 1 + rough * (noise((j % sides) * 1.7, i * 0.9) * 2 - 1);
      q.fromBufferAttribute(p, k).sub(e).multiplyScalar(r * n).add(e);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  g.computeVertexNormals();
  return mesh(g, m);
}
/** Unit leaf along +y with its face to +z. shape(t) is the half width. */
export function leafGeo({ w = 0.25, shape = (t) => Math.sin(Math.PI * t ** 0.8) ** 0.9, curl = 0.25, fold = 0.25, thick = 0, wave = 0, n = 10, m = 4 } = {}) {
  const v = [], c = [], uv = [], ix = [];
  const side = (back) => {
    const base = v.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = i / n, hw = Math.max(0.002, shape(t)) * w;
      for (let j = -m; j <= m; j++) {
        const f = j / m, bend = curl * t * t;
        v.push(f * hw, t - bend * bend * 0.5, -bend + Math.abs(f) * fold * hw + wave * Math.sin(t * 19 + j) * Math.abs(f) * hw - (back ? thick * hw * 2.2 * (1 - f * f) : 0));
        // Pale midrib, darker lamina.
        const rib = Math.exp(-((f * 9) ** 2)) * 0.3 + (Math.abs(((t * 7 + Math.abs(f) * 1.1) % 1) - 0.5) < 0.09 ? 0.08 : 0);
        const s = 0.86 + rib + t * 0.1;
        c.push(s, s, s * 0.95);
        uv.push((f + 1) / 2, t);
      }
    }
    const k = 2 * m + 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = base + i * k + j; ix.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
  };
  side(false);
  if (thick) side(true);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
/** Instances: {p, d (direction), face (preferred normal), s: number|[x,y,z], c: Color} */
export function scatter(geo, material, items) {
  const o = new T.InstancedMesh(geo, material, items.length), m = new T.Matrix4(), x = V(), y = V(), z = V();
  items.forEach((it, i) => {
    y.copy(it.d).normalize();
    x.crossVectors(y, it.face ?? V(0, 1, 0.01));
    if (x.lengthSq() < 1e-4) x.crossVectors(y, V(0.3, 0.1, 1));
    x.normalize(); z.crossVectors(x, y);
    const s = Array.isArray(it.s) ? it.s : [it.s, it.s, it.s];
    m.makeBasis(x.clone().multiplyScalar(s[0]), y.clone().multiplyScalar(s[1]), z.clone().multiplyScalar(s[2])).setPosition(it.p);
    o.setMatrixAt(i, m);
    if (it.c) o.setColorAt(i, it.c);
  });
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}
export function lathe(pts, m, seg = 96) { return mesh(new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg), m); }

const glazes = { clay: ["#c68a66", 0.9], sage: ["#a3b397", 0.36], cream: ["#e4dac4", 0.4], "terracotta-glazed": ["#a75a40", 0.26] };
/** Rim centre at the origin, like the soil line in the app. */
export function pot(id) {
  const [hex, roughness] = glazes[id], g = new T.Group(), base = new T.Color(hex).convertLinearToSRGB(), raw = id === "clay";
  // The sprout-and-smile mark is scratched into the front of the pot.
  const cv = new OffscreenCanvas(2048, 512), x = cv.getContext("2d");
  x.fillStyle = "#fff"; x.fillRect(0, 0, 2048, 512);
  x.translate(1024, 280); x.scale(6.2, 6.2 * 0.92); x.lineWidth = 2.1; x.lineCap = x.lineJoin = "round"; x.strokeStyle = "#000"; x.filter = "blur(1.6px)";
  x.stroke(new Path2D("M0 8Q1 2 0-3Q-12 0-14-9Q-3-13 0-3Q2-16 14-17Q14-4 0-3M-9 14Q0 19 9 13"));
  const mark = x.getImageData(0, 0, 2048, 512).data;
  const at = (u, v) => 1 - mark[((Math.min(511, ((1 - v) * 512) | 0) * 2048 + Math.min(2047, (u * 2048) | 0)) * 4)] / 255;
  const paint = (withMark) => texture(2048, 512, (u, v) => {
    const n = fbm(u * 14, v * 4, 6, 14), sp = fbm(u * 170, v * 56, 2, 170), lime = raw ? Math.max(0, fbm(u * 7 + 3, v * 3, 5, 7) - 0.56) * 1.5 : 0;
    const k = raw ? 0.76 + n * 0.42 + (sp - 0.4) * 0.22 : 0.92 + n * 0.12 + (sp > 0.62 ? -0.16 : 0);
    const m = 1 - (withMark ? at(u, v) * 0.68 : 0);
    return [base.r, base.g, base.b].map((c) => (c * k * (1 - lime) + 0.86 * lime) * m);
  });
  const bump = (withMark) => texture(2048, 512, (u, v) => 0.5 + (fbm(u * 40, v * 12, 4, 40) - 0.5) * (raw ? 0.5 : 0.14) + Math.sin(v * 170 + noise(u * 9, v * 3, 9) * 4) * (raw ? 0.006 : 0.004) - (withMark ? at(u, v) * 0.6 : 0), false);
  const M = (k) => mat({ map: paint(k), bumpMap: bump(k), bumpScale: raw ? 3 : 2, roughness });
  const body = lathe([[0, -84], [34, -84], [38.5, -82], [41, -78], [47, -52], [52, -24], [54, -12]], M(true), 160);
  const rim = lathe([[53, -15], [58, -15.5], [60, -14], [61.2, -3], [61, 0.5], [59.4, 1.8], [57.4, 0.8], [56.4, -2], [55, -12]], M(false), 160);
  // Texture height follows the real height, so the mark keeps its shape.
  for (const [o, lo, hi] of [[body, -84, -12], [rim, -16, 56]]) { const q = o.geometry.attributes; for (let i = 0; i < q.uv.count; i++) q.uv.setY(i, (q.position.getY(i) - lo) / (hi - lo)); }
  // Lathes start at +z: turn them so the painted centre looks at the camera.
  body.rotation.y = rim.rotation.y = Math.PI;
  g.add(body, rim);
  const r = rng(4), soil = new T.PlaneGeometry(116, 116, 150, 150), p = soil.attributes.position;
  soil.rotateX(-Math.PI / 2);
  for (let i = 0; i < p.count; i++) {
    const X = p.getX(i), Z = p.getZ(i), R = Math.hypot(X, Z);
    p.setY(i, R > 56 ? -12 : -3 + 3 * (1 - (R / 56) ** 2) + (fbm(X * 0.16 + 20, Z * 0.16 + 20, 4, 256) - 0.5) * 6);
  }
  soil.setIndex([...soil.index.array].reduce((o, _, i, a) => { if (i % 3 === 0) { const t = [a[i], a[i + 1], a[i + 2]]; if (t.every((k) => Math.hypot(p.getX(k), p.getZ(k)) < 55.5)) o.push(...t); } return o; }, []));
  soil.computeVertexNormals();
  g.add(mesh(soil, mat({ color: "#3a261a", roughness: 1 })));
  const spot = (max) => { const a = r() * 6.283, R = Math.sqrt(r()) * max; return V(Math.cos(a) * R, -2.6 + 3 * (1 - (R / 56) ** 2), Math.sin(a) * R); };
  const dir = () => V(r() - 0.5, r() - 0.5, r() - 0.5);
  const lump = new T.IcosahedronGeometry(1, 1);
  { const q = lump.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.75 + noise(q.getX(i) * 3 + 9, q.getY(i) * 3 + q.getZ(i) * 5 + 9) * 0.5; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } lump.computeVertexNormals(); }
  g.add(scatter(lump, mat({ roughness: 1 }), Array.from({ length: 1500 }, () => ({ p: spot(54), d: dir(), s: 0.5 + r() ** 3 * 2.3, c: col("#5d4231", (r() - 0.6) * 0.09) }))));
  g.add(scatter(lump, mat({ roughness: 0.95 }), Array.from({ length: 46 }, () => ({ p: spot(53).add(V(0, 0.6, 0)), d: dir(), s: 0.7 + r() * 0.9, c: col("#d9d2c4", (r() - 0.5) * 0.1) }))));
  g.add(scatter(new T.SphereGeometry(1, 20, 14), mat({ roughness: 0.55 }), Array.from({ length: 13 }, () => ({ p: spot(50).add(V(0, 0.8, 0)), d: V(r() - 0.5, 0.15, r() - 0.5), s: [2.2 + r(), 3 + r() * 1.4, 1.7], c: col(["#a98768", "#8e8478", "#c0a184"][(r() * 3) | 0]) }))));
  return g;
}
