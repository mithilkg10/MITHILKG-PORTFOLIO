import * as THREE from "three";
import { Dots, HOT, ICE, WHITE, clamp, mix, random, span, v, type Model } from "./kit";
import { Strokes, smooth, triangulate, type P } from "./strokes";

const NIGHT = new THREE.Color("#030a10"), VOID = new THREE.Color("#010204"), GOLD = new THREE.Color("#ffb347"), BLUE = new THREE.Color("#2b8fb0");

/** The right half of the skull, mirrored. x grows away from the nose and 0,0 sits between the eyes. */
const outline: P[] = [[0, 1.66], [0.36, 1.61], [0.72, 1.44], [1.0, 1.14], [1.17, 0.74], [1.19, 0.34], [1.08, 0.02], [0.99, -0.14], [1.08, -0.32], [1.05, -0.54], [0.88, -0.7], [0.74, -0.8], [0.7, -0.98], [0.6, -1.09], [0.42, -1.14], [0.2, -1.16], [0, -1.16]];
const socket: P[] = [[0.19, -0.16], [0.24, 0], [0.42, 0.14], [0.68, 0.24], [0.88, 0.2], [0.94, 0], [0.88, -0.24], [0.7, -0.42], [0.46, -0.44], [0.27, -0.34]];
const nose: P[] = [[0, -0.36], [0.08, -0.42], [0.17, -0.62], [0.2, -0.76], [0.12, -0.82], [0, -0.74]];
const jawline: P[] = [[0.98, -0.66], [0.97, -1.0], [0.88, -1.4], [0.68, -1.74], [0.4, -1.95], [0, -2.0]];
const gums: P[] = [[0, -1.3], [0.22, -1.3], [0.44, -1.28], [0.62, -1.22], [0.72, -1.04], [0.8, -0.8]];
type Contour = { pts: P[]; w: number; k: number; gold?: boolean; once?: boolean };
const cranium: Contour[] = [
  { pts: outline, w: 2, k: 0.95 },
  { pts: [...socket, socket[0]], w: 2, k: 1.25 },
  { pts: nose, w: 2, k: 1.1 },
  // The brow hangs low over the inner corners, which makes it glare.
  { pts: [[0, 0.06], [0.14, 0.04], [0.36, 0.24], [0.66, 0.38], [0.94, 0.36], [1.12, 0.16]], w: 2, k: 1 },
  { pts: [[0.12, 0.3], [0.36, 0.44], [0.66, 0.56], [0.92, 0.54]], w: 1, k: 0.45 },
  { pts: [[0.99, -0.14], [0.88, -0.42], [0.66, -0.56], [0.42, -0.62], [0.3, -0.56]], w: 1, k: 0.7 },
  { pts: [[0.88, -0.7], [0.66, -0.72], [0.46, -0.8], [0.26, -0.92]], w: 1, k: 0.5 },
  { pts: [[1.0, 1.14], [0.9, 0.86], [0.96, 0.58], [1.08, 0.36]], w: 1, k: 0.5 },
  { pts: [[0.44, 1.56], [0.33, 1.32], [0.46, 1.14], [0.3, 0.92], [0.38, 0.72], [0.31, 0.6]], w: 2, k: 1, gold: true, once: true },
  { pts: [[0.46, 1.14], [0.62, 1.04], [0.66, 0.88]], w: 1, k: 1, gold: true, once: true },
];
const mandible: Contour[] = [{ pts: jawline, w: 2, k: 0.95 }, { pts: gums, w: 2, k: 0.8 }, { pts: [jawline[0], gums[5]], w: 2, k: 0.8 }, { pts: [[0.86, -1.02], [0.74, -1.4], [0.5, -1.68], [0.2, -1.76]], w: 1, k: 0.5 }, { pts: [[0.12, -1.78], [0.16, -1.9], [0.1, -1.99]], w: 1, k: 0.5 }];
const craniumFill: P[] = [[0, 1.3], [0, 0.98], [0, 0.66], [0, 0.36], [0, -0.14], [0.2, 1.42], [0.18, 1.1], [0.2, 0.78], [0.16, 0.5], [0.56, 1.28], [0.6, 0.76], [0.78, 1.1], [0.76, 0.72], [0.8, 0.94], [0.52, 0.9], [0.1, -0.22], [0.22, -0.48], [0.98, 0.04], [0.98, -0.34], [0.72, -0.6], [0.5, -0.94], [0.3, -1.04], [0.1, -0.98], [0.62, -0.88]];
const mandibleFill: P[] = [[0.1, -1.55], [0.32, -1.52], [0.52, -1.44], [0.68, -1.24], [0.8, -1.12], [0.62, -1.62], [0.34, -1.8], [0, -1.62]];

