// Garden visitors, the daily gift, helpers and table decorations.
// All stand on y 0 around x 0 inside the 240 × 130 tool picture; visitors look to the left.
import * as T from "three";
import { rng, noise, fbm, texture } from "./core.js";
import { V, col, mat, mesh, limb, scatter, lathe, leafGeo } from "./models.js";
import { room } from "./pots.js";
const TAU = Math.PI * 2, GA = 2.39996;
const shiny = (o) => mat({ envMap: room(), envMapIntensity: 0.8, ...o });
const brass = () => shiny({ color: "#d3a04e", metalness: 1, roughness: 0.27, envMapIntensity: 1 });
const black = () => shiny({ color: "#17150f", roughness: 0.25, envMapIntensity: 0.6 });
const thin = (pts, r = 0.8, m = black(), r1 = r * 0.7) => limb(pts, r, r1, m, { seg: 20, sides: 10, rough: 0 });
const ball = (r, m, x = 0, y = 0, z = 0, s = [1, 1, 1], seg = 48) => { const o = mesh(new T.SphereGeometry(r, seg, seg * 0.75), m); o.position.set(x, y, z); o.scale.set(...s); return o; };
function painted(w, h, draw) { const c = new OffscreenCanvas(w, h); draw(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; }
const eye = (r, x, y, z) => new T.Group().add(ball(r, black(), x, y, z), ball(r * 0.26, new T.MeshBasicMaterial({ color: "#fff" }), x - r * 0.35, y + r * 0.45, z + r * 0.75));
/** Short hairs or feathers over an ellipsoid. */
function fur([a, b, c], n, tint, { len = 6, w = 0.35, geo, lay = 0.9, seed = 3, keep = () => true } = {}) {
  const r = rng(seed), S = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), t = i * GA, u = V(Math.cos(t) * q, y, Math.sin(t) * q);
    if (!keep(u)) continue;
    const nrm = V(u.x / a, u.y / b, u.z / c).normalize(), d = nrm.clone().addScaledVector(V(1, -0.25, 0), lay).add(V(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.35)).normalize();
    S.push({ p: V(u.x * a, u.y * b, u.z * c), d, face: nrm, s: geo ? len * (0.8 + r() * 0.4) : [w, len * (0.7 + r() * 0.6), w], c: tint(u, r) });
  }
  return scatter(geo ?? new T.CylinderGeometry(0.15, 1, 1, 5, 1).translate(0, 0.5, 0), mat({ roughness: 0.8 }), S);
}
function beetle(paint, { gold = false } = {}) {
  const g = new T.Group(), geo = new T.SphereGeometry(1, 96, 64, 0, TAU, 0, Math.PI / 2), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) { uv.setXY(i, (p.getX(i) + 1) / 2, (p.getZ(i) + 1) / 2); const seam = Math.exp(-((p.getZ(i) / 0.025) ** 2)); p.setY(i, p.getY(i) * (1 - seam * 0.035)); }
  geo.scale(40, 33, 32); geo.computeVertexNormals();
  const shell = mesh(geo, shiny({ map: painted(1024, 1024, paint), roughness: gold ? 0.22 : 0.14, metalness: gold ? 0.75 : 0, envMapIntensity: gold ? 1.3 : 1 })); shell.position.set(6, 8, 0); g.add(shell);
  g.add(ball(1, black(), 6, 8, 0, [39, 5, 31]));
  const neck = ball(1, black(), -30, 13, 0, [13, 14, 20]); g.add(neck, ball(1, black(), -41, 11, 0, [9, 9, 11]));
  if (!gold) for (const z of [-1, 1]) g.add(ball(1, mat({ color: "#f4eedd", roughness: 0.4 }), -34, 18, z * 12, [6.5, 5.5, 6]), ball(1, mat({ color: "#f4eedd", roughness: 0.4 }), -46, 15, z * 5, [2.6, 2.4, 2.6]));
  for (const z of [-1, 1]) { g.add(thin([V(-46, 14, z * 6), V(-55, 21, z * 10), V(-61, 20, z * 13)], 0.9), ball(1.7, black(), -61, 20, z * 13)); for (const x of [-22, 4, 28]) g.add(thin([V(x, 8, z * 26), V(x - 4, 9, z * 38), V(x - 7, 1, z * 44), V(x - 11, 0.8, z * 46)], 1.9, black(), 1)); }
  g.rotation.y = -0.5; return new T.Group().add(g);
}
function wings(draw, { open = 0.42, body = "#241a12", size = 58, turn = 0.38, fuzzy = false } = {}) {
  const g = new T.Group(), map = painted(1024, 1024, (x) => { x.scale(2, 2); draw(x); });
  for (const s of [-1, 1]) {
    const geo = new T.PlaneGeometry(1, 1, 24, 24).translate(0.5, 0, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.1 * p.getX(i) ** 2 + 0.02 * Math.sin(p.getY(i) * 9 + p.getX(i) * 7) * p.getX(i)); geo.computeVertexNormals();
    const w = mesh(geo, shiny({ map, alphaTest: 0.5, roughness: 0.5, envMapIntensity: 0.35 })); w.scale.set(s * size, size, size); const h = new T.Group().add(w); h.rotation.y = -s * open; g.add(h);
  }
  g.add(limb([V(0, 14, 1), V(0, 0, 2.5), V(0, -20, 1.5)], 2.4, 1.2, mat({ color: body, roughness: 0.9 }), { profile: (t) => 1.2 + Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.06)) * (t < 0.42 ? 2.6 : 1.7) }), ball(2.7, mat({ color: body }), 0, 15.5, 2.5));
  const hair = fur([3.6, 8, 3.6], 700, (_, r) => col(fuzzy ? "#f1ecd6" : body, 0.05 + r() * 0.1), { len: fuzzy ? 4 : 2, w: 0.22, lay: 0 }); hair.position.set(0, 7, 2); g.add(hair);
  for (const s of [-1, 1]) if (fuzzy) for (let i = 0; i < 9; i++) g.add(thin([V(s * (1 + i), 17 + i * 1.1, 3), V(s * (3 + i * 1.3), 19 + i, 3)], 0.4, mat({ color: "#d9b96a" }))); else g.add(thin([V(s, 17, 3), V(s * 5, 26, 4), V(s * 9, 33, 4)], 0.45), ball(1.05, black(), s * 9, 33.4, 4));
  const o = new T.Group().add(g); g.rotation.set(-0.35, 0.3, turn); g.position.y = 46; return o;
}
const FORE = "M2 246C60 110 240 14 440 18C500 24 486 92 446 160C400 236 230 276 2 262Z", HIND = "M2 254C150 246 316 256 346 340C364 430 262 500 176 470C96 430 40 330 2 266Z";
function veins(x, color, w) { x.strokeStyle = color; x.lineWidth = w; x.beginPath(); for (const [a, b] of [[420, 40], [462, 96], [438, 164], [370, 214], [270, 246], [320, 300], [335, 390], [270, 462], [180, 466], [110, 416]]) { x.moveTo(2, 256); x.quadraticCurveTo(a * 0.5, 256 + (b - 256) * 0.32, a, b); } x.stroke(); }
function wing(x, fill, edge, w, vein, dots, dotColor = "#fff8ea") { for (const s of [HIND, FORE]) { const p = new Path2D(s); x.save(); x.clip(p); x.fillStyle = fill(x); x.fillRect(0, 0, 512, 512); veins(x, vein[0], vein[1]); x.strokeStyle = edge; x.lineWidth = w; x.stroke(p); if (dots) { x.setLineDash([1, 21]); x.lineCap = "round"; x.strokeStyle = dotColor; x.lineWidth = dots; const q = new Path2D(s); x.stroke(q); x.lineCap = "butt"; x.setLineDash([]); x.strokeStyle = edge; x.lineWidth = 9; x.stroke(q); } x.restore(); } }
const grad = (...stops) => (x) => { const g = x.createRadialGradient(20, 256, 10, 60, 256, 450); stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c)); return g; };
const stoneMat = (hex, s) => { const c = new T.Color(hex).convertLinearToSRGB(); return mat({ roughness: 0.85, map: texture(512, 256, (u, v) => { const n = 0.75 + fbm(u * 6 + s, v * 4, 5, 6) * 0.45 + (noise(u * 200, v * 120, 200) - 0.5) * 0.16; return [c.r * n, c.g * n, c.b * n]; }) }); };
const makers = {
  ladybug: () => beetle((x) => { const g = x.createRadialGradient(440, 512, 40, 512, 512, 540); g.addColorStop(0, "#d8301a"); g.addColorStop(1, "#a3130c"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); x.fillStyle = "#15110d"; for (const [a, b, r] of [[130, 512, 92], [390, 262, 82], [390, 762, 82], [640, 330, 74], [640, 694, 74], [800, 400, 46], [800, 624, 46]]) { x.beginPath(); x.ellipse(a, b, r, r * 1.1, 0, 0, 7); x.fill(); } x.fillRect(0, 507, 1024, 10); }),
  chafer: () => beetle((x) => { const g = x.createLinearGradient(0, 0, 1024, 1024); g.addColorStop(0, "#2f8a3d"); g.addColorStop(0.45, "#8fae2e"); g.addColorStop(0.7, "#2c9a63"); g.addColorStop(1, "#1f6f58"); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024); x.fillStyle = "#efe8c088"; const r = rng(4); for (let i = 0; i < 26; i++) { x.beginPath(); x.ellipse(380 + r() * 520, 180 + r() * 660, 6 + r() * 20, 4 + r() * 5, r() * 3, 0, 7); x.fill(); } x.fillStyle = "#123a1c"; x.fillRect(0, 507, 1024, 10); }, { gold: true }),
  bee() {
    const g = new T.Group(), band = (u, r) => col(u.x < -0.62 ? "#e8a91d" : u.x < -0.1 ? "#1d1610" : u.x < 0.25 ? "#efb221" : u.x < 0.62 ? "#1d1610" : "#f3ead4", (r() - 0.5) * 0.1), b = new T.Group();
    b.add(ball(1, mat({ color: "#2a1d10" }), 0, 0, 0, [32, 23, 23]), fur([32, 23, 23], 11000, band, { len: 7.5, w: 0.32, lay: 0.8 })); b.position.set(6, 34, 0); b.rotation.z = -0.12; g.add(b);
    g.add(ball(1, black(), -31, 33, 0, [11, 13, 13])); const h = fur([11, 13, 13], 1600, (_, r) => col("#2a2014", r() * 0.08), { len: 4, w: 0.25, keep: (u) => u.x > -0.3 }); h.position.set(-31, 33, 0); g.add(h, eye(5, -36, 35, 8));
    for (const z of [-1, 1]) { g.add(thin([V(-39, 40, z * 4), V(-47, 49, z * 7), V(-55, 47, z * 9)], 0.9)); for (const x of [-12, 2, 18]) g.add(thin([V(x, 18, z * 14), V(x + 2, 9, z * 20), V(x + 7, 1, z * 21)], 1.7, black(), 0.9)); }
    const glass = shiny({ color: "#dfe6e4", transparent: true, opacity: 0.5, roughness: 0.12, envMapIntensity: 1.2, depthWrite: false, map: painted(256, 512, (x) => { x.fillStyle = "#fff"; x.fillRect(0, 0, 256, 512); x.strokeStyle = "#5a4a34"; x.lineWidth = 5; for (const k of [30, 90, 150, 220]) { x.beginPath(); x.moveTo(128, 0); x.quadraticCurveTo(k, 220, k, 512); x.stroke(); } x.beginPath(); x.moveTo(20, 260); x.lineTo(236, 230); x.stroke(); }) }), wg = leafGeo({ w: 0.3, shape: (t) => Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.06)) ** 0.7, curl: 0.15, fold: 0.05, n: 20, m: 8 });
    g.add(Object.assign(scatter(wg, glass, [{ p: V(-6, 54, 6), d: V(0.75, 0.75, 0.5), face: V(-0.4, 0.4, 1), s: 50 }, { p: V(-6, 54, -6), d: V(0.45, 0.95, -0.5), face: V(-0.4, 0.4, 1), s: 50 }, { p: V(2, 53, 7), d: V(0.95, 0.42, 0.5), face: V(-0.3, 0.6, 1), s: 34 }]), { castShadow: false }));
    g.rotation.y = -0.35; return g;
  },
  monarch: () => wings((x) => wing(x, grad("#f0962a", "#ea7a14", "#d95f0d"), "#17110d", 62, ["#1c130d", 8], 15)),
  morpho: () => wings((x) => wing(x, grad("#0c4fae", "#1f86e6", "#54bdf5", "#1a4fa8"), "#0b1020", 54, ["#0e3f8c", 3], 10, "#e8f3ff"), { turn: -0.3, open: 0.36 }),
  moth: () => wings((x) => { const tail = new Path2D("M120 330C170 420 150 520 220 512C262 508 214 440 236 380Z"); const f = grad("#eef5c9", "#c9e6a4", "#a9d58e"); x.fillStyle = f(x); x.fill(tail); wing(x, f, "#b9a0a8", 12, ["#9fc387", 2.5], 0); for (const [a, b] of [[270, 120], [210, 350]]) { x.fillStyle = "#7a4a5a"; x.beginPath(); x.ellipse(a, b, 20, 15, 0.4, 0, 7); x.fill(); x.fillStyle = "#f3e7a0"; x.beginPath(); x.ellipse(a + 2, b, 12, 8, 0.4, 0, 7); x.fill(); } }, { fuzzy: true, body: "#efe8d2", turn: 0.2, open: 0.25 }),
  dragonfly() {
    const g = new T.Group(), teal = shiny({ roughness: 0.22, metalness: 0.45, envMapIntensity: 1.1, map: texture(256, 64, (u) => { const s = (u * 9) % 1, k = s < 0.14 ? 0.12 : 1; return [0.08 * k, (0.5 + u * 0.12) * k, (0.6 + u * 0.2) * k]; }) });
    g.add(limb([V(-14, 0, 2), V(10, 2, 1), V(38, 3, 0), V(70, 0, 0)], 3, 2, teal, { seg: 90, sides: 20, rough: 0, profile: (t) => (t < 0.22 ? 3 + Math.sin((t / 0.22) * Math.PI) * 4.4 : 2.6 - t * 0.5 + (t > 0.9 ? 1.2 : 0)) }), ball(1, teal, -18, 0.5, 2, [5, 6, 6]));
    for (const y of [-1, 1]) g.add(ball(5.2, shiny({ color: "#2a7f6a", roughness: 0.1, envMapIntensity: 1.3 }), -20, y * 4.4, 4));
    const m = shiny({ transparent: true, opacity: 0.62, roughness: 0.1, envMapIntensity: 1.1, depthWrite: false, map: painted(256, 1024, (x) => { x.fillStyle = "#e8f2f0"; x.fillRect(0, 0, 256, 1024); x.strokeStyle = "#35544f"; x.lineWidth = 3; const r = rng(2); for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(128, 0); x.quadraticCurveTo(i * 32, 200, i * 32, 1024); x.stroke(); } for (let i = 0; i < 150; i++) { const a = r() * 256, b = r() * 1024; x.beginPath(); x.moveTo(a, b); x.lineTo(a + 30, b + (r() - 0.5) * 12); x.stroke(); } x.fillStyle = "#27423c"; x.fillRect(200, 860, 40, 60); }) }), wg = leafGeo({ w: 0.12, shape: (t) => Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.09)) ** 0.5, curl: 0.05, fold: 0.03, n: 24, m: 8 });
    const f = V(0, 0, 1), I = []; for (const y of [-1, 1]) I.push({ p: V(-4, y * 3, 4), d: V(-0.18, y, 0.16), face: f, s: 56 }, { p: V(4, y * 3, 3), d: V(0.32, y, 0.1), face: f, s: 52 }); g.add(Object.assign(scatter(wg, m, I), { castShadow: false }));
    g.rotation.set(-0.55, 0.25, -0.5); g.position.set(-10, 46, 0); g.scale.setScalar(0.8); return new T.Group().add(g);
  },
  firefly() {
    const g = new T.Group(), shell = shiny({ color: "#4a3420", roughness: 0.3 });
    g.add(ball(1, new T.MeshBasicMaterial({ color: "#f3f56a" }), 30, 26, 0, [19, 12, 14]), ball(1, black(), 0, 29, 0, [30, 11, 14]));
    for (const z of [-1, 1]) { const e = ball(1, shell, 6, 36, z * 10, [36, 7, 11]); e.rotation.set(z * 0.5, -z * 0.16, 0.24); g.add(e); g.add(thin([V(-40, 34, z * 4), V(-52, 46, z * 9), V(-64, 48, z * 13)], 0.9)); for (const x of [-16, 0, 14]) g.add(thin([V(x, 22, z * 11), V(x - 3, 17, z * 20), V(x - 6, 1, z * 23)], 1.5, black(), 0.8)); }
    g.add(ball(1, shiny({ color: "#c9572b", roughness: 0.3 }), -27, 33, 0, [12, 9, 14]), ball(8, black(), -38, 30, 0), eye(4, -42, 32, 6)); g.rotation.y = -0.4; return g;
  },
  snail() {
    const g = new T.Group(), skin = mat({ roughness: 0.42, map: texture(256, 128, (u, v) => { const n = noise(u * 60, v * 26, 60) * 0.3 + 0.72; return [0.74 * n, 0.6 * n, 0.42 * n]; }), bumpMap: texture(256, 128, (u, v) => noise(u * 60, v * 26, 60), false), bumpScale: 2 });
    g.add(limb([V(58, 1, 0), V(30, 4, 0), V(-10, 6, 0), V(-40, 9, 0), V(-52, 22, 0), V(-60, 28, 0)], 3, 5, skin, { seg: 80, sides: 28, rough: 0.03, profile: (t) => 1.2 + 9 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.04)) ** 0.7 * (1 - t * 0.35) }), ball(1, skin, -58, 27, 0, [9, 7.5, 7]));
    for (const z of [-1, 1]) g.add(thin([V(-60, 32, z * 4), V(-67, 45, z * 8), V(-70, 53, z * 10)], 1.5, skin, 1.1), ball(2.1, black(), -70, 54, z * 10), thin([V(-65, 26, z * 3), V(-71, 23, z * 5)], 1.3, skin));
    const N = 260, M = 36, P = [], U = [], I = []; for (let i = 0; i <= N; i++) { const t = i / N, a = t * TAU * 3.4 + 2.5, R = 25 * Math.exp((t - 1) * 3), r = R * 0.62, cx = Math.cos(a) * R, cy = Math.sin(a) * R, z = (1 - t) * 10; for (let j = 0; j <= M; j++) { const b = (j / M) * TAU, k = r * (1 + 0.02 * Math.sin(i * 1.3)); P.push(cx + Math.cos(a) * Math.cos(b) * k, cy + Math.sin(a) * Math.cos(b) * k, z + Math.sin(b) * k * 1.05); U.push(t * 6, j / M); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j; I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); } const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals();
    const sh = mesh(q, shiny({ roughness: 0.3, envMapIntensity: 0.5, map: texture(512, 256, (u, v) => { const s = Math.max(Math.exp(-(((v - 0.25) / 0.05) ** 2)), Math.exp(-(((v - 0.12) / 0.035) ** 2)), Math.exp(-(((v - 0.4) / 0.04) ** 2))), n = 0.86 + noise(u * 90, v * 4, 90) * 0.24, k = 1 - s * 0.68; return [0.88 * n * k, 0.66 * n * k * (1 - s * 0.12), 0.36 * n * k]; }) })); sh.position.set(10, 43, 0); sh.rotation.y = 0.12; g.add(sh); g.rotation.y = -0.25; return g;
  },
  frog() {
    const g = new T.Group(), P = (h, belly) => { const c = new T.Color(h).convertLinearToSRGB(); return shiny({ roughness: 0.24, envMapIntensity: 0.6, map: texture(256, 256, (u, v) => { const n = 0.86 + fbm(u * 8, v * 8, 4, 8) * 0.28, w = belly ? Math.max(0, Math.min(1, (0.42 - v) * 9)) : 0; return [c.r * n * (1 - w) + 0.95 * w, c.g * n * (1 - w) + 0.93 * w, c.b * n * (1 - w) + 0.76 * w]; }) }); }, green = P("#5faa34", true), leg = P("#5faa34"), toe = shiny({ color: "#e8944a", roughness: 0.3 });
    const body = ball(1, green, 8, 27, 0, [34, 23, 26]); body.rotation.z = -0.42; g.add(body, ball(1, green, -20, 42, 0, [23, 16, 24]));
    for (const z of [-1, 1]) {
      g.add(ball(9, leg, -22, 55, z * 14), ball(7.4, shiny({ color: "#d8421f", roughness: 0.08, envMapIntensity: 1.2 }), -25, 56.5, z * 16)); const pup = ball(1, black(), -29.5, 57, z * 19.6, [2.2, 5.4, 3]); pup.rotation.y = z * 0.6; g.add(pup, ball(1.1, new T.MeshBasicMaterial({ color: "#fff" }), -31, 60, z * 20));
      g.add(ball(1, leg, 28, 17, z * 25, [22, 12, 11]), limb([V(44, 14, z * 27), V(26, 5, z * 34), V(10, 3, z * 36)], 5, 3.4, leg), limb([V(-14, 26, z * 20), V(-20, 14, z * 27), V(-25, 3, z * 26)], 5.4, 3.6, leg));
      for (const [x, y] of [[8, 36], [-27, 27]]) for (const k of [-1, 0, 1]) g.add(thin([V(x, 2.6, z * y), V(x - 11, 1.6, z * y + k * 8)], 1.7, toe, 1.3), ball(2.7, toe, x - 12, 1.9, z * y + k * 8.5));
    }
    const smile = []; for (let i = 0; i <= 20; i++) { const a = -1.25 + (i / 20) * 2.5; smile.push(V(-20 - Math.cos(a) * 23.1, 39 + Math.abs(a) ** 2 * 1.6, Math.sin(a) * 24.1)); } g.add(limb(smile, 0.6, 0.6, mat({ color: "#24461a" }), { seg: 50, sides: 8, rough: 0 })); g.rotation.y = 0.55; return g;
  },
  robin() {
    const g = new T.Group(), plume = leafGeo({ w: 0.42, shape: (t) => Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.12)) ** 0.6, curl: 0.25, fold: 0.1, n: 5, m: 2 }), put = (a, pos, n, tint, o) => { const f = new T.Group().add(ball(1, mat({ color: "#6d5a44" }), 0, 0, 0, a), fur(a, n, tint, { geo: plume, len: 5.4, lay: 1.6, ...o })); f.position.set(...pos); return f; };
    const b = put([29, 24, 22], [6, 45, 0], 9500, (u, r) => col(u.x < -0.25 && u.y < 0.55 && u.x * 0.7 - u.y * 0.2 < -0.2 ? "#dc6a1c" : u.y < -0.25 ? "#ece4d6" : "#7d6a50", (r() - 0.5) * 0.09)); b.rotation.z = 0.35; g.add(b);
    g.add(put([17, 16, 16], [-19, 71, 0], 5200, (u, r) => col(u.x < -0.12 && u.y < 0.45 ? "#e0701e" : "#7d6a50", (r() - 0.5) * 0.08), { len: 4 }), eye(2.9, -26, 75, 14.2), eye(2.9, -26, 75, -14.2));
    const beak = mesh(new T.ConeGeometry(2.6, 12, 16), shiny({ color: "#3a3026", roughness: 0.35 })); beak.position.set(-41, 70, 0); beak.rotation.z = Math.PI / 2 + 0.08; g.add(beak);
    const q = leafGeo({ w: 0.1, shape: (t) => Math.min(1, 0.5 + t) * (1 - t ** 8), curl: 0.1, fold: 0.1, n: 10, m: 3 }), F = []; for (let i = 0; i < 7; i++) F.push({ p: V(28, 38, (i - 3) * 1.7), d: V(1, -0.02 + i * 0.012, (i - 3) * 0.05), face: V(0, 1, 0), s: 46, c: col("#5b4a36", i * 0.008) }); for (const z of [-1, 1]) for (let i = 0; i < 9; i++) F.push({ p: V(-8 + i * 2, 54 - i * 2.6, z * (20 + i * 0.35)), d: V(1, -0.32 + i * 0.03, -z * 0.12), face: V(0, 0.3, z), s: 42 - i * 1.8, c: col("#66533c", i * 0.012) }); g.add(scatter(q, mat({ roughness: 0.75, vertexColors: true }), F));
    for (const z of [-1, 1]) { const x = z * 3 + 4; g.add(thin([V(x, 24, z * 8), V(x + 3, 12, z * 9), V(x, 1.5, z * 9)], 1.2, mat({ color: "#6b4a34" }), 1)); for (const k of [-1, 0, 1]) g.add(thin([V(x, 1.5, z * 9), V(x - 9, 0.8, z * 9 + k * 5)], 0.9, mat({ color: "#6b4a34" }))); g.add(thin([V(x, 1.5, z * 9), V(x + 7, 0.8, z * 9)], 0.9, mat({ color: "#6b4a34" }))); }
    g.scale.setScalar(0.98); g.rotation.y = -0.35; return g;
  },
  gift() {
    const g = new T.Group(), paper = mat({ roughness: 0.55, map: painted(512, 512, (x) => { x.fillStyle = "#3f7a5a"; x.fillRect(0, 0, 512, 512); x.fillStyle = "#f3ead2"; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { x.save(); x.translate(i * 102 + (j % 2) * 51 + 26, j * 102 + 51); x.rotate((i * 7 + j * 3) % 6); x.beginPath(); x.ellipse(0, -9, 6, 12, 0, 0, 7); x.ellipse(9, 6, 6, 12, 2.1, 0, 7); x.ellipse(-9, 6, 6, 12, 4.2, 0, 7); x.fill(); x.restore(); } }) }), silk = shiny({ color: "#d8433a", roughness: 0.3, envMapIntensity: 0.6 }), box = (w, h, d, m, y) => { const o = mesh(new T.BoxGeometry(w, h, d, 1, 1, 1), m); o.position.y = y; return o; };
    g.add(box(66, 48, 66, paper, 24), box(71, 13, 71, paper, 50), box(13, 48.6, 66.8, silk, 24.1), box(66.8, 48.6, 13, silk, 24.1), box(13, 13.6, 71.8, silk, 50), box(71.8, 13.6, 13, silk, 50));
    const strip = (pts, w) => { const c = new T.CatmullRomCurve3(pts), P = [], I = []; for (let i = 0; i <= 50; i++) { const p = c.getPoint(i / 50), k = w * (0.55 + 0.45 * Math.sin(Math.PI * (i / 50))); P.push(p.x, p.y, p.z - k, p.x, p.y, p.z + k); if (i < 50) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); return mesh(q, silk); };
    for (const s of [-1, 1]) g.add(strip([V(0, 57, 0), V(s * 14, 74, 2), V(s * 32, 80, 3), V(s * 36, 68, 3), V(s * 18, 59, 1), V(0, 58, 0)], 8), strip([V(0, 58, 4), V(s * 12, 60, 14), V(s * 24, 57.5, 24), V(s * 30, 50, 37)], 5)); g.add(ball(6.5, silk, 0, 61, 2, [1, 0.85, 1.1])); g.rotation.y = 0.55; return g;
  },
  globe() {
    const g = new T.Group(), glass = shiny({ roughness: 0.05, envMapIntensity: 1.7, map: texture(16, 256, (_, v) => (v < 0.6 ? [0.12, 0.46, 0.74] : Math.abs(v - 0.605) < 0.008 ? [0.8, 0.93, 1] : [0.56, 0.76, 0.86])) });
    g.add(lathe([[0, 0], [3, 0], [4, 10], [4.6, 24], [7, 30], [18, 38], [26, 50], [27, 60], [23, 74], [13, 84], [5, 88], [0, 88.6]].flatMap((p, i, a) => (a[i + 1] ? [p, [(p[0] + a[i + 1][0]) / 2 + (i > 4 && i < 10 ? 1 : 0), (p[1] + a[i + 1][1]) / 2]] : [p])), glass, 96), ball(4.4, brass(), 0, 90, 0)); for (const [x, y, r] of [[-9, 46, 1.7], [7, 52, 1.2], [-3, 58, 2.1]]) g.add(ball(r, shiny({ color: "#e6f6ff", roughness: 0.1 }), x, y, Math.sqrt(Math.max(0, 23 ** 2 - x * x)))); return g;
  },
  tonic() {
    const g = new T.Group(), glass = shiny({ roughness: 0.07, envMapIntensity: 1.6, map: texture(16, 256, (_, v) => (v < 0.66 ? [0.32, 0.62, 0.13] : [0.62, 0.78, 0.56])) }); g.add(lathe([[0, 0], [22, 0.3], [25, 3], [25.4, 8], [25, 36], [22, 48], [12, 58], [8.6, 62], [8.4, 73], [10.4, 74], [10.4, 78], [8, 78]], glass, 96), lathe([[0, 72], [7.6, 72], [8.6, 90], [7.6, 91.5], [0, 92]], mat({ roughness: 0.95, map: texture(256, 128, (u, v) => { const n = 0.62 + noise(u * 50, v * 24, 50) * 0.4; return [0.82 * n, 0.62 * n, 0.4 * n]; }) }), 48));
    const tx = painted(512, 384, (x) => { x.fillStyle = "#f5edd9"; x.fillRect(0, 0, 512, 384); x.strokeStyle = "#7a9a3c"; x.lineWidth = 8; x.strokeRect(18, 18, 476, 348); x.translate(256, 235); x.scale(11, 11); x.lineWidth = 1.8; x.lineCap = "round"; const l = new Path2D("M0-3Q-12 0-14-9Q-3-13 0-3Q2-16 14-17Q14-4 0-3"); x.fillStyle = "#79a83f"; x.fill(l); x.strokeStyle = "#35551c"; x.stroke(l); x.stroke(new Path2D("M0 10Q1 2 0-3")); }); const lab = mesh(new T.CylinderGeometry(25.7, 25.7, 28, 60, 1, true, -0.8, 1.6), mat({ map: tx, roughness: 0.85 })); lab.position.y = 23; g.add(lab, mesh(new T.TorusGeometry(9, 1, 8, 40).rotateX(Math.PI / 2).translate(0, 64, 0), mat({ color: "#c8a56c", roughness: 1 }))); return g;
  },
  lantern() {
    const g = new T.Group(), m = shiny({ color: "#8a6a3c", metalness: 1, roughness: 0.4, envMapIntensity: 1 }), warm = new T.MeshBasicMaterial({ color: "#ffd27a" }); g.add(lathe([[0, 0], [25, 0], [26, 2], [25, 5], [21, 7], [20, 9], [0, 9]], m, 6), lathe([[23, 66], [25, 67], [24, 70], [15, 79], [6, 84], [5, 88], [0, 89]], m, 6));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, x = Math.sin(a) * 20, z = Math.cos(a) * 20; g.add(thin([V(x, 8, z), V(x, 38, z), V(x, 68, z)], 1.3, m, 1.3)); } g.add(lathe([[0, 9], [8, 9], [8.2, 30], [6, 31], [0, 30]], mat({ color: "#f6e6c0", roughness: 0.6 }), 40), ball(1, warm, 0, 41, 0, [4, 10, 4]), ball(1, new T.MeshBasicMaterial({ color: "#fffbe6" }), 0, 38, 0.6, [2.4, 5, 4]));
    g.add(mesh(new T.CylinderGeometry(19, 19, 58, 6, 1, true).translate(0, 38, 0), shiny({ color: "#fff3cf", transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false }))); const r = mesh(new T.TorusGeometry(8, 1.1, 10, 40), m); r.position.set(0, 94, 0); g.add(r); g.scale.setScalar(0.88); g.rotation.y = 0.2; return g;
  },
  gnome() {
    const g = new T.Group(), glaze = (c, r = 0.3) => shiny({ color: c, roughness: r, envMapIntensity: 0.6 }), skin = glaze("#e9b08c"); g.add(lathe([[0, 0], [21, 0], [23, 3], [23, 14], [19, 30], [13, 40], [0, 42]], glaze("#3f6f96"), 64), ball(1, skin, 0, 46, 2, [13, 12, 12]), lathe([[17, 50], [17.6, 52], [15.6, 55], [10.5, 70], [5.6, 84], [2.2, 94], [0, 96]], glaze("#c23a2c"), 64), ball(3.7, skin, 0, 46, 15), eye(1.6, -6, 49, 12.4), eye(1.6, 6, 49, 12.4));
    const S = [], r = rng(8); for (let i = 0; i < 900; i++) { const a = (r() - 0.5) * 2.3, h = r(); S.push({ p: V(Math.sin(a) * 12.5, 43 - h * 9, 2 + Math.cos(a) * 12.5), d: V(Math.sin(a) * 0.35 - Math.sin(a) * h * 0.5, -1, 0.42), s: [0.8, 14 + r() * 9 - Math.abs(a) * 5, 0.8], c: col("#f3efe6", (r() - 0.6) * 0.1) }); } g.add(scatter(new T.CylinderGeometry(1, 0.2, 1, 6, 1).translate(0, 0.5, 0), mat({ roughness: 0.7 }), S));
    for (const s of [-1, 1]) g.add(limb([V(s * 15, 36, 2), V(s * 25, 24, 8), V(s * 13, 19, 20)], 5.6, 4.4, glaze("#3f6f96")), ball(4.6, skin, s * 10, 19, 22), ball(1, glaze("#4a3324"), s * 10, 4, 16, [8, 5, 12])); g.rotation.y = 0.25; return g;
  },
  stones() {
    const g = new T.Group(); [["#8f8b82", 33, 11, 11, 0], ["#6f7472", 25, 9.5, 30, -2], ["#b8a88e", 18.5, 7.6, 46.5, 2], ["#7f7568", 12, 6, 59.5, 0], ["#d8d2c4", 7, 4.6, 69.6, 1]].forEach(([c, r, h, y, x], i) => { const o = ball(1, stoneMat(c, i * 7), x, y, 0, [r, h, r * 0.84], 64), p = o.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const n = 1 + (fbm(p.getX(k) * 1.3 + 5 + i, p.getY(k) * 1.3 + p.getZ(k) + 9, 3, 256) - 0.45) * 0.16; p.setXYZ(k, p.getX(k) * n, p.getY(k) * n, p.getZ(k) * n); } o.geometry.computeVertexNormals(); o.rotation.y = i * 1.4; g.add(o); });
    const r = rng(3), S = []; for (let i = 0; i < 260; i++) { const a = r() * TAU, d = 24 + r() * 14; S.push({ p: V(Math.cos(a) * d, 1.2, Math.sin(a) * d * 0.85), d: V(0, 1, 0), s: [1.3 + r() * 2, 1 + r(), 1.3 + r() * 2], c: col(["#a39c8e", "#7d796f", "#cfc6b4"][(r() * 3) | 0], (r() - 0.5) * 0.08) }); } g.add(scatter(new T.IcosahedronGeometry(1, 1), mat({ roughness: 0.9 }), S)); return g;
  },
  mushrooms() {
    const g = new T.Group(), cap = shiny({ roughness: 0.2, envMapIntensity: 0.7, color: "#c62a1b" }), stem = mat({ color: "#f3ead6", roughness: 0.65 }), r = rng(5);
    for (const [x, z, h, R, tilt] of [[-4, 0, 58, 30, -0.08], [28, 8, 32, 17, 0.2], [-32, 10, 24, 13, -0.25]]) { const m = new T.Group(), k = R / 30; m.add(limb([V(0, 0, 0), V(1, h * 0.5, 0), V(0, h, 0)], 8 * k, 5 * k, stem, { seg: 30, sides: 24, rough: 0.05, profile: (t) => (8.6 - t * 3.6 + Math.exp(-((t / 0.12) ** 2)) * 3) * k }), lathe([[5 * k, h - 13 * k], [11 * k, h - 15 * k], [10 * k, h - 12 * k], [5 * k, h - 9 * k]], stem, 48), lathe([[4 * k, h - 1], [R * 0.96, h - 2 * k], [R, h], [R * 0.94, h + 7 * k], [R * 0.7, h + 16 * k], [R * 0.36, h + 21 * k], [0, h + 22.5 * k]], cap, 80)); for (let i = 0; i < 24; i++) { const a = i * GA, q = Math.sqrt((i + 0.4) / 24) * 0.95; m.add(ball(1, mat({ color: "#fbf4e4", roughness: 0.8 }), Math.cos(a) * R * q, h + 22 * k * Math.sqrt(Math.max(0.04, 1 - q ** 2.3)), Math.sin(a) * R * q, [2.4 * k * (0.7 + r() * 0.7), 1.3 * k, 2.4 * k], 12)); } m.position.set(x, 0, z); m.rotation.z = -tilt; g.add(m); }
    const S = []; for (let i = 0; i < 1500; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 44; S.push({ p: V(Math.cos(a) * d, 0, Math.sin(a) * d * 0.62), d: V((r() - 0.5) * 0.9, 1, (r() - 0.5) * 0.9), s: [0.7, 3 + r() * 5 * (1 - d / 60), 0.7], c: col(["#5f8a34", "#77a03f", "#466c2a"][(r() * 3) | 0], (r() - 0.5) * 0.08) }); } g.add(scatter(new T.ConeGeometry(1, 1, 5).translate(0, 0.5, 0), mat({ roughness: 0.9 }), S)); return g;
  },
};
export const critterIds = Object.keys(makers);
export const critter = (id) => makers[id]();
