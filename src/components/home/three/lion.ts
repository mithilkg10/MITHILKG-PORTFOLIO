import * as THREE from "three";
import { Dots, HOT, ICE, WHITE, clamp, mix, random, span, v, type Model } from "./kit";
import { Strokes, inside, smooth, triangulate, type P } from "./strokes";

const NIGHT = new THREE.Color("#030a10");
const GOLD = new THREE.Color("#ffb347");
const HONEY = new THREE.Color("#ffca7a");
const BLUE = new THREE.Color("#2b8fb0");

/** The lion seen from its right side. x grows towards the nose, y grows upwards, and the neck leaves to the left. */
const profile: P[] = [[0.1, 1.08], [0.3, 0.98], [0.48, 0.82], [0.62, 0.66], [0.84, 0.52], [1.12, 0.36], [1.38, 0.18], [1.56, 0.05], [1.68, -0.08], [1.7, -0.2], [1.62, -0.33], [1.57, -0.4], [1.63, -0.52], [1.6, -0.68], [1.5, -0.76]];
const chin: P[] = [[1.5, -0.76], [1.49, -0.88], [1.42, -1.02], [1.24, -1.1], [1.02, -1.08], [0.78, -1.04]];
const hairline: P[] = [[0.1, 1.08], [-0.14, 0.98], [-0.32, 0.72], [-0.34, 0.36], [-0.28, 0], [-0.17, -0.4], [0.05, -0.76], [0.38, -0.98], [0.78, -1.04]];
const face: P[] = [...profile, ...chin.slice(1), ...[...hairline].reverse().slice(1, -1)];
const contours: { pts: P[]; w: number; k: number; gold?: boolean }[] = [
  { pts: profile, w: 2.2, k: 1.1 },
  { pts: chin, w: 2, k: 0.95 },
  // Nose pad, nostril and the line down to the lip.
  { pts: [[1.38, 0.18], [1.4, 0.04], [1.45, -0.1], [1.5, -0.22], [1.57, -0.4]], w: 2, k: 1.05, gold: true },
  { pts: [[1.66, -0.2], [1.6, -0.14], [1.53, -0.16], [1.52, -0.24], [1.58, -0.27]], w: 2, k: 1.1, gold: true },
  { pts: [[1.38, 0.18], [1.56, 0.05], [1.68, -0.08], [1.7, -0.2], [1.62, -0.33]], w: 2.4, k: 1.1, gold: true },
  // The mouth, closed and level, turning down at the corner.
  { pts: [[1.5, -0.76], [1.32, -0.74], [1.12, -0.69], [0.94, -0.69], [0.8, -0.78]], w: 2.4, k: 1.15 },
  { pts: [[1.44, -0.86], [1.26, -0.86], [1.06, -0.84], [0.9, -0.88]], w: 1.2, k: 0.5 },
  // Muzzle and whisker bed.
  { pts: [[1.36, 0.02], [1.2, -0.1], [1.04, -0.28], [0.95, -0.5], [0.94, -0.69]], w: 1.4, k: 0.6 },
  { pts: [[1.42, -0.3], [1.28, -0.34], [1.14, -0.42]], w: 1.1, k: 0.4 },
  { pts: [[1.44, -0.44], [1.3, -0.48], [1.14, -0.56]], w: 1.1, k: 0.4 },
  // Eye: a heavy upper lid, and the dark line that runs from its corner down the nose.
  { pts: [[0.8, 0.22], [0.75, 0.32], [0.65, 0.4], [0.53, 0.42], [0.4, 0.36]], w: 2.6, k: 1.25 },
  { pts: [[0.8, 0.22], [0.69, 0.23], [0.56, 0.25], [0.4, 0.36]], w: 2, k: 1.05 },
  { pts: [[0.8, 0.22], [0.88, 0.1], [0.94, -0.04]], w: 1.8, k: 0.85 },
  { pts: [[0.4, 0.36], [0.28, 0.35], [0.18, 0.28]], w: 1.5, k: 0.7 },
  // Brow, cheekbone and jaw.
  { pts: [[0.9, 0.36], [0.76, 0.48], [0.58, 0.55], [0.4, 0.52], [0.24, 0.42]], w: 2.2, k: 1.05 },
  { pts: [[0.48, 0.82], [0.32, 0.74], [0.16, 0.6], [0.08, 0.44]], w: 1.2, k: 0.5 },
  { pts: [[0.82, 0.06], [0.62, 0.04], [0.4, 0.06], [0.16, 0.02], [0, -0.1]], w: 1.4, k: 0.6 },
  { pts: [[0.8, -0.78], [0.6, -0.72], [0.42, -0.56], [0.3, -0.34], [0.26, -0.12]], w: 1.4, k: 0.6 },
  { pts: [[1.12, 0.36], [1.08, 0.2], [1, 0.02], [0.9, -0.2], [0.82, -0.44]], w: 1.2, k: 0.45 },
  { pts: hairline, w: 1.2, k: 0.2 },
];
/** Points inside the planes, so that the web between the contours is even. */
const fill: P[] = [[0.02, 0.84], [0.2, 0.86], [-0.12, 0.7], [0, 0.56], [-0.16, 0.44], [0.02, 0.26], [-0.14, 0.18], [0.3, 0.2], [0.52, 0.14], [0.68, 0.14], [0.16, -0.24], [-0.06, -0.3], [0.08, -0.5], [0.24, -0.62], [0.46, -0.84], [0.62, -0.92], [0.46, -0.12], [0.62, -0.1], [0.5, -0.34], [0.68, -0.28], [0.62, -0.52], [0.78, -0.6], [0.76, -0.14], [0.96, 0.26], [1.22, 0.2], [1.16, 0.06], [1.28, -0.2], [1.08, -0.14], [1.02, -0.58], [1.24, -0.62], [1.42, -0.6], [1.52, -0.56], [1.2, -0.96], [1.36, -0.94], [1, -0.96], [0.6, 0.72], [0.74, 0.58], [0.34, 0.6], [0.38, 0.9], [1.44, -0.04], [1.58, -0.04]];

