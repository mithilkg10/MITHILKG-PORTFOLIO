import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { Dots, HOT, ICE, WHITE, clamp, mix, random, span, v, type Model } from "./kit";

type P = [number, number];
const NIGHT = new THREE.Color("#030a10");
const GOLD = new THREE.Color("#ffb347");
const HONEY = new THREE.Color("#ffca7a");
const BLUE = new THREE.Color("#2b8fb0");

/**
 * The right half of the face, drawn once and mirrored. Every list is a contour in face units:
 * x grows away from the nose, y grows upwards, and 0,0 sits between the eyes.
 */
const contours: { pts: P[]; w: number; k: number; tone?: "gold" }[] = [
  // Nose pad, nostril, lip line.
  { pts: [[0, -0.47], [0.13, -0.44], [0.28, -0.42], [0.4, -0.46], [0.42, -0.54], [0.33, -0.64], [0.19, -0.75], [0, -0.82]], w: 2, k: 1.05, tone: "gold" },
  { pts: [[0.39, -0.53], [0.3, -0.52], [0.21, -0.57], [0.17, -0.66]], w: 2, k: 1, tone: "gold" },
  { pts: [[0, -0.47], [0, -0.64], [0, -0.82], [0, -0.98]], w: 1.4, k: 0.8, tone: "gold" },
  { pts: [[0, -0.98], [0.09, -1.06], [0.23, -1.13], [0.39, -1.15], [0.54, -1.12], [0.65, -1.03]], w: 2.2, k: 1.1 },
  { pts: [[0, -1.14], [0.14, -1.22], [0.3, -1.25], [0.46, -1.22]], w: 1.3, k: 0.6 },
  // Muzzle and chin.
  { pts: [[0.42, -0.47], [0.55, -0.52], [0.66, -0.64], [0.7, -0.77], [0.7, -0.92], [0.65, -1.03]], w: 1.3, k: 0.5 },
  { pts: [[0.5, -1.2], [0.46, -1.31], [0.34, -1.41], [0.17, -1.47], [0, -1.49]], w: 1.4, k: 0.65 },
  // Bridge of the nose, running up into the brow.
  { pts: [[0.32, -0.42], [0.29, -0.26], [0.25, -0.1], [0.21, 0.04]], w: 1.8, k: 0.8 },
  { pts: [[0.15, 0.14], [0.17, 0.32], [0.23, 0.5], [0.33, 0.66]], w: 1.4, k: 0.65 },
  // Eye, with the dark line that runs down from its inner corner.
  { pts: [[0.24, -0.06], [0.31, 0.06], [0.41, 0.14], [0.53, 0.18], [0.64, 0.17], [0.73, 0.12]], w: 2.6, k: 1.15 },
  { pts: [[0.24, -0.06], [0.34, -0.03], [0.46, -0.02], [0.59, 0.03], [0.73, 0.12]], w: 1.9, k: 1 },
  { pts: [[0.24, -0.06], [0.25, -0.17], [0.32, -0.29]], w: 1.8, k: 0.85 },
  { pts: [[0.32, -0.12], [0.45, -0.13], [0.6, -0.08], [0.74, 0.01]], w: 1.2, k: 0.5 },
  // Brow, low and heavy over the inner corner.
  { pts: [[0.15, 0.14], [0.24, 0.17], [0.37, 0.27], [0.53, 0.33], [0.69, 0.31], [0.83, 0.22]], w: 2.3, k: 1.1 },
  { pts: [[0.23, 0.5], [0.4, 0.49], [0.58, 0.52], [0.76, 0.46]], w: 1.2, k: 0.5 },
  // Cheek planes.
  { pts: [[0.83, 0.22], [0.83, 0], [0.8, -0.24], [0.78, -0.5], [0.7, -0.77]], w: 1.3, k: 0.55 },
  { pts: [[0.32, -0.29], [0.46, -0.37], [0.62, -0.44], [0.78, -0.5]], w: 1.2, k: 0.45 },
  // Forehead marks.
  { pts: [[0, 1.02], [0, 0.8], [0, 0.6], [0, 0.36]], w: 1.2, k: 0.45 },
  { pts: [[0.13, 0.98], [0.1, 0.78], [0.08, 0.6], [0.1, 0.42]], w: 1.2, k: 0.5 },
  { pts: [[0.33, 0.93], [0.33, 0.8], [0.33, 0.66]], w: 1.2, k: 0.4 },
  // Outline of the face, where the mane begins.
  { pts: [[0, 1.06], [0.22, 1.05], [0.44, 0.98], [0.64, 0.84], [0.81, 0.64], [0.94, 0.4], [1, 0.12], [1, -0.16], [0.97, -0.44], [0.91, -0.7], [0.82, -0.97], [0.69, -1.23], [0.5, -1.46], [0.27, -1.6], [0, -1.66]], w: 1.2, k: 0.22 },
];

