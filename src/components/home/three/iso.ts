import * as THREE from "three";
import { HOT, ICE, clamp, metal, random, v } from "./kit";

/** Parts for the layered network drawings: floating plates with glowing borders and the devices that stand on them. */
const BODY = 0x33455f, DARK = 0x1b2738, TOP = 0x6f8fb8, MINT = new THREE.Color("#8ff0df");

const matte = (color: THREE.ColorRepresentation, emissive: THREE.ColorRepresentation = 0x000000, k = 1) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.12, roughness: 0.62, emissive, emissiveIntensity: k });

/** A device that can be coloured as a whole: quiet, active, or taken over by an attacker. */
export class Device {
  readonly group = new THREE.Group();
  private paint: { m: THREE.MeshStandardMaterial; base: THREE.Color; glow: THREE.Color; k: number }[] = [];
  constructor(x: number, y: number, z: number) { this.group.position.set(x, y, z); }
  add(geometry: THREE.BufferGeometry, color: number, at: [number, number, number], glow?: THREE.Color, k = 0) {
    const m = matte(color, glow ?? 0x000000, k), mesh = new THREE.Mesh(geometry, m);
    mesh.position.set(...at);
    this.group.add(mesh);
    this.paint.push({ m, base: new THREE.Color(color), glow: glow ?? new THREE.Color(0), k });
    return mesh;
  }
  /** hit: how far an attacker has it. active: how brightly it answers. */
  state(hit: number, active = 0) {
    this.paint.forEach(({ m, base, glow, k }) => {
      m.color.copy(base).lerp(HOT, hit * 0.72);
      m.emissive.copy(glow).lerp(HOT, k ? hit : 1);
      if (!k) { m.emissive.copy(hit > active ? HOT : ICE); m.emissiveIntensity = Math.max(hit * 0.34, active * 0.22); }
      else m.emissiveIntensity = k + Math.max(hit, active) * 0.35;
    });
  }
}

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** A server tower with three bays, each with a status light. */
export function server(x: number, y: number, z: number, s = 1) {
  const d = new Device(x, y, z), w = 0.52 * s, h = 1.05 * s, t = 0.6 * s;
  d.add(box(w, h, t), BODY, [0, h / 2, 0]);
  d.add(box(w * 1.02, 0.05 * s, t * 1.02), TOP, [0, h, 0]);
  for (let i = 0; i < 3; i++) {
    d.add(box(w * 0.82, 0.19 * s, 0.03), DARK, [0, h * (0.28 + i * 0.25), t / 2 + 0.01]);
    d.add(box(0.07 * s, 0.05 * s, 0.03), 0x0d2b2b, [w * 0.28, h * (0.28 + i * 0.25), t / 2 + 0.03], MINT, 1);
  }
  return d;
}

/** A switch: a flat box with a row of lit ports. */
export function switchBox(x: number, y: number, z: number, s = 1, ports = 6) {
  const d = new Device(x, y, z), w = 0.95 * s, h = 0.24 * s, t = 0.6 * s;
  d.add(box(w, h, t), BODY, [0, h / 2, 0]);
  d.add(box(w * 1.01, 0.03, t * 1.01), TOP, [0, h, 0]);
  for (let i = 0; i < ports; i++) d.add(box(w / ports * 0.55, h * 0.36, 0.03), 0x0d2b2b, [(i - (ports - 1) / 2) * w / ports * 0.9, h * 0.45, t / 2 + 0.01], MINT, 0.9);
  return d;
}

/** A router: a disc with crossed arrows on its lid. */
export function router(x: number, y: number, z: number, s = 1, bright = false) {
  const d = new Device(x, y, z), h = 0.34 * s;
  d.add(new THREE.CylinderGeometry(0.52 * s, 0.52 * s, h, 40), bright ? 0x3f8f9c : BODY, [0, h / 2, 0], bright ? ICE : undefined, bright ? 0.12 : 0);
  d.add(new THREE.CylinderGeometry(0.52 * s, 0.52 * s, 0.03, 40), bright ? 0x9fe4ec : TOP, [0, h, 0]);
  [Math.PI / 4, -Math.PI / 4].forEach((a) => { d.add(box(0.6 * s, 0.02, 0.07 * s), 0xffffff, [0, h + 0.025, 0], new THREE.Color("#fff"), 0.5).rotation.y = a; });
  return d;
}