const bump = (x: number, y: number, cx: number, cy: number, rx: number, ry: number) => Math.exp(-(((x - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
/** How far each part stands towards the viewer: a round cheek, a full muzzle, a heavy brow over a sunken eye. */
const depth = (x: number, y: number) => 0.3 * bump(x, y, 0.2, -0.1, 0.75, 0.9) + 0.26 * bump(x, y, 1.22, -0.5, 0.34, 0.3) + 0.14 * bump(x, y, 0.55, 0.56, 0.36, 0.12) - 0.16 * bump(x, y, 0.62, 0.3, 0.2, 0.12) + 0.14 * bump(x, y, 0.2, -0.05, 0.35, 0.16);

/**
 * A lion in profile, made of glowing lines and joined dots. Its neck comes out of the side of the screen
 * and it looks across the page. It draws itself once, then breathes, blinks and lets light run through its mane.
 */
export default function lion(): Model {
  const root = new THREE.Group(), head = new THREE.Group();
  root.add(head);
  const rnd = random(21);
  const on = (x: number, y: number, lift = 0) => v(x, y, depth(x, y) + lift);

  // Face: contours first, then a web of triangles between them.
  const bold = new Strokes(), fine = new Strokes(), web = new Strokes();
  const flat: P[] = [], have = new Set<string>();
  const put = (x: number, y: number) => {
    const key = `${x.toFixed(2)},${y.toFixed(2)}`;
    if (have.has(key)) return;
    have.add(key);
    flat.push([x + (rnd() - 0.5) * 1e-4, y + (rnd() - 0.5) * 1e-4]);
  };
  contours.forEach((c) => {
    c.pts.forEach(([x, y]) => put(x, y));
    const line = smooth(c.pts.map(([x, y]) => v(x, y, 0))).map((q) => on(q.x, q.y, 0.012));
    (c.w > 1.65 ? bold : fine).add(line, () => (c.gold ? HONEY : ICE), () => c.k, 1.7 - c.pts[0][0]);
  });
  fill.forEach(([x, y]) => put(x, y));
  const verts = flat.map(([x, y]) => on(x, y));
  const pos: number[] = [], tint: number[] = [], light = v(0.5, 0.62, 0.6).normalize();
  const seen = new Set<string>();
  triangulate(flat).forEach((t) => {
    if (!inside((flat[t[0]][0] + flat[t[1]][0] + flat[t[2]][0]) / 3, (flat[t[0]][1] + flat[t[1]][1] + flat[t[2]][1]) / 3, face)) return;
    const q = t.map((i) => verts[i]), n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize();
    if (n.z < 0) n.negate();
    const lit = Math.max(0, n.dot(light));
    const tone = NIGHT.clone().lerp(BLUE, 0.02 + 0.3 * lit ** 3).lerp(GOLD, 0.1 * clamp(q[0].x - 0.9));
    q.forEach((p) => { pos.push(p.x, p.y, p.z); tint.push(tone.r, tone.g, tone.b); });
    [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => {
      const key = [t[a], t[b]].sort((x, y) => x - y).join();
      if (seen.has(key)) return;
      seen.add(key);
      web.add([q[a], q[b]].map((p) => p.clone().setZ(p.z + 0.006)), () => ICE, () => 0.3, 2.1 - q[a].x);
    });
  });
  const solid = (at: number[], color: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4, transparent: true }));
    m.renderOrder = -1;
    head.add(m);
    return m;
  };
  const skin = solid(pos, tint);

  // Ear: a cupped fan, set back on the crown.
  const furPos: number[] = [], furTint: number[] = [];
  const patch = (q: THREE.Vector3[], c: THREE.Color[]) => q.forEach((p, i) => { furPos.push(p.x, p.y, p.z); furTint.push(c[i].r, c[i].g, c[i].b); });
  const mid = v(-0.16, 1.05, 0.8);
  const ring = (r: number, z: number, n = 13) => Array.from({ length: n }, (_, i) => { const a = mix(-0.35, 3.3, i / (n - 1)); return v(mid.x + Math.cos(a) * r * 0.86 - Math.sin(a) * r * 0.2, mid.y + Math.sin(a) * r * 1.18, z); });
  const outer = ring(0.32, 0.8), inner = ring(0.21, 0.78), deep = mid.clone().setZ(0.72);
  bold.add(smooth(outer, 3), () => ICE, () => 0.95, 1.9);
  fine.add(smooth(inner, 3), () => ICE, () => 0.65, 2);
  outer.forEach((o, i) => {
    fine.add([o, inner[i]], () => ICE, () => 0.35, 2.1);
    if (i % 2 === 0) fine.add([inner[i], inner[i].clone().lerp(deep, 0.72)], (u) => ICE.clone().lerp(GOLD, u), (u) => 0.55 * (1 - u * 0.5), 2.2);
    if (i) {
      patch([outer[i - 1], o, inner[i], outer[i - 1], inner[i], inner[i - 1]], Array(6).fill(NIGHT.clone().lerp(BLUE, 0.16)));
      patch([inner[i - 1], inner[i], deep], Array(3).fill(NIGHT));
    }
  });

  // Mane: rows of pointed locks that start at the face and run back along the neck, off the side of the screen.
  const nodes: { at: THREE.Vector3; c: THREE.Color; k: number }[] = [];
  const mane = new Strokes(), spine = new Strokes();
  const rim = new THREE.CatmullRomCurve3(hairline.map(([x, y]) => v(x, y, 0)));
  const ROWS = 13;
  for (let r = 0; r < ROWS; r++) {
    const n = 17 + Math.min(r, 6), age = Math.min(r, 6);
    for (let i = 0; i < n; i++) {
      const u = clamp((i + (r % 2 ? 0.55 : 0.1)) / n + (rnd() - 0.5) * 0.025), start = rim.getPoint(u);
      start.add(v(mix(-0.34, -0.25, u) * r + mix(0.02, 0.1, u), 0.17 * age * (1 - u) ** 2 - 0.2 * r * u ** 1.6, 0));
      // On top the hair stands up and sweeps back, along the neck it streams, under the jaw it hangs as a beard.
      const a = mix(2.2 + age * 0.07, 4.72 - age * 0.1, u ** 0.8) + (rnd() - 0.5) * 0.22, dir = v(Math.cos(a), Math.sin(a), 0), side = v(-dir.y, dir.x, 0);
      const len = (0.66 + age * 0.17) * (0.8 + rnd() * 0.5), curl = mix(0.55, 0.14, clamp(u * 1.6)) * (0.6 + rnd() * 0.7) * (i % 5 === 3 ? -0.4 : 1), wave = (rnd() - 0.3) * 0.16;
      const z = 0.36 - r * 0.12 + (i % 3) * 0.025, width = (0.25 + age * 0.045) * (0.8 + rnd() * 0.45);
      const along = (q: number) => start.clone().addScaledVector(dir, len * q).addScaledVector(side, len * (curl * q * q + wave * Math.sin(q * 5))).setZ(z + 0.14 * Math.sin(q * 2.6) - 0.2 * q * q);
      const N = 7, body = (q: number) => width * Math.sin(Math.PI * Math.min(1, 0.1 + q * 0.9) ** 0.75) ** 0.8;
      const strand = (off: number) => Array.from({ length: N + 1 }, (_, j) => { const q = j / N, p = along(q); return p.addScaledVector(side, off * body(q)).setZ(p.z + 0.05 * (1 - Math.abs(off) * 2)); });
      const [l, m, g] = [strand(-0.5), strand(0), strand(0.5)];
      const near = Math.max(0.34, 1 - r * 0.06), order = 1.9 + r * 0.32 + u * 0.6;
      // Blue at the roots burning to gold at the tips.
      const color = (q: number) => ICE.clone().lerp(GOLD, clamp(q * 1.25 - 0.12 + r * 0.03));
      mane.add(smooth(l, 2), color, (q) => near * mix(0.35, 0.8, q), order);
      mane.add(smooth(g, 2), color, (q) => near * mix(0.35, 0.8, q), order);
      spine.add(smooth(m, 2), color, (q) => near * mix(0.55, 1.15, q), order + 0.05);
      for (let j = 1; j < N; j++) {
        web.add([l[j], m[j]], () => color(j / N), () => near * 0.2, order + 0.3);
        web.add([m[j], g[j + 1]], () => color(j / N), () => near * 0.2, order + 0.3);
      }
      const c0 = NIGHT.clone().lerp(BLUE, (0.04 + 0.12 * rnd()) * near), c1 = NIGHT.clone().lerp(BLUE, 0.03), back = (p: THREE.Vector3) => p.clone().setZ(p.z - 0.03);
      for (let j = 0; j < N; j++) {
        patch([back(l[j]), back(l[j + 1]), back(m[j]), back(m[j]), back(l[j + 1]), back(m[j + 1])], Array(6).fill(c0));
        patch([back(m[j]), back(m[j + 1]), back(g[j]), back(g[j]), back(m[j + 1]), back(g[j + 1])], Array(6).fill(c1));
      }
      [2, 4, 7].forEach((j) => nodes.push({ at: m[j], c: color(j / N), k: near * (j === 7 ? 1.5 : 0.8) }));
    }
  }
  const fur = solid(furPos, furTint);

  // Whiskers sweep back from the muzzle.
  [[1.26, -0.4, 0.04], [1.22, -0.5, -0.12], [1.2, -0.6, -0.3]].forEach(([x, y, drop]) => fine.add(smooth([on(x, y, 0.02), v(x - 0.36, y + drop * 0.4, 0.62), v(x - 0.86, y + drop - 0.08, 0.7)], 8), () => WHITE, (u) => 0.6 * (1 - u), 2.4));

  // Eye.
  const eye = new THREE.Group(), round = 0.78;
  eye.position.copy(on(0.6, 0.318, 0.14));
  const disc = (radius: number, color: THREE.ColorRepresentation, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(radius, 36), new THREE.MeshBasicMaterial({ color })); m.position.set(x, y, z); eye.add(m); return m; };
  const iris = disc(0.07, GOLD, 0, 0, 0), pupil = disc(0.036, 0x050200, 0.012, 0.002, 0.006);
  disc(0.011, WHITE, 0.032, 0.03, 0.01);
  head.add(eye);

  const parts = [web.build(0.0055), fine.build(0.01), bold.build(0.0165), mane.build(0.0075), spine.build(0.0115)];
  parts.forEach((x) => head.add(x.mesh));

  // Dots where the lines meet, sparks that run along the hair, and loose stars that link to the mane.
  const tips = nodes.filter((_, i) => i % 3 === 2);
  const runs = Array.from({ length: 80 }, () => ({ i: Math.floor(rnd() * tips.length), o: rnd(), s: 0.12 + rnd() * 0.16 }));
  const sparks = new Dots(runs.length, 0.07);
  const stars = Array.from({ length: 34 }, (_, i) => { const x = mix(-3, 0.9, rnd()); return i % 2 ? v(x, 1.75 + rnd() * 0.7 - x * 0.12, -0.5) : v(x * 0.7 + 0.4, -1.95 - rnd() * 0.6, -0.4); });
  const sky = new Dots(stars.length, 0.06), ties = new Strokes();
  stars.forEach((p) => tips.map((q) => ({ q, d: q.at.distanceTo(p) })).sort((a, b) => a.d - b.d).slice(0, 2).forEach(({ q, d }) => { if (d < 1.15) ties.add([q.at, p], (u) => q.c.clone().lerp(ICE, u), (u) => 0.32 * (1 - u * 0.6), 6); }));
  const tie = ties.build(0.006);
  const all = [...verts.map((at) => ({ at: at.clone().setZ(at.z + 0.012), c: ICE, k: 0.55 })), ...nodes];
  const joints = new Dots(all.length, 0.034);
  head.add(joints.points, sparks.points, sky.points, tie.mesh);
  const from = all.map((q) => q.at.clone().add(v((rnd() - 0.5) * 7, (rnd() - 0.5) * 5, (rnd() - 0.5) * 5)));
  const q = v(0, 0, 0);

  return {
    root, labels: [],
    view: { dist: 10.4, y: -0.66, tilt: 0, yaw: 0, aspect: 0.7, sway: 0.03, bloom: 0.4, right: 2.65 },
    tick({ t, step, p, look }) {
      // Step 0 draws the lion once: loose dots gather, then the lines run back from the nose along the neck.
      const d = step > 0 ? 1 : p, gather = span(d, 0, 0.42), ink = span(d, 0.22, 1);
      all.forEach((n, i) => {
        q.copy(from[i]).lerp(n.at, gather);
        joints.set(i, q, n.c, n.k * (0.75 + 0.25 * Math.sin(t * 1.7 + i * 1.3)) * (0.4 + 0.6 * gather));
      });
      joints.done();
      parts.forEach((x) => x.show(ink));
      tie.show(span(d, 0.8, 1));
      skin.material.opacity = fur.material.opacity = span(d, 0.45, 0.85);
      skin.visible = fur.visible = d > 0.45;
      runs.forEach((r, i) => {
        const u = (r.o + t * r.s) % 1, k = r.i * 3;
        if (u < 0.5) q.copy(nodes[k].at).lerp(nodes[k + 1].at, u * 2); else q.copy(nodes[k + 1].at).lerp(nodes[k + 2].at, u * 2 - 1);
        sparks.set(i, q, u > 0.4 ? HOT : ICE, 1.6 * Math.sin(u * Math.PI) * span(d, 0.85, 1));
      });
      sparks.done();
      stars.forEach((s, i) => sky.set(i, s, i % 3 ? ICE : GOLD, (0.5 + 0.4 * Math.sin(t + i)) * gather));
      sky.done();
      // It breathes, blinks every few seconds, and its gaze follows the pointer a little.
      const blink = t > 1 ? Math.max(0, 1 - Math.abs(((t + 1.2) % 5.4) - 0.12) / 0.1) : 0, open = span(d, 0.72, 0.92);
      eye.visible = open > 0;
      eye.scale.set(round, Math.max(0.03, open * (1 - blink)), 1);
      pupil.position.x = 0.012 + look.x * 0.014;
      iris.material.color.copy(GOLD).multiplyScalar(0.8 + 0.1 * Math.sin(t * 1.3));
      head.rotation.set(-look.y * 0.04, look.x * 0.1, look.y * 0.03 + Math.sin(t * 0.7) * 0.01);
      head.scale.setScalar(1 + 0.008 * Math.sin(t * 1.1));
    },
  };
}
