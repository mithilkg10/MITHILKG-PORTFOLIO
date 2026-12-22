import * as THREE from "three";
import { Dots, HOT, ICE, clamp, mix, random, span, v, type Model } from "./kit";
import { Strokes, smooth, type P } from "./strokes";

const NIGHT = new THREE.Color("#030a10"), GOLD = new THREE.Color("#ffb347"), BLUE = new THREE.Color("#2b8fb0");
/** Right half of the outline, from the top point to the bottom point. */
const half: P[] = [[0, 1.95], [0.42, 1.76], [0.95, 1.6], [1.5, 1.56], [1.72, 1.5], [1.76, 0.9], [1.72, 0.2], [1.55, -0.55], [1.22, -1.3], [0.7, -1.98], [0, -2.5]];
const S = 0.27;

/** The alternative to the lion: a shield of joined cells around a keyhole. Hostile sparks fly in and break on it. */
export default function shield(): Model {
  const root = new THREE.Group(), body = new THREE.Group(), rnd = random(17);
  root.add(body);
  const rim = smooth(half.map(([x, y]) => v(x, y, 0)), 8);
  const reach = (y: number) => { for (let i = 0; i + 1 < rim.length; i++) if (rim[i].x > 1.4 || y < 1.5) { const a = rim[i], b = rim[i + 1]; if (a.y >= y && b.y < y) return mix(a.x, b.x, (a.y - y) / (a.y - b.y)); } return y > 1.5 ? 1.5 * clamp((1.95 - y) / 0.4) : 0; };
  const on = (x: number, y: number, lift = 0) => v(x, y, 0.75 * (1 - (x / 2.1) ** 2) - 0.09 * y * y + lift);
  const bold = new Strokes(), fine = new Strokes(), web = new Strokes(), sides = [1, -1];
  const ring = (k: number, z: number) => sides.map((s) => rim.map((p) => on(p.x * k * s, (p.y + 0.15) * k - 0.15, z)));
  ring(1, 0).forEach((r) => bold.add(r, () => GOLD, () => 1.1, 0.4));
  ring(0.94, 0.05).forEach((r) => bold.add(r, () => ICE, () => 0.9, 0.7));
  ring(0.88, 0.05).forEach((r) => fine.add(r, () => ICE, () => 0.5, 0.9));
  ring(1.06, -0.12).forEach((r) => fine.add(r, () => GOLD, () => 0.5, 1));

  // Cells of armour. Each is a flat tile with its own light.
  const cells: { at: THREE.Vector3; spin: number }[] = [], pos: number[] = [], tint: number[] = [];
  for (let r = -9; r <= 9; r++) for (let q = -9; q <= 9; q++) {
    const x = S * Math.sqrt(3) * (q + (r & 1) / 2), y = -0.15 + S * 1.5 * r;
    if (Math.abs(x) > reach((y + 0.15) / 0.84 - 0.15) * 0.84 - 0.12 || Math.hypot(x, y - 0.05) < 0.62) continue;
    const at = on(x, y, 0.03), corner = Array.from({ length: 6 }, (_, i) => on(x + Math.sin(i * Math.PI / 3) * S * 0.93, y + Math.cos(i * Math.PI / 3) * S * 0.93, 0.03));
    const far = Math.hypot(x, y), tone = NIGHT.clone().lerp(BLUE, 0.07 + 0.16 * rnd() * clamp(1.2 - far / 2.6));
    corner.forEach((c, i) => {
      const d = corner[(i + 1) % 6];
      web.add([c, d], () => ICE.clone().lerp(GOLD, clamp(far / 2 - 0.55)), () => 0.55, 1 + far * 0.4);
      if (i % 2 === 0) web.add([c, at], () => ICE, () => 0.16, 1.6 + far * 0.4);
      [at, d, c].forEach((p) => { pos.push(p.x, p.y, p.z - 0.02); tint.push(tone.r, tone.g, tone.b); });
    });
    cells.push({ at, spin: rnd() });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));
  const skin = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true }));
  skin.renderOrder = -1;

  // The keyhole and the rings of the lock around it.
  const hole: P[] = Array.from({ length: 25 }, (_, i) => { const a = mix(-1.05, Math.PI + 1.05, i / 24); return [Math.cos(a) * 0.2, 0.17 + Math.sin(a) * 0.2]; });
  bold.add([...hole, [-0.2, -0.36], [0.2, -0.36], hole[0]].map(([x, y]) => on(x, y, 0.1)), () => GOLD, () => 1.3, 2.2);
  const dials = [0.44, 0.55].map((r, k) => {
    const s = new Strokes();
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; s.add(Array.from({ length: 6 }, (_, j) => v(Math.cos(a + j * 0.045) * r, Math.sin(a + j * 0.045) * r, 0)), () => (i % 6 === 0 ? GOLD : ICE), () => 1, 0); }
    const b = s.build(k ? 0.014 : 0.024);
    b.mesh.position.set(0, 0.05, 0.86);
    return b;
  });
  const parts = [web.build(0.007), fine.build(0.01), bold.build(0.017)];
  body.add(skin, ...parts.map((x) => x.mesh), ...dials.map((x) => x.mesh));

  const joints = new Dots(cells.length, 0.05), hits = new Dots(26 * 12, 0.075);
  const shots = Array.from({ length: 26 }, () => { const y = mix(1.3, -1.7, rnd()), end = on(reach(y) * 1.02, y, 0); return { end, from: end.clone().add(v(1.1 + rnd() * 1.3, (rnd() - 0.4) * 1.4, 0.6 * rnd())), o: rnd(), s: 0.16 + rnd() * 0.12 }; });
  body.add(joints.points, hits.points);
  const q = v(0, 0, 0);
  return {
    root, labels: [],
    view: { dist: 10, y: -0.25, tilt: 0.03, yaw: 0.16, aspect: 1.02, sway: 0.07, edge: 0.03 },
    tick({ t, step, p, look }) {
      const d = step > 0 ? 1 : p, ink = span(d, 0.05, 1);
      parts.forEach((x) => x.show(ink));
      dials.forEach((x, i) => { x.show(span(d, 0.7, 1)); x.mesh.rotation.z = (i ? -0.25 : 0.4) * t; });
      skin.material.opacity = span(d, 0.4, 0.9);
      cells.forEach((c, i) => { const wave = Math.max(0, 1 - Math.abs(((t * 0.5) % 1.8) * 2 - Math.hypot(c.at.x, c.at.y)) * 2.2); joints.set(i, c.at, ICE, ink * (0.35 + wave * 1.3)); });
      joints.done();
      shots.forEach((s, i) => {
        const u = (s.o + t * s.s) % 1;
        for (let k = 0; k < 12; k++) {
          if (u < 0.6) { q.lerpVectors(s.from, s.end, Math.max(0, u / 0.6 - k * 0.022)); hits.set(i * 12 + k, q, HOT, (1 - k / 12) * 1.2 * clamp(u * 6) * span(d, 0.85, 1)); }
          else { const f = (u - 0.6) / 0.4, a = k * 0.55 - 2; q.set(s.end.x + (0.25 + Math.cos(a)) * f * 0.6, s.end.y + Math.sin(a) * f * 0.6, s.end.z); hits.set(i * 12 + k, q, HOT, (1 - f) ** 2 * 1.2 * span(d, 0.85, 1)); }
        }
      });
      hits.done();
      body.rotation.set(-look.y * 0.1, look.x * 0.14, 0);
    },
  };
}
