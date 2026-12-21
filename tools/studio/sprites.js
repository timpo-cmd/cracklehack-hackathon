// Potted plants: every rescue species as a small 3D model, photographed once per growth stage.
import * as T from "three";
import { accumulate, develop, rng, noise, texture, dome, cone, PITCH } from "./core.js";
import { V, col, mat, limb, leafGeo, scatter, lathe, pot } from "./models.js";
import { endangered as rescue } from "../../src/domain/endangered.ts";
const TAU = Math.PI * 2, GA = 2.39996, H = 280, W = 240, PX = 4;
const herbs = {
  basil: { form: "basil", look: { leaf: "#6fae45", dark: "#3f7330" } },
  chives: { form: "chives", look: { leaf: "#5f9a55", dark: "#2f6038", bloom: "#b58ac0" } },
  sunflower: { form: "sunflower", look: { leaf: "#6f9c45", dark: "#41682f", bloom: "#f5b829" } },
};
const book = { ...herbs, ...rescue };
export const allSpecies = Object.keys(book);
const grow = [0.2, 0.42, 0.66, 0.86, 1];
const polar = (a, up) => V(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up));
const vm = (o) => mat({ vertexColors: true, roughness: 0.55, ...o });
const barkMat = (hex, k = 1) => {
  const c = new T.Color(hex).convertLinearToSRGB();
  const f = (u, v) => 0.62 + noise(u * 22, v * 9 * k, 22) * 0.45 + (noise(u * 60, v * 60, 60) - 0.5) * 0.25;
  const m = mat({ map: texture(256, 512, (u, v) => { const n = f(u, v); return [c.r * n, c.g * n, c.b * n]; }), bumpMap: texture(256, 512, (u, v) => f(u, v) * 0.7, false), bumpScale: 3, roughness: 0.95 });
  return m;
};
const needle = leafGeo({ w: 0.075, shape: (t) => Math.min(1, t * 6) * (1 - t ** 5), curl: 0.12, fold: 0.5, n: 4, m: 1 });
const broad = leafGeo({ w: 0.27, curl: 0.35, fold: 0.22 }), strap = leafGeo({ w: 0.075, shape: (t) => (1 - t) ** 0.6 * Math.min(1, 0.55 + t * 3), curl: 0.5, fold: 0.5, n: 14, m: 2 });
const petal = leafGeo({ w: 0.36, shape: (t) => Math.sin(Math.PI * t ** 1.4) ** 0.7, curl: 0.35, fold: 0.3 });
const flowers = (list, hex, n = 5, s = 9) => {
  const P = [], C = [];
  for (const { p, d } of list) {
    const u = V(0.3, 1, 0.2).cross(d).normalize(), w = d.clone().cross(u);
    for (let k = 0; k < n; k++) { const a = (k / n) * TAU; P.push({ p, d: u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)).addScaledVector(d, 0.35), face: d, s, c: col(hex, k % 2 ? -0.015 : 0) }); }
    for (let k = 0; k < 8; k++) C.push({ p: p.clone().addScaledVector(d, s * 0.16).addScaledVector(u, Math.cos(k * GA) * s * 0.1).addScaledVector(w, Math.sin(k * GA) * s * 0.1), d, s: s * 0.075, c: col("#e8a526") });
  }
  return [scatter(petal, vm({ roughness: 0.6 }), P), scatter(new T.SphereGeometry(1, 8, 6), mat(), C)];
};
/** Needles all round a twig that runs p0 → p1 with a sag. */
function twig(out, limbs, p0, p1, sag, len, r, look, { gap = 1.5, ring = 5, flat = 0.4, spread = 0.95 } = {}) {
  const c = new T.QuadraticBezierCurve3(p0, p0.clone().lerp(p1, 0.55).add(V(0, sag, 0)), p1), L = c.getLength(), n = Math.max(4, Math.round(L / gap)), q = V(), t = V();
  limbs.push([p0, c.getPoint(0.5), p1, Math.max(0.5, L * 0.018)]);
  for (let i = 0; i < n; i++) {
    const u = (i + 1) / n; c.getPoint(u, q); c.getTangent(u, t);
    const s = V(0.02, 1, 0.01).cross(t).normalize(), up = t.clone().cross(s);
    for (let k = 0; k < ring; k++) { const a = (k / ring) * TAU + i * 0.9; out.push({ p: q.clone(), d: t.clone().multiplyScalar(spread * (0.6 + u * 0.7)).addScaledVector(s, Math.cos(a)).addScaledVector(up, Math.sin(a) * flat + 0.12), face: V(0, 1, 0.2), s: len * (1 - 0.35 * u) * (0.8 + r() * 0.35), c: col(look.leaf, (r() - 0.62) * 0.12 + u * 0.05, 0, (r() - 0.5) * 0.02) }); }
  }
}
const limbs = (g, list, m) => list.forEach(([a, b, c, w]) => g.add(limb([a, b, c], w, w * 0.45, m, { seg: 8, sides: 6 })));
const crown = {
  conifer(g, look, r) {
    const v = look.variant, bark = barkMat(look.bark), N = [], B = [], narrow = v === "narrow", soft = v === "feather", levels = narrow ? 26 : 19;
    g.add(limb([V(0, -4, 0), V(1, 70, 0), V(-0.5, 140, 0.5), V(0, 194, 0)], narrow ? 9 : 5.6, 0.8, bark, { seg: 40, sides: 18, profile: (t) => (narrow ? 8.5 : 5.4) * (1 - t) ** 0.9 + 0.7 + (t < 0.06 ? (0.06 - t) * 40 : 0) }));
    for (let i = 0; i < levels; i++) {
      const t = i / levels, y = 24 + t * 162, L = (narrow ? 40 * (1 - t * 0.8) : 72 * (1 - t) ** 0.85 + 5) * (0.9 + r() * 0.2), m = 6 + (i % 2);
      for (let k = 0; k < m; k++) {
        const a = (k / m) * TAU + i * 1.1 + r() * 0.3, d = polar(a, soft ? 0.25 : narrow ? 0.15 : -0.12 + t * 0.7), p0 = V(0, y, 0), p1 = p0.clone().addScaledVector(d, L);
        twig(N, B, p0, p1, L * (soft ? 0.05 : 0.14), 9.5 - t * 3, r, look, { flat: soft ? 0.12 : 0.55 });
        if (L > 18) for (const s of [-1, 1]) for (const u of [0.38, 0.62]) twig(N, B, p0.clone().lerp(p1, u).add(V(0, L * 0.05, 0)), p0.clone().lerp(p1, u).addScaledVector(polar(a + s * 0.8, soft ? 0.1 : -0.15), L * (0.5 - u * 0.3)), 1, 8 - t * 3, r, look, { flat: soft ? 0.12 : 0.55, gap: 1.8 });
      }
    }
    twig(N, B, V(0, 184, 0), V(0, 204, 0), 0, 6, r, look, { flat: 1 });
    limbs(g, B, bark); g.add(scatter(needle, vm(), N));
  },
  araucaria(g, look, r) {
    const bark = barkMat(look.bark, 2), N = [], B = [], spiky = look.variant === "spiky";
    if (spiky) {
      g.add(limb([V(0, -4, 0), V(1, 90, 0), V(0, 196, 0)], 8.5, 2, bark, { seg: 40, sides: 18 }));
      const scale = [];
      for (let i = 0; i < 13; i++) for (let k = 0; k < 6; k++) {
        const t = i / 12, a = (k / 6) * TAU + i * 0.52, y = 52 + t * 138, L = 24 + Math.sin((0.18 + t * 0.78) * Math.PI) * 46, p0 = V(0, y, 0), p1 = p0.clone().addScaledVector(polar(a, 0.12), L).add(V(0, L * 0.2, 0));
        twig(scale, B, p0, p1, -L * 0.16, 8.4, r, look, { gap: 1.7, ring: 6, flat: 1, spread: 1.1 });
      }
      twig(scale, B, V(0, 186, 0), V(0, 208, 0), 0, 7, r, look, { flat: 1, ring: 7 });
      limbs(g, B, bark); g.add(scatter(leafGeo({ w: 0.2, shape: (t) => (1 - t) ** 0.7, curl: -0.15, fold: 0.4, n: 4, m: 1 }), vm({ roughness: 0.4 }), scale));
      return;
    }
    g.add(limb([V(0, -4, 0), V(-2, 70, 0), V(0, 168, 0)], 7, 3.2, bark, { seg: 40, sides: 18 }));
    for (let i = 0; i < 17; i++) {
      const a = i * GA, y = 122 + (i % 5) * 11, L = 36 + (1 - (i % 5) / 5) * 40, e = V(Math.cos(a) * L, y + 30 + (i % 3) * 5, Math.sin(a) * L);
      B.push([V(0, y, 0), V(Math.cos(a) * L * 0.62, y + 3, Math.sin(a) * L * 0.62), e, 2.3]);
      for (let k = 0; k < 9; k++) twig(N, [], e.clone().add(V(0, -5, 0)), e.clone().addScaledVector(polar(k * GA, 0.3 + (k % 3) * 0.3), 19), 2, 9, r, look, { flat: 0.9, gap: 1.8 });
    }
    limbs(g, B, bark); g.add(scatter(needle, vm(), N));
  },
  palm(g, look, r) {
    const v = look.variant, bark = barkMat(look.bark, 0.6), top = v === "stout" ? 40 : v === "bottle" ? 100 : 104, N = [];
    const prof = v === "bottle" ? (t) => 7 + 17 * Math.exp(-(((t - 0.3) / 0.3) ** 2)) + (t < 0.08 ? 4 : 0) : v === "stout" ? (t) => 21 - 5 * t + Math.sin(t * 9) : (t) => 10 - 3 * t + (t < 0.1 ? (0.1 - t) * 50 : 0);
    g.add(limb([V(0, -4, 0), V(0, top / 2, 0), V(0, top, 0)], 1, 1, bark, { seg: 60, sides: 32, rough: 0.05, profile: (t) => prof(t) * (1 + (v === "stout" ? 0 : 0.035) * Math.sign(Math.sin(t * 75))) }));
    if (v === "stout") { const S = []; for (let i = 0; i < 230; i++) { const t = i / 230, a = i * GA; S.push({ p: V(Math.cos(a) * prof(t) * 0.94, t * top, Math.sin(a) * prof(t) * 0.94), d: V(Math.cos(a) * 0.7, 1, Math.sin(a) * 0.7), face: polar(a, 0), s: [15, 8, 12], c: col(look.bark, (r() - 0.5) * 0.12) }); } g.add(scatter(leafGeo({ w: 0.3, shape: (t) => 1 - t ** 2, n: 4, m: 2, curl: -0.2 }), vm({ roughness: 0.95 }), S)); }
    if (v === "bottle") g.add(limb([V(0, 97, 0), V(0, 112, 0), V(0, 126, 0)], 7, 3.4, mat({ color: look.leaf, roughness: 0.45 }), { sides: 24, rough: 0.02 }));
    const y0 = v === "bottle" ? 122 : top - 1, st = mat({ color: col(look.leaf, 0.04), roughness: 0.6 });
    if (v === "fan") {
      for (let i = 0; i < 11; i++) {
        const a = i * GA, up = 0.25 + (i / 11) * 1.05, d = polar(a, up), L = 38 + r() * 9, e = V(0, y0, 0).addScaledVector(d, L), s = V(0, 1, 0.02).cross(d).normalize(), f = d.clone().cross(s);
        g.add(limb([V(0, y0 - 4, 0), V(0, y0, 0).addScaledVector(d, L * 0.5).add(V(0, 3, 0)), e], 1.6, 1, st, { seg: 8, sides: 6 }));
        for (let k = 0; k < 27; k++) { const q = (k / 26 - 0.5) * 3.7; N.push({ p: e.clone(), d: d.clone().multiplyScalar(Math.cos(q)).addScaledVector(s, Math.sin(q)).addScaledVector(f, (k % 2) * 0.07), face: f, s: [50, 40 - Math.abs(q) * 4.5, 30], c: col(look.leaf, (r() - 0.5) * 0.05 + (k % 2) * 0.03) }); }
      }
      g.add(scatter(strap, vm({ roughness: 0.45 }), N)); return;
    }
    const n = v === "stout" ? 24 : 13;
    for (let i = 0; i < n; i++) {
      const a = i * GA + 0.4, up = v === "stout" ? 0.12 + (i / n) * 1.25 : 0.35 + (i / n) * 0.95, L = v === "stout" ? 92 - i * 0.6 : 96, d = polar(a, up), drop = v === "stout" ? 14 : 52 * (1.15 - i / n);
      const c = new T.QuadraticBezierCurve3(V(0, y0, 0), V(0, y0, 0).addScaledVector(d, L * 0.6).add(V(0, 8, 0)), V(0, y0, 0).addScaledVector(d, L).add(V(0, -drop, 0))), q = V(), t = V();
      g.add(limb([0, 0.33, 0.66, 1].map((u) => c.getPoint(u)), 1.7, 0.4, st, { seg: 16, sides: 6 }));
      for (let k = 3; k < 44; k++) { const u = k / 44; c.getPoint(u, q); c.getTangent(u, t); const s = V(0, 1, 0.01).cross(t).normalize(), f = t.clone().cross(s); for (const z of [-1, 1]) N.push({ p: q.clone(), d: s.clone().multiplyScalar(z).addScaledVector(t, 0.55 + u * 0.6).addScaledVector(f, 0.28), face: f, s: (v === "stout" ? 19 : 27) * Math.sin(Math.PI * (0.16 + u * 0.8)) + 4, c: col(look.leaf, (r() - 0.55) * 0.08) }); }
    }
    g.add(scatter(strap, vm({ roughness: 0.42 }), N));
  },
  cactus(g, look, r, bloom) {
    const R = 44, ribs = 21, geo = new T.SphereGeometry(1, 252, 90), p = geo.attributes.position, rib = (a) => 1 - 0.13 * (0.5 - 0.5 * Math.cos(a * ribs)) ** 1.5, prof = (y) => 1 - 0.09 * Math.exp(-(((y - 1) / 0.18) ** 2)), S = [];
    const c = [], q = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = rib(Math.atan2(z, x)), a = 1 - (1 - k) * Math.min(1, (1 - Math.abs(y)) * 4); p.setXYZ(i, x * R * a, 40 + y * R * 0.95 * prof(y), z * R * a); q.set(look.leaf).offsetHSL(0, 0, (a - 0.95) * 0.9 - 0.05 + y * 0.03); c.push(q.r, q.g, q.b); }
    geo.setAttribute("color", new T.Float32BufferAttribute(c, 3)); geo.computeVertexNormals();
    const b = new T.Mesh(geo, vm({ roughness: 0.5 })); b.castShadow = b.receiveShadow = true; g.add(b);
    const wool = [];
    for (let k = 0; k < ribs; k++) for (let j = 1; j < 16; j++) {
      const a = (k / ribs) * TAU, th = 0.2 + (j / 16) * 2.2, n = V(Math.cos(a) * Math.sin(th), Math.cos(th), Math.sin(a) * Math.sin(th)), P = V(n.x * R, 40 + n.y * R * 0.95, n.z * R), u = V(-Math.sin(a), 0, Math.cos(a)), w = n.clone().cross(u);
      wool.push({ p: P, d: n, s: [1.5, 0.9, 1.5], c: col("#efe3bd") });
      for (let m = 0; m < 11; m++) { const f = (m / 10) * TAU; S.push({ p: P, d: m ? n.clone().multiplyScalar(0.5).addScaledVector(u, Math.cos(f)).addScaledVector(w, Math.sin(f)) : n, s: [1, m ? 8 + r() * 2.5 : 10.5, 1], c: col("#e9c65c", (r() - 0.4) * 0.14) }); }
    }
    for (let i = 0; i < 420; i++) { const a = i * GA, d = Math.sqrt(i / 420) * 13; wool.push({ p: V(Math.cos(a) * d, 79.6 - d * d * 0.018, Math.sin(a) * d), d: V(r() - 0.5, 1, r() - 0.5), s: 1.5, c: col("#f0e4b8", -r() * 0.08) }); }
    g.add(scatter(new T.ConeGeometry(0.3, 1, 5).translate(0, 0.5, 0), mat({ roughness: 0.4 }), S), scatter(new T.IcosahedronGeometry(1, 1), mat({ roughness: 1 }), wool));
    if (bloom) g.add(...flowers(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * TAU; return { p: V(Math.cos(a) * 12.5, 80, Math.sin(a) * 12.5), d: V(Math.cos(a) * 0.35, 1, Math.sin(a) * 0.35 + 0.25).normalize() }; }), look.bloom, 14, 7));
  },
  aloe(g, look, r, bloom) {
    const L = [], S = [], fat = leafGeo({ w: 0.2, shape: (t) => (1 - t) ** 0.62 * Math.min(1, 0.75 + t), curl: -0.42, fold: 0.5, thick: 0.45, n: 14, m: 3 });
    for (let arm = 0; arm < 5; arm++) for (let j = 0; j < 17; j++) {
      const t = j / 16, a = (arm / 5) * TAU + t * 3.6, up = 0.16 + t * 1.12, s = 78 - t * 56, d = polar(a, up), base = V(Math.cos(a) * 7 * (1 - t), 5 + t * 15, Math.sin(a) * 7 * (1 - t));
      L.push({ p: base, d, face: V(-d.x * 0.6, 1, -d.z * 0.6), s: [s * 1.25, s, s], c: col(look.leaf, (r() - 0.5) * 0.05 - (1 - t) * 0.03) });
      S.push({ p: base.clone().addScaledVector(d, s * 0.94).add(V(-d.x * s * 0.02, s * 0.36 * Math.cos(up), -d.z * s * 0.02)), d, s: [0.8, 4, 0.8], c: col("#5a2e33") });
    }
    g.add(scatter(fat, vm({ roughness: 0.5 }), L));
    if (bloom) { const B = []; g.add(limb([V(0, 16, 0), V(4, 64, 0), V(2, 114, 0)], 2.3, 1.2, mat({ color: "#7d7f58" }))); for (let i = 0; i < 78; i++) { const t = i / 78, a = i * GA; B.push({ p: V(2.6 + Math.cos(a) * 1.5, 74 + t * 40, Math.sin(a) * 1.5), d: V(Math.cos(a), -0.75 + t * 1.5, Math.sin(a)), s: [2.1, 15 - t * 9, 2.1], c: col(look.bloom, t * 0.06 - 0.03) }); } g.add(scatter(new T.CapsuleGeometry(0.5, 0.7, 4, 10).translate(0, 0.6, 0), mat({ roughness: 0.5 }), B)); }
  },
  flytrap(g, look, r, bloom) {
    const P = [], C = [], lobe = new T.SphereGeometry(1, 26, 16, 0, Math.PI, 0, Math.PI), petiole = leafGeo({ w: 0.15, shape: (t) => 0.25 + Math.sin(Math.PI * t) ** 2 * (0.4 + t), curl: 0.22, fold: 0.35 });
    const red = vm({ roughness: 0.42 }), p = lobe.attributes.position, cc = [];
    for (let i = 0; i < p.count; i++) { const e = Math.hypot(p.getX(i), p.getY(i)), k = Math.max(0, Math.min(1, (e - 0.72) * 4)), q = new T.Color("#c93a35").lerp(new T.Color(look.leaf), k).offsetHSL(0, 0, (noise(p.getX(i) * 9 + 20, p.getY(i) * 9 + 20) - 0.5) * 0.08); cc.push(q.r, q.g, q.b); }
    lobe.setAttribute("color", new T.Float32BufferAttribute(cc, 3));
    for (let i = 0; i < 19; i++) {
      const a = i * GA + 0.8, t = i / 19, up = 0.2 + t * 1.05, d = polar(a, up), L = 60 - t * 8 + r() * 10, e = V(0, 1, 0).addScaledVector(d, L).add(V(0, -L * 0.14, 0));
      P.push({ p: V(0, 1, 0), d, face: V(-d.x * 0.5, 1, -d.z * 0.5), s: [L * 1.1, L, L * 0.6], c: col(look.leaf, (r() - 0.5) * 0.06) });
      const hinge = d.clone(), side = V(0, 1, 0.02).cross(d).normalize(), upv = d.clone().cross(side), s = 11 + r() * 4;
      for (const z of [-1, 1]) {
        const m = new T.Mesh(lobe, red), n = upv.clone().multiplyScalar(0.72).addScaledVector(side, -z * 0.7).normalize(), out = side.clone().multiplyScalar(z).addScaledVector(upv, 0.72 * 1).normalize();
        const o = hinge.clone().cross(n).normalize().multiplyScalar(1);
        m.matrixAutoUpdate = false; m.matrix.makeBasis(out.clone().multiplyScalar(s * 0.62), hinge.clone().multiplyScalar(s), n.clone().multiplyScalar(-s * 0.26)).setPosition(e.clone().addScaledVector(out, s * 0.58).addScaledVector(hinge, s * 0.8));
        m.castShadow = m.receiveShadow = true; g.add(m);
        for (let k = 0; k < 15; k++) { const f = ((k + 0.5) / 15 - 0.5) * 2.5; C.push({ p: e.clone().addScaledVector(hinge, s * 0.8).addScaledVector(out, s * (0.58 + 0.6 * Math.cos(f))).addScaledVector(hinge, Math.sin(f) * s), d: out.clone().multiplyScalar(0.5 + 0.5 * Math.cos(f)).addScaledVector(hinge, Math.sin(f) * 0.5).addScaledVector(n, 0.6), s: [0.75, 6, 0.75], c: col(look.leaf, 0.09) }); }
      }
    }
    g.add(scatter(petiole, vm({ roughness: 0.45 }), P), scatter(new T.ConeGeometry(0.4, 1, 5).translate(0, 0.5, 0), mat(), C));
    if (bloom) { g.add(limb([V(0, 2, 0), V(-4, 80, 0), V(2, 140, 0)], 1.5, 0.9, mat({ color: look.leaf }))); g.add(...flowers([[2, 146, 3], [-12, 138, 5], [14, 135, 4], [-3, 128, 9]].map(([x, y, z]) => ({ p: V(x, y, z), d: V(x * 0.03, 0.5, 1).normalize() })), look.bloom, 5, 11)); for (const [x, y] of [[-12, 138], [14, 135]]) g.add(limb([V(0, 122, 0), V(x * 0.6, 128, 2), V(x, y, 4)], 0.8, 0.6, mat({ color: look.leaf }), { sides: 6 })); }
  },
  pitcher(g, look, r) {
    const L = [], cup = look.bloom, blade = leafGeo({ w: 0.2, shape: (t) => Math.sin(Math.PI * t ** 0.85) ** 0.7, curl: 0.4, fold: 0.28, wave: 0.05, n: 20 });
    g.add(limb([V(0, -3, 0), V(1, 24, 0), V(0, 48, 0)], 4, 2.6, mat({ color: "#7c7046" })));
    for (let i = 0; i < 11; i++) { const a = i * GA + 1, t = i / 11, d = polar(a, 0.3 + t * 0.95); L.push({ p: V(0, 8 + t * 40, 0), d, face: V(-d.x, 1.3, -d.z), s: 80 - t * 24, c: col(look.leaf, (r() - 0.5) * 0.06) }); }
    g.add(scatter(blade, vm({ roughness: 0.38 }), L));
    const c = new T.Color(cup).convertLinearToSRGB(), skin = mat({ map: texture(512, 512, (u, v) => { const n = noise(u * 26, v * 20, 26), k = n > 0.66 ? 0.45 : 0.85 + n * 0.4, y = v * 0.3; return [c.r * k + y * 0.4, c.g * k + y * 0.55, c.b * k + y * 0.1]; }), roughness: 0.32 }), lip = mat({ color: "#8e1f2f", roughness: 0.18 });
    for (const [x, z, s, y0] of [[-70, 30, 0.95, 0], [64, 42, 1.05, 2], [12, 62, 0.8, 0], [88, -20, 0.8, 8], [-94, -14, 0.75, 6]]) {
      const o = new T.Group(); o.position.set(x, y0 - 6, z); o.scale.setScalar(s); o.rotation.set(0.05, x > 0 ? -0.6 : 0.6, x > 0 ? 0.12 : -0.12);
      const body = lathe([[0, 0], [7, 1], [14, 7], [18, 17], [18.5, 27], [16, 36], [15, 42]], skin, 48), inner = lathe([[14.4, 42], [14, 30], [0, 12]], mat({ color: "#3c0d14" }), 40);
      const ring = new T.TorusGeometry(15.6, 2.7, 14, 90), q = ring.attributes.position; for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getY(i), q.getX(i)); q.setZ(i, q.getZ(i) * (1 + 0.16 * Math.sin(a * 44))); } ring.rotateX(Math.PI / 2); ring.computeVertexNormals();
      const rim = new T.Mesh(ring, lip); rim.position.y = 42.5; rim.castShadow = true;
      const lid = scatter(leafGeo({ w: 0.44, shape: (t) => Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.05)) ** 0.5, curl: 0.4, fold: 0.2 }), vm({ roughness: 0.35 }), [{ p: V(0, 43, -15), d: V(0, 1, 0.12), face: V(0, 0.2, 1), s: 38, c: col(cup, 0.05) }]);
      o.add(body, inner, rim, lid); g.add(o);
      g.add(limb([V(x * 0.55, 40, z * 0.55), V(x * 1.15, 24, z * 1.1), V(x * 1.06, y0 - 5, z), V(x, y0 - 5, z)], 1, 1.7, mat({ color: look.leaf }), { sides: 8 }));
    }
  },
  tree(g, look, r, bloom) {
    const v = look.variant, bark = barkMat(look.bark), tips = [], L = [], baobab = v === "baobab", feather = v === "feather";
    g.add(limb([V(0, -5, 0), V(baobab ? 0 : 2, 46, 0), V(0, baobab ? 146 : 92, 0)], 1, 1, bark, { seg: 40, sides: 32, rough: baobab ? 0.05 : 0.12, profile: baobab ? (t) => 27 - 8 * t ** 2 + (t < 0.08 ? (0.08 - t) * 50 : 0) : (t) => 6.4 - 2.6 * t + (t < 0.1 ? (0.1 - t) * 44 : 0) }));
    const fork = (p, d, len, w, k) => {
      const e = p.clone().addScaledVector(d, len);
      g.add(limb([p, p.clone().lerp(e, 0.5).add(V(r() * 4 - 2, r() * 3, r() * 4 - 2)), e], w, w * 0.6, bark, { seg: 8, sides: 8 }));
      if (!k) return tips.push([e, d]);
      if (k < 2) tips.push([e.clone(), d]);
      for (let i = 0; i < 3; i++) { const a = r() * TAU, n = d.clone().add(polar(a, 0.12).multiplyScalar(0.8)).normalize(); fork(e, n, len * 0.72, w * 0.6, k - 1); }
    };
    if (baobab) for (let i = 0; i < 9; i++) { const a = i * GA; fork(V(Math.cos(a) * 12, 142, Math.sin(a) * 12), polar(a, 0.35 + (i % 3) * 0.3), 25, 5, 1); }
    else for (let i = 0; i < 9; i++) fork(V(0, 50 + i * 5.4, 0), polar(i * GA, 0.3 + (i / 9) * 1.1), 34 - i * 0.6, 2.7, 2);
    const F = [];
    for (const [e, d] of tips) {
      const n = feather ? 5 : baobab ? 22 : 13;
      for (let k = 0; k < n; k++) {
        const q = polar(k * GA + r(), (r() - 0.35) * 1.5), p = e.clone().addScaledVector(q, r() * (baobab ? 6 : 8)), dd = q.clone().add(d.clone().multiplyScalar(0.5)).add(V(0, -0.15, 0)).normalize();
        if (feather) for (let m = 1; m < 11; m++) for (const z of [-1, 1]) { const s = V(0, 1, 0.01).cross(dd).normalize(); L.push({ p: p.clone().addScaledVector(dd, m * 2.5).add(V(0, -m * m * 0.05, 0)), d: s.multiplyScalar(z).addScaledVector(dd, 0.35), s: 6.2, c: col(look.leaf, (r() - 0.5) * 0.1) }); }
        else L.push({ p, d: dd, face: V(-0.3, 1, 0.4), s: (baobab ? 12 : 17) * (0.75 + r() * 0.45), c: col(look.leaf, (r() - 0.55) * 0.12, 0, (r() - 0.5) * 0.025) });
      }
      if (bloom && look.bloom && e.z > -15 && r() < 0.42) F.push({ p: e.clone().addScaledVector(V(e.x * 0.01, 0.4, 1).normalize(), 11), d: V(e.x * 0.012, 0.35, 1).normalize() });
    }
    g.add(scatter(broad, vm({ roughness: 0.45 }), L)); if (F.length) g.add(...flowers(F, look.bloom, 5, feather ? 7 : 10));
  },
  ginkgo(g, look, r) {
    const bark = barkMat(look.bark), L = [], fan = leafGeo({ w: 0.62, shape: (t) => (t < 0.35 ? 0.03 : ((t - 0.35) / 0.65) ** 0.8 * (t > 0.96 ? 0.92 : 1)), curl: 0.3, fold: 0.12, wave: 0.06, n: 14, m: 6 });
    g.add(limb([V(0, -5, 0), V(2, 80, 0), V(0, 192, 0)], 6.5, 1, bark, { seg: 40, sides: 16 }));
    for (let i = 0; i < 24; i++) {
      const t = i / 24, a = i * GA, y = 44 + t * 138, len = 66 * (1 - t * 0.72), d = polar(a, 0.42 + t * 0.4), p0 = V(0, y, 0), e = p0.clone().addScaledVector(d, len);
      g.add(limb([p0, p0.clone().lerp(e, 0.5).add(V(0, -3, 0)), e], 2.1 - t, 0.5, bark, { seg: 8, sides: 6 }));
      const n = Math.round(len / 5.5);
      for (let k = 1; k <= n; k++) for (let m = 0; m < 8; m++) { const q = polar(m * 0.785 + k + r() * 0.5, 0.1 + r() * 0.7); L.push({ p: p0.clone().lerp(e, k / n), d: q, face: V(-0.3, 0.7, 0.8), s: 11 + r() * 4, c: col(look.leaf, (r() - 0.5) * 0.1, 0, (r() - 0.6) * 0.03) }); }
    }
    g.add(scatter(fan, vm({ roughness: 0.5 }), L));
  },
  dragon(g, look, r) {
    const bark = barkMat(look.bark, 0.8), L = [];
    g.add(limb([V(0, -5, 0), V(1, 50, 0), V(0, 98, 0)], 1, 1, bark, { seg: 40, sides: 28, rough: 0.12, profile: (t) => 13 - 2 * t + (t < 0.1 ? (0.1 - t) * 70 : 0) + (t > 0.85 ? (t - 0.85) * 14 : 0) }));
    const split = (p, d, len, w, k) => {
      const e = p.clone().addScaledVector(d, len); g.add(limb([p, p.clone().lerp(e, 0.5), e], w, w * 0.8, bark, { seg: 8, sides: 10 }));
      if (!k) { for (let i = 0; i < 54; i++) { const q = polar(i * GA, 0.05 + (i / 54) * 1.4); L.push({ p: e.clone(), d: q, face: V(-q.x, 1, -q.z), s: [40, 21 + r() * 7, 13], c: col(look.leaf, (r() - 0.5) * 0.09) }); } return; }
      const n = k === 3 ? 5 : 2 + (r() > 0.45), o = r() * TAU;
      for (let i = 0; i < n; i++) split(e, d.clone().add(polar(o + (i / n) * TAU, 0.05).multiplyScalar(k === 3 ? 1.35 : 0.72)).normalize(), [22, 25, 30][k - 1] ?? 30, w * 0.7, k - 1);
    };
    split(V(0, 88, 0), V(0, 1, 0), 9, 11, 3);
    g.add(scatter(strap, vm({ roughness: 0.42 }), L));
  },
  rosette(g, look, r, bloom) {
    const bark = barkMat(look.bark, 0.7), L = [];
    g.add(limb([V(0, -5, 0), V(1, 60, 0), V(0, 122, 0)], 1, 1, bark, { seg: 50, sides: 32, rough: 0.07, profile: (t) => 9 + 12 * Math.exp(-(((t - 0.22) / 0.26) ** 2)) + Math.sin(t * 90) * 0.3 }));
    const spoon = leafGeo({ w: 0.23, shape: (t) => (0.25 + t * 0.9) * (1 - t ** 7) ** 0.7, curl: 0.34, fold: 0.2, n: 16 });
    for (let i = 0; i < 46; i++) { const t = i / 46, d = polar(i * GA, -0.12 + t * 1.45); L.push({ p: V(0, 116 + t * 9, 0).addScaledVector(d, 4), d, face: V(-d.x, 1.2, -d.z), s: 60 - t * 38, c: col(look.leaf, t * 0.07 - 0.03 + (r() - 0.5) * 0.03) }); }
    g.add(scatter(spoon, vm({ roughness: 0.33 }), L));
    if (bloom) { const F = []; for (let i = 0; i < 12; i++) { const a = i * GA, d = polar(a, 0.85); d.z = Math.abs(d.z) * 0.8 + 0.2; d.normalize(); const e = V(0, 128, 0).addScaledVector(d, 34); g.add(limb([V(0, 126, 0), V(0, 130, 0).addScaledVector(d, 18), e], 1, 1.7, mat({ color: look.bloom }), { seg: 8, sides: 8 })); F.push({ p: e, d }); } g.add(...flowers(F, look.bloom, 5, 9)); }
  },
  basil(g, look, r) {
    const L = [], st = mat({ color: "#7d9a4a" }), fat = leafGeo({ w: 0.33, shape: (t) => Math.sin(Math.PI * t ** 0.75) ** 0.75, curl: 0.5, fold: 0.3, wave: 0.05, n: 16 });
    for (let s = 0; s < 6; s++) { const a = s * GA, h = s ? 84 + r() * 26 : 122, lean = s ? 26 : 0, e = V(Math.cos(a) * lean, h, Math.sin(a) * lean), p0 = V(Math.cos(a) * lean * 0.2, 0, Math.sin(a) * lean * 0.2); g.add(limb([p0, p0.clone().lerp(e, 0.5), e], 2.2, 1.2, st, { sides: 8 }));
      for (let k = 1; k <= 7; k++) for (let m = 0; m < 4; m++) { const t = k / 7, d = polar(k * 1.57 + (m * TAU) / 4 + s, 0.1 + t * 0.65), z = m % 2 ? 0.7 : 1; L.push({ p: p0.clone().lerp(e, t), d, face: V(-d.x * 0.4, 1, -d.z * 0.4 + 0.2), s: (34 - t * 14) * z, c: col(look.leaf, (r() - 0.5) * 0.07 + t * 0.04) }); } }
    g.add(scatter(fat, vm({ roughness: 0.34 }), L));
  },
  chives(g, look, r, bloom) {
    const st = [0, 0.03, -0.04].map((l) => mat({ color: col(look.leaf, l), roughness: 0.5 })), B = [];
    for (let i = 0; i < 74; i++) { const a = i * GA, q = Math.sqrt(i / 74), h = 84 + r() * 52, p = V(Math.cos(a) * q * 17, 0, Math.sin(a) * q * 17), o = q * 48 * (0.5 + r()); g.add(limb([p, V(p.x + Math.cos(a) * o * 0.3, h * 0.6, p.z + Math.sin(a) * o * 0.3), V(p.x + Math.cos(a) * o, h, p.z + Math.sin(a) * o)], 1.5, 0.35, st[i % 3], { seg: 14, sides: 6 })); if (bloom && i % 9 === 4) for (let k = 0; k < 90; k++) { const d = dome(k, 90); if (k % 2) d.y *= -0.8; B.push({ p: V(p.x + Math.cos(a) * o, h + 5, p.z + Math.sin(a) * o), d, s: 9.5, c: col(look.bloom, (r() - 0.5) * 0.12) }); } }
    if (B.length) g.add(scatter(petal, vm(), B));
  },
  sunflower(g, look, r, bloom, stage) {
    const st = mat({ color: "#7c9a4b" }), L = [], c = V(4, 146, 12), f = V(0.05, 0.22, 1).normalize(), u = V(0, 1, 0).cross(f).normalize(), w = f.clone().cross(u);
    g.add(limb([V(0, -3, 0), V(-3, 70, 0), V(2, 134, -2), V(4, 148, 6)], 4, 2.6, st));
    for (let i = 0; i < 9; i++) { const d = polar(i * GA, 0.25); L.push({ p: V(-1, 22 + i * 11, 0), d, face: V(-d.x * 0.3, 1, 0.4), s: 54 - i * 2, c: col(look.leaf, (r() - 0.5) * 0.06) }); }
    const on = (a) => u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)), P = [], S = [], open = stage < 2 ? 0.35 : 1;
    for (let i = 0; i < 26; i++) L.push({ p: c.clone().addScaledVector(on(i * GA), 15), d: on(i * GA).addScaledVector(f, open < 1 ? 1.4 : -0.1), face: f, s: 21, c: col(look.leaf, 0.02) });
    if (open === 1) for (let k = 0; k < 2; k++) for (let i = 0; i < 24; i++) { const a = ((i + k / 2) / 24) * TAU; P.push({ p: c.clone().addScaledVector(on(a), 15), d: on(a).addScaledVector(f, 0.1 + k * 0.22), face: f, s: [30, 38 - k * 6 + r() * 4, 26], c: col(look.bloom, (r() - 0.5) * 0.06, 0, -k * 0.01) }); }
    for (let i = 0; i < 520; i++) { const q = Math.sqrt(i / 520); S.push({ p: c.clone().addScaledVector(on(i * GA), q * 19).addScaledVector(f, 3.5 - q * q * 2), d: f, s: [0.85, 2.4, 0.85], c: q > 0.72 ? col("#b5762c", (r() - 0.5) * 0.12) : col("#4b2d1c", (r() - 0.5) * 0.08) }); }
    g.add(scatter(broad, vm(), L)); if (P.length) g.add(scatter(leafGeo({ w: 0.24, curl: 0.2, fold: 0.2 }), vm(), P)); g.add(scatter(new T.SphereGeometry(1, 8, 6), mat(), S));
  },
};
function seedling(look) {
  const g = new T.Group(), leaf = leafGeo({ w: 0.3, shape: (t) => Math.sin(Math.PI * t ** 0.82) ** 0.78, curl: 0.3, fold: 0.34, n: 26, m: 8 }), c = col(look.leaf, -0.02, -0.04), m = vm({ roughness: 0.4 });
  g.add(limb([V(0, -5, 0), V(1.4, 4, 0), V(0, 13, 0)], 2.2, 1.7, mat({ color: col(look.leaf, 0.07), roughness: 0.5 })));
  g.add(scatter(leaf, m, [{ p: V(-0.5, 11, 0), d: V(-0.86, 0.72, 0.1), face: V(0.5, 0.75, 0.6), s: 41, c }, { p: V(0.5, 11, 0), d: V(0.88, 0.76, 0.02), face: V(-0.5, 0.75, 0.6), s: 42, c }]));
  g.add(scatter(leaf, m, [{ p: V(0, 13, 0), d: V(-0.2, 1, 0.25), face: V(0.3, 0.2, 1), s: 11, c: col(look.leaf, 0.08) }, { p: V(0, 13, 0), d: V(0.25, 1, 0.1), face: V(-0.3, 0.2, 1), s: 10, c: col(look.leaf, 0.08) }]));
  return g;
}
// Plants fill x 40…280, y -20…260 of the app's drawing and pots y 200…330; the soil line is y 230.
const KEY = V(-0.8, 0.62, 0.5).normalize();
async function shoot(object, q, { top = 250, tall = H, ...extra } = {}) {
  const scene = new T.Scene().add(object), dist = 1500, e = new T.Euler(PITCH, 0, 0), pos = V(0, 0, dist).applyEuler(e), w = W * PX, h = tall * PX;
  const cam = { pos, pitch: PITCH, focus: dist, lens: 0, frame: [-120 / dist, top / dist, W / dist, tall / dist] }, sh = { r: 190, at: [0, 60, 0], size: 2048, bias: 0.35 };
  const n = Math.round(140 * q), px = accumulate(scene, cam, w, h, n, (i, m) => {
    const d = dome(i, m), side = 1 - d.x * 0.5;
    // Every fourth ray is light thrown back up by the table.
    if (i % 4 === 3) d.y *= -0.75;
    return [{ dir: V(d.x, d.y * 0.9 + 0.06, d.z * 0.8 + 0.3).normalize(), color: [2.35 * side, 2.3 * side, 2.2 * side] }, { dir: cone(KEY, 0.05, i), color: [3.3, 3.0, 2.55] }];
  }, sh);
  const full = await develop([[px, [1, 1, 1]]], w, h, { alpha: true, soft: 0.16, quality: 0.85, ...extra });
  const small = extra.thumb ? await develop([[px, [1, 1, 1]]], w, h, { alpha: true, soft: 0.16, quality: 0.8, size: 0.25 }) : null;
  scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.bumpMap?.dispose(); o.material.dispose(); } });
  return { full, small };
}
export async function pots(q = 1) {
  const out = {};
  for (const id of ["clay", "sage", "cream", "terracotta-glazed"]) out[id] = (await shoot(pot(id), q, { top: 30, tall: 130 })).full;
  return out;
}
export async function plant(name, q = 1, stages = [0, 1, 2, 3, 4]) {
  const { form, look } = book[name], out = {};
  for (const s of stages) {
    const g = new T.Group();
    if (s === 0) g.add(seedling(look)); else { crown[form](g, look, rng(name.length * 31 + name.charCodeAt(1)), s >= 3 && !!look.bloom, s); g.scale.setScalar(grow[s]); }
    // Nothing below the soil may show.
    const { full, small } = await shoot(g, q, { thumb: s === 4 }); out[s] = full; if (small) out.badge = small;
  }
  return out;
}
