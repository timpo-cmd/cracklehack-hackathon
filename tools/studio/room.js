import * as T from "three";
import { accumulate, develop, rng, noise, fbm, texture, dome, cone, PITCH } from "./core.js";
import { phases } from "../../src/app/daylight.ts";
import { V, col, mat, mesh, limb, leafGeo, scatter, lathe } from "./models.js";
// World: the pot stands at (0,0,0) on the table; 1 unit is 1 unit in the app's plant drawing.
const BACK = -205, D = 551;
const view = (kind) => {
  // Same camera everywhere; phones and desktops only crop the picture differently.
  const s = kind === "wide" ? { w: 1920, h: 1200, units: 316, px: 0.357, py: 0.742 } : { w: 860, h: 1860, units: 518, px: 0.5, py: 0.435 };
  const H = s.units / D, W = (H * s.w) / s.h, pos = V(0, 186, 530);
  const e = new T.Euler(PITCH, 0, 0), q = V(0, 0, 0).sub(pos).applyQuaternion(new T.Quaternion().setFromEuler(e).invert()), bx = q.x / -q.z, by = q.y / -q.z;
  return { ...s, cam: { pos, pitch: PITCH, focus: D, lens: 5.5, frame: [bx - W * s.px, by + H * s.py, W, H] } };
};
function build(kind) {
  const scene = new T.Scene(), X0 = kind === "wide" ? -168 : -112, r = rng(12), shell = [];
  const plaster = (tone, rep) => {
    const m = mat({ map: texture(1024, 1024, (u, v) => { const n = fbm(u * 5, v * 5, 6, 5) * 0.09 - 0.045; return tone.map((c) => c + n); }), bumpMap: texture(1024, 1024, (u, v) => fbm(u * 9, v * 9, 6, 9) * 0.8 + fbm(u * 60, v * 60, 3, 60) * 0.16, false), bumpScale: 9, roughness: 0.95 });
    for (const t of [m.map, m.bumpMap]) t.repeat.set(...rep);
    return m;
  };
  const wall = plaster([0.93, 0.905, 0.865], [3.2, 2]);
  const back = mesh(new T.PlaneGeometry(1500, 900), wall); back.position.set(X0 + 750, 330, BACK); scene.add(back);
  // Left wall with a deep window niche.
  const zs = [-172, -34], ys = [52, 330], hole = new T.Shape([[BACK - 40, -200], [700, -200], [700, 780], [BACK - 40, 780]].map(([a, b]) => new T.Vector2(a, b)));
  hole.holes.push(new T.Path([[zs[0], ys[0]], [zs[1], ys[0]], [zs[1], ys[1]], [zs[0], ys[1]]].map(([a, b]) => new T.Vector2(a, b))));
  // A second window beside the camera lights the front of the table.
  hole.holes.push(new T.Path([[16, ys[0]], [16, ys[1]], [190, ys[1]], [190, ys[0]]].map(([a, b]) => new T.Vector2(a, b))));
  const side = plaster([0.95, 0.925, 0.885], [0.0022, 0.0022]); side.bumpScale = 3;
  const left = mesh(new T.ExtrudeGeometry(hole, { depth: 16, bevelEnabled: true, bevelSize: 1.5, bevelThickness: 1.5, bevelSegments: 3 }), side);
  left.rotation.y = -Math.PI / 2; left.position.x = X0 - 1.5; scene.add(left); shell.push(left);
  const ceil = mesh(new T.PlaneGeometry(1800, 1200), wall); ceil.rotation.x = Math.PI / 2; ceil.position.set(X0 + 850, 700, 200); scene.add(ceil); shell.push(ceil);
  const white = mat({ color: "#ece6da", roughness: 0.55 }), box = (x, y, z, a, b, c, m = white) => { const o = mesh(new T.BoxGeometry(a, b, c), m); o.position.set(x, y, z); scene.add(o); return o; };
  const zm = (zs[0] + zs[1]) / 2, ym = (ys[0] + ys[1]) / 2, zw = zs[1] - zs[0], yh = ys[1] - ys[0], fx = X0 - 12;
  for (const z of [zs[0] + 4, zs[1] - 4]) box(fx, ym, z, 9, yh, 8);
  for (const y of [ys[0] + 4, ys[1] - 4]) box(fx, y, zm, 9, 8, zw);
  box(fx, ym, zm, 7, yh, 5); for (const k of [1 / 3, 2 / 3]) box(fx, ys[0] + yh * k, zm, 6, 4, zw);
  box(X0 + 2, ys[0] - 3, zm, 40, 6, zw + 10);
  for (const z of [16, 103, 190]) box(fx, ym, z, 9, yh, 6); for (const k of [1 / 3, 2 / 3]) box(fx, ys[0] + yh * k, 103, 6, 4, 174);
  // Painted sage planks.
  const planks = texture(2048, 2048, (u, v) => {
    const i = Math.floor(v * 7), f = v * 7 - i, seam = Math.min(f, 1 - f) < 0.006 ? 0.5 : 1, g = noise(u * 16 + i * 13, v * 210, 256) * 0.24 + (noise(u * 700, v * 700, 256) - 0.5) * 0.12 + fbm(u * 10 + i * 7, v * 56, 5, 256) * 0.8;
    const k = (0.87 + (noise(i * 3.3, 2) - 0.5) * 0.1 + (g - 0.5) * 0.17) * seam, worn = Math.max(0, fbm(u * 8 + i * 5, v * 44, 5, 256) - 0.64) * 2.2;
    return [0.765, 0.79, 0.68].map((c, q) => c * k * (1 - worn) + [0.74, 0.66, 0.53][q] * worn * seam);
  });
  const pb = texture(2048, 2048, (u, v) => { const f = (v * 7) % 1; return Math.min(1, Math.min(f, 1 - f) * 40) * 0.5 + noise(u * 7, v * 190, 256) * 0.1; }, false);
  const top = mesh(new T.BoxGeometry(1500, 14, 700), mat({ map: planks, bumpMap: pb, bumpScale: 4, roughness: 0.62 }));
  top.position.set(X0 + 750, -7, BACK + 352); scene.add(top);
  for (const t of [planks, pb]) t.repeat.set(1.6, 1);
  // Gathered linen curtain at the far side of the window.
  const cur = new T.PlaneGeometry(1, 1, 90, 60), cp = cur.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const u = cp.getX(i) + 0.5, v = cp.getY(i) + 0.5, tie = 1 - 0.5 * Math.exp(-(((v - 0.38) / 0.13) ** 2));
    cp.setXYZ(i, X0 + 9 + Math.sin(u * 40 + v * 1.5) * 4.6 * tie, 22 + v * 345, BACK + 6 + u * 44 * tie);
  }
  cur.computeVertexNormals();
  const linen = mat({ color: "#efe6d4", roughness: 1, bumpMap: texture(256, 256, (u, v) => (Math.sin(u * 402) + Math.sin(v * 402)) * 0.2 + 0.5, false), bumpScale: 0.6 }); linen.bumpMap.repeat.set(3, 12);
  scene.add(mesh(cur, linen));
  scene.add(limb([V(X0 + 9, 372, BACK + 2), V(X0 + 9, 372, 20)], 2.4, 2.4, mat({ color: "#8d6b48" }), { rough: 0 }));
  // Things standing about: wild flowers in a jug, a candle, old books, herbs on the sill.
  const g = kind === "wide" ? { jug: [-119, -128, 0.95], books: [116, -146], candle: [101, -112] } : { jug: [-80, -168, 0.72], books: [84, -172], candle: [80, -138] };
  const jug = new T.Group(); jug.position.set(g.jug[0], 0, g.jug[1]); jug.scale.setScalar(g.jug[2]); scene.add(jug);
  const enamel = mat({ color: "#e9e4d8", roughness: 0.28 });
  jug.add(lathe([[0, 0], [15, 0], [17, 2], [21, 16], [20, 30], [13, 44], [12.5, 50], [15, 56], [14, 56], [11.5, 50], [12, 44]], enamel));
  jug.add(limb([V(19, 34, 0), V(31, 36, 0), V(30, 20, 0), V(20, 14, 0)], 1.9, 1.9, enamel, { rough: 0 }));
  const petal = leafGeo({ w: 0.17, shape: (t) => Math.sin(Math.PI * t ** 0.6) ** 0.6, curl: 0.12, fold: 0.1 }), blade = leafGeo({ w: 0.12 }), petals = [], hearts = [], greens = [], bells = [];
  const stemM = mat({ color: "#6f8a4a" });
  for (let i = 0; i < 25; i++) {
    const a = i * 2.4, s = 0.25 + r() * 0.75, h = 88 + r() * 48, tip = V(Math.cos(a) * 34 * s, h - s * 14, Math.sin(a) * 26 * s), f = V(tip.x * 0.02 - 0.15, 0.55 + r() * 0.4, 0.75).normalize();
    jug.add(limb([V(Math.cos(a) * 3, 40, Math.sin(a) * 3), V(tip.x * 0.4, h * 0.72, tip.z * 0.4), tip], 0.7, 0.45, stemM, { seg: 10, sides: 5 }));
    if (i % 5 < 3) {
      const e1 = V(0, 1, 0).cross(f).normalize(), e2 = f.clone().cross(e1), R = 7 + r() * 3;
      for (let k = 0; k < 17; k++) { const q = (k / 17) * 6.283; petals.push({ p: tip.clone(), d: e1.clone().multiplyScalar(Math.cos(q)).addScaledVector(e2, Math.sin(q)).addScaledVector(f, 0.14), face: f, s: R, c: col("#fbf7ee", -r() * 0.05) }); }
      hearts.push({ p: tip.clone().addScaledVector(f, 0.5), d: f, s: [2.3, 1.5, 2.3], c: col("#e9ac2c") });
    } else for (let k = 0; k < 34; k++) { const q = k * 2.4; bells.push({ p: tip.clone().add(V(Math.cos(q) * 1.8, k * 0.62 - 8, Math.sin(q) * 1.8)), d: V(Math.cos(q), 0.8, Math.sin(q)), s: 1.25 * (1.15 - k / 50), c: col("#8d78bd", (r() - 0.5) * 0.12) }); }
    for (let k = 0; k < 3; k++) greens.push({ p: V(tip.x * 0.5, 52 + r() * 34, tip.z * 0.5), d: V(Math.cos(a + k * 2), 0.9, Math.sin(a + k * 2)), s: 17 + r() * 10, c: col("#6d8c50", (r() - 0.5) * 0.1) });
  }
  const vm = (o) => mat({ vertexColors: true, ...o });
  jug.add(scatter(petal, vm(), petals), scatter(new T.SphereGeometry(1, 12, 8), mat(), hearts), scatter(new T.IcosahedronGeometry(1, 1), mat(), bells), scatter(blade, vm(), greens));
  const [bx, bz] = g.books;
  [["#6d7f6b", 66, 9, 46, 0.12], ["#a8674a", 58, 7, 42, -0.1]].reduce((y, [c, a, b, d, t]) => {
    const o = box(bx, y + b / 2, bz, a, b, d, mat({ color: c, roughness: 0.85 })), pg = box(bx + 0.8, y + b / 2, bz + 0.9, a - 2, b - 2.4, d, mat({ color: "#e8dcc0", roughness: 1 }));
    o.rotation.y = pg.rotation.y = t; return y + b;
  }, 0);
  const wax = lathe([[0, 0], [8.5, 0], [9, 1], [9, 22], [8, 23], [6, 21.5], [0, 20.5]], mat({ color: "#f3e6c8", roughness: 0.5 })); wax.position.set(g.candle[0], 0, g.candle[1]); scene.add(wax);
  scene.add(limb([V(g.candle[0], 20, g.candle[1]), V(g.candle[0] + 0.4, 25, g.candle[1])], 0.6, 0.5, mat({ color: "#2b2320" })));
  const flame = lathe([[0, 0], [1.9, 2.5], [2.2, 5], [1.2, 9], [0, 13]], new T.MeshBasicMaterial({ color: "#000" }), 20); flame.position.set(g.candle[0] + 0.4, 24, g.candle[1]); flame.castShadow = false; scene.add(flame);
  const clay = mat({ color: "#b8714a", roughness: 0.9 }), herbs = [];
  for (const [z, s] of [[-136, 1], [-94, 0.8]]) {
    const p = lathe([[0, 0], [9, 0], [12, 18], [13.5, 18], [13.5, 23], [12, 23]], clay); p.scale.setScalar(s); p.position.set(X0 + 4, ys[0], z); scene.add(p);
    for (let i = 0; i < 130; i++) { const d = dome(i, 130, 3); herbs.push({ p: V(X0 + 4, ys[0] + 24 * s, z).add(d.clone().multiply(V(15, 27, 15)).multiplyScalar(s * (0.4 + r() * 0.6))), d: d.add(V(0, 0.3, 0)), s: 9 * s, c: col("#6f9150", (r() - 0.5) * 0.13) }); }
  }
  scene.add(scatter(leafGeo({ w: 0.3 }), vm(), herbs));
  // Branches outside break the sun into dapples.
  const outside = []; const tw = mat({ color: "#6d5a45" });
  for (let b = 0; b < 9; b++) {
    const A = V(X0 - 130 - r() * 60, 480 - r() * 60, -230 + r() * 460), B = A.clone().add(V(20 - r() * 40, -110 - r() * 190, 60 - r() * 120));
    const br = limb([A, A.clone().lerp(B, 0.5).add(V(0, 20, 12)), B], 2.4, 0.7, tw, { sides: 5 }); scene.add(br);
    for (let k = 0; k < 17; k++) outside.push({ p: A.clone().lerp(B, 0.15 + (k / 26) * 0.9).add(V(r() * 24 - 12, r() * 24 - 12, r() * 40 - 20)), d: V(r() - 0.5, -r(), r() - 0.5), face: V(1, 0.4, r() - 0.5), s: 20 + r() * 16, c: col("#7fa055", (r() - 0.5) * 0.14) });
  }
  scene.add(scatter(leafGeo({ w: 0.27 }), vm(), outside));
  const view2 = mesh(new T.PlaneGeometry(3400, 2100), new T.MeshBasicMaterial({ color: "#000" })); view2.position.set(-1500, 520, -1900); view2.castShadow = false; scene.add(view2);
  return { scene, shell, flame, view: view2, X0, candle: V(g.candle[0], 34, g.candle[1]) };
}
// Light directions come from the app. Here: sun, sky-through-window, room fill, sky top, sky low, land
export const hours = {
  dawn: { sun: [3.0, 1.45, 0.95], sky: [0.62, 0.6, 0.85], fill: [0.27, 0.25, 0.33], up: "#8195bd", low: "#f6b9a0", land: "#5c6b62" },
  morning: { sun: [5.4, 3.75, 2.2], sky: [0.85, 0.92, 1.05], fill: [0.5, 0.47, 0.44], up: "#8fb8dd", low: "#fbe3bb", land: "#86a066" },
  forenoon: { sun: [6.0, 5.0, 3.6], sky: [0.95, 1.05, 1.15], fill: [0.6, 0.59, 0.57], up: "#7fb3e2", low: "#e3f0f5", land: "#8fae66" },
  noon: { sun: [6.1, 5.5, 4.5], sky: [1.05, 1.12, 1.2], fill: [0.67, 0.67, 0.66], up: "#6fabe3", low: "#dcedf7", land: "#93b468" },
  afternoon: { sun: [6.1, 4.7, 2.9], sky: [0.95, 0.98, 1.0], fill: [0.6, 0.57, 0.51], up: "#83b2dc", low: "#f7ebcb", land: "#94aa5e" },
  golden: { sun: [6.0, 3.1, 1.15], sky: [0.9, 0.74, 0.62], fill: [0.46, 0.37, 0.31], up: "#90a5c8", low: "#ffcb83", land: "#8b8a4c" },
  dusk: { sun: [2.3, 0.82, 0.48], sky: [0.5, 0.42, 0.66], fill: [0.21, 0.17, 0.24], up: "#4f5f94", low: "#ec9379", land: "#464b50", glow: 0.75 },
  night: { sun: [0.17, 0.26, 0.5], sky: [0.055, 0.085, 0.17], fill: [0.034, 0.042, 0.078], up: "#0d1733", low: "#2c4170", land: "#0e1a24", glow: 1 },
};
function landscape(o, name) {
  const c = new OffscreenCanvas(1360, 840), x = c.getContext("2d"), r = rng(3), g = x.createLinearGradient(0, 60, 0, 640);
  g.addColorStop(0, o.up); g.addColorStop(1, o.low); x.fillStyle = g; x.fillRect(0, 0, 1360, 840);
  if (name === "night") { x.fillStyle = "#dfe8ff"; for (let i = 0; i < 260; i++) { x.globalAlpha = r(); x.beginPath(); x.arc(r() * 1360, r() * 560, 1.2 + r() * 1.6, 0, 7); x.fill(); } x.globalAlpha = 1; }
  else { x.filter = "blur(14px)"; x.fillStyle = "#fff"; for (let i = 0; i < 26; i++) { x.globalAlpha = 0.16; x.beginPath(); x.ellipse(r() * 1360, 120 + r() * 330, 60 + r() * 120, 14 + r() * 20, 0, 0, 7); x.fill(); } x.globalAlpha = 1; x.filter = "none"; }
  for (let k = 0; k < 4; k++) {
    const f = [0.62, 0.38, 0.16, 0][k], cc = new T.Color(o.land).lerp(new T.Color(o.low), f).offsetHSL(0, 0, -0.02 * k);
    x.fillStyle = "#" + cc.getHexString(); x.beginPath(); x.moveTo(0, 840);
    for (let q = 0; q <= 1360; q += 6) x.lineTo(q, 545 + k * 48 - fbm(q / 260 + k * 17, k * 3 + 1, 3, 256) * (120 - k * 14) - (k > 1 ? Math.max(0, noise(q / 26, k * 9) - 0.45) * 74 : 0));
    x.lineTo(1360, 840); x.fill();
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
export async function room(kind, only, samples = 1) {
  const v = view(kind), b = build(kind), { scene } = b, n = (k) => Math.round(k * samples), at = [b.X0 + 230, 120, -40], out = {};
  const fillPass = () => { b.shell.forEach((o) => (o.castShadow = false)); const p = accumulate(scene, v.cam, v.w, v.h, n(220), (i, m) => { const d = dome(i, m); return [{ dir: V(d.x * 0.95 - 0.08, d.y * 0.8 + 0.1, Math.abs(d.z) * 0.9 + 0.25).normalize(), color: [1.5, 1.5, 1.5] }]; }, { r: 620, at, size: 2048, bias: 1.4 }); b.shell.forEach((o) => (o.castShadow = true)); return p; };
  // Sky light enters only through the window, so it fades into the room.
  const skyPass = () => accumulate(scene, v.cam, v.w, v.h, n(260), (i) => { const d = dome(i, 1, 40); return [{ dir: V(-0.55 - d.y * 0.6, 0.05 + (d.x + 1) * 0.36, d.z * 0.8).normalize(), color: [4.2, 4.2, 4.2] }]; }, { r: 620, at, size: 2048, bias: 1.4 });
  // An unlit candle has a wick and no flame.
  b.flame.visible = false;
  const fill = fillPass(), sky = skyPass();
  let glow = null;
  const names = only ?? Object.keys(hours);
  if (names.some((k) => hours[k].glow)) {
    b.flame.visible = true;
    b.flame.material.color.setRGB(9, 5.2, 1.9);
    const l = new T.PointLight(new T.Color(1, 0.56, 0.24), 5200, 0, 1.75); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.normalBias = 0.3; l.shadow.camera.near = 6; scene.add(l);
    glow = accumulate(scene, v.cam, v.w, v.h, n(90), (i) => { l.position.copy(b.candle).add(dome(i, 1).multiply(V(3, 5, 3))); return [{ dir: V(0, 1, 0), color: [0, 0, 0] }]; }, { r: 620, at, size: 64 });
    scene.remove(l); b.flame.visible = false;
  }
  for (const name of names) {
    const o = hours[name], aim = phases[name], el = (aim.el * Math.PI) / 180, az = (aim.az * Math.PI) / 180, dir = V(-Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    const sun = accumulate(scene, v.cam, v.w, v.h, n(150), (i) => [{ dir: cone(dir, 0.013, i), color: [1, 1, 1] }], { r: 620, at, size: 4096, bias: 1 });
    b.view.material.map?.dispose(); b.view.material.map = landscape(o, name); b.view.material.color.set("#fff"); b.view.material.needsUpdate = true;
    const out2 = accumulate(scene, v.cam, v.w, v.h, 48, () => [{ dir: V(0, 1, 0), color: [0, 0, 0] }], { r: 620, at, size: 64 });
    b.view.material.color.set("#000");
    const lit = [[fill, o.fill.map((c) => c * 2.1)], [sky, o.sky.map((c) => c * 1.5)], [sun, o.sun.map((c) => c * 1.05)], [out2, name === "night" ? [1, 1, 1] : [1.25, 1.25, 1.25]]];
    if (o.glow) lit.push([glow, [o.glow, o.glow, o.glow]]);
    out[name] = await develop(lit, v.w, v.h, { quality: 0.84, soft: 0.05, exposure: o.glow ? 1.08 : 1.3 });
  }
  return out;
}
