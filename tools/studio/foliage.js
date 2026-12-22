// Leaves and bark: veined, translucent blades and trunks with real relief.
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { noise, fbm, texture } from "./core.js";
import { V, col, mat, mesh, scatter } from "./models.js";
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), bell = (x, w) => Math.exp(-((x / w) ** 2));

// Each pattern returns [vein 0…1, relief 0…1] for u across and v along the leaf.
const patterns = {
  pinnate: (u, v) => {
    const f = Math.abs(u - 0.5) * 2, q = v * 9.5 - f * 2 + (u < 0.5 ? 0 : 0.42) + (noise(u * 8, v * 8, 8) - 0.5) * 0.22, d = Math.abs(q - Math.round(q));
    const net = 1 - Math.abs(2 * noise(u * 34, v * 60, 256) - 1), vein = Math.max(bell(f, 0.06 * (1.15 - v)), bell(d, 0.055) * 0.62 * (1 - f * 0.6), net > 0.93 ? 0.16 : 0);
    return [vein, 0.35 + Math.sin(Math.PI * Math.min(0.5, d)) * 0.5 - vein * 0.35 + net * 0.05];
  },
  parallel: (u, v) => { const l = noise(u * 44, v * 1.6 + 3, 256), f = Math.abs(u - 0.5) * 2; return [Math.max(bell(f, 0.08) * 0.8, clamp(l - 0.62) * 1.1), 0.3 + l * 0.5]; },
  fan: (u, v) => { const l = noise(u * 74, v * 1.1, 256); return [clamp(l - 0.55) * 1.2, l * 0.7]; },
  flesh: (u, v) => { const n = fbm(u * 6, v * 16, 4, 64), s = noise(u * 50, v * 110, 256); return [s > 0.83 ? 0.3 : 0, n * 0.6]; },
  petal: (u, v) => { const l = noise(u * 36, v * 1.4, 256); return [clamp(l - 0.5) * 0.5, l * 0.6]; },
};
const made = {};
function skin(kind) {
  return (made[kind] ??= {
    map: texture(384, 768, (u, v) => {
      const [vein] = patterns[kind](u, v), quiet = kind === "petal" ? 0.3 : 1, n = (fbm(u * 5, v * 9, 5, 64) - 0.48) * 0.42 * quiet, fine = (noise(u * 120, v * 240, 256) - 0.5) * 0.07 * quiet;
      const k = 0.78 + n + fine, warm = clamp(fbm(u * 3 + 7, v * 5 + 3, 4, 64) - 0.52) * 0.5 * quiet;
      return [k + vein * 0.24 + warm, k + vein * 0.2 + warm * 0.5, k * 0.96 + vein * 0.17];
    }),
    bumpMap: texture(384, 768, (u, v) => patterns[kind](u, v)[1], false),
  });
}
/** Light falls through the blade: the far side glows in `glow`. */
export function leafMat({ vein = "pinnate", trans = 0.6, glow = [1.25, 1.2, 0.4], pale = 0.28, bump = 1.3, over, ...o } = {}) {
  const m = mat({ vertexColors: true, roughness: 0.46, bumpScale: bump, ...skin(vein), ...o });
  m.color.setScalar(1.2);
  m.userData.shared = true;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { trans: { value: trans }, pale: { value: pale }, glow: { value: new T.Vector3(...glow) } });
    // Shadows are looked up a little nearer to the light, so a leaf never hides its own back.
    s.vertexShader = s.vertexShader.replace("#include <shadowmap_vertex>", T.ShaderChunk.shadowmap_vertex.replace(
      "shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias",
      "-normalize( vec3( directionalShadowMatrix[ i ][0][2], directionalShadowMatrix[ i ][1][2], directionalShadowMatrix[ i ][2][2] ) ) * directionalLightShadows[ i ].shadowNormalBias"));
    s.fragmentShader = "uniform float trans;uniform float pale;uniform vec3 glow;\n" + s.fragmentShader
      .replace("#include <lights_physical_pars_fragment>", T.ShaderChunk.lights_physical_pars_fragment.replace(
        "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",
        "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );\n reflectedLight.directDiffuse += saturate( - dot( geometryNormal, directLight.direction ) ) * directLight.color * trans * glow * BRDF_Lambert( material.diffuseColor );"))
      .replace("#include <color_fragment>", "#include <color_fragment>\n " + (over ? `if ( gl_FrontFacing ) diffuseColor.rgb = mix( diffuseColor.rgb, vec3( ${over.r.toFixed(4)}, ${over.g.toFixed(4)}, ${over.b.toFixed(4)} ), .72 );` : "") + "if ( ! gl_FrontFacing ) { float g = dot( diffuseColor.rgb, vec3( .3, .59, .11 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( g ) * vec3( 1.2, 1.3, 1.05 ), pale ); }");
  };
  m.customProgramCacheKey = () => "leaf" + (over?.getHexString() ?? "");
  return m;
}
/** A blade of length 1 along +y, face to +z, bent backwards by `curl` radians without stretching. */
export function blade({ w = 0.25, shape = (t) => Math.sin(Math.PI * t ** 0.8) ** 0.9, curl = 0.5, fold = 0.25, wave = 0, waves = 4, twist = 0, serr = 0, teeth = 12, thick = 0, stalk = 0, n = 12, m = 4, tint } = {}) {
  const P = [], C = [], U = [], I = [];
  for (const back of thick ? [0, 1] : [0]) {
    const base = P.length / 3;
    for (let i = 0; i <= n; i++) {
      const t = i / n, c = curl * t, y = Math.abs(curl) < 1e-3 ? t : Math.sin(c) / curl, z = Math.abs(curl) < 1e-3 ? 0 : -(1 - Math.cos(c)) / curl;
      const s = stalk && t < stalk ? 0.03 : clamp(shape(stalk ? (t - stalk) / (1 - stalk) : t), 0.004, 9), hw = s * w * (1 - serr * ((t * teeth) % 1)), tw = twist * t;
      for (let j = -m; j <= m; j++) {
        const f = j / m, x = f * hw, d = Math.abs(f) ** 1.3 * fold * hw + wave * Math.sin(t * waves * TAU + (f > 0 ? 1.7 : 0)) * f * f * hw - back * thick * hw * (1 - f * f);
        const X = x * Math.cos(tw) - d * Math.sin(tw), D = x * Math.sin(tw) + d * Math.cos(tw);
        P.push(X, y + D * Math.sin(c), z + D * Math.cos(c));
        const q = tint ? tint(t, Math.abs(f)) : 0.95 + t * 0.07;
        C.push(...(q.length ? q : [q, q, q])); U.push((f + 1) / 2, t);
      }
    }
    const k = 2 * m + 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < k - 1; j++) { const a = base + i * k + j; back ? I.push(a, a + k, a + 1, a + 1, a + k, a + k + 1) : I.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("color", new T.Float32BufferAttribute(C, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
  g.setIndex(I); g.computeVertexNormals();
  return g;
}
/** The same leaf grown a few times: no two neighbours bend alike. */
export const family = (o, r, n = 5, loose = 1) => Array.from({ length: n }, () => blade({ ...o, curl: (o.curl ?? 0.5) * (1 + (r() - 0.5) * 0.9 * loose), fold: (o.fold ?? 0.25) * (0.6 + r() * 0.9), wave: (o.wave ?? 0) * (0.5 + r()), twist: (r() - 0.5) * 0.7 * loose + (o.twist ?? 0) }));
export function strew(geos, material, items) {
  const g = new T.Group(), sets = geos.map(() => []);
  items.forEach((it, i) => sets[(Math.imul(i + 7, 2654435761) >>> 9) % geos.length].push(it));
  sets.forEach((s, i) => s.length && g.add(scatter(geos[i], material, s)));
  return g;
}
/** Foliage colour with natural spread; now and then a leaf turns yellow. */
export const tone = (hex, r, l = 0, old = 0.02) => (r() < old ? col(hex, 0.1, 0.05, -0.07) : col(hex, l + (r() - 0.5) * 0.09, (r() - 0.5) * 0.1, (r() - 0.5) * 0.028));

const barks = {
  // [height 0…1] from a: along, b: around. All tile around the stem.
  fissure: (a, b) => { const w = fbm(a * 5, b * 8, 3, 8) * 0.9, n = noise(a * 7 + w, b * 26 + w * 2, 26), m = noise(a * 19, b * 52, 52); return clamp((1 - Math.abs(2 * n - 1)) * -0.9 + 1 + (m - 0.5) * 0.4 - 0.1); },
  plate: (a, b) => { const w = fbm(a * 9, b * 12, 3, 12), x = noise(a * 34 + w * 3, b * 12 + w * 2, 12), y = noise(a * 9 + w * 2, b * 24 + w, 24); return clamp(Math.min(Math.abs(2 * x - 1), Math.abs(2 * y - 1)) * 3.2) * 0.75 + fbm(a * 30, b * 40, 3, 40) * 0.25; },
  smooth: (a, b) => 0.55 + (fbm(a * 12, b * 6, 5, 6) - 0.5) * 0.6 - (noise(a * 70, b * 12, 12) > 0.8 ? 0.25 : 0),
  ring: (a, b) => { const q = a * 22 + noise(a * 3, b * 5, 5) * 0.35, f = q - Math.floor(q); return clamp((f < 0.14 ? f * 3 : 0.75 - f * 0.25) + (fbm(a * 40, b * 30, 3, 30) - 0.5) * 0.45); },
  fibre: (a, b) => { const n = noise(a * 5 + noise(b * 9, a * 3, 9), b * 46, 46); return clamp(n * 0.75 + noise(a * 60, b * 90, 90) * 0.2 + (noise(a * 22, b * 9, 9) - 0.5) * 0.3); },
};
export function barkMat(hex, kind = "fissure", { moss = 0.5, lichen = 0.5 } = {}) {
  const f = barks[kind], q = new T.Color(hex).convertLinearToSRGB(), c = [q.r, q.g, q.b];
  const map = texture(512, 512, (a, b) => {
    const h = f(a, b), k = 0.36 + h * 0.76 + (noise(a * 200, b * 200, 200) - 0.5) * 0.14, hue = (fbm(a * 4 + 9, b * 4, 4, 4) - 0.48) * 0.3;
    const li = lichen * clamp((fbm(a * 11 + 5, b * 7, 5, 7) - 0.58) * 7) * h, mo = moss * clamp(1.1 - a * 4) * clamp((fbm(a * 14, b * 9, 4, 9) - 0.4) * 5);
    return c.map((x, i) => (x * k * (1 + [hue, 0, -hue][i]) * (1 - li * 0.6) + [0.66, 0.7, 0.6][i] * li * 0.6) * (1 - mo * 0.6) + [0.3, 0.38, 0.14][i] * mo * 0.6 * (0.5 + h * 0.6));
  });
  const m = mat({ map, bumpMap: texture(512, 512, (a, b) => f(a, b) * 0.8 + noise(a * 160, b * 160, 160) * 0.1, false), bumpScale: 3.2, roughness: 0.93 });
  m.userData.height = f;
  return m;
}
/** Trunk with bark cut into the geometry. radius(t) from foot to top, roots: strength of the buttresses. */
export function trunk(points, radius, m, { relief = 0.07, roots = 0.35, spread = 9, lobes = 5, seg = 170, sides = 84 } = {}) {
  const c = new T.CatmullRomCurve3(points), g = new T.TubeGeometry(c, seg, 1, sides, false), p = g.attributes.position, q = V(), e = V(), h = m.userData.height ?? (() => 0.5);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg; c.getPointAt(t, e);
    for (let j = 0; j <= sides; j++) {
      const b = (j % sides) / sides, k = i * (sides + 1) + j, flare = Math.exp(-t * spread * 2.4) * roots * (0.8 + 0.9 * Math.cos(b * TAU * lobes + noise(b * 4, 2, 4) * 4));
      q.fromBufferAttribute(p, k).sub(e).multiplyScalar(radius(t) * (1 + (h(t, b) - 0.5) * relief * 2 + (noise(t * 5, b * 4, 4) - 0.5) * 0.09 + Math.max(0, flare))).add(e);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  g.computeVertexNormals();
  return mesh(g, m);
}
/** Collects many small branches into a single mesh. */
export class Twigs {
  parts = [];
  add(points, r0, r1, sides = 7, seg = 10) {
    const c = new T.CatmullRomCurve3(points), g = new T.TubeGeometry(c, seg, 1, sides, false), p = g.attributes.position, q = V(), e = V();
    for (let i = 0; i <= seg; i++) {
      const t = i / seg; c.getPointAt(t, e);
      for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j; q.fromBufferAttribute(p, k).sub(e).multiplyScalar((r0 + (r1 - r0) * t) * (0.92 + noise(i * 1.7 + r0 * 9, (j % sides) * 1.3) * 0.18)).add(e); p.setXYZ(k, q.x, q.y, q.z); }
    }
    g.computeVertexNormals(); this.parts.push(g); return c;
  }
  into(g, m) { if (this.parts.length) g.add(mesh(mergeGeometries(this.parts), m)); this.parts.forEach((q) => q.dispose()); }
}