/** Points inside the planes, so that the web between the contours is even. */
const fill: P[] = [[0, 0.14], [0, -0.06], [0, -0.26], [0.1, 0.02], [0.12, -0.16], [0.15, -0.31], [0.08, 0.24], [0.5, 0.76], [0.48, 0.62], [0.62, 0.7], [0.68, -0.12], [0.55, -0.24], [0.42, -0.24], [0.68, -0.32], [0.92, -0.06], [0.91, 0.18], [0.89, -0.32], [0.86, -0.56], [0.78, -0.8], [0.73, -1.02], [0.6, -1.24], [0.4, -1.5], [0.5, -0.68], [0.38, -0.78], [0.53, -0.84], [0.22, -0.9], [0.34, -0.97], [0.1, -0.94], [0.47, -0.96], [0.1, -1.34], [0.28, -1.3], [0.12, -1.57], [0.36, 0.38], [0.7, 0.58], [0.54, 0.42], [0.1, -0.6], [0.09, -0.72], [0.27, -0.46]];

const bump = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
/** How far each part of the face stands forward: a domed skull, a long bridge, a heavy muzzle and sunken eyes. */
function depth(x: number, y: number) {
  const a = Math.abs(x);
  return 0.62 * Math.max(0, 1 - (a / 1.25) ** 2 - (y / 2) ** 2)
    + 0.44 * bump(a, y, 0, -0.76, 0.52, 0.38) + 0.38 * bump(a, y, 0, -0.28, 0.27, 0.42) + 0.12 * bump(a, y, 0.27, -0.88, 0.2, 0.2)
    + 0.16 * bump(a, y, 0.52, 0.31, 0.3, 0.13) - 0.18 * bump(a, y, 0.49, 0.03, 0.2, 0.11) + 0.1 * bump(a, y, 0, -1.34, 0.3, 0.2) - 0.1 * bump(a, y, 0, 0.7, 0.12, 0.3);
}

/** Delaunay triangulation by insertion. A few hundred points take a few milliseconds. */
function triangulate(p: P[]) {
  const far: P[] = [[-50, -40], [50, -40], [0, 60]], all = [...p, ...far], n = p.length;
  const circle = (a: number, b: number, c: number) => {
    const [ax, ay] = all[a], [bx, by] = all[b], [cx, cy] = all[c];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), A = ax * ax + ay * ay, B = bx * bx + by * by, C = cx * cx + cy * cy;
    const x = (A * (by - cy) + B * (cy - ay) + C * (ay - by)) / d, y = (A * (cx - bx) + B * (ax - cx) + C * (bx - ax)) / d;
    return { t: [a, b, c] as [number, number, number], x, y, r: (ax - x) ** 2 + (ay - y) ** 2 };
  };
  let tris = [circle(n, n + 1, n + 2)];
  for (let i = 0; i < n; i++) {
    const rim = new Map<string, [number, number]>(), [x, y] = p[i];
    tris = tris.filter((t) => {
      if ((x - t.x) ** 2 + (y - t.y) ** 2 >= t.r) return true;
      ([[0, 1], [1, 2], [2, 0]] as const).forEach(([a, b]) => {
        const e: [number, number] = [t.t[a], t.t[b]], key = [...e].sort((m, k) => m - k).join();
        if (rim.has(key)) rim.delete(key); else rim.set(key, e);
      });
      return false;
    });
    rim.forEach(([a, b]) => tris.push(circle(a, b, i)));
  }
  return tris.map((t) => t.t).filter((t) => t.every((i) => i < n));
}

const smooth = (pts: THREE.Vector3[], per = 4) => pts.length < 3 ? pts : new THREE.CatmullRomCurve3(pts, false, "centripetal").getPoints((pts.length - 1) * per);