const depth = (x: number, y: number) => {
  const a = Math.abs(x), hump = (cx: number, cy: number, rx: number, ry: number) => Math.exp(-(((a - cx) / rx) ** 2) - ((y - cy) / ry) ** 2);
  return 1.05 * Math.sqrt(Math.max(0, 1 - (a / 1.32) ** 2 - (Math.max(0, y - 0.3) / 1.6) ** 2)) + 0.16 * hump(0.55, 0.34, 0.5, 0.16) + 0.14 * hump(0.86, -0.46, 0.22, 0.2) + 0.16 * hump(0, -1.1, 0.5, 0.35) + 0.12 * hump(0, -1.8, 0.4, 0.2);
};
const inside = (x: number, y: number, poly: P[]) => poly.reduce((hit, [ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !hit : hit; }, false);
const mirror = (half: P[]): P[] => [...half, ...[...half].reverse().map(([x, y]): P => [-x, y])];

/** A danger board: a warning triangle with a skull and crossed bones in front of it, and a sign that hangs below. */
export default function skull(): Model {
  const root = new THREE.Group(), board = new THREE.Group(), head = new THREE.Group(), jaw = new THREE.Group(), rnd = random(23), sides = [1, -1];
  root.add(board, head);
  head.add(jaw);
  head.position.set(0, 0.28, 0.35);
  const on = (x: number, y: number, lift = 0) => v(x, y, depth(x, y) + lift);
  const light = v(-0.4, 0.65, 0.65).normalize();
  const joints: { at: THREE.Vector3; jaw: boolean }[] = [], fades: THREE.Material[] = [], parts: { show: (u: number) => void }[] = [];
  const place = (to: THREE.Object3D, s: Strokes, width: number) => { const b = s.build(width); to.add(b.mesh); parts.push(b); };
  const solid = (to: THREE.Object3D, pos: number[], tint: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(tint, 3));
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }));
    m.renderOrder = -1;
    fades.push(m.material);
    to.add(m);
  };

  /** Draws the contours of one bone, then fills it with a web of triangles. Holes stay black. */
  function bone(to: THREE.Object3D, contours: Contour[], fill: P[], edge: P[], holes: P[][]) {
    const bold = new Strokes(), fine = new Strokes(), web = new Strokes(), flat: P[] = [], have = new Set<string>(), seen = new Set<string>(), pos: number[] = [], tint: number[] = [];
    const put = (x: number, y: number) => { const key = `${x.toFixed(2)},${y.toFixed(2)}`; if (!have.has(key)) { have.add(key); flat.push([x + (rnd() - 0.5) * 1e-4, y + (rnd() - 0.5) * 1e-4]); } };
    contours.forEach((c) => (c.once ? [-1] : sides).forEach((s) => {
      if (!c.once) c.pts.forEach(([x, y]) => put(x * s, y));
      (c.w > 1 ? bold : fine).add(smooth(c.pts.map(([x, y]) => v(x * s, y, 0))).map((q) => on(q.x, q.y, 0.014)), () => (c.gold ? GOLD : ICE), () => c.k, 1.6 - c.pts[0][1]);
    }));
    fill.forEach(([x, y]) => { put(x, y); if (x) put(-x, y); });
    const verts = flat.map(([x, y]) => on(x, y));
    triangulate(flat).forEach((t) => {
      const cx = t.reduce((n, i) => n + flat[i][0], 0) / 3, cy = t.reduce((n, i) => n + flat[i][1], 0) / 3;
      if (!inside(cx, cy, edge)) return;
      const hollow = holes.some((h) => inside(Math.abs(cx), cy, h)), q = t.map((i) => verts[i]), n = q[1].clone().sub(q[0]).cross(q[2].clone().sub(q[0])).normalize();
      if (n.z < 0) n.negate();
      const tone = hollow ? VOID : NIGHT.clone().lerp(BLUE, 0.04 + 0.34 * Math.max(0, n.dot(light)) ** 3);
      q.forEach((p) => { pos.push(p.x, p.y, p.z - (hollow ? 0.12 : 0)); tint.push(tone.r, tone.g, tone.b); });
      if (!hollow) [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => {
        const key = [t[a], t[b]].sort((x, y) => x - y).join();
        if (seen.has(key)) return;
        seen.add(key);
        web.add([q[a], q[b]].map((p) => p.clone().setZ(p.z + 0.006)), () => ICE, () => 0.34, 2 - q[a].y);
      });
    });
    solid(to, pos, tint);
    place(to, web, 0.0065); place(to, fine, 0.011); place(to, bold, 0.019);
    verts.forEach((at) => joints.push({ at: at.clone().setZ(at.z + 0.014), jaw: to === jaw }));
  }
  bone(head, cranium, craniumFill, mirror(outline), [socket, nose]);
  bone(jaw, mandible, mandibleFill, [...mirror(jawline), ...[...mirror(gums)].reverse()].map(([x, y]): P => [x, y]), []);

  // Teeth: one row on each jaw, narrowing towards the back.
  [{ to: head, top: -1.0, low: -1.27, z: 0.05 }, { to: jaw, top: -1.3, low: -1.54, z: 0.02 }].forEach(({ to, top, low, z }) => {
    const s = new Strokes(), pos: number[] = [], tint: number[] = [];
    [0, 0.17, 0.33, 0.47, 0.58].slice(0, 4).forEach((a, i, all) => sides.forEach((m) => {
      const b = [0.17, 0.33, 0.47, 0.58][i] - 0.012, up = top + 0.02 * i * (to === jaw ? 1 : 0.4), down = low + 0.028 * i, r = 0.035;
      const ring = ([[a + 0.012, up], [b, up], [b, down + r], [b - r, down], [a + 0.012 + r, down], [a + 0.012, down + r], [a + 0.012, up]] as P[]).map(([x, y]) => on(x * m, y, z));
      s.add(ring, () => ICE, () => 0.95 - i * 0.1, 3);
      const mid = on((a + b) / 2 * m, (up + down) / 2, z), tone = NIGHT.clone().lerp(BLUE, 0.42 - i * (0.24 / all.length));
      ring.slice(0, -1).forEach((p, k) => [mid, p, ring[k + 1]].forEach((q) => { pos.push(q.x, q.y, q.z - 0.008); tint.push(tone.r, tone.g, tone.b); }));
    }));
    solid(to, pos, tint);
    place(to, s, 0.013);
  });

  // Eyes: a small light deep in each socket that follows the pointer.
  const eyes = sides.map((s) => {
    const g = new THREE.Group(), glow = new THREE.Mesh(new THREE.CircleGeometry(0.085, 32), new THREE.MeshBasicMaterial({ color: GOLD })), heart = new THREE.Mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: WHITE }));
    heart.position.z = 0.01;
    g.add(glow, heart);
    g.position.copy(on(0.57 * s, -0.1, -0.02));
    head.add(g);
    return { g, x: g.position.x, y: g.position.y, m: glow.material };
  });

  // Crossed bones behind the skull.
  const bones = new Strokes(), bonePos: number[] = [], boneTint: number[] = [];
  sides.forEach((s) => {
    const dir = v(0.87 * s, 0.5, 0).normalize(), side = v(-dir.y, dir.x, 0), L = 2.55, w = 0.17;
    const half: P[] = [[0, w], [L - 0.42, w * 0.9], [L - 0.22, w * 1.5], [L - 0.06, w * 2.1], [L + 0.12, w * 1.9], [L + 0.17, w * 1.05], [L + 0.05, 0], [L + 0.17, -w * 1.05], [L + 0.12, -w * 1.9], [L - 0.06, -w * 2.1], [L - 0.22, -w * 1.5], [L - 0.42, -w * 0.9], [0, -w]];
    const at = ([a, b]: P, e: number) => dir.clone().multiplyScalar(a * e).addScaledVector(side, b).add(v(0, -1.02, 0.1 + (s > 0 ? 0.05 : 0)));
    [1, -1].forEach((e) => {
      const ring = smooth(half.map((p) => at(p, e)), 5);
      bones.add(ring, () => ICE, () => 0.85, 3.2);
      for (let i = 0; i < 7; i++) bones.add([at([0.3 + i * 0.29, w * 0.93], e), at([0.45 + i * 0.29, -w * 0.93], e)], () => ICE, () => 0.3, 3.4);
      const mid = at([L - 0.12, 0], e), tone = NIGHT.clone().lerp(BLUE, 0.2), low = NIGHT.clone().lerp(BLUE, 0.1);
      ring.slice(0, -1).forEach((p, i) => [mid, p, ring[i + 1]].forEach((q, k) => { const c = k ? low : tone; bonePos.push(q.x, q.y, q.z - 0.02); boneTint.push(c.r, c.g, c.b); }));
      [at([0, w], e), at([0, -w], e), mid].forEach((q) => { bonePos.push(q.x, q.y, q.z - 0.02); boneTint.push(low.r, low.g, low.b); });
    });
  });
  solid(board, bonePos, boneTint);
  place(board, bones, 0.015);

  // The warning triangle, with rounded corners.
  const triangle = (r: number, round: number, n = 14) => {
    const s = new THREE.Shape(), c = [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6].map((a) => new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
    c.forEach((q, i) => {
      const a = c[(i + 2) % 3].clone().sub(q).normalize().multiplyScalar(round).add(q), b = c[(i + 1) % 3].clone().sub(q).normalize().multiplyScalar(round).add(q);
      if (i) s.lineTo(a.x, a.y); else s.moveTo(a.x, a.y);
      s.quadraticCurveTo(q.x, q.y, b.x, b.y);
    });
    s.closePath();
    return s.getPoints(n);
  };
  const outer = triangle(3.62, 0.75), inner = triangle(2.92, 0.5), frame = new THREE.Shape(outer);
  frame.holes.push(new THREE.Path(inner));
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd98a26, emissive: HOT, emissiveIntensity: 0.28, metalness: 0.15, roughness: 0.5, transparent: true });
  const plate = new THREE.Mesh(new THREE.ExtrudeGeometry(frame, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }), rimMat);
  const backMat = new THREE.MeshBasicMaterial({ color: 0x0b0803, transparent: true, side: THREE.DoubleSide }), back = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(inner)), backMat);
  const sign = new THREE.Group();
  sign.position.set(0, 0.32, -0.42);
  sign.add(plate, back);
  board.add(sign);
  const glow = new Strokes(), loop = (pts: THREE.Vector2[], z: number) => [...pts, pts[0]].map((p) => v(p.x, p.y, z));
  glow.add(loop(triangle(3.78, 0.8), 0.06), () => GOLD, () => 0.9, 0);
  glow.add(loop(triangle(2.8, 0.46), 0.03), () => GOLD, () => 0.7, 0.4);
  place(sign, glow, 0.02);

  // The hanging sign. Its letters use the page's own typeface.
  const paper = document.createElement("canvas");
  paper.width = 1400; paper.height = 400;
  const texture = new THREE.CanvasTexture(paper);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const write = () => {
    const c = paper.getContext("2d")!, family = getComputedStyle(document.body).getPropertyValue("--font-archivo") || "Arial";
    c.fillStyle = "#e39a35"; c.fillRect(0, 0, 1400, 400);
    c.save(); c.beginPath(); c.rect(0, 306, 1400, 94); c.clip(); c.fillStyle = "#050402"; c.fillRect(0, 306, 1400, 94);
    c.fillStyle = "#e39a35"; for (let x = -100; x < 1500; x += 100) { c.beginPath(); c.moveTo(x, 400); c.lineTo(x + 50, 400); c.lineTo(x + 144, 306); c.lineTo(x + 94, 306); c.fill(); }
    c.restore();
    c.fillStyle = "#050402"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `900 236px ${family}, sans-serif`;
    c.save(); c.translate(700, 168); c.scale(Math.min(1.5, 1240 / c.measureText("DANGER").width), 1); c.fillText("DANGER", 0, 0); c.restore();
    texture.needsUpdate = true;
  };
  write();
  document.fonts.ready.then(write);
  const tagMat = new THREE.MeshBasicMaterial({ map: texture, transparent: true }), tag = new THREE.Group(), face = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.057), tagMat);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.157, 0.1), rimMat);
  face.position.set(0, -0.85, 0.06); slab.position.set(0, -0.85, 0);
  tag.position.set(0, -1.62, -0.3);
  tag.add(face, slab);
  sides.forEach((s) => [0, 1, 2].forEach((i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.018, 8, 20), rimMat); m.position.set(1.45 * s, 0.02 - i * 0.12, 0); m.rotation.y = i % 2 ? Math.PI / 2 : 0; tag.add(m); }));
  board.add(tag);
  fades.push(rimMat, backMat, tagMat);

  const dots = new Dots(joints.length, 0.045), from = joints.map((j) => j.at.clone().add(v((rnd() - 0.5) * 7, (rnd() - 0.5) * 5, (rnd() - 0.5) * 4)));
  const embers = new Dots(110, 0.075), rise = Array.from({ length: 110 }, () => ({ x: (rnd() - 0.5) * 7.5, z: (rnd() - 0.5) * 2 - 0.4, o: rnd(), s: 0.05 + rnd() * 0.09 }));
  head.add(dots.points);
  root.add(embers.points);
  const q = v(0, 0, 0);
  return {
    root, labels: [],
    view: { dist: 13.9, y: 0.2, tilt: 0.02, yaw: -0.14, aspect: 1.02, sway: 0.12, bloom: 0.42 },
    tick({ t, step, p, look }) {
      const d = step > 0 ? 1 : p, gather = span(d, 0, 0.42), ink = span(d, 0.2, 1), solidity = span(d, 0.4, 0.85);
      parts.forEach((x) => x.show(ink));
      fades.forEach((m) => { m.opacity = solidity; });
      plate.visible = back.visible = tag.visible = solidity > 0;
      // The jaw drops slowly now and then, and the light in the eyes flares with it.
      const beat = t % 7, open = d < 1 ? 0 : span(beat, 4.4, 5) * (1 - span(beat, 5.5, 5.9));
      jaw.position.y = -0.2 * open;
      jaw.rotation.x = 0.1 * open;
      joints.forEach((j, i) => { q.copy(j.at); if (j.jaw) q.y -= 0.2 * open; q.lerp(from[i], 1 - gather); dots.set(i, q, ICE, 0.6 * (0.75 + 0.25 * Math.sin(t * 1.7 + i * 1.3)) * (0.4 + 0.6 * gather)); });
      dots.done();
      eyes.forEach((e) => {
        e.g.visible = d > 0.78;
        e.g.position.x = e.x + look.x * 0.09;
        e.g.position.y = e.y + look.y * 0.06;
        e.g.scale.setScalar(1 + open * 0.5 + 0.06 * Math.sin(t * 2.3));
        e.m.color.copy(GOLD).multiplyScalar(0.95 + open * 0.6);
      });
      rise.forEach((r, i) => { const u = (r.o + t * r.s) % 1; embers.set(i, q.set(r.x + Math.sin(u * 8 + i) * 0.15, mix(-3.4, 3.8, u), r.z), i % 4 ? HOT : ICE, 0.8 * Math.sin(u * Math.PI) * gather); });
      embers.done();
      head.rotation.set(-look.y * 0.14 + Math.sin(t * 0.7) * 0.012, look.x * 0.3, Math.sin(t * 0.5) * 0.015);
      sign.rotation.set(0, look.x * 0.08, Math.sin(t * 0.8) * 0.008);
      tag.rotation.z = Math.sin(t * 1.1) * 0.022;
      rimMat.emissiveIntensity = 0.26 + 0.1 * clamp(Math.sin(t * 1.4)) + open * 0.15;
    },
  };
}
