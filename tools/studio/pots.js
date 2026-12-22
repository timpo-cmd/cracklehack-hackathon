// Eight hand-made pots and a turned wooden saucer. Rim centre at the origin, foot at y -84.
import * as T from "three";
import { rng, noise, fbm, texture, renderer } from "./core.js";
import { V, col, mat, mesh, limb, scatter, lathe } from "./models.js";
import { Twigs, blade } from "./foliage.js";
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mixc = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), hex = (h) => { const c = new T.Color(h).convertLinearToSRGB(); return [c.r, c.g, c.b]; };
export const potIds = ["clay", "sage", "cream", "terracotta-glazed", "porcelain", "copper", "kintsugi", "starlight"];
// The wall as seen from outside: u once around (0.5 faces the viewer), h height 0…1 from foot to rim.
const CW = 4096, CH = 1024, UX = CW / 330, UY = CH / 86;
/** Draws on the unrolled wall in drawing units, x 0 in front and y as in the scene. Returns a sampler. */
export function sheet(draw) {
  const c = new OffscreenCanvas(CW, CH), x = c.getContext("2d", { willReadFrequently: true });
  x.setTransform(UX, 0, 0, -UY, CW / 2, 2 * UY); x.lineCap = x.lineJoin = "round"; x.fillStyle = x.strokeStyle = "#fff"; draw(x);
  const d = x.getImageData(0, 0, CW, CH).data;
  return (u, h) => { const i = (Math.min(CH - 1, ((1 - h) * CH) | 0) * CW + ((((u % 1) + 1) % 1) * CW | 0)) * 4; return [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, d[i + 3] / 255]; };
}
const around = (x, f) => { for (const o of [-330, 0, 330]) { x.save(); x.translate(o, 0); f(); x.restore(); } };
/** The sprout and its smile, the maker's mark of the game. */
const mark = (x, s = 1, y = -49, w = 2.1) => { x.save(); x.translate(0, y); x.scale(s, -s); x.lineWidth = w; x.stroke(new Path2D("M0 8Q1 2 0-3Q-12 0-14-9Q-3-13 0-3Q2-16 14-17Q14-4 0-3M-9 14Q0 19 9 13")); x.restore(); };
const leaf = (x, X, Y, a, l, w = 0.36) => { x.save(); x.translate(X, Y); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.45, l * w, l, 0); x.quadraticCurveTo(l * 0.45, -l * w, 0, 0); x.fill(); x.restore(); };
const soft = (px) => (x) => { x.filter = `blur(${px}px)`; };

let studio;
/** A bright window, a warm wall and a dark floor for glaze and metal to mirror. */
export function room() {
  if (studio) return studio;
  const s = new T.Scene(), box = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.MeshBasicMaterial({ color: new T.Color("#8d8577").multiplyScalar(0.5), side: T.BackSide })));
  for (const y of [2, 10]) for (const z of [-3, 5]) box(7, 7, -20, y, z, "#eef5ff", 9);
  box(9, 16, 19, 7, 10, "#ffe2bd", 1.6); box(26, 8, 0, 22, 6, "#ffffff", 1.4); box(60, 60, 0, -14, 0, "#8f9a78", 0.5);
  const p = new T.PMREMGenerator(renderer()); studio = p.fromScene(s, 0.02).texture;
  return studio;
}

const plain = [[34, -84], [38.5, -82.4], [41, -78], [44.2, -64], [47, -52], [49.8, -36], [52, -24], [53.2, -16.5], [53.6, -15.6], [58.2, -15.4], [60, -13.6], [60.8, -7], [61.2, -2], [60.8, 0.8], [59.4, 1.9]];
const belly = [[30, -84], [36, -83], [42, -79], [49, -70], [54, -58], [56.2, -46], [56.2, -34], [54.6, -22], [53, -13], [53.6, -8], [57, -4], [59.6, -1.4], [59.8, 0.8], [58.8, 1.9]];
const cup = [[36, -84], [39, -83.2], [40.6, -80], [43, -66], [46, -50], [49.4, -34], [53, -18], [56.4, -6], [58, -1], [58.2, 0.8], [57.6, 1.9]];
const urn = [[36, -84], [40, -83], [41, -80.5], [38.4, -77.5], [40, -73], [47, -62], [52.4, -48], [54.4, -34], [53.4, -22], [51.8, -15], [53, -11.5], [57.6, -8], [60, -4], [60.4, 0], [59.2, 1.9]];

