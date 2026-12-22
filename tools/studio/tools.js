// The things you take in your hand: watering can, fertiliser, brush and mister.
// Each points to the left and stands on y 0; its working end is listed in src/features/CareTool.tsx.
import * as T from "three";
import { rng, noise, fbm, texture } from "./core.js";
import { V, col, mat, mesh, limb, scatter, lathe } from "./models.js";
import { room } from "./pots.js";
const shiny = (o) => mat({ envMap: room(), envMapIntensity: 0.8, ...o });
const brass = () => shiny({ color: "#d3a04e", metalness: 1, roughness: 0.27, envMapIntensity: 1 });
const wood = (hex = "#a8713f") => { const c = new T.Color(hex).convertLinearToSRGB(), f = (u, v) => noise(u * 5 + noise(u * 3, v * 3) * 2, v * 46, 256) * 0.6 + noise(u * 30, v * 190, 256) * 0.3; return shiny({ map: texture(512, 512, (u, v) => { const k = 0.66 + f(u, v) * 0.66; return [c.r * k, c.g * k * 0.98, c.b * k * 0.94]; }), roughness: 0.42, envMapIntensity: 0.4 }); };
/** Turned part along +x: profile of [x, radius]. */
const turned = (pts, m, seg = 64) => { const o = lathe(new T.SplineCurve(pts.map(([x, r]) => new T.Vector2(r, x))).getPoints(pts.length * 8).map((q) => [Math.max(0, q.x), q.y]), m, seg); o.rotation.z = -Math.PI / 2; return o; };
const enamel = (hex, chips = true) => { const c = new T.Color(hex).convertLinearToSRGB(); return shiny({ roughness: 0.2, map: texture(1024, 512, (u, v) => { const n = fbm(u * 8, v * 4, 4, 8), sp = noise(u * 150, v * 60, 150), chip = chips && fbm(u * 26, v * 12, 4, 26) > 0.765 ? 1 : 0, k = (0.93 + n * 0.14) * (sp > 0.93 ? 0.8 : 1); return chip ? [0.17, 0.12, 0.1] : [c.r * k, c.g * k, c.b * k]; }) }); };
const makers = {
  can() {
    const g = new T.Group(), green = enamel("#38644b"), metal = brass(), dark = mat({ color: "#1d2a22", roughness: 0.6 });
    g.add(lathe([[0, 0], [26, 0], [27.6, 0.8], [27.8, 2.4], [26.8, 3.6], [26.4, 6], [24.4, 30], [23.4, 42], [22.6, 45], [19, 47.6], [17.4, 48.4], [17.2, 51.5], [16.2, 52], [15.8, 50]], green, 128), lathe([[0, 44], [15.8, 44], [15.8, 50]], dark, 64));
    for (const [r, y] of [[27.7, 1.7], [17.2, 51.6]]) { const t = mesh(new T.TorusGeometry(r, 0.95, 12, 120).rotateX(Math.PI / 2), metal); t.position.y = y; g.add(t); }
    for (const y of [12, 38]) { const t = mesh(new T.TorusGeometry(26.55 - y * 0.083, 0.55, 10, 120).rotateX(Math.PI / 2), green); t.position.y = y; g.add(t); }
    // Long spout with a brass rose, and the strut that carries it.
    g.add(limb([V(-22, 9, 0), V(-34, 14, 0), V(-50, 33, 0), V(-68, 55, 0)], 5.6, 2.7, green, { seg: 60, sides: 32, rough: 0 }), limb([V(-20, 43, 0), V(-34, 41, 0), V(-50, 35, 0)], 0.9, 0.9, metal, { rough: 0 }));
    const rose = new T.Group(); rose.position.set(-68, 55, 0); rose.rotation.z = Math.atan2(18, 22); // local +y is the way out
    rose.add(lathe([[2.9, -3], [3.4, -2.4], [3.3, 0], [4, 3], [6.6, 8], [8.4, 10], [8.6, 11], [7.8, 11.7], [4, 12.7], [0, 13]], metal, 72));
    const holes = []; for (let i = 0; i < 46; i++) { const a = i * 2.39996, r = Math.sqrt(i / 46) * 7.2; holes.push({ p: V(Math.cos(a) * r, 12.98 - (r / 8.6) ** 2 * 1.2, Math.sin(a) * r), d: V(0, 1, 0), s: [0.42, 0.12, 0.42] }); }
    rose.add(scatter(new T.SphereGeometry(1, 8, 6), mat({ color: "#2a1c0c" }), holes)); g.add(rose);
    // One handle to carry, one to tip.
    const over = [V(-15, 49, 0), V(-13, 66, 0), V(0, 76, 0), V(15, 70, 0), V(19, 48, 0)]; g.add(limb(over, 1.5, 1.5, metal, { seg: 60, sides: 16, rough: 0 }));
    const grip = new T.CatmullRomCurve3(over); g.add(limb([0.34, 0.42, 0.5, 0.58, 0.66].map((t) => grip.getPoint(t)), 1, 1, wood(), { seg: 40, sides: 24, rough: 0, profile: (t) => 2.4 + Math.sin(Math.PI * t) * 0.9 }));
    g.add(limb([V(23, 40, 0), V(37, 42, 0), V(43, 30, 0), V(38, 15, 0), V(25.5, 11, 0)], 2, 2, green, { seg: 60, sides: 18, rough: 0 }));
    // Brass plate with the maker's leaf.
    const cv = new OffscreenCanvas(256, 256), x = cv.getContext("2d"); x.fillStyle = "#caa155"; x.fillRect(0, 0, 256, 256); x.translate(128, 138); x.scale(5.4, 5.4); x.lineWidth = 2.4; x.lineCap = "round"; x.strokeStyle = "#4d3310"; x.stroke(new Path2D("M0 8Q1 2 0-3Q-12 0-14-9Q-3-13 0-3Q2-16 14-17Q14-4 0-3M-9 14Q0 19 9 13"));
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const plate = new T.CircleGeometry(9, 48), p = plate.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sqrt(26 ** 2 - p.getX(i) ** 2) - 25.4 - p.getY(i) * 0.083); plate.computeVertexNormals();
    const badge = mesh(plate, shiny({ map: tx, metalness: 0.8, roughness: 0.34 })); badge.position.set(0, 25, 25.4 - 0.5); g.add(badge);
    return g;
  },
  scoop(full = true) {
    const g = new T.Group(), steel = shiny({ color: "#c9cbc8", metalness: 1, roughness: 0.3, envMapIntensity: 1 }), R = 12;
    // An open trough: the lower half of a tube, closed at the back.
    const P = [], I = [], N = 40, M = 40; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, x = -44 + t * 40, a = Math.PI + (j / M) * Math.PI, back = Math.sqrt(Math.max(0.0001, 1 - Math.max(0, (t - 0.72) / 0.28) ** 2)), r = R * back * (1 - 0.12 * Math.max(0, 0.3 - t)); P.push(x + (1 - Math.abs(Math.cos(a))) * -4 * Math.max(0, 1 - t * 3), 14 + Math.sin(a) * r, Math.cos(a) * r); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const k = i * (M + 1) + j; I.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); }
    const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); q.setIndex(I); q.computeVertexNormals(); g.add(mesh(q, steel));
    for (const z of [-1, 1]) g.add(limb([V(-43, 14, z * R * 0.97), V(-20, 14, z * R), V(-13, 14, z * R * 0.95), V(-7, 14, z * R * 0.6), V(-4.4, 14, 0)], 0.6, 0.6, steel, { seg: 40, sides: 10, rough: 0 }));
    const neck = turned([[-6, 2.2], [0, 2], [6, 2.4], [8, 3.2], [9, 3.2]], brass()); neck.position.set(0, 12, 0); g.add(neck);
    const grip = turned([[8, 0], [8.2, 2.8], [12, 3.1], [24, 4.4], [36, 3.6], [44, 4.4], [48, 3.4], [49.5, 0]], wood("#b07a45")); grip.position.set(0, 12, 0); g.add(grip);
    if (full) { const r = rng(6), S = []; for (let i = 0; i < 1500; i++) { const x = -43 + r() * 32, z = (r() * 2 - 1) * R * 0.8 * (x > -17 ? 0.75 : 1), w = Math.sqrt(Math.max(0, 1 - (z / R) ** 2)), top = 13 + 5.5 * w * Math.sin(Math.PI * Math.min(1, (x + 45) / 40)); S.push({ p: V(x, top - r() ** 2 * 3, z), d: V(r() - 0.5, r() - 0.5, r() - 0.5), s: [0.85 + r() * 0.5, 1 + r() * 0.7, 0.85 + r() * 0.5], c: col(["#8a6a3f", "#6f5232", "#a88b52", "#59452e"][(r() * 4) | 0], (r() - 0.5) * 0.08) }); } g.add(scatter(new T.IcosahedronGeometry(1, 1), mat({ roughness: 0.95 }), S)); }
    return g;
  },
  bag() {
    const W = 46, H = 66, D = 25, geo = new T.BoxGeometry(W, H, D, 60, 80, 30).translate(0, H / 2, 0), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = y / H, puff = Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.12)), flat = 1 - Math.max(0, (t - 0.62) / 0.38) ** 1.3 * 0.86, cr = (fbm(x * 0.07 + 9, y * 0.06 + (z > 0 ? 3 : 40), 4, 256) - 0.47) * 5 * (0.25 + t); const fold = Math.abs(x) > W / 2 - 0.1 ? -4 * (1 - (2 * z / D) ** 2) * Math.max(0, t - 0.25) : 0; z = z * flat + Math.sign(z) * (puff * 2.6 * (1 - (2 * x / W) ** 2) + cr * 0.55) * (Math.abs(z) > D / 2 - 0.1 ? 1 : 0.3); x = x * (1 + puff * 0.02) + Math.sign(x) * fold + cr * 0.12; p.setXYZ(i, x, y, z); }
    geo.computeVertexNormals();
    const kraft = (label) => { const cv = new OffscreenCanvas(736, 1056), x = cv.getContext("2d", { willReadFrequently: true }), r = rng(4); x.fillStyle = "#c49a68"; x.fillRect(0, 0, 736, 1056); for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? "rgba(110,72,36,.16)" : "rgba(236,204,160,.18)"; x.fillRect(r() * 736, r() * 1056, 2 + r() * 14, 1.4); }
      if (label) { x.fillStyle = "#f4ecd8"; x.beginPath(); x.roundRect(120, 330, 496, 560, 26); x.fill(); x.strokeStyle = "#4f7a45"; x.lineWidth = 7; x.beginPath(); x.roundRect(140, 350, 456, 520, 16); x.stroke(); x.save(); x.translate(368, 525); x.scale(8, 8); x.lineWidth = 2.2; x.lineCap = "round"; x.fillStyle = "#79a356"; const l = new Path2D("M0-3Q-12 0-14-9Q-3-13 0-3Q2-16 14-17Q14-4 0-3"); x.fill(l); x.stroke(new Path2D("M0 10Q1 2 0-3")); x.stroke(l); x.restore(); x.fillStyle = "#355b33"; x.textAlign = "center"; x.font = "800 66px Helvetica, Arial"; x.fillText("ROOTKIN", 368, 705); x.font = "600 40px Helvetica, Arial"; x.fillText("BIO · N P K", 368, 768); x.fillText("500 g", 368, 826); }
      const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return mat({ map: t, roughness: 0.95 }); };
    const side = kraft(false), g = new T.Group().add(mesh(geo, [side, side, side, side, kraft(true), side]));
    // Rolled top held by a wooden peg.
    const roll = turned([[-22.5, 0], [-22.4, 2.7], [0, 3.1], [22.4, 2.7], [22.5, 0]], kraft(false), 40); roll.position.set(0, H + 0.5, 0); g.add(roll);
    const peg = mesh(new T.BoxGeometry(4.2, 15, 3, 1, 1, 1), wood("#d0a56c")); peg.position.set(10, H - 1, 3.4); peg.rotation.x = -0.1; g.add(peg); const wire = mesh(new T.TorusGeometry(1.7, 0.5, 8, 24), brass()); wire.position.set(10, H + 0.5, 5.2); g.add(wire);
    g.rotation.y = 0.32; return g;
  },
  brush() {
    const g = new T.Group(), r = rng(5), S = [];
    const grip = turned([[-6, 0], [-5.8, 5], [0, 5.4], [8, 4.4], [24, 3.2], [44, 4.4], [58, 3], [62, 1.6], [62.6, 0]], wood("#c48b52")); grip.position.y = 16; g.add(grip);
    const cap = turned([[-15, 7.2], [-14.4, 7.6], [-10, 7.4], [-6, 6.2], [-3, 5.7], [-2.8, 5.2]], brass()); cap.position.y = 16; g.add(cap);
    // Goat hair, darker at the root, opening like a tulip.
    for (let i = 0; i < 9500; i++) { const a = i * 2.39996, q = Math.sqrt(i / 9500), z = Math.cos(a) * q, y = Math.sin(a) * q, l = 31 * (1 - 0.32 * q * q) * (0.93 + r() * 0.1); S.push({ p: V(-13, 16 + y * 6.8, z * 6.8), d: V(-1, y * 0.36 + (r() - 0.5) * 0.12, z * 0.36 + (r() - 0.5) * 0.12), s: [0.24, l, 0.24], c: col(r() < 0.12 ? "#8d6b4c" : "#f1e4c8", (r() - 0.5) * 0.12) }); }
    g.add(scatter(new T.CylinderGeometry(0.35, 1, 1, 5, 3).translate(0, 0.5, 0), mat({ roughness: 0.75 }), S));
    return g;
  },
  mister() {
    const g = new T.Group(), glass = shiny({ roughness: 0.07, envMapIntensity: 1.5, map: texture(256, 256, (u, v) => { const full = v < 0.52 ? 1 : 0, edge = Math.abs(v - 0.52) < 0.008 ? 0.35 : 0, k = 0.8 + noise(u * 5, v * 4, 5) * 0.3; return full ? [0.36 * k + edge, 0.155 * k + edge, 0.035 * k] : [0.6 * k, 0.31 * k, 0.09 * k]; }) }), black = shiny({ color: "#2b2a28", roughness: 0.34, envMapIntensity: 0.5 }), metal = brass();
    const b = new T.SplineCurve([[0, 0], [15, 0.2], [17.6, 2], [18.2, 6], [18.2, 34], [17.2, 40], [12, 46], [7, 49.5], [6.2, 53]].map(([x, y]) => new T.Vector2(x, y))).getPoints(90).map((q) => [Math.max(0, q.x), q.y]); g.add(lathe(b, glass, 96));
    { const uv = g.children[0].geometry.attributes.uv, p = g.children[0].geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, p.getY(i) / 56); }
    g.add(lathe([[6.4, 50], [8.4, 50.2], [8.6, 51], [8.6, 57], [7.6, 58], [0, 58]], metal, 72), lathe([[0, 58], [3.4, 58], [3.2, 64], [0, 64]], black, 40));
    const head = turned([[-14, 0], [-13.8, 2.6], [-12, 3], [-9, 3.4], [-4, 4.8], [6, 5], [12, 4.2], [14, 2.6], [14.2, 0]], black); head.position.y = 66; g.add(head); const tip = turned([[-17, 0], [-16.9, 2], [-13, 2.4], [-12.8, 0]], metal); tip.position.y = 66; g.add(tip);
    g.add(limb([V(-6, 63, 0), V(-11, 57, 0), V(-11.5, 49, 0), V(-15, 43, 0)], 1.9, 1.3, black, { seg: 30, sides: 14, rough: 0 }));
    // Paper label.
    const cv = new OffscreenCanvas(512, 384), x = cv.getContext("2d"); x.fillStyle = "#f3ead7"; x.fillRect(0, 0, 512, 384); x.strokeStyle = "#3f6a4a"; x.lineWidth = 6; x.strokeRect(20, 20, 472, 344); x.fillStyle = "#3f6a4a"; x.textAlign = "center"; x.font = "italic 700 86px Georgia"; x.fillText("Aqua", 256, 185); x.font = "600 38px Helvetica, Arial"; x.fillText("fine mist", 256, 262);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const lab = mesh(new T.CylinderGeometry(18.45, 18.45, 21, 60, 1, true, -0.78, 1.56), mat({ map: tx, roughness: 0.85 })); lab.position.y = 20; g.add(lab);
    return g;
  },
};
export const toolIds = ["can", "scoop", "scoop-empty", "bag", "brush", "mister"];
export const tool = (id) => { const g = id === "scoop-empty" ? makers.scoop(false) : makers[id](); g.position.set(0, 0, 0); return new T.Group().add(g); };
