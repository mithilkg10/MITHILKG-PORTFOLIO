import * as THREE from "three";
import { Dots, HOT, ICE, clamp, metal, mix, random, span, v, type Label, type Model } from "./kit";
import { Cable, Trail, cable, desk, factory, plate } from "./iso";

const FIRMS = -1.35, GATES = -0.5, BOOK = 0.35, WATCH = 2.35;
const N = 12, BAD = 5, BITS = 16;

/** CarbonEx on four plates: a trade leaves a company, passes six checks, and is sealed into a chained ledger that the regulator can verify. */
export default function chain(): Model {
  const root = new THREE.Group(), rnd = random(8);
  const add = <M extends THREE.Material>(g: THREE.BufferGeometry, m: M, x = 0, y = 0, z = 0, to: THREE.Object3D = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  root.add(plate(3.8, 4.6, -6.3, FIRMS, 0.3, ICE).group, plate(4.9, 2.7, -1.35, GATES, 0.2, 0x7fb4ff).group, plate(5.4, 4.7, 4.75, BOOK, 0.2, 0x8ff0df).group, plate(2.6, 1.6, 0.3, WATCH, -2.6, 0x8294aa).group);

  const firms = [[-7.2, -1], [-5.5, -1], [-7.2, 0.6], [-5.5, 0.6]].map(([x, z]) => { const d = factory(x, FIRMS, z, 1.15); root.add(d.group); return d; });
  const officer = desk(0.3, WATCH, -2.6, 1.35);
  root.add(officer.group);

  // Six gates, one for each check made before a trade is recorded.
  const gates = Array.from({ length: 6 }, (_, i) => {
    const mat = metal(0x3b5273, ICE, 0.08), g = new THREE.Group();
    mat.metalness = 0.12;
    [-0.5, 0.5].forEach((z) => add(new THREE.BoxGeometry(0.13, 1.05, 0.13), mat, 0, 0.525, z, g));
    add(new THREE.BoxGeometry(0.15, 0.15, 1.15), mat, 0, 1.1, 0, g);
    const lamp = add(new THREE.SphereGeometry(0.1, 18, 12), new THREE.MeshBasicMaterial({ color: ICE }), 0, 1.29, 0, g);
    g.position.set(-3.25 + i * 0.76, GATES, 0.2);
    root.add(g);
    return { mat, lamp, x: g.position.x };
  });

  // The ledger winds back and forth in three rows of four, so every block touches the one before it.
  const at = (i: number) => { const row = Math.floor(i / 4), col = i % 4; return v(3 + (row % 2 ? 3 - col : col) * 1.17, BOOK + 0.36, -1.35 + row * 1.5); };
  const cube = new THREE.BoxGeometry(0.72, 0.62, 0.72), bit = new THREE.BoxGeometry(0.115, 0.05, 0.115), tight = new THREE.BoxGeometry(0.46, 0.13, 0.13), deep = new THREE.BoxGeometry(0.13, 0.13, 0.8);
  const outline = new THREE.EdgesGeometry(cube);
  const blocks = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(), mat = metal(0x274058, ICE, 0.08), edge = new THREE.LineBasicMaterial({ color: ICE });
    mat.metalness = 0.12;
    add(cube, mat, 0, 0, 0, g);
    g.add(new THREE.LineSegments(outline, edge));
    // The fingerprint on the lid stands for the block's hash. An edit changes it.
    const lit = new THREE.MeshBasicMaterial({ color: ICE }), code = Array.from({ length: BITS }, () => rnd()), bits = code.map((_, k) => add(bit, lit, (k % 4 - 1.5) * 0.155, 0.32, (Math.floor(k / 4) - 1.5) * 0.155, g));
    g.position.copy(at(i));
    root.add(g);
    return { g, mat, edge, lit, code, bits };
  });
  const joins = Array.from({ length: N - 1 }, (_, i) => {
    const a = at(i), b = at(i + 1), mat = new THREE.MeshBasicMaterial({ color: ICE }), c = a.clone().lerp(b, 0.5);
    const m = add(a.z === b.z ? tight : deep, mat, c.x, c.y, c.z);
    return { m, mat };
  });

  const coin = new THREE.Group(), gold = metal(0x4fb8c9, ICE, 0.55);
  gold.metalness = 0.1;
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.09, 32), gold, 0, 0, 0, coin).rotation.z = Math.PI / 2;
  add(new THREE.TorusGeometry(0.33, 0.022, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0, coin).rotation.y = Math.PI / 2;
  root.add(coin);
  const start = firms[3].group.position.clone().add(v(0.3, 0.8, 0)), entry = v(-3.7, GATES + 0.58, 0.2), leave = v(1, GATES + 0.58, 0.2), end = at(N - 1);
  const approach = cable(start, entry, 1), last = cable(leave, end, 2);
  const wake = new Dots(40, 0.14), smoke = new Dots(64, 0.2), burst = new Dots(60, 0.13);
  root.add(wake.points, smoke.points, burst.points);
  const spray = Array.from({ length: 60 }, () => v(rnd() - 0.5, rnd() * 0.7, rnd() - 0.5).normalize().multiplyScalar(0.7 + rnd() * 0.6));

  // Verification: a frame that steps from block to block.
  const frameMat = new THREE.MeshBasicMaterial({ color: 0xffffff }), frame = add(new THREE.TorusGeometry(0.66, 0.035, 8, 4), frameMat);
  frame.rotation.set(Math.PI / 2, 0, Math.PI / 4);
  const alarm = new Trail([at(BAD).add(v(0, 0.45, 0)), v(3.4, WATCH + 0.6, -1.2), v(0.55, WATCH + 0.55, -2.5)]);
  root.add(alarm.mesh);
  const cables = [new Cable(cable(v(-4.4, FIRMS, 0.2), v(-3.8, GATES, 0.2))), new Cable(cable(v(1.1, GATES, 0.2), v(2.05, BOOK, 0.2))), new Cable(cable(v(1.6, WATCH, -2.4), v(3, BOOK, -2.1)))];
  cables.forEach((c) => root.add(c.mesh));
  const path = (u: number, q: THREE.Vector3) => (u < 0.22 ? approach.getPoint(u / 0.22, q) : u < 0.8 ? q.lerpVectors(entry, leave, (u - 0.22) / 0.58) : last.getPoint((u - 0.8) / 0.2, q));
  const q = v(0, 0, 0), tip = v(0, 0, 0);
  const labels: Label[] = [
    { text: "Companies", note: "Buy and sell carbon credits", part: 1, at: v(-6.2, FIRMS, 2.95) }, { text: "Six checks", note: "All must pass", part: 2, at: v(-1.5, GATES, 1.95) }, { text: "Regulator", note: "Warned when a record changes", part: 4, when: [3], at: v(0.2, WATCH + 1.25, -2.6) }, { text: "Ledger", note: "Each block holds the last one's hash", part: 3, when: [1, 2, 3], at: v(4.6, BOOK, 2.95) },
    { text: "New trade", at: tip, tone: "ice" }, { text: "Edited record", at: at(BAD).add(v(0, 0.78, 0)), tone: "tag", small: true },
  ];

  return {
    root, labels,
    view: { dist: 18.4, y: 0.62, tilt: 0.6, yaw: 0.16, aspect: 1.95, sway: 0.04, bloom: 0.3 },
    focus: (step, p) => step === 0 ? (p < 0.3 ? [-5, -0.3, 0.4, 6.6, 5.4] : [-1.8, 0.1, 0.4, 6.4, 5]) : step < 3 ? [4.7, 0.8, 0.4, 6.4, 5.2] : [3, 1.5, -0.7, 8.4, 6.4],
    tick({ t, step, p }) {
      const go = step === 0 ? span(p, 0.02, 0.9) * 0.8 : step === 1 ? mix(0.8, 1, span(p, 0.02, 0.3)) : 1;
      const seal = step === 0 ? 0 : step === 1 ? span(p, 0.3, 0.55) : 1, edit = step === 2 ? span(p, 0.12, 0.3) : step === 3 ? 1 : 0;
      const walk = step === 3 ? Math.min(BAD, span(p, 0.02, 0.5) * BAD * 1.05) : step === 1 ? span(p, 0.5, 0.95) * (N - 1) : -1, caught = step === 3 ? span(p, 0.5, 0.6) : 0;
      cables.forEach((c) => c.run(t));
      firms.forEach((d, i) => d.state(0, i === 3 && step === 0 ? 1 - p : 0.15));
      for (let i = 0; i < 64; i++) {
        const f = firms[i % 4].group.position, u = (i / 64 * 4 + t * 0.16) % 1;
        smoke.set(i, q.set(f.x + 0.42 + u * 0.35, FIRMS + 1.45 + u * 1.1, f.z - 0.16 + Math.sin(u * 5 + i) * 0.1), ICE, 0.22 * Math.sin(u * Math.PI));
      }
      smoke.done();
      path(go, coin.position);
      coin.visible = seal < 0.4;
      coin.rotation.x = t * 1.6;
      coin.scale.setScalar(1 - clamp(seal * 2.4) * 0.8);
      tip.copy(seal > 0.3 ? end : coin.position).y += seal > 0.3 ? 0.78 : 0.62;
      for (let i = 0; i < 40; i++) wake.set(i, path(Math.max(0, go - i * 0.004), q), ICE, (1 - i / 40) * (coin.visible ? 1.1 : 0));
      wake.done();
      gates.forEach((g) => {
        const done = step > 0 ? 1 : clamp((coin.position.x - g.x) * 5), near = step === 0 ? Math.max(0, 1 - Math.abs(coin.position.x - g.x) * 2.4) : 0;
        g.mat.emissiveIntensity = 0.05 + done * 0.22 + near * 0.5;
        g.lamp.material.color.copy(ICE).multiplyScalar(0.16 + done * 0.9);
        g.lamp.scale.setScalar(1 + near * 0.6);
      });
      blocks.forEach((b, i) => {
        const bad = i === BAD ? edit : 0, seen = walk >= 0 ? Math.max(0, 1 - Math.abs(walk - i) * 1.3) : 0, passed = walk >= i - 0.2 ? 1 : 0, lost = i > BAD ? caught : 0;
        const born = i === N - 1 ? seal : 1;
        b.g.visible = born > 0.01;
        b.g.scale.setScalar(Math.max(0.01, born) * (1 + (i === N - 1 && step === 1 ? 0.22 * Math.sin(seal * Math.PI) : 0)));
        b.g.position.copy(at(i));
        b.g.position.y += bad * 0.12 + (i === BAD && step === 2 ? Math.sin(t * 42) * 0.03 * Math.sin(clamp((p - 0.08) * 4) * Math.PI) : 0);
        b.mat.color.set(0x274058).lerp(HOT, bad * 0.6).multiplyScalar(1 - lost * 0.6);
        b.mat.emissive.copy(ICE).lerp(HOT, bad);
        b.mat.emissiveIntensity = 0.07 + seen * 0.35 + bad * 0.2 + passed * 0.08;
        b.edge.color.copy(ICE).lerp(HOT, bad).multiplyScalar(1 - lost * 0.7);
        b.lit.color.copy(ICE).lerp(HOT, bad).multiplyScalar((0.75 + seen * 0.4) * (1 - lost * 0.75));
        b.bits.forEach((m, k) => { const c = bad > 0.5 ? (b.code[k] * 7.3 + (step === 2 && p < 0.45 ? Math.floor(t * 14) * 0.37 : 0.4)) % 1 : b.code[k]; m.visible = c > 0.42 && (i !== N - 1 || k / BITS < seal); });
      });
      joins.forEach((j, i) => {
        const torn = i === BAD ? edit : 0, fresh = i === N - 2 ? seal : 1, lost = i > BAD ? caught : 0;
        j.m.visible = fresh > 0.9 && !(torn > 0.5 && Math.sin(t * 9) > 0.2);
        j.mat.color.copy(ICE).lerp(HOT, torn).multiplyScalar(1 - lost * 0.7);
      });
      frame.visible = walk >= 0 && !(step === 1 && p > 0.97);
      const k = Math.min(N - 2, Math.floor(Math.max(0, walk))), f = clamp((walk - k - 0.35) / 0.3);
      frame.position.copy(at(k)).lerp(at(k + 1), f).y -= 0.18;
      frameMat.color.set(0xffffff).lerp(HOT, caught);
      frame.scale.setScalar(1 + caught * 0.08 * Math.sin(t * 7));
      alarm.grow(step === 3 ? span(p, 0.55, 0.75) : 0);
      officer.state(step === 3 ? span(p, 0.68, 0.78) : 0, step === 1 ? 0.6 : 0.2);
      spray.forEach((d, i) => { const u = (t * 0.7 + i / 60) % 1; burst.set(i, q.copy(at(BAD)).addScaledVector(d, 0.5 + u * 0.7), HOT, Math.max(step === 2 ? edit * 0.7 : 0, caught) * (1 - u)); });
      burst.done();
      labels[4].show = step < 2;
      labels[0].when = step === 0 && p < 0.3 ? [0] : [];
      labels[1].when = step === 0 && p >= 0.3 ? [0] : [];
      labels[5].show = edit > 0.5;
    },
  };
}
