// Potted plants: every rescue species as a small 3D model, photographed once per growth stage.
import * as T from "three";
import { accumulate, develop, rng, noise, fbm, texture, dome, cone, PITCH } from "./core.js";
import { V, col, mat, scatter, lathe } from "./models.js";
import { tool, toolIds } from "./tools.js";
import { critter, critterIds } from "./critters.js";
import { pot, saucer, potIds } from "./pots.js";
import { leafMat, blade, family, strew, tone, barkMat, trunk, Twigs } from "./foliage.js";
import { endangered as rescue } from "../../src/domain/endangered.ts";
const TAU = Math.PI * 2, GA = 2.39996, H = 280, W = 240, PX = 5;
const herbs = {
  basil: { form: "basil", look: { leaf: "#6fae45", dark: "#3f7330" } },
  chives: { form: "chives", look: { leaf: "#5f9a55", dark: "#2f6038", bloom: "#b58ac0" } },
  sunflower: { form: "sunflower", look: { leaf: "#6f9c45", dark: "#41682f", bloom: "#f5b829" } },
};
const book = { ...herbs, ...rescue };
export const allSpecies = Object.keys(book);
const grow = [0.2, 0.42, 0.66, 0.86, 1];
const polar = (a, up) => V(Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up));
const UP = V(0, 1, 0.02), mix = (a, b, t) => a + (b - a) * t;
const plain = (hex, roughness = 0.55) => mat({ color: hex, roughness });
const across = (d) => UP.clone().cross(d).normalize();
const needle = (w = 0.09) => blade({ w, shape: (t) => Math.min(1, 0.4 + t * 4) * (1 - t ** 4), curl: 0.25, fold: 0.6, n: 3, m: 1 });
const petalMat = (o) => leafMat({ vein: "petal", trans: 0.5, glow: [1.1, 1.05, 0.9], pale: 0, roughness: 0.6, bump: 0.8, ...o });
/** Open flowers: {p, d, s}. Petals, a boss of stamens and a green calyx. */
function flowers(list, hex, r, { n = 5, w = 0.42, cup = 0.45, heart = "#eab02c", stamens = 22, curl = 0.7, shape = (t) => Math.sin(Math.PI * t ** 1.5) ** 0.6 } = {}) {
  const P = [], S = [], A = [], g = new T.Group();
  for (const { p, d, s = 9 } of list) {
    const u = across(d), v = d.clone().cross(u), o = r() * TAU, on = (a) => u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
    for (let k = 0; k < n; k++) { const q = on(o + (k / n) * TAU); P.push({ p: p.clone().addScaledVector(q, s * 0.04), d: q.addScaledVector(d, cup * (0.8 + r() * 0.4)), face: d, s: s * (0.92 + r() * 0.16), c: tone(hex, () => 0.35 + r() * 0.3) }); }
    for (let k = 0; k < stamens; k++) { const q = d.clone().addScaledVector(on(k * GA), 0.75 * Math.sqrt(k / stamens)).normalize(), l = s * 0.34 * (0.75 + r() * 0.35); S.push({ p, d: q, s: [s * 0.012, l, s * 0.012], c: col("#f3e6a8") }); A.push({ p: p.clone().addScaledVector(q, l), d: q, s: s * 0.045, c: col(heart, (r() - 0.5) * 0.12) }); }
  }
  g.add(strew(family({ w, shape, curl, fold: -0.3, wave: 0.12, waves: 2, n: 12, m: 5 }, r, 4, 0.5), petalMat(), P), scatter(new T.CylinderGeometry(1, 1, 1, 5).translate(0, 0.5, 0), mat(), S), scatter(new T.SphereGeometry(1, 8, 6), mat({ roughness: 0.8 }), A));
  return g;
}
/** Needles along a shoot. ranks 2 lies flat like a feather, more go all round. */
function clothe(out, c, len, r, hex, { gap = 1, ranks = 6, lift = 0.25, lean = 0.75, from = 0, tip = 0.1, taper = 0.45, size = [1, 1, 1] } = {}) {
  const L = c.getLength(), n = Math.max(3, Math.round((L * (1 - from)) / gap)), q = V(), t = V();
  for (let i = 0; i < n; i++) {
    const u = from + ((i + 0.7) / n) * (1 - from); c.getPoint(u, q); c.getTangent(u, t);
    const s = across(t), up = t.clone().cross(s), env = len * Math.min(1, 0.6 + (u - from) * 3) * (1 - taper * u * u);
    for (let k = 0; k < ranks; k++) {
      const a = ranks === 2 ? k * Math.PI : (k / ranks) * TAU + i * 1.1, side = Math.cos(a), rise = ranks === 2 ? lift : Math.sin(a) * 0.8 + lift;
      const l = env * (0.85 + r() * 0.3); out.push({ p: q.clone(), d: t.clone().multiplyScalar(lean * (0.7 + u * u)).addScaledVector(s, side).addScaledVector(up, rise + (r() - 0.5) * 0.15), face: up, s: [l * size[0], l * size[1], l * size[2]], c: tone(hex, r, tip * u ** 3 + 0.03, 0.004) });
    }
  }
}
const quad = (a, b, sag) => new T.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(V(0, sag, 0)), b);
/** A conifer branch: main shoot with side shoots left and right that shorten to the tip. */
function bough(N, B, p0, d, L, r, hex, o) {
  const e = p0.clone().addScaledVector(d, L).add(V(0, L * (o.hook ?? 0), 0)), c = quad(p0, e, -L * (o.sag ?? 0.06)), w = Math.max(0.3, L * 0.02);
  B.add([p0, c.getPoint(0.5), e], w, 0.2, 5, 6);
  clothe(N, c, o.len, r, hex, { ...o, from: 0.3 });
  const q = V(), t = V(), pairs = Math.round(L / (o.step ?? 5));
  for (let k = 0; k < pairs; k++) for (const z of [-1, 1]) {
    const u = 0.16 + ((k + (z > 0 ? 0.4 : 0)) / pairs) * 0.76, l = L * (o.side ?? 0.42) * (1 - u) ** 0.65 * (0.8 + r() * 0.4) + 3; c.getPoint(u, q); c.getTangent(u, t);
    const dir = t.clone().multiplyScalar(0.72).addScaledVector(across(t), z * 0.8).add(V(0, (o.hang ?? -0.08) + (r() - 0.5) * 0.12, 0)).normalize(), f = q.clone().addScaledVector(dir, l), k2 = quad(q.clone(), f, l * 0.05);
    B.add([q.clone(), k2.getPoint(0.5), f], w * 0.45, 0.12, 4, 4);
    clothe(N, k2, o.len * 0.9, r, hex, o);
    if (l > 13 && !o.simple) for (const y of [-1, 1]) { const m = k2.getPoint(0.42), f2 = m.clone().addScaledVector(dir.clone().multiplyScalar(0.7).addScaledVector(across(dir), y * 0.75).normalize(), l * 0.45); clothe(N, quad(m, f2, 0), o.len * 0.8, r, hex, o); }
  }
}
const cones = (g, list, hex, r) => {
  const S = [];
  for (const { p, d, s } of list) { const u = across(d), v = d.clone().cross(u); for (let i = 0; i < 90; i++) { const t = i / 90, a = i * GA, R = Math.sin(Math.PI * (0.12 + t * 0.85)) * s * 0.32; S.push({ p: p.clone().addScaledVector(d, t * s).addScaledVector(u, Math.cos(a) * R).addScaledVector(v, Math.sin(a) * R), d: u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)).addScaledVector(d, 0.8), face: d, s: s * 0.17, c: tone(hex, r) }); } }
  g.add(scatter(blade({ w: 0.5, shape: (t) => (1 - t ** 3) ** 0.6, curl: -0.4, n: 5, m: 2 }), mat({ vertexColors: true, roughness: 0.8 }), S));
};
// Every crown gets K: g size of the stage, c how much of the plant there is yet,
// lf leaf size and tw stem width relative to the full-grown plant.
const crown = {
  conifer(g, look, r, K) {
    const wol = K.name === "wollemia", v = look.variant, narrow = v === "narrow", soft = v === "feather", fir = !v && !wol, N = [], B = new Twigs();
    const bark = barkMat(look.bark, wol ? "plate" : narrow || soft ? "fibre" : "fissure", { lichen: narrow ? 0.1 : 0.5 }), H1 = 194, R = (narrow ? 10.5 : wol ? 5.4 : 5.8) * K.tw;
    g.add(trunk([V(0, -5, 0), V(1.2, 66, 0), V(-0.8, 132, 0.6), V(0, H1, 0)], (t) => R * (1 - t) ** (narrow ? 0.75 : 0.9) + 0.5, bark, { roots: narrow ? 0.55 : 0.3, lobes: narrow ? 7 : 5, relief: narrow ? 0.1 : 0.07 }));
    const low = mix(10, narrow ? 34 : 20, (K.g - 0.4) / 0.6), levels = Math.round((narrow ? 30 : wol ? 26 : 19) * (0.35 + 0.65 * K.c));
    const o = wol ? { len: 9.5 * K.lf, gap: 1.25, ranks: 4, lift: 0.18, lean: 0.55, tip: 0.17, taper: 0.62, sag: -0.1, hook: -0.1 }
      : fir ? { len: 5 * K.lf, gap: 0.95, ranks: 6, lift: 0.35, tip: 0.1, hook: 0.08, sag: 0.02, step: 4.4, hang: -0.02 }
      : narrow ? { len: 3.6 * K.lf, gap: 0.8, ranks: 6, lift: 0.3, lean: 1.3, tip: 0.1, hook: 0.32, sag: 0.12, step: 3.6, side: 0.5, hang: 0.1, size: [1.5, 1, 1] }
      : { len: 6 * K.lf, gap: 0.95, ranks: 2, lift: 0.06, lean: 0.4, tip: 0.06, hook: -0.03, sag: -0.05, step: 4.6, side: 0.4, hang: -0.06, simple: true };
    for (let i = 0; i < levels; i++) {
      const t = (i + r() * 0.4) / levels, y = low + t * (H1 - low - 4), full = narrow ? 45 * (1 - t) ** 0.55 : wol ? 58 * Math.sin(Math.PI * (0.3 + t * 0.66)) ** 0.8 : 76 * (1 - t) ** 0.9, m = wol ? 7 : 5 + (i % 3);
      for (let k = 0; k < m; k++) {
        const L = (full + 5) * (0.78 + r() * 0.34), a = (k / m) * TAU + i * 1.37 + r() * 0.5, up = wol ? 0.1 + t * 0.75 + (r() - 0.5) * 0.2 : narrow ? -0.25 + t * 0.6 : soft ? 0.12 + t * 0.5 : -0.1 + t * 0.6, d = polar(a, up + (r() - 0.5) * 0.26), p0 = V(0, y + (r() - 0.5) * 5, 0);
        if (wol) { const e = p0.clone().addScaledVector(d, L).add(V(0, -L * 0.2, 0)), c = quad(p0, e, L * 0.16); B.add([p0, c.getPoint(0.5), e], Math.max(0.5, L * 0.018), 0.3, 5, 8); clothe(N, c, o.len, r, look.leaf, { ...o, from: 0.12 }); }
        else bough(N, B, p0, d, L, r, look.leaf, o);
      }
    }
    // The leader and its buds.
    for (let k = 0; k < 6; k++) clothe(N, quad(V(0, H1 - 6, 0), V(0, H1 - 4, 0).addScaledVector(polar(k * GA, k ? 0.75 : 1.5), k ? 11 : 15), 0), o.len * 0.75, r, look.leaf, { ...o, ranks: soft ? 4 : 6 });
    B.into(g, barkMat(look.bark, "smooth")); g.add(scatter(needle(wol ? 0.13 : fir ? 0.085 : narrow ? 0.12 : 0.11), leafMat({ vein: "parallel", trans: 0.45, pale: fir ? 0.7 : 0.3, roughness: 0.42, bump: 0 }), N));
    if (K.g === 1 && fir) cones(g, [0, 1, 2, 3, 4, 5].map((i) => { const a = i * GA + 0.6; return { p: V(Math.cos(a) * 12, 158 + (i % 3) * 9, Math.abs(Math.sin(a)) * 12), d: V(0, 1, 0.05), s: 7.5 }; }), "#a98a5e", r);
    if (K.g === 1 && (narrow || wol)) cones(g, Array.from({ length: 9 }, (_, i) => { const a = i * GA + 0.6, y = 70 + i * 10, q = (narrow ? 30 : 38) * (1 - i / 14); return { p: V(Math.cos(a) * q, y, Math.abs(Math.sin(a)) * q + 4), d: V(0.1, -1, 0.1), s: 6.5 }; }), narrow ? "#8a6a42" : "#7f9a4f", r);
  },
  araucaria(g, look, r, K) {
    const N = [], B = new Twigs(), spiky = look.variant === "spiky", bark = barkMat(look.bark, spiky ? "ring" : "plate");
    if (spiky) {
      const low = mix(8, 48, (K.g - 0.4) / 0.6), levels = Math.round(6 + 9 * K.c);
      g.add(trunk([V(0, -5, 0), V(1, 90, 0), V(0, 192, 0)], (t) => (8.5 - 6.4 * t) * K.tw, bark, { roots: 0.25 }));
      for (let i = 0; i < levels; i++) for (let k = 0; k < 6; k++) {
        const t = i / (levels - 1), a = (k / 6) * TAU + i * 0.55 + r() * 0.25, L = (26 + Math.sin((0.16 + t * 0.8) * Math.PI) * 48) * (0.85 + r() * 0.25), p0 = V(0, low + t * (186 - low), 0), e = p0.clone().addScaledVector(polar(a, 0.05 + t * 0.5), L).add(V(0, L * 0.18, 0)), c = quad(p0, e, -L * 0.2);
        B.add([p0, c.getPoint(0.5), e], 1.6, 0.8, 6);
        clothe(N, c, 6.4 * K.lf, r, look.leaf, { gap: 1.35, ranks: 7, lift: 0.05, lean: 1, tip: 0.14, taper: 0.25 });
        if (L > 44) for (const z of [-1, 1]) { const q = c.getPoint(0.55), f = q.clone().addScaledVector(polar(a + z * 0.75, 0.12), L * 0.36).add(V(0, L * 0.07, 0)); clothe(N, quad(q, f, -3), 5.8 * K.lf, r, look.leaf, { gap: 1.35, ranks: 7, lift: 0.05, lean: 1, tip: 0.14, taper: 0.25 }); }
      }
      clothe(N, quad(V(0, 184, 0), V(0, 206, 0), 0), 6 * K.lf, r, look.leaf, { ranks: 8, gap: 1.2, lean: 1 });
      B.into(g, barkMat(look.bark, "smooth"));
      g.add(scatter(blade({ w: 0.27, shape: (t) => Math.min(1, 0.75 + t) * (1 - t) ** 0.75, curl: -0.35, fold: 0.35, n: 5, m: 2, tint: (t, f) => (t > 0.86 ? [1.5, 1.2, 0.9] : 0.92 + f * 0.22) }), leafMat({ vein: "parallel", trans: 0.18, roughness: 0.36 }), N));
      return;
    }
    // Young Paraná pines are pyramids; only old trees lift their candelabra.
    const old = (K.g - 0.42) / 0.58, H1 = 172;
    g.add(trunk([V(0, -5, 0), V(-2.5, 70, 0), V(0, H1, 0)], (t) => (7.4 - 3.8 * t) * K.tw, bark, { roots: 0.3 }));
    const n = Math.round(12 + 16 * K.c);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), a = i * GA, y = mix(mix(24, 118, old), H1 - 2, t), L = mix(62, 78, old) * (1 - t * 0.62) * (0.85 + r() * 0.3), top = mix(L * 0.12, 20 + (1 - t) * 16, old), e = V(Math.cos(a) * L, y + top, Math.sin(a) * L), c = B.add([V(0, y, 0), V(Math.cos(a) * L * 0.35, y - 1 - old * 3, Math.sin(a) * L * 0.35), V(Math.cos(a) * L * 0.75, y + top * 0.35, Math.sin(a) * L * 0.75), e], 2.5 * K.tw, 0.9, 7, 14);
      for (let k = 0; k < 13; k++) { const q = c.getPoint(1 - (k % 4) * 0.075), l = 15 + r() * 8; clothe(N, quad(q, q.clone().addScaledVector(polar(k * GA + i, 0.15 + (k % 4) * 0.32), l), 2), 6 * K.lf, r, look.leaf, { gap: 1.15, ranks: 6, lift: 0.2, tip: 0.12 }); }
    }
    for (let k = 0; k < 9; k++) clothe(N, quad(V(0, H1 - 3, 0), V(0, H1, 0).addScaledVector(polar(k * GA, 0.4 + (k % 3) * 0.4), 18), 2), 6 * K.lf, r, look.leaf, { ranks: 6 });
    B.into(g, barkMat(look.bark, "plate")); g.add(scatter(needle(0.13), leafMat({ vein: "parallel", trans: 0.35, bump: 0 }), N));
  },
  palm(g, look, r, K) {
    const v = look.variant, stout = v === "stout", bottle = v === "bottle", top = (stout ? 40 : 102) * mix(0.42, 1, (K.g - 0.42) / 0.58), N = [], st = plain(col(look.leaf, 0.06, 0.02, -0.02), 0.5), R = new Twigs();
    const prof = bottle ? (t) => (7 + 17 * K.c * Math.exp(-(((t - 0.3) / 0.3) ** 2))) * mix(0.8, 1, K.c) : stout ? (t) => (21 - 5 * t) * mix(0.8, 1, K.c) : (t) => 9.6 - 2.4 * t;
    g.add(trunk([V(0, -5, 0), V(0.6, top / 2, 0), V(0, top, 0)], prof, barkMat(look.bark, stout ? "fissure" : "ring", { lichen: 0.8 }), { roots: stout ? 0 : 0.22, lobes: 9, relief: bottle ? 0.05 : 0.08 }));
    if (stout) { const S = [], n = Math.round(420 * K.c); for (let i = 0; i < n; i++) { const t = i / n, a = i * GA, q = prof(t) * 0.92; S.push({ p: V(Math.cos(a) * q, t * top, Math.sin(a) * q), d: V(Math.cos(a) * 0.8, 1, Math.sin(a) * 0.8), face: polar(a, 0), s: [13, 7 + r() * 3, 11], c: col(look.bark, (r() - 0.5) * 0.14) }); } g.add(scatter(blade({ w: 0.32, shape: (t) => (1 - t ** 2) ** 0.7, n: 6, m: 3, curl: -0.6, tint: (t) => 1.1 - t * 0.55 }), mat({ vertexColors: true, roughness: 0.95 }), S)); }
    if (bottle) g.add(trunk([V(0, top - 3, 0), V(0, top + 12, 0), V(0, top + 26, 0)], (t) => 7.4 - 3.6 * t, mat({ map: null, color: col(look.leaf, 0.02), roughness: 0.38 }), { roots: 0 }));
    const y0 = bottle ? top + 21 : top - 1;
    if (v === "fan") {
      const n = Math.round(4 + 9 * K.c);
      for (let i = 0; i < n; i++) {
        const t = i / n, a = i * GA, up = 0.05 + t * 1.25, d = polar(a, up), L = 40 + r() * 10, e = V(0, y0, 0).addScaledVector(d, L), size = mix(0.86, 1, K.c) * 48;
        R.add([V(Math.cos(a) * 3, y0 - 5, Math.sin(a) * 3), V(0, y0, 0).addScaledVector(d, L * 0.5).add(V(0, 3, 0)), e], 2, 1.1, 7);
        const s = across(d), f = d.clone().cross(s), k = 40;
        for (let j = 0; j < k; j++) { const q = (j / (k - 1) - 0.5) * 4.3, z = Math.cos(q); N.push({ p: e.clone(), d: d.clone().multiplyScalar(z).addScaledVector(s, Math.sin(q)).addScaledVector(f, 0.1 - Math.abs(q) * 0.05 + (j % 2) * 0.035), face: f, s: [size * 0.95, size * (0.96 - Math.abs(q) * 0.13) * (0.94 + r() * 0.1), size], c: tone(look.leaf, r, (j % 2) * 0.025 + (t - 0.5) * 0.05, 0.01) }); }
      }
      R.into(g, st); g.add(strew(family({ w: 0.062, shape: (t) => Math.min(1, 0.25 + t * 1.6) * (1 - t ** 6) ** 0.8, curl: 0.55, fold: 0.7, n: 14, m: 2 }, r, 5, 0.7), leafMat({ vein: "parallel", trans: 0.6 }), N)); return;
    }
    const n = Math.round((stout ? 34 : 13) * mix(0.35, 1, K.c));
    for (let i = 0; i < n; i++) {
      const t = i / n, a = i * GA + 0.4, up = stout ? 0.02 + t * 1.35 : 0.3 + t * 1.0, L = (stout ? 90 : 98) * (0.93 + r() * 0.12), d = polar(a, up), drop = stout ? 20 * (1 - t) + 6 : 58 * (1.1 - t);
      const c = new T.QuadraticBezierCurve3(V(0, y0, 0), V(0, y0, 0).addScaledVector(d, L * 0.6).add(V(0, 8, 0)), V(0, y0, 0).addScaledVector(d, L).add(V(0, -drop, 0))), q = V(), tg = V(), m = stout ? 58 : 50;
      R.add([0, 0.33, 0.66, 1].map((u) => c.getPoint(u)), 1.7, 0.35, 6, 18);
      for (let k = 4; k <= m; k++) { const u = k / m; c.getPoint(u, q); c.getTangent(u, tg); const s = across(tg), f = tg.clone().cross(s); for (const z of [-1, 1]) { const l = (stout ? 21 : 29) * Math.sin(Math.PI * (0.14 + u * 0.8)) + 4; N.push({ p: q.clone(), d: s.clone().multiplyScalar(z).addScaledVector(tg, 0.45 + u * 0.7).addScaledVector(f, (stout ? 0.4 : 0.3) + (r() - 0.5) * 0.16), face: f, s: [l * (stout ? 0.95 : 1), l * (0.93 + r() * 0.14), l], c: tone(look.leaf, r, (t - 0.5) * 0.07, 0.008) }); } }
    }
    R.into(g, st); g.add(strew(family({ w: stout ? 0.085 : 0.062, shape: (t) => Math.min(1, 0.5 + t * 3) * (1 - t ** 3) ** 0.8, curl: stout ? 0.3 : 0.75, fold: 0.5, n: 9, m: 2, tint: (t) => (t > 0.93 ? [1.25, 1, 0.7] : 1) }, r, 6, 0.8), leafMat({ vein: "parallel", roughness: 0.36, trans: 0.55 }), N));
  },
  cactus(g, look, r, K) {
    const R = 44, ribs = Math.round(13 + 10 * K.c), wide = 900, geo = new T.SphereGeometry(1, wide, 160), p = geo.attributes.position, S = [], wool = [], C = [], q = new T.Color(), depth = (h) => Math.min(1, (1 - Math.abs(h)) * 5);
    // Rounded crests with sharp furrows between them.
    const rib = (a) => 1 - 0.17 * (1 - Math.abs(Math.cos((a * ribs) / 2)) ** 0.75), Y = (h) => 40 + h * R * 0.94 - 6 * bellish(h);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 - (1 - rib(a)) * depth(y), n = fbm(a * 9 + 40, y * 12 + 40, 4), bumpy = 1 + (n - 0.5) * 0.012;
      p.setXYZ(i, x * R * k * bumpy, Y(y), z * R * k * bumpy); q.set(look.leaf).offsetHSL((n - 0.5) * 0.03, 0, (k - 0.95) * 0.95 - 0.06 + y * 0.05 + (n - 0.5) * 0.09);
      if (y < -0.62) q.lerp(new T.Color("#a08a58"), Math.min(0.75, (-0.62 - y) * 2.6 * (0.6 + n))); C.push(q.r, q.g, q.b);
    }
    geo.setAttribute("color", new T.Float32BufferAttribute(C, 3)); geo.computeVertexNormals();
    const b = new T.Mesh(geo, mat({ vertexColors: true, roughness: 0.48 })); b.castShadow = b.receiveShadow = true; g.add(b);
    const rows = 19;
    for (let k = 0; k < ribs; k++) for (let j = 1; j < rows; j++) {
      const a = (k / ribs) * TAU, th = 0.24 + (j / rows) * 2.15, n = V(Math.cos(a) * Math.sin(th), Math.cos(th), Math.sin(a) * Math.sin(th)), P = V(n.x * R, Y(n.y), n.z * R), u = V(-Math.sin(a), 0, Math.cos(a)), w = n.clone().cross(u), age = j / rows;
      for (let m = 0; m < 7; m++) wool.push({ p: P.clone().addScaledVector(u, (r() - 0.5) * 1.6).addScaledVector(w, (r() - 0.5) * 2), d: n, s: 0.75, c: col("#efe5c6", -age * 0.18) });
      for (let m = 0; m < 14; m++) { const f = (m / 10) * TAU, mid = m >= 10; S.push({ p: P, d: mid ? n.clone().addScaledVector(u, (r() - 0.5) * 0.7).addScaledVector(w, (m - 12) * 0.35 - 0.2) : n.clone().multiplyScalar(0.42).addScaledVector(u, Math.cos(f)).addScaledVector(w, Math.sin(f)), s: [mid ? 1.3 : 1, (mid ? 11 : 8.5) + r() * 2.5, mid ? 1.3 : 1], c: col("#efcf66", (r() - 0.45) * 0.14 - age * 0.13, -age * 0.15) }); }
    }
    for (let i = 0; i < 1500; i++) { const a = i * GA, d = Math.sqrt(i / 1500) * 14; wool.push({ p: V(Math.cos(a) * d, Y(Math.sqrt(1 - (d / R) ** 2)) + 0.6 + r(), Math.sin(a) * d), d: V(r() - 0.5, 1, r() - 0.5), s: [0.6, 1.5, 0.6], c: col("#f4e9c4", -r() * 0.1) }); if (i % 5 === 0) S.push({ p: V(Math.cos(a) * d, Y(1) - 1, Math.sin(a) * d), d: V(Math.cos(a) * 0.5 + r() - 0.5, 1, Math.sin(a) * 0.5 + r() - 0.5), s: [1, 6 + r() * 4, 1], c: col("#f3d878", (r() - 0.5) * 0.1) }); }
    g.add(scatter(blade({ w: 0.03, shape: (t) => 1 - t ** 1.5, curl: 0.28, fold: 1.4, thick: 1, n: 4, m: 1 }).scale(8, 1, 8), mat({ roughness: 0.32 }), S), scatter(new T.IcosahedronGeometry(1, 1), mat({ roughness: 1 }), wool));
    if (K.bloom) g.add(flowers(Array.from({ length: K.g === 1 ? 13 : 6 }, (_, i, n = K.g === 1 ? 13 : 6) => { const a = (i / n) * TAU + r() * 0.3; return { p: V(Math.cos(a) * 13, Y(1) + 0.5, Math.sin(a) * 13), d: V(Math.cos(a) * 0.45, 1, Math.sin(a) * 0.45 + 0.15).normalize(), s: 8 + r() * 2 }; }), look.bloom, r, { n: 22, w: 0.14, cup: 0.9, curl: 0.5, stamens: 40 }));
  },
  aloe(g, look, r, K) {
    // Five spiralling ranks; the rosette leans towards the viewer as it does on its cliffs.
    const L = [], T2 = [], tilt = new T.Group(), per = Math.round(6 + 13 * K.c), turn = K.g > 0.6 ? 4.1 : 1.6;
    const o = { w: 0.21, shape: (t) => (1 - t ** 1.5) ** 0.85 * Math.min(1, 0.85 + t * 0.6), fold: 0.38, thick: 0.6, n: 18, m: 4, tint: (t, f) => (t > 0.9 ? [0.72, 0.4, 0.5] : f > 0.9 ? [1.2, 1.25, 1.12] : [1, 1, 1].map((x) => x * (0.92 + t * 0.12))) };
    const geos = [0.55, 0.2, -0.2, -0.55].map((k) => blade({ ...o, curl: -0.45 - Math.abs(k) * 0.3 + k * 0.2 }));
    for (let arm = 0; arm < 5; arm++) for (let j = 0; j < per; j++) {
      const t = j / (per - 1), a = (arm / 5) * TAU + t * turn, up = 0.16 + t * 1.1, s = (74 - t * 57) * (0.96 + r() * 0.08), d = polar(a, up), base = V(Math.cos(a) * 9 * (1 - t), 3 + t * 13, Math.sin(a) * 9 * (1 - t)), face = V(-d.x * 0.7, 1, -d.z * 0.7);
      L.push({ p: base, d, face, s: [s * 1.12, s, s], c: tone(look.leaf, r, -0.02 + t * 0.05, 0) });
      const x = d.clone().cross(face).normalize(), z = x.clone().cross(d.clone().normalize());
      for (let k = 2; k < 15; k++) for (const q of [-1, 1]) { const u = k / 15.5, c = -0.5 * u; T2.push({ p: base.clone().addScaledVector(d, s * u * 0.98).addScaledVector(z, s * (0.25 * u * u + o.shape(u) * o.w * 0.3)).addScaledVector(x, q * o.shape(u) * o.w * s * 1.11), d: x.clone().multiplyScalar(q).addScaledVector(d, 0.6), s: [0.5, 1.9 * (s / 74) + 0.5, 0.5], c: col("#eef0dc") }); }
    }
    tilt.add(strew(geos, leafMat({ vein: "flesh", trans: 0.12, roughness: 0.44, bump: 1 }), L), scatter(new T.ConeGeometry(0.6, 1, 6).translate(0, 0.5, 0), mat({ roughness: 0.4 }), T2));
    tilt.rotation.x = 0.3; tilt.position.set(0, 15, -6); g.add(tilt);
    if (K.g === 1 && K.bloom) {
      const S = new Twigs(), B = [];
      for (const [x, y, h] of [[0, 128, 38], [-20, 108, 26], [20, 112, 28], [-9, 96, 18]]) {
        S.add([V(0, 20, -12), V(x * 0.3, 62, -12), V(x, y - h, -12), V(x, y, -12)], 1.8, 0.8, 8, 16);
        for (let i = 0; i < h * 3.4; i++) { const t = i / (h * 3.4), a = i * GA; B.push({ p: V(x + Math.cos(a) * 1.3, y - h + t * h, -12 + Math.sin(a) * 1.3), d: V(Math.cos(a), -0.95 + t * 1.8, Math.sin(a)), s: [1.7 - t * 0.6, 9 - t * 5, 1.7 - t * 0.6], c: col(look.bloom, (r() - 0.5) * 0.06 - t * 0.05, 0, t * 0.015) }); }
      }
      S.into(g, plain("#8d7c5a")); g.add(scatter(new T.CapsuleGeometry(0.5, 0.7, 5, 12).translate(0, 0.6, 0), mat({ roughness: 0.42 }), B));
    }
  },
  flytrap(g, look, r, K) {
    const n = Math.round(6 + 15 * K.c), P = [], C = [], H3 = [], S = new Twigs(), red = [];
    // A trap lobe: half a shallow bowl, crimson inside and green towards the rim.
    const lobe = (() => {
      const pos = [], cc = [], ix = [], a = 26, b = 14, q = new T.Color();
      for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) {
        const f = (i / a - 0.5) * Math.PI, u = j / b, x = Math.cos(f) ** 0.62 * u, y = Math.sin(f) * (0.55 + 0.45 * Math.sqrt(u)); pos.push(x, y * (0.35 + 0.65 * Math.min(1, u * 1.6 + 0.35)), -0.34 * Math.sin(Math.PI * Math.min(1, u * 0.95)) * Math.cos(f) ** 0.5);
        q.set("#b3202b").lerp(new T.Color("#e4695a"), noise(i * 0.7 + 20, j * 0.7 + 20) * 0.7).lerp(new T.Color(look.leaf), Math.max(0, Math.min(1, (u - 0.76) * 6))).offsetHSL(0, 0, (noise(i * 2.3, j * 2.1) - 0.5) * 0.09); cc.push(q.r, q.g, q.b);
      }
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const k = i * (b + 1) + j; ix.push(k, k + b + 1, k + 1, k + 1, k + b + 1, k + b + 2); }
      const o = new T.BufferGeometry(); o.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); o.setAttribute("color", new T.Float32BufferAttribute(cc, 3)); o.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); o.setIndex(ix); o.computeVertexNormals(); return o;
    })();
    const skinM = leafMat({ vein: "flesh", trans: 0.55, glow: [1.3, 0.9, 0.5], pale: 0, over: col(look.leaf, 0.06), roughness: 0.34, bump: 0.6 });
    for (let i = 0; i < n; i++) {
      const t = i / n, a = i * GA + 0.8, up = 0.12 + t * 1.12, d = polar(a, up), L = (58 - t * 6 + r() * 10), e = V(0, 1, 0).addScaledVector(d, L).add(V(0, -L * 0.11, 0)), s = (10.5 + r() * 4.5) * mix(0.85, 1, K.c), gape = t > 0.92 ? 0.18 : 0.62 + r() * 0.3;
      P.push({ p: V(0, 1, 0), d, face: V(-d.x * 0.5, 1, -d.z * 0.5), s: [L * 1.1, L * 1.02, L], c: tone(look.leaf, r, 0.02) });
      const side = across(d), top = d.clone().cross(side), at = e.clone().addScaledVector(d, s * 0.9);
      for (const z of [-1, 1]) {
        const out = side.clone().multiplyScalar(z * Math.sin(gape * 1.35)).addScaledVector(top, Math.cos(gape * 1.35)).normalize(), nrm = out.clone().cross(d).multiplyScalar(-z).normalize();
        const m = new T.Mesh(lobe, skinM), inward = side.clone().multiplyScalar(-z).addScaledVector(top, 0.4); if (nrm.dot(inward) < 0) nrm.negate();
        m.matrixAutoUpdate = false; m.matrix.makeBasis(out.clone().multiplyScalar(s * 1.02), d.clone().multiplyScalar(s), nrm.clone().multiplyScalar(s * 0.8)).setPosition(at); m.castShadow = m.receiveShadow = true; red.push(m);
        for (let k = 0; k < 19; k++) { const f = ((k + 0.5) / 19 - 0.5) * 2.75; C.push({ p: at.clone().addScaledVector(out, s * Math.cos(f) ** 0.62).addScaledVector(d, Math.sin(f) * s), d: out.clone().multiplyScalar(0.55 + 0.45 * Math.cos(f)).addScaledVector(d, Math.sin(f) * 0.4).addScaledVector(nrm, 0.5), face: nrm, s: [6, 5.4 + Math.cos(f) * 2, 6], c: col(look.leaf, 0.13, 0, -0.02) }); }
        for (let k = 0; k < 3; k++) H3.push({ p: at.clone().addScaledVector(out, s * (0.42 + (k === 1 ? 0.18 : 0))).addScaledVector(d, (k - 1) * s * 0.26).addScaledVector(nrm, -s * 0.22), d: nrm, s: [0.25, 2.6, 0.25], c: col("#5d1218") });
      }
    }
    g.add(...red, strew(family({ w: 0.15, shape: (t) => (t > 0.95 ? 0.2 : 0.3 + Math.sin(Math.PI * t ** 1.5) ** 1.4 * 0.95), curl: 0.28, fold: 0.3, wave: 0.1, n: 20, m: 4 }, r, 5, 0.5), leafMat({ trans: 0.6 }), P), scatter(blade({ w: 0.055, shape: (t) => 1 - t, curl: -0.5, fold: 0.5, n: 6, m: 1 }), leafMat({ vein: "petal", bump: 0 }), C), scatter(new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0), mat(), H3));
    if (K.bloom && K.g > 0.8) {
      S.add([V(0, 2, 0), V(-5, 78, 0), V(2, 132, 0)], 1.5, 1, 8, 24); const F = [];
      for (const [x, y, z] of [[2, 146, 3], [-15, 138, 5], [17, 134, 4], [-4, 126, 11]]) { S.add([V(0, 118, 0), V(x * 0.5, 126, z * 0.5), V(x, y, z)], 0.8, 0.6, 6); F.push({ p: V(x, y, z), d: V(x * 0.035, 0.55, 1).normalize(), s: 11 }); }
      for (const [x, y] of [[9, 151], [-9, 150]]) { S.add([V(0, 120, 0), V(x * 0.6, 138, 0), V(x, y, 0)], 0.7, 0.5, 6); const bud = new T.Mesh(new T.SphereGeometry(2.6, 14, 12).scale(1, 1.4, 1), plain(col(look.leaf, 0.12))); bud.position.set(x, y + 2, 0); bud.castShadow = true; g.add(bud); }
      g.add(flowers(F, look.bloom, r, { w: 0.4, cup: 0.4, stamens: 15 }));
    }
    S.into(g, plain(col(look.leaf, 0.03)));
  },
  pitcher(g, look, r, K) {
    const L = [], S = new Twigs(), n = Math.round(6 + 7 * K.c), cup = new T.Color(look.bloom).convertLinearToSRGB();
    S.add([V(0, -3, 0), V(1, 24, 0), V(0, 50, 0)], 4.4, 2.6, 10);
    for (let i = 0; i < n; i++) { const t = i / n, a = i * GA + 1, d = polar(a, 0.22 + t * 1.0); L.push({ p: V(0, 8 + t * 42, 0), d, face: V(-d.x, 1.3, -d.z), s: 84 - t * 26, c: tone(look.leaf, r, t * 0.05, 0) }); }
    g.add(strew(family({ w: 0.17, shape: (t) => (0.28 + 0.72 * Math.sin(Math.PI * t ** 0.9) ** 0.7) * (1 - t ** 9), curl: 0.95, fold: 0.3, wave: 0.12, waves: 3, n: 30, m: 5 }, r, 6, 0.6), leafMat({ vein: "parallel", roughness: 0.32 }), L));
    const wall = mat({ roughness: 0.33, bumpScale: 1.5, map: texture(768, 768, (u, v) => { const w = fbm(u * 6, v * 6, 4, 6), spot = noise(u * 24 + w * 3, v * 17 + w * 4, 24), k = spot > 0.62 ? 0.42 + (1 - spot) * 0.3 : 0.9 + w * 0.25, rib = bellish2(Math.abs(((u * 26) % 1) - 0.5), 0.09) * 0.08, y = (1 - v) * 0.2 + v ** 3 * 0.12; return [cup.r * k * 0.95 + y + rib, cup.g * k + y * 1.1 + rib, cup.b * k * 0.9 + y * 0.35]; }), bumpMap: texture(512, 512, (u, v) => fbm(u * 12, v * 12, 4, 12) * 0.5 + bellish2(Math.abs(((u * 26) % 1) - 0.5), 0.09) * 0.4, false) });
    const lipM = mat({ vertexColors: true, roughness: 0.14 }), inside = plain("#4a1119", 0.3), wing = leafMat({ vein: "petal", trans: 0.7, glow: [1.4, 0.6, 0.5], pale: 0 });
    const lidGeo = blade({ w: 0.46, shape: (t) => Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.07)) ** 0.55, curl: -1.05, fold: -0.35, n: 24, m: 8, tint: (t, f) => { const k = noise(t * 11 + 3, f * 9 + 5) > 0.6 ? 0.7 : 1.06; return [k * 1.05, k, k]; } }), lidM = leafMat({ trans: 0.55, glow: [1.5, 0.7, 0.45], pale: 0.1, roughness: 0.3 });
    for (const [x, z, s, y0] of [[-66, 34, 1.02, 0], [62, 42, 1.12, 0], [6, 62, 0.82, 0], [90, -14, 0.78, 10], [-94, -12, 0.74, 8]].slice(0, K.g === 1 ? 5 : K.g > 0.8 ? 4 : K.g > 0.6 ? 3 : 2)) {
      const o = new T.Group(); o.position.set(x, y0 - 6, z); o.scale.setScalar(s); o.rotation.set(0.12, x > 0 ? -0.5 : 0.5, x > 0 ? 0.13 : -0.13);
      const body = lathe(new T.SplineCurve([[0, -1], [5, -0.4], [10, 2.5], [14.6, 8], [17.6, 16], [18.6, 25], [17.6, 34], [16, 40], [15.6, 44]].map(([a, b]) => new T.Vector2(a, b))).getPoints(48).map((q) => [Math.max(0, q.x), q.y]), wall, 110), hollow = lathe([[15.2, 44], [15, 34], [12, 16], [0, 9]], inside, 60);
      // Ribbed lip, higher at the back, with teeth pointing down into the pitcher.
      const ring = new T.TorusGeometry(16.4, 3.1, 20, 420), q = ring.attributes.position, cc = [], ink = new T.Color();
      for (let i = 0; i < q.count; i++) { const X = q.getX(i), Y = q.getY(i), a = Math.atan2(Y, X), rad = Math.hypot(X, Y), rib = Math.sin(a * 62), k = 1 + 0.05 * rib, out = rad - 16.4; q.setXYZ(i, X * (1 + (out > 0 ? out * 0.02 : 0)), Y * (1 + (out > 0 ? out * 0.02 : 0)), q.getZ(i) * k * 1.05 + Math.max(0, Math.sin(a)) ** 2 * 5 - out * 0.35 + rib * 0.2); ink.set("#7c1226").offsetHSL(0, 0, rib * 0.06 + (noise(a * 5 + 9, 3) - 0.5) * 0.12); cc.push(ink.r, ink.g, ink.b); }
      ring.setAttribute("color", new T.Float32BufferAttribute(cc, 3)); ring.rotateX(-Math.PI / 2); ring.computeVertexNormals();
      const lip = new T.Mesh(ring, lipM); lip.position.y = 44; lip.castShadow = lip.receiveShadow = true;
      const lid = scatter(lidGeo, lidM, [{ p: V(0, 48, -17), d: V(0, 1, 0.12), face: V(0, -0.1, 1), s: 41, c: col(look.bloom, 0.08, -0.05) }]);
      const W = [], hair = []; for (const z2 of [-1, 1]) for (let k = 0; k < 13; k++) { const t = k / 12, y = 13 + t * 27, rr = 13.5 + Math.sin(Math.PI * (0.2 + t * 0.55)) * 5; W.push({ p: V(z2 * 5, y, Math.sqrt(rr * rr - 25) - 0.6), d: V(z2 * 0.3, 0.25, 1), face: V(1, 0, 0), s: [4, 4.4, 4], c: col(look.bloom, 0.05) }); hair.push({ p: V(z2 * 6, y + 1, Math.sqrt(rr * rr - 25) + 3), d: V(z2 * 0.5, 0.2, 1), s: [0.22, 3, 0.22], c: col("#8d2b35") }); }
      o.add(body, hollow, lip, lid, scatter(blade({ w: 0.5, shape: () => 1, curl: 0.1, n: 3, m: 2 }), wing, W), scatter(new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0), mat(), hair)); g.add(o);
      S.add([V(x * 0.42, 34, z * 0.5), V(x * 0.8, 40, z * 0.75), V(x * 1.18, 18, z * 1.02), V(x * 1.1, y0 - 4, z * 0.96), V(x, y0 - 6, z)], 1, 1.9, 8, 26);
    }
    S.into(g, plain(col("#8a8448", 0), 0.5));
  },
  tree(g, look, r, K) {
    const v = look.variant, baobab = v === "baobab", feather = v === "feather", frank = K.name === "franklinia", B = new Twigs(), L = [], F = [], pods = [], bark = barkMat(look.bark, baobab ? "smooth" : frank ? "fissure" : "smooth", { lichen: baobab ? 0.25 : 0.7 }), tall = baobab ? 146 : 104;
    const wob = [V(0, -5, 0), V(baobab ? 0 : 3, tall * 0.3, 0), V(baobab ? 0.5 : -2, tall * 0.65, 1), V(0, tall, 0)];
    g.add(trunk(wob, baobab ? (t) => mix(9, 25, K.c) * (1 - 0.26 * t ** 2) * (t > 0.93 ? 1 - (t - 0.93) * 4 : 1) : (t) => (6.6 - 3.9 * t) * K.tw, bark, { roots: baobab ? 0.14 : 0.5, lobes: baobab ? 8 : 5, relief: baobab ? 0.025 : 0.05, spread: 7 }));
    const leafAt = (p, d, t) => {
      if (feather) { const dd = d.clone().add(V(0, -0.1, 0)).normalize(), s = across(dd), l = 22 * K.lf, up = dd.clone().cross(s), c = quad(p.clone(), p.clone().addScaledVector(dd, l).add(V(0, -l * 0.25, 0)), l * 0.06), q = V(), base = tone(look.leaf, r); B.add([p.clone(), c.getPoint(0.5), c.getPoint(1)], 0.28, 0.12, 4, 4); for (let m = 1; m <= 10; m++) { c.getPoint(m / 10, q); for (const z of m === 10 ? [0] : [-1, 1]) L.push({ p: q.clone(), d: s.clone().multiplyScalar(z).addScaledVector(dd, z ? 0.42 : 1).addScaledVector(up, 0.12 + (r() - 0.5) * 0.3), face: up, s: 4.6 * K.lf * (1 - Math.abs(m / 10 - 0.45) * 0.4), c: base.clone().offsetHSL(0, 0, (r() - 0.5) * 0.05) }); } }
      else if (baobab) { const e = p.clone().addScaledVector(d, 4), s = across(d), up = d.clone().cross(s); B.add([p, p.clone().lerp(e, 0.5), e], 0.3, 0.25, 4, 3); for (let m = 0; m < 7; m++) { const q = (m / 6 - 0.5) * 4.2; L.push({ p: e, d: d.clone().multiplyScalar(Math.cos(q)).addScaledVector(s, Math.sin(q)).addScaledVector(up, 0.25), face: up, s: 7.5 * K.lf * (1 - Math.abs(q) * 0.1), c: tone(look.leaf, r) }); } }
      else L.push({ p, d: d.clone().add(V(0, frank ? 0.05 : -0.22, 0)), face: V(-0.25, 1, 0.35), s: (frank ? 15 : 13) * K.lf * (0.7 + r() * 0.5), c: frank && r() < 0.035 ? col("#b5482c", (r() - 0.5) * 0.1) : tone(look.leaf, r, t * 0.05) });
    };
    const grow1 = (p, d, len, w, k) => {
      const bend = V((r() - 0.5) * 0.5, 0.22, (r() - 0.5) * 0.5), e = p.clone().addScaledVector(d, len).addScaledVector(bend, len * 0.3), c = B.add([p, p.clone().addScaledVector(d, len * 0.5).addScaledVector(bend, len * 0.03), e], w, Math.max(0.25, w * 0.5), k > 1 ? 9 : 5, k > 1 ? 12 : 6);
      if (!k) {
        const n = feather ? 6 : baobab ? 7 : 12, t = V(), q = V();
        for (let i = 0; i < n; i++) { const u = 0.15 + (i / (n - 1)) * 0.85; c.getPoint(u, q); c.getTangent(u, t); const s = across(t), up = t.clone().cross(s), a = i * GA; leafAt(q.clone(), t.clone().multiplyScalar(0.35 + u * 0.7).addScaledVector(s, Math.cos(a)).addScaledVector(up, Math.sin(a) * 0.6 + 0.1).normalize(), u); }
        if (K.bloom && look.bloom && e.z > -22 && r() < (K.g === 1 ? 0.24 : 0.09)) F.push({ p: e.clone().add(V(e.x * 0.03, feather ? -4 : 2, 7)), d: V(e.x * 0.012, feather ? -0.35 : 0.35, 1).normalize(), s: feather ? 6.5 : 10.5 });
        return;
      }
      const m = k > 1 ? 4 : 4, t = V(), q = V();
      for (let i = 0; i < m; i++) { const u = 0.42 + (i / (m - 1)) * 0.58; c.getPoint(u, q); c.getTangent(u, t); const s = across(t), up = t.clone().cross(s), a = i * GA + r(); grow1(q.clone(), t.clone().multiplyScalar(0.75).addScaledVector(s, Math.cos(a) * 0.95).addScaledVector(up, Math.sin(a) * 0.6 + 0.12).normalize(), len * (0.55 + r() * 0.16), w * 0.52, k - 1); }
    };
    if (baobab) { const n = Math.round(6 + 5 * K.c), top = mix(8, 17, K.c); for (let i = 0; i < n; i++) { const a = i * GA; grow1(V(Math.cos(a) * top * 0.6, tall - 5 + (i % 2) * 3, Math.sin(a) * top * 0.6), polar(a, 0.12 + (i % 3) * 0.32), 32 - (i % 3) * 4, mix(2.5, 5.4, K.c), 2); } }
    else { const n = Math.round(5 + 9 * K.c), c = new T.CatmullRomCurve3(wob); for (let i = 0; i < n; i++) { const t = i / (n - 1); grow1(c.getPointAt(mix(mix(0.34, 0.5, K.c), 0.99, t)), polar(i * GA, 0.22 + t * 1.15), mix(44, 38, t) * (0.88 + r() * 0.24), mix(2.7, 1.9, t) * K.tw, 2); } }
    B.into(g, barkMat(look.bark, "smooth", { moss: 0 }));
    const o = feather ? { w: 0.3, shape: (t) => Math.sin(Math.PI * t ** 0.9) ** 0.6, curl: 0.3, fold: 0.25, n: 6, m: 2 } : baobab ? { w: 0.17, shape: (t) => Math.sin(Math.PI * t ** 1.2) ** 0.85, curl: 0.7, n: 8, m: 2 } : frank ? { w: 0.2, shape: (t) => Math.sin(Math.PI * t ** 1.35) ** 0.8, stalk: 0.07, curl: 0.75, fold: 0.3, wave: 0.1, serr: 0.09, teeth: 9, n: 18, m: 3 } : { w: 0.23, shape: (t) => Math.sin(Math.PI * t ** 0.78) ** 0.85 * (t > 0.85 ? 0.8 : 1), stalk: 0.08, curl: 0.85, fold: 0.35, wave: 0.14, waves: 3, n: 14, m: 3 };
    g.add(strew(family(o, r, 6), leafMat({ roughness: frank || feather ? 0.42 : 0.3, trans: 0.65 }), L));
    if (F.length) g.add(feather ? flowers(F.flatMap((f) => [0, 1, 2, 3].map((k) => ({ ...f, p: f.p.clone().add(V(Math.cos(k * GA) * 5, -k * 3, Math.sin(k * GA) * 4)), s: 7.5 }))), look.bloom, r, { n: 5, w: 0.3, cup: 1.3, curl: 0.25, stamens: 9 }) : flowers(F, look.bloom, r, { w: 0.52, cup: 0.42, curl: 0.55, stamens: 46, shape: (t) => Math.sin(Math.PI * t ** 1.7) ** 0.45 }));
  },
  ginkgo(g, look, r, K) {
    const L = [], St = new Twigs(), B = new Twigs(), n = Math.round(9 + 19 * K.c), low = mix(22, 44, K.c);
    g.add(trunk([V(0, -5, 0), V(2.5, 64, 0), V(-1.5, 128, 0), V(0, 190, 0)], (t) => (6.8 * (1 - t) ** 0.8 + 0.8) * K.tw, barkMat(look.bark, "fissure"), { roots: 0.4 }));
    for (let i = 0; i < n; i++) {
      const t = i / n, a = i * GA, y = low + t * (180 - low), len = (70 * (1 - t) ** 0.8 + 9) * (0.72 + r() * 0.45), p0 = V(0, y, 0), e = p0.clone().addScaledVector(polar(a, 0.4 + t * 0.45), len), c = B.add([p0, p0.clone().lerp(e, 0.5).add(V(r() * 4 - 2, -3, r() * 4 - 2)), e], (2.2 - t) * K.tw, 0.4, 7, 14), arms = [[c, len]];
      if (len > 26) for (const z of [-1, 1]) for (const u of [0.4, 0.68]) { const q = c.getPoint(u), f = q.clone().addScaledVector(polar(a + z * 0.85, 0.35 + r() * 0.3), len * (0.62 - u * 0.4)); arms.push([B.add([q, q.clone().lerp(f, 0.5).add(V(0, -1, 0)), f], 0.8 * K.tw, 0.3, 5, 6), q.distanceTo(f)]); }
      for (const [k, l] of arms) { const m = Math.max(3, Math.round(l / (6.2 * K.lf))); for (let j = 1; j <= m; j++) { const spur = k.getPoint(0.12 + (j / m) * 0.88); for (let h = 0; h < 6; h++) { const d = polar(h * 1.05 + j + r() * 0.8, 0.05 + r() * 0.95), stem = (4.5 + r() * 3) * K.lf, tip = spur.clone().addScaledVector(d, stem); St.parts.length < 1800 && St.add([spur, spur.clone().lerp(tip, 0.5).add(V(0, 0.4, 0)), tip], 0.16, 0.13, 3, 2); L.push({ p: tip, d: d.clone().add(V(0, -0.45, 0)), face: V(-0.3 + (r() - 0.5) * 0.8, 0.6, 0.9 + (r() - 0.5) * 0.5), s: (7 + r() * 2.6) * K.lf, c: tone(look.leaf, r, 0, 0.05) }); } } }
    }
    B.into(g, barkMat(look.bark, "smooth")); St.into(g, plain("#a7b765")); g.add(strew([fan(0.45), fan(0.3), fan(0.12)], leafMat({ vein: "fan", trans: 0.75, roughness: 0.5 }), L));
  },
  dragon(g, look, r, K, stage) {
    // A young dragon tree is one tuft on a stick; each flowering forks it once more.
    const forks = stage - 1, L = [], B = new Twigs(), foot = [0, 128, 108, 94, 86][stage], bark = barkMat(look.bark, "smooth", { lichen: 0.6 });
    g.add(trunk([V(0, -5, 0), V(1.5, foot / 2, 0), V(0, foot + 4, 0)], (t) => (12.5 - 2.6 * t + (forks && t > 0.86 ? (t - 0.86) * 18 : 0)) * mix(0.55, 1, K.c), bark, { roots: 0.42, lobes: 6, relief: 0.05 }));
    const split = (p, d, len, w, k) => {
      if (k === 0) { const n = forks ? 72 : 90, size = forks ? 25 : 46; for (let i = 0; i < n; i++) { const t = i / n, q = polar(i * GA, -0.12 + t * 1.6), l = size * (0.82 + r() * 0.3); L.push({ p: p.clone().addScaledVector(d, -3 + t * 4), d: q.addScaledVector(d, 0.25), face: V(-q.x, 1, -q.z), s: [l * 1.05, l, l], c: t < 0.05 && r() < 0.5 ? col("#b99a58") : tone(look.leaf, r, t * 0.05, 0) }); } return; }
      const n = k === forks ? 5 : 3, o = r() * TAU;
      for (let i = 0; i < n; i++) { const q = d.clone().add(polar(o + (i / n) * TAU, 0.05).multiplyScalar(k === forks ? 1.25 : 0.68)).normalize(), e = p.clone().addScaledVector(q, len * (0.9 + r() * 0.2)); B.add([p.clone().addScaledVector(d, -3), p.clone().lerp(e, 0.4).add(V(0, -1, 0)), e.clone().addScaledVector(q, 1.5)], w, w * 0.82, 14, 12); split(e, q, len * 0.86, w * 0.66, k - 1); }
    };
    split(V(0, foot, 0), V(0, 1, 0), [0, 0, 44, 36, 33][stage], 6.6 * mix(0.7, 1, K.c), forks);
    B.into(g, barkMat(look.bark, "smooth", { moss: 0 })); g.add(strew(family({ w: 0.05, shape: (t) => Math.min(1, 0.8 + t) * (1 - t) ** 0.55, curl: 0.42, fold: 0.5, n: 10, m: 2, tint: (t) => (t < 0.08 ? [1.5, 1.1, 0.8] : 1) }, r, 5, 0.8), leafMat({ vein: "parallel", roughness: 0.36, trans: 0.4 }), L));
  },
  rosette(g, look, r, K) {
    const L = [], S = new Twigs(), F = [], H1 = 120 * mix(0.72, 1, K.c), n = Math.round(18 + 44 * K.c);
    g.add(trunk([V(0, -5, 0), V(1.5, H1 / 2, 0), V(0, H1, 0)], (t) => (8 + 13.5 * K.c * Math.exp(-(((t - 0.2) / 0.27) ** 2))) * mix(0.75, 1, K.c), barkMat(look.bark, "ring", { lichen: 0.9 }), { roots: 0.06, relief: 0.05 }));
    for (let i = 0; i < n; i++) { const t = i / n, d = polar(i * GA, -0.3 + t * 1.65), s = 60 - t * 40 + r() * 5; L.push({ p: V(0, H1 - 5 + t * 10, 0).addScaledVector(d, 4), d, face: V(-d.x, 1.2, -d.z), s: [s * 1.05, s, s], c: t < 0.06 ? col("#c6b04c") : tone(look.leaf, r, t * 0.07 - 0.03, 0) }); }
    g.add(strew(family({ w: 0.2, shape: (t) => (0.16 + t ** 1.2 * 0.95) * (1 - t ** 8) ** 0.6, curl: 0.62, fold: 0.22, wave: 0.1, waves: 2, n: 20, m: 5 }, r, 6, 0.7), leafMat({ roughness: 0.27, trans: 0.6 }), L));
    if (K.bloom) { const m = K.g === 1 ? 19 : 8; for (let i = 0; i < m; i++) { const a = i * GA, d = polar(a, 0.35 + (i % 4) * 0.24); d.z = Math.abs(d.z) * 0.8 + 0.12; d.normalize(); const b = V(Math.cos(a) * 3, H1 + 4, Math.sin(a) * 3 + 2), e = b.clone().addScaledVector(d, 33 + r() * 8).add(V(0, -2, 0)); S.add([b, b.clone().lerp(e, 0.5).add(V(0, 4, 0)), e], 0.8, 1.5, 8, 14); F.push({ p: e, d: e.clone().sub(b).normalize().add(V(0, -0.1, 0.35)).normalize(), s: 8.5 }); } S.into(g, plain(col(look.bloom, -0.03), 0.5)); g.add(flowers(F, look.bloom, r, { w: 0.36, cup: 0.4, curl: 1, stamens: 7, heart: "#d9c46a" })); }
  },
  basil(g, look, r, K) {
    const L = [], S = new Twigs(), tip = [];
    // Pairs of leaves, each turned a quarter against the last, with side shoots in their axils.
    const shoot = (p, d, len, nodes, size, w, depth) => {
      const e = p.clone().addScaledVector(d, len), c = S.add([p, p.clone().lerp(e, 0.5).add(V(d.x * 3, -1, d.z * 3)), e], w, w * 0.6, 8, 14), q = V(); let turn = r() * 1.5;
      for (let k = 1; k <= nodes; k++, turn += 1.57) { const u = k / nodes; c.getPoint(u, q); const s = size * (k === nodes ? 0.42 : 1 - Math.abs(u - 0.5) * 0.5) * (0.9 + r() * 0.2); for (const z of [0, Math.PI]) { const dd = polar(turn + z, 0.3 + u ** 3 * 0.65 + (r() - 0.5) * 0.3); L.push({ p: q.clone(), d: dd, face: V(-dd.x * 0.4 + (r() - 0.5) * 0.5, 1, -dd.z * 0.4 + 0.6), s, c: tone(look.leaf, r, u ** 2 * 0.07, 0) }); if (depth && k < nodes && k > 1) shoot(q.clone(), polar(turn + z, 0.75), len * 0.3, 3, size * 0.7, w * 0.6, 0); } } tip.push(e);
    };
    const n = Math.round(2 + 6 * K.c); for (let i = 0; i < n; i++) { const a = i * GA, lean = i ? 0.2 + (i / n) * 0.3 : 0; shoot(V(Math.cos(a) * lean * 24, -2, Math.sin(a) * lean * 24), V(Math.cos(a) * lean, 1, Math.sin(a) * lean).normalize(), (i ? 88 + r() * 24 : 120), Math.round(3 + 2 * K.c), 36 * mix(1.15, 1, K.c), 2, K.g > 0.5); }
    S.into(g, plain("#8aa653", 0.5)); g.add(strew(family({ w: 0.33, shape: (t) => Math.sin(Math.PI * t ** 0.72) ** 0.72, stalk: 0.13, curl: 1, fold: -0.35, wave: 0.14, waves: 3, serr: 0.04, teeth: 9, n: 27, m: 6 }, r, 7, 0.7), leafMat({ roughness: 0.3, bump: 1.5, trans: 0.7 }), L));
  },
  chives(g, look, r, K) {
    const S = [0, 1, 2, 3].map(() => new Twigs()), B = [], G = [], n = Math.round(26 + 124 * K.c);
    for (let i = 0; i < n; i++) {
      const a = i * GA, q = Math.sqrt(i / n), fl = K.bloom && i % (K.g === 1 ? 13 : 22) === 5, h = fl ? 122 + r() * 18 : 78 + r() * 54, o = q * 44 * (0.4 + r() * 1.1), p = V(Math.cos(a) * q * 13, -3, Math.sin(a) * q * 13), e = V(p.x + Math.cos(a) * o, h - (fl ? 0 : o * 0.35), p.z + Math.sin(a) * o), pts = [p, V(p.x + Math.cos(a) * o * 0.22, h * 0.55, p.z + Math.sin(a) * o * 0.22)];
      if (!fl && r() < 0.1) pts.push(V(e.x, h * 0.86, e.z), V(e.x + Math.cos(a) * 14, h * 0.66, e.z + Math.sin(a) * 14)); else pts.push(e);
      S[i % 4].add(pts, 1.5 + r() * 0.4, fl ? 1 : 0.22, 7, 18);
      if (fl) { const c = e.clone().add(V(0, 4, 0)); for (let k = 0; k < 110; k++) { const y = 1 - (k / 110) * 1.75, R = Math.sqrt(Math.max(0, 1 - y * y)), d = V(Math.cos(k * GA) * R, y, Math.sin(k * GA) * R), at = c.clone().addScaledVector(d, 4.6), u = across(d), v = d.clone().cross(u); for (let m = 0; m < 6; m++) { const f = (m / 6) * TAU; B.push({ p: at, d: d.clone().addScaledVector(u, Math.cos(f) * 0.45).addScaledVector(v, Math.sin(f) * 0.45), face: d, s: 5.2, c: tone(look.bloom, r, 0.05, 0) }); } } G.push(c); }
    }
    S.forEach((s, i) => s.into(g, plain(col(look.leaf, [0, 0.035, -0.045, 0.015][i]), 0.42)));
    if (B.length) g.add(scatter(blade({ w: 0.17, curl: 0.35, n: 5, m: 1, tint: (t) => 0.82 + t * 0.35 }), petalMat({ trans: 0.8 }), B));
  },
  sunflower(g, look, r, K, stage) {
    const L = [], S = new Twigs(), c = V(5, 148, 12), f = V(0.05, 0.16, 1).normalize(), u = across(f), w = f.clone().cross(u), on = (a) => u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)), P = [], D = [], G = [], hair = [], open = stage >= 3, size = [0, 0.42, 0.62, 0.92, 1][stage];
    const stem = S.add([V(0, -3, 0), V(-3.5, 66, 0), V(1, 126, -3), V(4, 147, 5)], 4.2 * K.tw + 0.6, 2.7, 16, 40);
    for (let i = 0; i < 500; i++) { const q = stem.getPoint(r() * 0.96), a = r() * TAU; hair.push({ p: q.add(V(Math.cos(a) * 3.2, 0, Math.sin(a) * 3.2)), d: V(Math.cos(a), 0.2, Math.sin(a)), s: [0.12, 2.6, 0.12], c: col("#d8e2b8") }); }
    const n = Math.round(5 + 7 * K.c);
    for (let i = 0; i < n; i++) { const t = i / n, d = polar(i * GA + 0.3, 0.2); if (t > 0.6) d.z = -Math.abs(d.z); const p = stem.getPoint(0.1 + t * 0.62), e = p.clone().addScaledVector(d, 15); S.add([p, p.clone().lerp(e, 0.5).add(V(0, 1.5, 0)), e], 1.3, 0.9, 7); L.push({ p: e, d: d.add(V(0, -0.3, 0)), face: V(-d.x * 0.3, 1, 0.45), s: (50 - Math.abs(t - 0.35) * 30) * mix(1.15, 1, K.c), c: tone(look.leaf, r, t * 0.03, 0) }); }
    for (let i = 0; i < 40; i++) { const a = i * GA; G.push({ p: c.clone().addScaledVector(on(a), 14 * size).addScaledVector(f, -2), d: on(a).addScaledVector(f, open ? -0.05 - (i % 3) * 0.12 : 1.1 + (i % 3) * 0.5), face: f, s: (open ? 19 : 21) * size, c: tone(look.leaf, r, 0.02, 0) }); }
    if (open) for (let k = 0; k < 3; k++) for (let i = 0; i < 19; i++) { const a = ((i + k / 3 + r() * 0.2) / 19) * TAU, s = (40 - k * 5 + r() * 5) * size; P.push({ p: c.clone().addScaledVector(on(a), 16.5 * size).addScaledVector(f, k * 0.6), d: on(a).addScaledVector(f, 0.03 + k * 0.17 + r() * 0.12), face: f, s: [s * 0.9, s, s], c: tone(look.bloom, r, 0.01, 0) }); }
    const seeds = 1150; for (let i = 0; i < seeds; i++) { const q = Math.sqrt(i / seeds), dome2 = 5.5 - Math.cos(q * 4.4) * 1.6 - q * q * 3; D.push({ p: c.clone().addScaledVector(on(i * GA), q * 20 * size).addScaledVector(f, (dome2 - 3) * size), d: f.clone().addScaledVector(on(i * GA), 0.35 * q), s: [0.42 * size, (q > 0.72 ? 3.8 : 2.6) * size, 0.42 * size], c: q > 0.86 ? col("#e3a02c", (r() - 0.5) * 0.14) : q > 0.62 ? col("#a8662a", (r() - 0.5) * 0.14) : q > 0.25 ? col("#5b3420", (r() - 0.5) * 0.1) : col("#7f8038", (r() - 0.5) * 0.1) }); }
    const back = new T.Mesh(new T.SphereGeometry(1, 40, 20).scale(19 * size, 19 * size, 5 * size), plain(open ? "#4b3420" : look.leaf)); back.position.copy(c).addScaledVector(f, -2); back.lookAt(back.position.clone().add(f)); back.castShadow = true; g.add(back);
    S.into(g, plain("#86a352", 0.6)); g.add(scatter(new T.ConeGeometry(1, 1, 4).translate(0, 0.5, 0), mat(), hair));
    g.add(strew(family({ w: 0.36, shape: (t) => Math.min(1, t * 9 + 0.1) ** 0.6 * (1 - t) ** 0.72 * 1.05, curl: 0.95, fold: 0.22, wave: 0.12, waves: 3, serr: 0.07, teeth: 13, n: 39, m: 6 }, r, 6, 0.6), leafMat({ roughness: 0.6, bump: 3 }), L), strew(family({ w: 0.27, shape: (t) => (1 - t) ** 0.8 * Math.min(1, 0.7 + t * 2), curl: open ? 0.7 : 0.35, fold: 0.2, n: 10, m: 3 }, r, 4, 0.6), leafMat({ roughness: 0.6 }), G));
    if (P.length) g.add(strew(family({ w: 0.155, shape: (t) => Math.sin(Math.PI * (0.12 + t * 0.87)) ** 0.7, curl: 0.35, fold: 0.45, wave: 0.1, waves: 1.5, n: 16, m: 4, tint: (t) => [1, 0.8 + Math.min(0.22, t * 0.5), 0.75 + t * 0.3] }, r, 6), petalMat({ trans: 0.75, glow: [1.2, 0.95, 0.5], bump: 1.6 }), P));
    if (open) g.add(scatter(new T.CapsuleGeometry(1, 0.6, 3, 7).translate(0, 0.2, 0), mat({ roughness: 0.75 }), D));
  },
};
function bellish(h) { return Math.exp(-(((h - 1) / 0.16) ** 2)); }
function bellish2(x, w) { return Math.exp(-((x / w) ** 2)); }
/** Ginkgo leaf */
const fan = (notch) => { // The two-lobed fan with veins running out from the stalk.
  const pos = [], cc = [], uv = [], ix = [], a = 22, b = 6; for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const u = i / a, q = (u - 0.5) * 2.35, k = j / b, rim = 1 - notch * Math.exp(-(((u - 0.5) / 0.05) ** 2)) + Math.sin(u * 31) * 0.025, R = k * rim; pos.push(Math.sin(q) * R, Math.cos(q) * R, 0.1 * Math.sin(u * 13) * k * k - 0.22 * k * k + Math.abs(u - 0.5) * 0.35 * k); const s = 0.98 + k * 0.05; cc.push(s, s, s); uv.push(u, k); } for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const k = i * (b + 1) + j; ix.push(k, k + 1, k + b + 1, k + 1, k + b + 2, k + b + 1); } const o = new T.BufferGeometry(); o.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); o.setAttribute("color", new T.Float32BufferAttribute(cc, 3)); o.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); o.setIndex(ix.reverse()); o.computeVertexNormals(); return o;
};
/** What really comes up: needles, a grass blade, a tiny ball or a pair of seed leaves. */
function seedling(name, form, look, r) {
  const g = new T.Group(), S = new Twigs(), L = [], C = [], stem = (h, w = 1.6, x = 1.5) => S.add([V(0, -5, 0), V(x, h * 0.4, 0), V(0, h, 0)], w, w * 0.7, 10, 16), young = col(look.leaf, 0.05, 0.05);
  const K = { name, g: 0.42, c: 0.1, lf: 1.6, tw: 0.5, bloom: false }, mini = (f, k, o) => { const q = new T.Group(); crown[f](q, look, r, { ...K, ...o }, 1); q.scale.setScalar(k); g.add(q); };
  if (form === "cactus") mini("cactus", 0.27, { c: 0 });
  else if (form === "aloe") mini("aloe", 0.5, { c: 0 });
  else if (form === "flytrap") mini("flytrap", 0.5, { c: 0.02 });
  else if (form === "conifer" || form === "araucaria") {
    const wide = form === "araucaria" || name === "wollemia"; stem(wide ? 34 : 30, 1.4);
    const top = wide ? 34 : 30, n = wide ? 5 : 9;
    for (let i = 0; i < n; i++) L.push({ p: V(0, top - 1, 0), d: polar((i / n) * TAU + 0.3, 0.28 + r() * 0.2), face: UP, s: wide ? 30 : 23, c: tone(look.leaf, r, 0.05, 0) });
    for (let i = 0; i < 26; i++) C.push({ p: V(0, top + i * 0.45, 0), d: polar(i * GA, 0.35 + i * 0.042), face: UP, s: 13 - i * 0.18, c: tone(look.leaf, r, 0.02 + i * 0.004, 0) });
    g.add(strew(family({ w: wide ? 0.085 : 0.045, shape: (t) => Math.min(1, 0.6 + t * 2) * (1 - t ** 5), curl: 0.6, fold: 0.4, n: 14, m: 2 }, r, 4), leafMat({ vein: "parallel" }), L), scatter(blade({ w: 0.09, shape: (t) => 1 - t ** 3, curl: 0.4, fold: 0.4, n: 8, m: 2 }), leafMat({ vein: "parallel" }), C));
  } else if (form === "palm" || form === "dragon") {
    const n = form === "dragon" ? 9 : 3, len = form === "dragon" ? 44 : 60;
    for (let i = 0; i < n; i++) { const d = polar(i * GA + 0.4, form === "dragon" ? 0.55 + i * 0.1 : 0.95 + i * 0.2); L.push({ p: V(0, -2, 0), d, face: V(-d.x, 0.8, -d.z + 0.5), s: len * (1 - (n - 1 - i) * 0.03) * (i === n - 1 ? 0.75 : 1), c: tone(look.leaf, r, 0.03, 0) }); }
    g.add(strew(family({ w: form === "dragon" ? 0.045 : 0.12, shape: (t) => (0.3 + Math.sin(Math.PI * t ** 0.9) * 0.75) * (1 - t ** 7), curl: 0.75, fold: 0.75, n: 26, m: 6 }, r, 4, 0.5), leafMat({ vein: "parallel", roughness: 0.36 }), L));
  } else if (form === "chives") { for (let i = 0; i < 7; i++) { const a = i * GA, h = 34 + r() * 22; S.add([V(Math.cos(a) * 5, -3, Math.sin(a) * 5), V(Math.cos(a) * 6, h * 0.6, Math.sin(a) * 6), V(Math.cos(a) * (9 + r() * 9), h, Math.sin(a) * (9 + r() * 9))], 1.1, 0.25, 8, 16); } }
  else if (form === "rosette" || form === "pitcher") {
    stem(7, 2.6, 0); for (let i = 0; i < 9; i++) { const d = polar(i * GA, 0.2 + i * 0.125); L.push({ p: V(0, 5 + i * 0.4, 0), d, face: V(-d.x, 1.2, -d.z), s: 38 - i * 2.6, c: tone(look.leaf, r, i * 0.007, 0) }); }
    g.add(strew(family({ w: form === "pitcher" ? 0.15 : 0.23, shape: (t) => (0.2 + t * 0.95) * (1 - t ** 7) ** 0.6, curl: 0.6, fold: 0.25, wave: 0.08, n: 22, m: 6 }, r, 4, 0.6), leafMat({ roughness: 0.3 }), L));
  } else if (form === "ginkgo") {
    const h = 44; stem(h, 1.6); const q = V(); for (let i = 0; i < 5; i++) { const d = polar(i * 2.1 + 0.4, 0.45 + i * 0.12), p = V(0, h - 11 + i * 2.7, 0), e = p.clone().addScaledVector(d, 13); S.add([p, p.clone().lerp(e, 0.5).add(V(0, 1.5, 0)), e], 0.6, 0.45, 6); L.push({ p: e, d: d.clone().add(V(0, -0.1, 0)), face: V(-0.2, 0.75, 0.9), s: 19 - i * 1.6, c: tone(look.leaf, r, 0.03, 0) }); }
    g.add(strew([fan(0.5), fan(0.35)], leafMat({ vein: "fan", trans: 0.75 }), L));
  } else {
    // Seed leaves below, the first true leaves above them.
    const sun = form === "sunflower", bas = form === "basil", bao = look.variant === "baobab", h = sun ? 26 : 19; stem(h + 8, sun ? 2.4 : 1.7);
    const cot = [[-1, 0.55], [1, 0.6]].map(([x, y]) => ({ p: V(x * 0.4, h, 0), d: V(x, y, 0.12), face: V(-x * 0.5, 0.8, 0.55), s: sun || bao ? 36 : 29, c: young }));
    g.add(strew([blade({ w: bas ? 0.42 : bao ? 0.36 : 0.27, shape: (t) => Math.sin(Math.PI * t ** (bas ? 1.15 : 0.95)) ** 0.55, stalk: 0.14, curl: 0.55, fold: 0.22, thick: 0.12, n: 26, m: 8 })], leafMat({ vein: sun ? "flesh" : "pinnate", trans: 0.6, bump: 0.8 }), cot));
    for (let i = 0; i < 4; i++) { const a = 0.9 + i * 1.57 + (i > 1 ? 0.5 : 0), d = polar(a, i > 1 ? 1.05 : 0.6), s = i > 1 ? 14 : 27; L.push({ p: V(0, h + 7 + (i > 1 ? 1 : 0), 0), d, face: V(-d.x * 0.5, 0.9, -d.z * 0.3 + 0.5), s, c: tone(look.leaf, r, i > 1 ? 0.08 : 0.02, 0) }); }
    g.add(strew(family({ w: bas ? 0.32 : 0.24, shape: (t) => Math.sin(Math.PI * t ** 0.8) ** 0.8, stalk: 0.1, curl: 0.8, fold: bas ? -0.3 : 0.3, wave: 0.12, serr: sun || bas ? 0.05 : 0, teeth: 9, n: 27, m: 7 }, r, 3, 0.6), leafMat({ roughness: 0.34, bump: 1 }), L));
  }
  S.into(g, plain(col(look.leaf, 0.09, 0, -0.02), 0.45));
  return g;
}
// Plants fill x 40…280, y -20…260 of the app's drawing and pots y 200…330; the soil line is y 230.
const KEY = V(-0.86, 0.6, 0.34).normalize();
async function shoot(object, q, { top = 250, tall = H, ...extra } = {}) {
  const scene = new T.Scene().add(object, new T.HemisphereLight("#dfe8e2", "#8f8a68", 0.32)), dist = 1500, e = new T.Euler(PITCH, 0, 0), pos = V(0, 0, dist).applyEuler(e), w = W * PX, h = tall * PX;
  const cam = { pos, pitch: PITCH, focus: dist, lens: 0, frame: [-120 / dist, top / dist, W / dist, tall / dist] }, sh = { r: 190, at: [0, 60, 0], size: 3072, bias: 0.3 };
  const n = Math.round(140 * q), px = accumulate(scene, cam, w, h, n, (i, m) => {
    const d = dome(i, m), side = 1 - d.x * 0.5;
    // Every fourth ray is light thrown back up by the table.
    if (i % 4 === 3) d.y *= -0.75;
    return [{ dir: V(d.x, d.y * 0.9 + 0.06, d.z * 0.8 + 0.3).normalize(), color: [2.35 * side, 2.3 * side, 2.2 * side] }, { dir: cone(KEY, 0.05, i), color: [3.3, 3.0, 2.55] }];
  }, sh);
  const full = await develop([[px, [1, 1, 1]]], w, h, { alpha: true, soft: 0.14, quality: 0.84, exposure: 1.18, ...extra });
  const small = extra.thumb ? await develop([[px, [1, 1, 1]]], w, h, { alpha: true, soft: 0.14, quality: 0.82, exposure: 1.18, size: 0.2 }) : null;
  scene.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material ?? []].flat()) { for (const k of ["map", "bumpMap", "roughnessMap"]) m[k]?.dispose(); m.dispose(); } });
  return { full, small };
}
export async function pots(q = 1, only = potIds) {
  const out = {}, o = { top: 30, tall: 130, exposure: 1.04, quality: 0.88 };
  for (const id of only) if (id !== "saucer") out[id] = (await shoot(pot(id), q, o)).full;
  if (only.includes("starlight")) out["starlight-glow"] = (await shoot(pot("starlight", true), 0.2, o)).full;
  if (only === potIds || only.includes("saucer")) out.saucer = (await shoot(saucer(), q, { ...o, top: -60, tall: 50 })).full;
  return out;
}
/** Care tools: 240 × 130 units around x 0, from y 100 down to -30. */
export async function tools(q = 1, only = toolIds) {
  const out = {};
  for (const id of only) out[id] = (await shoot(tool(id), q, { top: 100, tall: 130, exposure: 1.05, quality: 0.88, size: 0.7 })).full;
  return out;
}
/** Visitors, gift, helpers and decorations, in the same frame as the tools. */
export async function critters(q = 1, only = critterIds) {
  const out = {};
  for (const id of only) out[id] = (await shoot(critter(id), q, { top: 100, tall: 130, exposure: 1.05, quality: 0.88, size: 0.55 })).full;
  return out;
}
export async function plant(name, q = 1, stages = [0, 1, 2, 3, 4]) {
  const { form, look } = book[name], out = {};
  for (const s of stages) {
    const g = new T.Group();
    const k = grow[s], r = rng(name.length * 31 + name.charCodeAt(1));
    if (s === 0) g.add(seedling(name, form, look, r));
    else { crown[form](g, look, r, { name, g: k, c: ((k - 0.42) / 0.58) * 0.85 + 0.15, lf: k ** -0.6, tw: k ** 0.55, bloom: s >= 3 && !!look.bloom }, s); g.scale.setScalar(k); }
    // Nothing below the soil may show.
    const { full, small } = await shoot(g, q, { thumb: s === 4 }); out[s] = full; if (small) out.badge = small;
  }
  return out;
}