/** Glowing strokes of any width, revealed in the order they were added. */
class Strokes {
  private at: number[] = []; private col: number[] = []; private key: number[] = [];
  add(pts: THREE.Vector3[], color: (u: number) => THREE.Color, k: (u: number) => number, order: number) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const u = i / (pts.length - 1), w = (i + 1) / (pts.length - 1), a = pts[i], b = pts[i + 1];
      this.at.push(a.x, a.y, a.z, b.x, b.y, b.z);
      [u, w].forEach((q) => { const c = color(q), f = k(q); this.col.push(c.r * f, c.g * f, c.b * f); });
      this.key.push(order + u * 0.5);
    }
  }
  build(width: number, opacity = 1) {
    const order = this.key.map((_, i) => i).sort((a, b) => this.key[a] - this.key[b]);
    const pick = (src: number[]) => new Float32Array(order.flatMap((i) => src.slice(i * 6, i * 6 + 6)));
    const g = new LineSegmentsGeometry();
    g.setPositions(pick(this.at));
    g.setColors(pick(this.col));
    const m = new LineSegments2(g, new LineMaterial({ linewidth: width, worldUnits: true, vertexColors: true, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.frustumCulled = false;
    const total = order.length;
    return { mesh: m, show: (u: number) => { g.instanceCount = Math.round(total * clamp(u)); m.visible = u > 0; } };
  }
}

/** A lion's face made of glowing lines and joined dots. It draws itself, then breathes, blinks and looks at the visitor. */
export default function lion(): Model {
  const root = new THREE.Group(), head = new THREE.Group();
  root.add(head);
  const rnd = random(21);
  const on = (x: number, y: number, lift = 0) => v(x, y, depth(x, y) + lift);
  const sides = [1, -1];

  // Face: contours first, then a web of triangles between them.
  const bold = new Strokes(), fine = new Strokes(), web = new Strokes();
  const flat: P[] = [];
  const have = new Set<string>();
  const put = (x: number, y: number) => {
    const key = `${x.toFixed(2)},${y.toFixed(2)}`;
    if (have.has(key)) return;
    have.add(key);
    // A hair of noise keeps the triangulation from meeting perfectly symmetric ties.
    flat.push([x + (rnd() - 0.5) * 1e-4, y + (rnd() - 0.5) * 1e-4]);
  };
  contours.forEach((c) => sides.forEach((s) => {
    if (s < 0 && c.pts.every(([x]) => x === 0)) return;
    c.pts.forEach(([x, y]) => put(x * s, y));
    const line = smooth(c.pts.map(([x, y]) => v(x * s, y, 0))).map((q) => on(q.x, q.y, 0.012));
    const far = Math.hypot(c.pts[0][0], c.pts[0][1] + 0.4);
    (c.w > 1.65 ? bold : fine).add(line, () => (c.tone ? HONEY : ICE), () => c.k, far);
  }));
  fill.forEach(([x, y]) => { put(x, y); if (x) put(-x, y); });
  const tris = triangulate(flat);
  const verts = flat.map(([x, y]) => on(x, y));

  const pos: number[] = [], tint: number[] = [], light = v(-0.45, 0.6, 0.66).normalize(), rimLight = v(0.95, 0.1, 0.2).normalize();
  const seen = new Set<string>();
  tris.forEach(([a, b, c]) => {
    const A = verts[a], B = verts[b], C = verts[c], n = B.clone().sub(A).cross(C.clone().sub(A)).normalize();
    if (n.z < 0) n.negate();
    const shade = 0.02 + 0.17 * Math.max(0, n.dot(light)) ** 2.4, warm = 0.3 * Math.max(0, n.dot(rimLight)) ** 1.6;
    const tone = NIGHT.clone().lerp(BLUE, shade).lerp(GOLD, warm * 0.32);
    [A, B, C].forEach((q) => { pos.push(q.x, q.y, q.z); tint.push(tone.r, tone.g, tone.b); });
    [[a, b], [b, c], [c, a]].forEach(([i, j]) => {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) return;
      seen.add(key);
      web.add([verts[i], verts[j]].map((q) => q.clone().setZ(q.z + 0.006)), () => ICE, () => 0.3, Math.hypot(verts[i].x, verts[i].y + 0.4) + 0.4);
    });
  });
  const skinGeo = new THREE.BufferGeometry();
  skinGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  skinGeo.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));
  const solid = (g: THREE.BufferGeometry) => new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4, transparent: true }));
  const skin = solid(skinGeo);
  head.add(skin);

  // Ears: a cupped fan behind the brow.
  const furPos: number[] = [], furTint: number[] = [];
  const face = (q: THREE.Vector3[], c: THREE.Color[]) => q.forEach((p, i) => { furPos.push(p.x, p.y, p.z); furTint.push(c[i].r, c[i].g, c[i].b); });
  sides.forEach((s) => {
    const mid = v(1.0 * s, 0.93, 0.1);
    const ring = (r: number, z: number, n = 13) => Array.from({ length: n }, (_, i) => {
      const a = mix(-0.62, 2.55, i / (n - 1)), stretch = 1 + 0.1 * Math.cos(a - 0.9);
      return v(mid.x + Math.cos(a) * r * s * stretch, mid.y + Math.sin(a) * r * stretch, z);
    });
    const outer = ring(0.33, 0.1), inner = ring(0.22, 0.08), deep = mid.clone().setZ(0);
    bold.add(smooth(outer, 3), () => ICE, () => 0.8, 1.9);
    fine.add(smooth(inner, 3), () => ICE, () => 0.6, 2);
    outer.forEach((o, i) => {
      fine.add([o, inner[i]], () => ICE, () => 0.35, 2.1);
      if (i % 2 === 0) fine.add([inner[i], inner[i].clone().lerp(deep, 0.72)], (u) => ICE.clone().lerp(GOLD, u), (u) => 0.55 * (1 - u * 0.5), 2.2);
      if (i) {
        face([outer[i - 1], o, inner[i], outer[i - 1], inner[i], inner[i - 1]], Array(6).fill(NIGHT.clone().lerp(BLUE, 0.14)));
        face([inner[i - 1], inner[i], deep], Array(3).fill(NIGHT));
      }
    });
  });

  // Mane: pointed locks in five layers, longest at the back. Each lock hides the ones behind it.
  const nodes: { at: THREE.Vector3; c: THREE.Color; k: number }[] = [];
  const mane = new Strokes(), spine = new Strokes();
  const rimPath = contours[contours.length - 1].pts;
  const rim = new THREE.CatmullRomCurve3(rimPath.map(([x, y]) => v(x, y, 0)));
  const layers = [
    { n: 21, len: 0.5, out: -0.14, z: 0.24, wide: 0.15 },
    { n: 17, len: 0.64, out: 0.04, z: 0.02, wide: 0.19 },
    { n: 18, len: 0.92, out: 0.2, z: -0.16, wide: 0.24 },
    { n: 18, len: 1.2, out: 0.42, z: -0.36, wide: 0.3 },
    { n: 17, len: 1.42, out: 0.68, z: -0.58, wide: 0.36 },
  ];
  layers.forEach((L, li) => {
    for (let i = 0; i < L.n; i++) for (const s of sides) {
      // Neighbouring layers are staggered, and left and right are close to mirror images, never exact.
      const u = clamp((i + (li % 2 ? 0.5 : 0.12)) / L.n + (rnd() - 0.5) * 0.012), base = rim.getPoint(u);
      const out = v(base.x * 0.94, base.y * 0.8 + 0.02, 0).normalize();
      // Hair on top sweeps back, hair at the sides falls and swings outwards, the beard hangs.
      const drop = clamp((0.95 - base.y) / 1.9), dir = out.clone().multiplyScalar(1).add(v(0.16 * Math.sin(drop * 3), mix(0.3, -0.72, drop), 0)).normalize();
      const len = L.len * (0.86 + rnd() * 0.32) * mix(0.72, 1.12, Math.sin(clamp(u * 1.05) * 2.4)) * (u > 0.86 ? 1.05 : 1);
      const curl = (0.1 + rnd() * 0.2) * (base.y > 0.3 ? 1 : -1) * (i % 3 === 0 ? -0.5 : 1);
      const side = v(-dir.y, dir.x, 0);
      const start = base.clone().addScaledVector(out, L.out - 0.07 - (li === 0 ? (i % 2 ? 0.2 : 0.06) * clamp(base.y * 1.3) : 0));
      const along = (q: number) => start.clone().addScaledVector(dir, len * q).addScaledVector(side, curl * len * q * q).add(v(0, -0.12 * len * q * q, L.z + (li === 0 ? 0.34 * clamp(base.y * 1.4) * (1 - q * 0.4) : 0) + 0.16 * Math.sin(q * 2.6) - 0.3 * q * q + (i % 2) * 0.03));
      const width = L.wide * (0.85 + rnd() * 0.35);
      const N = 7, body = (q: number) => width * Math.sin(Math.PI * Math.min(1, 0.32 + q * 0.68)) ** 0.85 * (1 - q ** 4 * 0.2);
      const flip = (p: THREE.Vector3) => v(p.x * s, p.y, p.z);
      const strand = (off: number) => Array.from({ length: N + 1 }, (_, j) => { const q = j / N, p = along(q); return flip(p.addScaledVector(side, off * body(q)).setZ(p.z + 0.05 * (1 - Math.abs(off) * 2))); });
      const [l, m, r] = [strand(-0.5), strand(0), strand(0.5)];
      const near = 1 - li * 0.17, order = 2.2 + li * 0.75 + u * 0.7;
      // Blue at the roots burning to gold at the tips.
      const color = (q: number) => ICE.clone().lerp(GOLD, clamp(q * 1.25 - 0.12 + li * 0.08));
      mane.add(smooth(l, 2), color, (q) => near * mix(0.35, 0.8, q), order);
      mane.add(smooth(r, 2), color, (q) => near * mix(0.35, 0.8, q), order);
      spine.add(smooth(m, 2), color, (q) => near * mix(0.55, 1.15, q), order + 0.05);
      for (let j = 1; j < N; j++) {
        web.add([l[j], m[j]], () => color(j / N), () => near * 0.2, order + 0.3);
        web.add([m[j], r[j + 1]], () => color(j / N), () => near * 0.2, order + 0.3);
      }
      for (let j = 0; j < N; j++) {
        const back = 0.03;
        const c0 = NIGHT.clone().lerp(BLUE, 0.12 * near).lerp(GOLD, 0.07 * near * (j / N)), c1 = NIGHT.clone().lerp(BLUE, 0.03);
        const z = (p: THREE.Vector3) => p.clone().setZ(p.z - back);
        face([z(l[j]), z(l[j + 1]), z(m[j]), z(m[j]), z(l[j + 1]), z(m[j + 1])], Array(6).fill(c0));
        face([z(m[j]), z(m[j + 1]), z(r[j]), z(r[j]), z(m[j + 1]), z(r[j + 1])], Array(6).fill(c1));
      }
      [2, 4, 7].forEach((j) => nodes.push({ at: m[j], c: color(j / N), k: near * (j === 7 ? 1.5 : 0.8) }));
    }
  });
  const furGeo = new THREE.BufferGeometry();
  furGeo.setAttribute("position", new THREE.Float32BufferAttribute(furPos, 3));
  furGeo.setAttribute("color", new THREE.Float32BufferAttribute(furTint, 3));
  const fur = solid(furGeo);
  head.add(fur);

  // Whiskers.
  sides.forEach((s) => [[0.5, -0.7, 0.26], [0.54, -0.8, 0.02], [0.5, -0.9, -0.2]].forEach(([x, y, up], i) => {
    const a = on(x * s, y, 0.02), b = v((1.36 + i * 0.03) * s, y + up, 0.62), c = v((1.82 - i * 0.05) * s, y + up * 1.4 - 0.12, 0.42);
    fine.add(smooth([a, b, c], 8), () => WHITE, (u) => 0.5 * (1 - u), 2.4);
  }));

  // Eyes.
  const eyes = sides.map((s) => {
    const g = new THREE.Group();
    g.position.copy(on(0.49 * s, 0.062, 0.1));
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.096, 40), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true }));
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.049, 0.056, 40), new THREE.MeshBasicMaterial({ color: 0xffcf7a }));
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.047, 32), new THREE.MeshBasicMaterial({ color: 0x050200 }));
    const spark = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), new THREE.MeshBasicMaterial({ color: WHITE }));
    inner.position.z = 0.004; pupil.position.z = 0.006; spark.position.set(-0.03, 0.035, 0.01);
    g.add(iris, inner, pupil, spark);
    head.add(g);
    return g;
  });

  skin.renderOrder = fur.renderOrder = -1;
  const parts = [web.build(0.0055), fine.build(0.009), bold.build(0.0145), mane.build(0.0075), spine.build(0.0115)];
  parts.forEach((x) => head.add(x.mesh));

  // Dots where the lines meet, sparks that run along the hair, and loose stars that link to the mane.
  const joints = new Dots(verts.length + nodes.length, 0.034);
  const tips = nodes.filter((_, i) => i % 3 === 2);
  const runs = Array.from({ length: 70 }, () => ({ i: Math.floor(rnd() * tips.length), o: rnd(), s: 0.12 + rnd() * 0.16 }));
  const sparks = new Dots(runs.length, 0.07);
  const stars = Array.from({ length: 46 }, () => { const a = rnd() * Math.PI * 2, r = 2.75 + rnd() * 1.3; return v(Math.cos(a) * r * 1.02, -0.35 + Math.sin(a) * r * 0.95, -0.7 + rnd() * 0.5); });
  const sky = new Dots(stars.length, 0.06), ties = new Strokes();
  stars.forEach((p) => tips.map((q) => ({ q, d: q.at.distanceTo(p) })).sort((a, b) => a.d - b.d).slice(0, 2).forEach(({ q, d }) => { if (d < 1.15) ties.add([q.at, p], (u) => q.c.clone().lerp(ICE, u), (u) => 0.32 * (1 - u * 0.6), 6); }));
  const tie = ties.build(0.006);
  head.add(joints.points, sparks.points, sky.points, tie.mesh);
  const all = [...verts.map((at) => ({ at: at.clone().setZ(at.z + 0.012), c: ICE, k: 0.55 })), ...nodes];
  const from = all.map((q) => q.at.clone().add(v((rnd() - 0.5) * 7, (rnd() - 0.5) * 5, (rnd() - 0.5) * 5)));
  const q = v(0, 0, 0);

  return {
    root, labels: [],
    view: { dist: 10.4, y: -0.22, tilt: 0.02, yaw: -0.2, aspect: 0.98, sway: 0.13 },
    tick({ t, step, p, look }) {
      // Step 0 draws the lion once: loose dots gather, then the lines run between them.
      const d = step > 0 ? 1 : p, gather = span(d, 0, 0.42), ink = span(d, 0.22, 1);
      all.forEach((n, i) => {
        q.copy(from[i]).lerp(n.at, gather);
        joints.set(i, q, n.c, n.k * (0.75 + 0.25 * Math.sin(t * 1.7 + i * 1.3)) * (0.4 + 0.6 * gather));
      });
      joints.done();
      parts.forEach((x) => x.show(ink));
      tie.show(span(d, 0.8, 1));
      (skin.material as THREE.Material).opacity = (fur.material as THREE.Material).opacity = span(d, 0.45, 0.85);
      skin.visible = fur.visible = d > 0.45;
      runs.forEach((r, i) => {
        const u = (r.o + t * r.s) % 1, n = tips[r.i], j = nodes.indexOf(n);
        const a = nodes[j - 2].at, b = nodes[j - 1].at;
        if (u < 0.5) q.copy(a).lerp(b, u * 2); else q.copy(b).lerp(n.at, u * 2 - 1);
        sparks.set(i, q, u > 0.4 ? HOT : ICE, 1.6 * Math.sin(u * Math.PI) * span(d, 0.85, 1));
      });
      sparks.done();
      stars.forEach((s, i) => sky.set(i, s, i % 3 ? ICE : GOLD, (0.5 + 0.4 * Math.sin(t + i)) * gather));
      sky.done();
      // It breathes, blinks every few seconds and turns its head towards the pointer.
      const blink = t > 1 ? Math.max(0, 1 - Math.abs(((t + 1.2) % 5.4) - 0.12) / 0.1) : 0, open = span(d, 0.72, 0.92);
      eyes.forEach((e) => {
        e.visible = open > 0;
        e.scale.set(1, Math.max(0.03, open * (1 - blink)), 1);
        e.children[2].position.x = e.children[1].position.x = look.x * 0.018;
        (e.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.color.copy(GOLD).multiplyScalar(0.62 + 0.1 * Math.sin(t * 1.3));
      });
      head.rotation.set(-look.y * 0.12 + Math.sin(t * 0.7) * 0.012, look.x * 0.26, 0);
      head.scale.setScalar(1 + 0.008 * Math.sin(t * 1.1));
    },
  };
}