/** A desk with two lit monitors. */
export function desk(x: number, y: number, z: number, s = 1) {
  const d = new Device(x, y, z);
  d.add(box(0.86 * s, 0.09 * s, 0.62 * s), 0x44587a, [0, 0.05 * s, 0]);
  [-0.19, 0.19].forEach((o) => {
    d.add(box(0.05 * s, 0.1 * s, 0.05 * s), DARK, [o * s, 0.14 * s, -0.08 * s]);
    d.add(box(0.33 * s, 0.24 * s, 0.03), DARK, [o * s, 0.3 * s, -0.1 * s]);
    d.add(box(0.29 * s, 0.2 * s, 0.02), 0x1d5a55, [o * s, 0.3 * s, -0.08 * s], MINT, 0.62);
  });
  return d;
}

/** A phone standing upright, showing a payment. */
export function phone(x: number, y: number, z: number, s = 1) {
  const d = new Device(x, y, z);
  d.add(box(0.36 * s, 0.05 * s, 0.26 * s), 0x44587a, [0, 0.025 * s, 0]);
  d.add(box(0.36 * s, 0.68 * s, 0.05 * s), DARK, [0, 0.38 * s, 0]);
  d.add(box(0.3 * s, 0.56 * s, 0.02), 0x1d5a55, [0, 0.39 * s, 0.035 * s], MINT, 0.5);
  d.add(box(0.18 * s, 0.06 * s, 0.02), 0xffffff, [0, 0.26 * s, 0.055 * s]);
  return d;
}

/** The attacker: a ringed sphere that never sits still. */
export function threat(x: number, y: number, z: number, s = 1) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.add(new THREE.Mesh(new THREE.SphereGeometry(0.52 * s, 40, 28), matte(0x8a4a1c, HOT, 0.28)));
  [-0.24, 0, 0.24].forEach((h) => {
    const r = Math.sqrt(0.52 ** 2 - h ** 2) * s + 0.012, m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.016, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffdca6 }));
    m.rotation.x = Math.PI / 2;
    m.position.y = h * s;
    g.add(m);
  });
  return g;
}

/** A floating plate: dark floor, fine grid and a glowing rounded border. */
export function plate(w: number, d: number, x: number, y: number, z: number, color: THREE.ColorRepresentation = ICE) {
  const g = new THREE.Group(), r = 0.22, s = new THREE.Shape();
  g.position.set(x, y, z);
  s.moveTo(-w / 2 + r, -d / 2);
  s.lineTo(w / 2 - r, -d / 2); s.absarc(w / 2 - r, -d / 2 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w / 2, d / 2 - r); s.absarc(w / 2 - r, d / 2 - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w / 2 + r, d / 2); s.absarc(-w / 2 + r, d / 2 - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w / 2, -d / 2 + r); s.absarc(-w / 2 + r, -d / 2 + r, r, Math.PI, Math.PI * 1.5, false);
  const floor = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.MeshBasicMaterial({ color: 0x07111a, transparent: true, opacity: 0.86, side: THREE.DoubleSide }));
  floor.rotation.x = -Math.PI / 2;
  const grid: number[] = [];
  for (let i = Math.ceil(-w / 2 / 0.4); i * 0.4 < w / 2; i++) grid.push(i * 0.4, 0.004, -d / 2 + 0.05, i * 0.4, 0.004, d / 2 - 0.05);
  for (let i = Math.ceil(-d / 2 / 0.4); i * 0.4 < d / 2; i++) grid.push(-w / 2 + 0.05, 0.004, i * 0.4, w / 2 - 0.05, 0.004, i * 0.4);
  const lines = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(grid, 3)), new THREE.LineBasicMaterial({ color: 0x1b3244, transparent: true, opacity: 0.7 }));
  const path = new THREE.CatmullRomCurve3(s.getPoints(8).map((p) => v(p.x, 0, p.y)), true, "catmullrom", 0);
  const border = new THREE.MeshBasicMaterial({ color });
  g.add(floor, lines, new THREE.Mesh(new THREE.TubeGeometry(path, 240, 0.022, 6, true), border));
  return { group: g, border };
}