const designs = {
  clay() {
    const m = sheet((x) => { soft(9)(x); mark(x); }), base = hex("#c07a52"), chip = (u, h) => Math.exp(-(((u - 0.665) / 0.012) ** 2)) * step(0.955, 1, h);
    return {
      wall: plain, rough: 0.92, bumpScale: 3,
      relief: (u, h) => Math.sin(h * 190 + noise(u * 7, h * 3, 7) * 3) * 0.09 + (fbm(u * 8, h * 3, 3, 8) - 0.45) * 0.9 - chip(u, h) * 2.6 - m(u, h)[3] * 0.7,
      bump: (u, h) => fbm(u * 60, h * 18, 4, 60) * 0.7,
      paint: (u, h) => {
        const n = fbm(u * 13, h * 4, 6, 13), sp = noise(u * 420, h * 110, 256), lime = clamp((fbm(u * 9 + 3, h * 3 + 2, 6, 9) - 0.5) * 3.4) * (0.35 + 0.65 * Math.max(step(0.45, 0, h), Math.exp(-(((h - 0.79) / 0.05) ** 2))));
        const run = clamp((noise(u * 60, h * 0.7, 60) - 0.62) * 2.4) * step(0.1, 0.75, h) * 0.5, moss = clamp((fbm(u * 24, h * 9, 5, 24) - 0.47) * 6) * (step(0.17, 0, h) + 0.5 * Math.exp(-(((h - 0.795) / 0.02) ** 2)));
        let c = base.map((x) => x * (0.72 + n * 0.52 + (sp - 0.5) * 0.12)); c = mixc(c, [0.9, 0.85, 0.78], clamp(lime * 0.62 + run * 0.4)); c = mixc(c, [0.35, 0.42, 0.16], clamp(moss) * 0.8);
        return mixc(mixc(c, [0.86, 0.5, 0.33], chip(u, h) * 0.8), [0.2, 0.1, 0.06], m(u, h)[3] * 0.78);
      },
      extra(g, r) {
        // Three turns of twine below the rim, tied to a small wooden tag.
        const T1 = new Twigs(), wallR = 54.4;
        for (let k = 0; k < 3; k++) for (const o of [0, Math.PI]) { const pts = []; for (let i = 0; i <= 420; i++) { const a = (i / 420) * TAU, t = a * 58 + o; pts.push(V(Math.sin(a) * (wallR - k * 0.35 + Math.cos(t) * 0.55), -18.6 - k * 2.1 + Math.sin(t) * 0.55 + Math.sin(a * 3 + k) * 0.25, Math.cos(a) * (wallR - k * 0.35 + Math.cos(t) * 0.55))); } T1.add(pts, 0.72, 0.72, 6, 1500); }
        const f = (x, y, z = 0) => V(x, y, Math.sqrt(Math.max(1, 55.4 ** 2 - x * x)) + z + (y < -26 ? (y + 26) * 0.16 : 0));
        for (const s of [-1, 1]) { T1.add([f(27, -20.6, 1), f(27 + s * 5, -16.5, 2.6), f(27 + s * 10, -19, 2.4), f(27 + s * 7, -23.4, 2), f(27, -20.8, 1.2)], 0.75, 0.75, 7, 40); T1.add([f(27, -21, 1.2), f(27 + s * 2.6, -28, 1.2), f(27 + s * 5.4, -36 - s, 0.8)], 0.72, 0.6, 7, 24); }
        T1.add([f(27, -21, 1.4), f(26.6, -29, 1.6), f(26, -34, 1.6)], 0.5, 0.5, 6, 20);
        T1.into(g, mat({ color: "#c3a06a", roughness: 1 })); const knot = mesh(new T.SphereGeometry(1.8, 16, 12), mat({ color: "#b8935c", roughness: 1 })); knot.position.copy(f(27, -20.8, 1.6)); g.add(knot);
        const s = new T.Shape(); s.moveTo(-5, 0); s.lineTo(-3, 4); s.lineTo(3, 4); s.lineTo(5, 0); s.lineTo(5, -15); s.lineTo(-5, -15); s.closePath(); s.holes.push(new T.Path().absarc(0, 1.2, 1, 0, TAU));
        const cv = new OffscreenCanvas(256, 512), x = cv.getContext("2d"); x.fillStyle = "#d9b586"; x.fillRect(0, 0, 256, 512); for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(120,76,36,${0.05 + r() * 0.22})`; x.lineWidth = 1 + r() * 3; x.beginPath(); const X = r() * 256; x.moveTo(X, 0); x.bezierCurveTo(X + r() * 14, 170, X - r() * 14, 340, X + r() * 8, 512); x.stroke(); }
        x.translate(128, 320); x.scale(6.4, 6.4); x.lineWidth = 2.2; x.lineCap = "round"; x.strokeStyle = "#4b2a14"; x.stroke(new Path2D("M0 14Q1 4 0-3Q-12 0-13-9Q-3-13 0-3Q2-16 13-17Q14-4 0-3"));
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const geo = new T.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelSize: 0.35, bevelThickness: 0.35, bevelSegments: 3 }), q = geo.attributes; for (let i = 0; i < q.uv.count; i++) q.uv.setXY(i, (q.position.getX(i) + 5.4) / 10.8, (q.position.getY(i) + 15.4) / 19.8);
        const tag = mesh(geo, mat({ map: tx, roughness: 0.8 })); tag.position.copy(f(26, -35, 1.4)); tag.rotation.set(0.14, 0.48, 0.1); g.add(tag);
      },
    };
  },
  sage() {
    // A thick reactive glaze runs down over bare stoneware.
    const m = sheet((x) => { soft(9)(x); mark(x, 1, -42); }), edge = (u) => 0.27 + (noise(u * 9, 1, 9) - 0.5) * 0.12 - Math.max(0, noise(u * 34, 4, 34) - 0.45) ** 1.3 * 0.42, on = (u, h) => step(0, 0.016, h - edge(u));
    return {
      wall: belly, rough: (u, h) => 0.9 - on(u, h) * 0.7, bumpScale: 2,
      relief: (u, h) => { const e = h - edge(u); return on(u, h) * (0.75 + 0.75 * Math.exp(-(((e - 0.03) / 0.028) ** 2))) + (fbm(u * 6, h * 3, 3, 6) - 0.45) * 0.8 - m(u, h)[3] * 0.75 + (1 - on(u, h)) * Math.sin(h * 230) * 0.07; },
      bump: (u, h) => (1 - on(u, h)) * fbm(u * 90, h * 24, 3, 90),
      paint: (u, h) => {
        const e = h - edge(u), n = fbm(u * 10, h * 5, 6, 10), sp = noise(u * 300, h * 78, 256), clay = [0.78, 0.65, 0.5].map((x) => x * (0.8 + n * 0.36) * (1 - 0.45 * step(0.72, 0.9, sp)));
        const flow = noise(u * 110 + n * 3, h * 2.4, 110), pool = Math.exp(-(((e - 0.03) / 0.07) ** 2)); let c = mixc([0.62, 0.72, 0.57], [0.36, 0.54, 0.47], clamp(pool * 0.9 + (n - 0.5) * 1.3)); c = mixc(c, [0.83, 0.87, 0.74], clamp((flow - 0.55) * 1.5) * step(1, 0.4, h)); c = mixc(c, [0.56, 0.4, 0.24], step(0.94, 0.985, h) * 0.65); c = c.map((x) => x * (1 - 0.3 * step(0.8, 0.93, sp)));
        return mixc(mixc(clay, c, on(u, h)), [0.15, 0.22, 0.17], m(u, h)[3] * 0.75);
      },
    };
  },
  cream() {
    // Fluted ivory with a smooth medallion, gold rim and gold mark.
    const m = sheet((x) => { soft(4)(x); mark(x, 0.98, -44, 2); x.lineWidth = 0.9; x.beginPath(); x.ellipse(0, -44, 23, 23, 0, 0, TAU); x.stroke(); }), inside = (u, h) => step(1.02, 0.94, Math.hypot((u - 0.5) * 330 * 0.97, h * 86 - 84 + 44) / 24), flute = (u) => Math.abs(Math.sin(u * TAU * 22));
    const gold = (u, h) => clamp(m(u, h)[3] * 1.6 + step(0.953, 0.957, h + (noise(u * 26, 1, 26) - 0.5) * 0.006) + step(0.004, 0, Math.abs(h - 0.052) - 0.006));
    const zone = (u, h) => step(0.075, 0.11, h) * step(0.94, 0.9, h) * (1 - inside(u, h));
    return {
      wall: cup, metal: gold, rough: (u, h) => (gold(u, h) > 0.5 ? 0.24 : 0.3), bumpScale: 1,
      relief: (u, h) => zone(u, h) * (flute(u) ** 0.6 * 2.3 - 1.1) + gold(u, h) * 0.25,
      bump: (u, h) => noise(u * 80, h * 24, 80) * 0.12,
      paint: (u, h) => { const n = fbm(u * 12, h * 4, 5, 12), sp = noise(u * 260, h * 70, 256), c = [0.945, 0.915, 0.845].map((x) => x * (0.93 + n * 0.12 - zone(u, h) * (1 - flute(u)) ** 3 * 0.2) * (1 - 0.17 * step(0.82, 0.95, sp))); return mixc(c, [0.93, 0.7, 0.33].map((x) => x * (0.86 + n * 0.3)), gold(u, h)); },
    };
  },
  "terracotta-glazed"() {
    // Leaves pressed into the clay; the glaze pools dark around them.
    const garland = (x) => around(x, () => { for (let i = 0; i < 12; i++) { const X = -165 + i * 27.5, s = i % 2 ? 1 : -1; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, -30); x.quadraticCurveTo(X + 13.7, -30 + s * 7, X + 27.5, -30); x.stroke(); for (const [d, a] of [[5, 0.95], [14, 0.75], [22, 0.95]]) { leaf(x, X + d, -30 + s * (d === 14 ? 3.5 : 2), a, 12); leaf(x, X + d, -30 + s * (d === 14 ? 3.5 : 2), -a, 12); } } });
    const g1 = sheet((x) => { soft(8)(x); garland(x); mark(x, 0.78, -60.5, 2.7); }), rib = sheet((x) => { soft(3)(x); x.lineWidth = 0.7; around(x, () => { for (let i = 0; i < 12; i++) for (const d of [5, 14, 22]) for (const z of [-1, 1]) { const X = -165 + i * 27.5 + d, Y = -30 + (i % 2 ? 1 : -1) * (d === 14 ? 3.5 : 2), a = z * (d === 14 ? 0.75 : 0.95); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 10, Y + Math.sin(a) * 10); x.stroke(); } }); });
    const band = (h) => Math.exp(-(((h - 0.42) / 0.012) ** 2)) + Math.exp(-(((h - 0.77) / 0.012) ** 2));
    return {
      wall: urn, rough: 0.25, bumpScale: 1.4,
      relief: (u, h) => g1(u, h)[3] * 1.7 - rib(u, h)[3] * 0.6 + band(h) * 0.9 + (fbm(u * 7, h * 3, 3, 7) - 0.45) * 0.5,
      bump: () => 0,
      paint: (u, h) => { const k = g1(u, h)[3], n = fbm(u * 11, h * 5, 6, 11), edge = 4 * k * (1 - k), high = clamp(k * 0.8 + band(h) * 0.6 + step(0.95, 1, h)); let c = mixc([0.47, 0.17, 0.09], [0.82, 0.43, 0.22], clamp(high * 0.85 + (n - 0.5) * 0.9)); c = mixc(c, [0.24, 0.05, 0.05], edge * 0.55 + rib(u, h)[3] * 0.35); return mixc(c, [0.62, 0.42, 0.3], step(0.03, 0.02, h)); },
    };
  },
  porcelain() {
    // Brushed cobalt vines on white, as on painted tiles.
    const brush = (a) => `rgba(255,255,255,${a})`;
    const art = sheet((x) => { x.filter = "blur(1.2px)"; const r = rng(8); around(x, () => {
      const r2 = rng(8); for (const [y, w] of [[-79.5, 1.5], [-76.6, 0.5], [-14.5, 0.6], [-12, 1.3], [0, 2.6]]) { x.lineWidth = w; x.beginPath(); x.moveTo(-170, y); x.lineTo(170, y); x.stroke(); }
      for (let i = 0; i < 44; i++) { const X = -165 + i * 7.5; x.lineWidth = 0.8; x.beginPath(); x.arc(X + 3.75, -9.6, 2.6, Math.PI, 0, true); x.stroke(); x.beginPath(); x.arc(X + 3.75, -5.6, 0.9, 0, TAU); x.fill(); x.beginPath(); x.moveTo(X, -73.6); x.lineTo(X + 3.75, -69.6); x.lineTo(X + 7.5, -73.6); x.stroke(); }
      for (let i = 0; i < 6; i++) {
        const X = -165 + i * 55; if (i === 3) continue; // vine, flower or leaf spray in each of six fields
        x.strokeStyle = brush(0.9); x.lineWidth = 1; x.beginPath(); x.moveTo(X - 27.5, -44); x.bezierCurveTo(X - 14, -62, X + 12, -26, X + 27.5, -44); x.stroke();
        { for (let k = 0; k < 9; k++) { const t = (k + 0.5) / 9, px = X - 27.5 + t * 55, py = -44 - Math.sin(t * TAU) * 8.5; x.fillStyle = brush(0.35 + r2() * 0.55); leaf(x, px, py, (k % 2 ? 1 : -1) * (0.8 + r2() * 0.5), 9 + r2() * 4, 0.34); } }
        for (let k = 0; k < 8; k++) { x.fillStyle = brush(k % 2 ? 0.75 : 0.5); leaf(x, X, -44, (k / 8) * TAU, 11, 0.42); } { x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(X, -44, 2.8, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; x.fillStyle = brush(1); x.beginPath(); x.arc(X, -44, 1.7, 0, TAU); x.fill(); }
      } });
      // The mark in a wreath, in front.
      x.globalCompositeOperation = "destination-out"; x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -43, 26.5, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; x.strokeStyle = brush(1); mark(x, 0.86, -43, 2.5); x.lineWidth = 0.7; x.beginPath(); x.arc(0, -43, 22, 0, TAU); x.stroke(); for (let k = 0; k < 26; k++) { const a = (k / 26) * TAU; x.fillStyle = brush(0.4 + r() * 0.55); leaf(x, Math.cos(a) * 22, -43 + Math.sin(a) * 22, a + Math.PI / 2 + (k % 2 ? 0.6 : -0.6), 6.6, 0.4); }
    });
    return {
      wall: cup, rough: 0.22, bumpScale: 0.6, relief: (u, h) => (fbm(u * 5, h * 2, 3, 5) - 0.45) * 0.4, bump: () => 0,
      paint: (u, h) => { const a = art(u, h)[3], n = fbm(u * 40, h * 11, 4, 40), w = [0.93, 0.945, 0.95].map((x) => x * (0.97 + n * 0.05)); return mixc(w, mixc([0.24, 0.42, 0.78], [0.05, 0.13, 0.46], clamp(a * 0.9 + (n - 0.5) * 0.9)), clamp(a * (0.85 + n * 0.3))); },
    };
  },
  copper() {
    // Hammered copper with verdigris in the folds.
    const jit = rng(3), seeds = Array.from({ length: 64 * 17 }, () => [jit(), jit()]), dent = (u, h) => { const X = u * 64, Y = h * 16, a = Math.floor(X), b = Math.floor(Y); let d = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = seeds[(((a + i) % 64) + 64) % 64 + 64 * clamp(b + j, 0, 16)]; d = Math.min(d, (a + i + q[0] - X) ** 2 + (b + j + q[1] - Y) ** 2); } return Math.min(1, d); };
    const calm = (u, h) => 0.12 + 0.88 * step(0.85, 1.1, Math.hypot((u - 0.5) * 300, h * 86 - 84 + 47) / 21), m = sheet((x) => { soft(6)(x); mark(x, 1.02, -46, 2.5); }), patina = (u, h) => clamp((fbm(u * 12, h * 5, 6, 12) - 0.5) * 4 + Math.exp(-(((h - 0.755) / 0.035) ** 2)) * 1.1 + step(0.16, 0, h) * 0.9 - 0.42 + clamp((noise(u * 70, h, 70) - 0.6) * 2) * step(0.35, 0.72, h) * step(0.8, 0.7, h));
    return {
      wall: plain, metal: (u, h) => 1 - patina(u, h) * 0.9, rough: (u, h) => 0.27 + patina(u, h) * 0.6, bumpScale: 1,
      relief: (u, h) => (h < 0.76 && h > 0.04 ? dent(u, h) * 0.95 * calm(u, h) - 0.4 : 0) + m(u, h)[3] * 1.9, bump: (u, h) => fbm(u * 80, h * 20, 3, 80) * patina(u, h) * 0.8,
      paint: (u, h) => { const p = patina(u, h), n = fbm(u * 16, h * 6, 5, 16); return mixc(mixc([0.93, 0.63, 0.47], [0.7, 0.4, 0.27], clamp((n - 0.4) * 2 + (h < 0.76 ? 0.25 - dent(u, h) * 0.4 : 0) + m(u, h)[3] * 0.9)), mixc([0.3, 0.58, 0.5], [0.52, 0.76, 0.66], n), p * 0.85); },
      extra(g) { const s = []; for (let i = 0; i < 30; i++) { const a = ((i + 0.5) / 30) * TAU, d = V(Math.sin(a), 0, Math.cos(a)); s.push({ p: d.clone().multiplyScalar(60.7).setY(-7.5), d, s: [1.7, 1.1, 1.7] }); } g.add(scatter(new T.SphereGeometry(1, 18, 12), mat({ color: "#c98a5e", metalness: 1, roughness: 0.28, envMap: room(), envMapIntensity: 1 }), s)); },
    };
  },
  kintsugi() {
    // Broken once and mended with gold.
    const r = rng(21), cracks = sheet((x) => { x.filter = "blur(1.2px)"; const go = (X, Y, a, l, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); for (let s = 0; s < l; s += 4) { a += (r() - 0.5) * 0.75; X += Math.cos(a) * 4; Y += Math.sin(a) * 4; x.lineTo(X, Y); if (w > 0.8 && r() < 0.13) { const b = a + (r() < 0.5 ? 1 : -1) * (0.7 + r() * 0.5), k = [X, Y]; x.stroke(); go(k[0], k[1], b, 14 + r() * 34, w * 0.68); x.lineWidth = w; x.beginPath(); x.moveTo(X, Y); } } x.stroke(); };
      go(-30, 3, -1.35, 90, 1.5); go(43, 3, -1.9, 96, 1.5); go(43, -30, -0.4, 60, 1.1); go(-44, -30, 3.4, 50, 1.1); for (const X of [-135, -92, 98, 140]) go(X, 3, -1.57, 90, 1.3); x.globalCompositeOperation = "destination-out"; x.filter = "blur(14px)"; x.beginPath(); x.arc(0, -50, 19, 0, TAU); x.fill(); }), m = sheet((x) => { x.filter = "blur(1.5px)"; mark(x, 0.9, -50, 2.1); });
    const gold = (u, h) => clamp(cracks(u, h)[3] * 1.5 + m(u, h)[3] * 1.4), craze = (u, h) => 1 - Math.abs(2 * noise(u * 42 + noise(u * 80, h * 24, 80), h * 12, 42) - 1);
    return {
      wall: belly, metal: gold, rough: (u, h) => (gold(u, h) > 0.4 ? 0.22 : 0.42), bumpScale: 2,
      relief: (u, h) => gold(u, h) * 0.65 + (fbm(u * 8, h * 4, 4, 8) - 0.45) * 1.5, bump: (u, h) => fbm(u * 70, h * 19, 3, 70) * 0.5 * (1 - gold(u, h)),
      paint: (u, h) => { const n = fbm(u * 9, h * 5, 6, 9), k = craze(u, h) > 0.965 ? 1.5 : 1, c = mixc([0.13, 0.135, 0.15], [0.25, 0.23, 0.225], clamp((n - 0.35) * 2)).map((x) => x * k); return mixc(c, [0.98, 0.74, 0.34].map((x) => x * (0.86 + n * 0.3)), gold(u, h)); },
    };
  },
  starlight() {
    // Night glaze: its stars shine after dark (a second picture holds only the light).
    const r = rng(17), stars = sheet((x) => { x.filter = "blur(1px)"; const star = (X, Y, s) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 2, q = i % 2 ? s * 0.26 : s; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.fill(); };
      for (let i = 0; i < 620; i++) { x.globalAlpha = 0.35 + r() * 0.65; x.beginPath(); x.arc(-165 + r() * 330, -80 + r() * 79, 0.16 + r() ** 5 * 0.7, 0, TAU); x.fill(); } x.globalAlpha = 1;
      const sky = [[-37, -30], [-29, -21], [-20, -26], [-26, -38], [-37, -30]], arc = [[17, -66], [25, -58], [34, -62], [38, -50]]; for (const l of [sky, arc]) { x.lineWidth = 0.32; x.globalAlpha = 0.7; x.beginPath(); l.forEach(([a, b]) => x.lineTo(a, b)); x.stroke(); x.globalAlpha = 1; l.forEach(([a, b]) => star(a, b, 2.1)); }
      for (let i = 0; i < 40; i++) star(-165 + r() * 330, -76 + r() * 70, 1 + r() * 1.7);
      x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(0, -49, 17, 0, TAU); x.fill(); x.beginPath(); x.arc(29, -26, 9, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; mark(x, 0.9, -49, 2);
      x.beginPath(); x.arc(29, -26, 7.4, 0, TAU); x.fill(); x.globalCompositeOperation = "destination-out"; x.beginPath(); x.arc(32.2, -23.8, 6.3, 0, TAU); x.fill(); x.globalCompositeOperation = "source-over"; star(33, -24, 1.9); });
    const cloud = (u, h) => clamp((fbm(u * 6 + fbm(u * 6, h * 3, 3, 6) * 1.4, h * 4, 6, 6) - 0.36) * 2.4), gold = (u, h) => clamp(stars(u, h)[3] * 1.3 + step(0.968, 0.974, h));
    return {
      wall: urn, metal: (u, h) => gold(u, h) * 0.85, rough: (u, h) => (gold(u, h) > 0.4 ? 0.3 : 0.25), bumpScale: 1,
      relief: (u, h) => gold(u, h) * 0.12 + (fbm(u * 6, h * 3, 3, 6) - 0.45) * 0.5, bump: () => 0,
      paint: (u, h) => { const k = cloud(u, h), n = noise(u * 9, h * 4, 9); return mixc(mixc(mixc([0.045, 0.065, 0.2], [0.09, 0.16, 0.42], h), mixc([0.36, 0.2, 0.55], [0.1, 0.46, 0.56], n), k * 0.75), [1, 0.83, 0.47], gold(u, h)); },
      light: (u, h) => { const s = stars(u, h)[3], k = cloud(u, h) ** 2 * 0.13; return [s + k * 0.7, s * 0.84 + k * 0.9, s * 0.5 + k * 1.5]; },
    };
  },
};

function wall(d, glow) {
  const c = new T.SplineCurve(d.wall.map(([a, b]) => new T.Vector2(a, b))), seg = 720, pts = c.getSpacedPoints(220), g = new T.LatheGeometry(pts, seg), p = g.attributes.position, uv = g.attributes.uv, n = pts.length;
  for (let i = 0; i <= seg; i++) for (let j = 0; j < n; j++) {
    const k = i * n + j, h = clamp((pts[j].y + 84) / 86), u = i / seg, r = pts[j].x + (d.relief((u + 0.5) % 1, h) || 0) * step(0, 0.02, h) * step(0, 6, n - 1 - j);
    const a = u * TAU; p.setXYZ(k, Math.sin(a) * r, pts[j].y, Math.cos(a) * r); uv.setXY(k, u + 0.5, h);
  }
  g.computeVertexNormals();
  { const q = g.attributes.normal; for (let j = 0; j < n; j++) { const a = j, b = seg * n + j, x = q.getX(a) + q.getX(b), y = q.getY(a) + q.getY(b), z = q.getZ(a) + q.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) q.setXYZ(k, x / l, y / l, z / l); } }
  if (glow) return new T.Mesh(g, new T.MeshBasicMaterial({ map: d.light ? texture(3072, 768, d.light) : null, color: d.light ? "#fff" : "#000" }));
  const f = (v) => (typeof v === "function" ? v : () => v ?? 0), M = f(d.metal), R = f(d.rough), orm = texture(2048, 512, (u, h) => [1, R(u, h), M(u, h)], false);
  return mesh(g, mat({ map: texture(3072, 768, d.paint), bumpMap: texture(2048, 512, d.bump, false), bumpScale: d.bumpScale, roughness: 1, roughnessMap: orm, metalness: d.metal ? 1 : 0, metalnessMap: d.metal ? orm : null, envMap: room(), envMapIntensity: d.rough === 0.92 ? 0.25 : 0.75, side: T.FrontSide }));
}
function soil(g, id) {
  const r = rng(4), e = new T.PlaneGeometry(116, 116, 170, 170), p = e.attributes.position, top = (R) => -3 + 3 * (1 - (R / 56) ** 2);
  e.rotateX(-Math.PI / 2);
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), R = Math.hypot(X, Z); p.setY(i, R > 56 ? -12 : top(R) + (fbm(X * 0.16 + 20, Z * 0.16 + 20, 4, 256) - 0.5) * 6); }
  const a = [...e.index.array], o = []; for (let i = 0; i < a.length; i += 3) if ([0, 1, 2].every((k) => Math.hypot(p.getX(a[i + k]), p.getZ(a[i + k])) < 55)) o.push(a[i], a[i + 1], a[i + 2]);
  e.setIndex(o); e.computeVertexNormals(); g.add(mesh(e, mat({ color: "#38251a", roughness: 1 })));
  const spot = (max, min = 0) => { const q = r() * TAU, R = Math.sqrt(min + r() * (1 - min)) * max; return V(Math.cos(q) * R, top(R) + 0.4, Math.sin(q) * R); }, dir = () => V(r() - 0.5, r() - 0.5, r() - 0.5);
  const lump = new T.IcosahedronGeometry(1, 1), q = lump.attributes.position; for (let i = 0; i < q.count; i++) { const k = 0.7 + noise(q.getX(i) * 3 + 9, q.getY(i) * 3 + q.getZ(i) * 5 + 9) * 0.6; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } lump.computeVertexNormals();
  const many = (n, f) => Array.from({ length: n }, f);
  g.add(scatter(lump, mat({ roughness: 1 }), many(2600, () => ({ p: spot(53.5), d: dir(), s: 0.4 + r() ** 3 * 2.2, c: col("#59402f", (r() - 0.6) * 0.1) }))));
  g.add(scatter(lump, mat({ roughness: 0.95 }), many(40, () => ({ p: spot(52).add(V(0, 0.4, 0)), d: dir(), s: 0.6 + r() * 0.8, c: col("#d9d2c4", (r() - 0.5) * 0.1) }))));
  // Fine bark chips and a few rounded pebbles.
  g.add(scatter(new T.BoxGeometry(1, 1, 1, 2, 2, 2), mat({ roughness: 1 }), many(90, () => ({ p: spot(52).add(V(0, 0.5, 0)), d: V(r() - 0.5, 0.25, r() - 0.5), s: [1 + r() * 1.4, 2 + r() * 3.4, 0.5 + r() * 0.4], c: col("#7a5236", (r() - 0.5) * 0.12) }))));
  g.add(scatter(new T.SphereGeometry(1, 24, 16), mat({ roughness: 0.5 }), many(12, () => ({ p: spot(51, 0.45).add(V(0, 0.9, 0)), d: V(r() - 0.5, 0.15, r() - 0.5), s: [2.4 + r(), 3 + r() * 1.6, 1.8], c: col(["#a98768", "#8e8478", "#c0b39d"][(r() * 3) | 0]) }))));
  // Cushions of moss along the edge.
  const M = []; for (const [a0, w] of id === "clay" ? [[2.5, 0.42], [0.35, 0.3], [4.4, 0.5]] : [[2.35, 0.3], [5.6, 0.42]]) for (let i = 0; i < 2400; i++) { const x = (r() + r() - 1) * w, d = r() ** 1.4 * 9 * Math.cos((x / w) * 1.5), a1 = a0 + x, R = 54.5 - d, h = Math.sqrt(Math.max(0, 1 - (d / 10) ** 2)) * 2.3 * Math.cos((x / w) * 1.5); M.push({ p: V(Math.cos(a1) * R, top(R) + 0.3 + h * (0.8 + noise(a1 * 30, d) * 0.6), Math.sin(a1) * R), d: V(r() - 0.5, 0.9, r() - 0.5), s: 1.1 + r() * 0.9, c: col("#5d6f30", (r() - 0.55) * 0.18, 0, (r() - 0.5) * 0.04) }); }
  g.add(scatter(blade({ w: 0.22, shape: (t) => 1 - t, curl: 0.5, n: 3, m: 1 }), mat({ vertexColors: true, roughness: 0.9 }), M));
}
export function pot(id, glow = false) {
  const g = new T.Group(), d = designs[id](), top = d.wall.at(-1)[0];
  g.add(wall(d, glow));
  const inner = lathe([[top, 1.9], [top - 1.6, 1.4], [top - 2.6, -1], [Math.min(top - 3, 55.5), -12]], glow ? new T.MeshBasicMaterial({ color: "#000" }) : mat({ color: id === "copper" ? "#8a4a30" : new T.Color().setRGB(...d.paint(0.2, id === "clay" ? 0.9 : 0.93), T.SRGBColorSpace), roughness: 0.6 }), 160);
  g.add(inner);
  if (!glow) { soil(g, id); d.extra?.(g, rng(9)); }
  return g;
}
/** Turned walnut with a live grain and a raised lip. */
export function saucer() {
  const g = lathe([[0, -89.6], [48, -89.6], [54, -88.8], [58.4, -86.6], [60, -83.4], [59.6, -82.4], [58.2, -82.2], [56.6, -83], [55, -84.6], [50, -85.2], [0, -85.2]], null, 200), p = g.geometry.attributes.position, uv = g.geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 130 + 0.5, p.getZ(i) / 130 + 0.5 + p.getY(i) / 300);
  const ring = (u, v) => { const X = (u - 0.28) * 3.2 + (fbm(u * 3, v * 3, 4, 64) - 0.5) * 0.5, Z = (v + 0.35) * 0.9; return Math.hypot(X, Z) * 11 + noise(u * 9, v * 3) * 0.5; };
  const grain = (u, v) => { const q = ring(u, v), f = q - Math.floor(q); return f ** 2.2 * 0.75 + noise(u * 190, v * 14) * 0.25; };
  g.material = mat({ map: texture(1024, 1024, (u, v) => mixc([0.7, 0.47, 0.28], [0.44, 0.26, 0.14], clamp(grain(u, v) * 0.9))), bumpMap: texture(1024, 1024, (u, v) => 1 - grain(u, v), false), bumpScale: 0.12, roughness: 0.42, envMap: room(), envMapIntensity: 0.5 });
  return g;
}
