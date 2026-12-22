// Shared modelling helpers.
import * as T from "three";
import { noise } from "./core.js";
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