/** A cable with light dashes running along it. */
export class Cable {
  readonly mesh: THREE.Mesh;
  private dash: THREE.Mesh[];
  private offset: number;
  static rnd = random(9);
  constructor(readonly path: THREE.Curve<THREE.Vector3>, radius = 0.03) {
    this.mesh = new THREE.Mesh(new THREE.TubeGeometry(path, 20, radius, 6), matte(0x3b5273, 0x3b5273, 0.25));
    this.offset = Cable.rnd();
    const n = Math.max(1, Math.round(path.getLength() / 1.6)), geo = new THREE.CylinderGeometry(radius * 1.35, radius * 1.35, 0.2, 8).rotateX(Math.PI / 2);
    this.dash = Array.from({ length: n }, () => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xbdf6ff })); this.mesh.add(m); return m; });
  }
  run(t: number) {
    const long = this.path.getLength();
    this.dash.forEach((m, i) => {
      const u = (this.offset + i / this.dash.length + t * 0.55 / long) % 1, p = this.path.getPointAt(u);
      m.position.copy(p);
      m.lookAt(p.clone().add(this.path.getTangentAt(u)));
    });
  }
}

export const cable = (a: THREE.Vector3, b: THREE.Vector3, bend = 0) =>
  bend ? new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(v(0, bend, 0)), b) : new THREE.LineCurve3(a, b);

/** A thick path that grows from its start. */
export class Trail {
  readonly mesh: THREE.Mesh<THREE.TubeGeometry, THREE.MeshStandardMaterial>;
  private total: number;
  constructor(points: THREE.Vector3[], color: THREE.ColorRepresentation = HOT, radius = 0.065) {
    const p = new THREE.CurvePath<THREE.Vector3>();
    for (let i = 0; i + 1 < points.length; i++) p.add(new THREE.LineCurve3(points[i], points[i + 1]));
    const curve = new THREE.CatmullRomCurve3(p.getSpacedPoints(points.length * 8), false, "centripetal");
    this.mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 24, radius, 10), metal(0xe08a3c, color, 0.75));
    this.mesh.material.metalness = 0;
    this.total = this.mesh.geometry.index!.count;
  }
  grow(u: number, k = 1) {
    this.mesh.visible = u > 0 && k > 0.02;
    this.mesh.geometry.setDrawRange(0, Math.round(this.total * clamp(u) / 60) * 60);
    this.mesh.material.emissiveIntensity = 0.75 * k;
  }
}

/** A company site: a hall with a saw-tooth roof, lit windows and a chimney. */
export function factory(x: number, y: number, z: number, s = 1) {
  const d = new Device(x, y, z), w = 1.05 * s, h = 0.46 * s, t = 0.66 * s;
  d.add(box(w, h, t), BODY, [0, h / 2, 0]);
  const tooth = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(w / 3, 0), new THREE.Vector2(0, 0.24 * s)]);
  for (let i = 0; i < 3; i++) d.add(new THREE.ExtrudeGeometry(tooth, { depth: t, bevelEnabled: false }), TOP, [-w / 2 + i * w / 3, h, -t / 2]);
  d.add(new THREE.CylinderGeometry(0.07 * s, 0.09 * s, 0.95 * s, 16), TOP, [w * 0.36, h + 0.42 * s, -t * 0.22]);
  for (let i = 0; i < 4; i++) d.add(box(0.15 * s, 0.13 * s, 0.02), 0x1d5a55, [(i - 1.5) * 0.24 * s, h * 0.5, t / 2 + 0.01], MINT, 0.7);
  return d;
}
