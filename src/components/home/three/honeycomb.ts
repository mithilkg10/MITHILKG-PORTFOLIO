import * as THREE from "three";
import { Dots, HOT, ICE, clamp, metal, mix, random, span, v, type Label, type Model } from "./kit";
import { Cable, Trail, cable, desk, plate, server, switchBox, threat } from "./iso";

const NET = -1.55, BRAIN = -0.35, TRAP = -1.75, LOG = 0.95;
/** Weights and the default limit from backend/hybrid_decision.py and app.py, with the opening scores of the demo below the model. */
const votes = [{ name: "XGBoost", weight: 0.4, score: 0.82 }, { name: "CNN-LSTM", weight: 0.4, score: 0.74 }, { name: "DQN", weight: 0.2, score: 1 }];
const LIMIT = 0.65, TALL = 2.5;

/** ABHEDYA on four plates: captured traffic streams through Kafka, three models fill one score, and a suspect over the limit is led into the honeypot. */
export default function honeycomb(): Model {
  const root = new THREE.Group(), rnd = random(13);
  const glowing = (color: THREE.Color, k = 0.3) => { const m = metal(0x35607a, color, k); m.metalness = 0.12; return m; };
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
  root.add(plate(4.3, 4.4, -5.9, NET, 0.2, ICE).group, plate(6.1, 4.3, 0.1, BRAIN, -0.1, 0x7fb4ff).group, plate(3.5, 2.6, 5.7, LOG, -1.7, 0x8ff0df).group, plate(4.3, 3.5, 5.3, TRAP, 2.1, HOT).group);

  // The monitored network, and the sensor every packet passes.
  const desks = [[-7.2, -1.1], [-6, -1.1], [-7.2, 0.3], [-6, 0.3]].map(([x, z]) => { const d = desk(x, NET, z, 1.05); root.add(d.group); return d; });
  const sensor = switchBox(-4.5, NET, 0.1, 1.05), foe = threat(-6.9, NET + 0.7, 1.75, 0.8);
  root.add(sensor.group, foe);
  const eye = add(new THREE.TorusGeometry(0.62, 0.03, 8, 64), new THREE.MeshBasicMaterial({ color: ICE }), -4.5, NET + 0.55, 0.1);

  // Kafka: one lane to each model.
  const spots = [-2.2, -0.72, 0.76].map((x) => v(x, BRAIN, -0.75)), heart = v(2.15, BRAIN, 0.6);
  const lanes = spots.map((s, i) => new THREE.CubicBezierCurve3(v(-4.4, NET + 0.45, 0.4 - i * 0.3), v(-3.9 + i * 0.3, NET + 2.9 + i * 0.5, 0.1), v(s.x - 0.5 - i * 0.4, BRAIN + 3 + i * 0.35, s.z), s.clone().add(v(0, 1.75, 0))));
  const pipe = new THREE.MeshStandardMaterial({ color: ICE, transparent: true, opacity: 0.13, depthWrite: false, roughness: 0.3 });
  lanes.forEach((c) => add(new THREE.TubeGeometry(c, 48, 0.085, 10), pipe));

  // Three models, each drawn as what it is: a tree, a stack of layers, and a loop that learns.
  const minds = spots.map((s, i) => {
    const g = new THREE.Group(), glow = glowing(ICE), base = glowing(ICE, 0.05);
    g.position.copy(s);
    root.add(g);
    add(new THREE.CylinderGeometry(0.62, 0.68, 0.2, 6), base, 0, 0.1, 0, g);
    if (i === 0) {
      const nodes = [v(0, 1.45, 0), v(-0.34, 1.02, 0), v(0.34, 1.02, 0), ...[-0.52, -0.18, 0.18, 0.52].map((x) => v(x, 0.56, 0))];
      nodes.forEach((n) => add(new THREE.SphereGeometry(0.115, 20, 14), glow, n.x, n.y, n.z, g));
      [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => add(new THREE.TubeGeometry(new THREE.LineCurve3(nodes[a], nodes[b]), 1, 0.032, 6), glow, 0, 0, 0, g));
    } else if (i === 1) [1.05, 0.88, 0.7, 0.52, 0.34].forEach((h, k) => add(new THREE.BoxGeometry(0.09, h, h * 0.8), glow, -0.46 + k * 0.23, 0.88, 0, g));
    else {
      add(new THREE.IcosahedronGeometry(0.2, 1), glow, 0, 0.92, 0, g);
      [0, 1].forEach((k) => { add(new THREE.TorusGeometry(0.44 + k * 0.13, 0.035, 8, 48, 5.2), glow, 0, 0.92, 0, g).name = "loop"; });
    }
    return { g, glow, base };
  });
  const wires = spots.map((s) => new Cable(cable(s.clone().add(v(0.2, 0.08, 0.55)), heart.clone().add(v(-0.42, 0.08, (s.x + 0.72) * -0.12)))));
  const bridges = [new Cable(cable(v(3.15, BRAIN, -0.9), v(3.95, LOG, -1.5))), new Cable(cable(v(3.15, BRAIN, 1.4), v(3.4, TRAP, 1.6)))];
  [...wires, ...bridges].forEach((c) => root.add(c.mesh));

  // The score: a glass column that the three votes fill, with the limit marked as a ring.
  add(new THREE.CylinderGeometry(0.42, 0.42, TALL, 40, 1, true), new THREE.MeshStandardMaterial({ color: ICE, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }), heart.x, BRAIN + TALL / 2 + 0.05, heart.z);
  [0.02, TALL + 0.05].forEach((y) => { add(new THREE.TorusGeometry(0.44, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color: ICE }), heart.x, BRAIN + y, heart.z).rotation.x = Math.PI / 2; });
  const mark = add(new THREE.TorusGeometry(0.56, 0.035, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff }), heart.x, BRAIN + 0.05 + LIMIT * TALL, heart.z);
  mark.rotation.x = Math.PI / 2;
  const shares = votes.map((x) => { const mat = glowing(ICE, 0.35), m = add(new THREE.CylinderGeometry(0.33, 0.33, 1, 6), mat, heart.x, 0, heart.z); return { m, mat, h: x.weight * x.score * TALL }; });

  // The honeypot: a comb whose walls close around a decoy server.
  const nest = v(5.3, TRAP, 2.1), decoy = server(5.3, TRAP, 2.1, 0.85), R = 0.42;
  root.add(decoy.group);
  const comb: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; ring: number; a: number }[] = [];
  for (let q = -2; q <= 2; q++) for (let r = Math.max(-2, -q - 2); r <= Math.min(2, -q + 2); r++) {
    if (!q && !r) continue;
    const x = R * 1.04 * Math.sqrt(3) * (q + r / 2), z = R * 1.04 * 1.5 * r, ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
    const mat = metal(0x9a6420, HOT, 0.12);
    mat.metalness = 0.15;
    comb.push({ m: add(new THREE.CylinderGeometry(R * 0.94, R * 0.94, 1, 6), mat, nest.x + x, 0, nest.z + z), mat, ring, a: Math.atan2(z, x) });
  }
  const console_ = desk(5.1, LOG, -1.6, 1.4), store = server(6.6, LOG, -1.8, 1.05);
  root.add(console_.group, store.group);

  const crown = v(heart.x, BRAIN + TALL + 0.1, heart.z);
  const lure = new Trail([v(heart.x + 0.25, BRAIN + LIMIT * TALL + 0.4, heart.z + 0.1), v(4.2, TRAP + 2.9, 1.7), v(5.3, TRAP + 1.15, 2.1)]);
  const strike = new Trail([foe.position.clone(), v(-5.6, NET + 0.5, 1.2), v(-4.55, NET + 0.4, 0.15)]);
  const notes = new Trail([v(5.5, TRAP + 1.2, 1.9), v(6.9, TRAP + 2.6, 0.6), v(6.6, LOG + 1.3, -1.6)], ICE, 0.045);
  notes.mesh.material.color.set(0x4fb8c9);
  root.add(lure.mesh, strike.mesh, notes.mesh);
  const exit = cable(crown, v(5.1, LOG + 0.7, -1.5), 0.7);

  const n = 150, beads = new Dots(n, 0.18), seeds = Array.from({ length: n }, (_, i) => ({ d: i % 4, lane: i % 3, o: rnd(), evil: i % 5 === 0, j: v(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.12) }));
  root.add(beads.points);
  const q = v(0, 0, 0);
  const labels: Label[] = [
    { text: "Attacker", at: v(-6.9, NET + 1.45, 1.75), tone: "tag", small: true }, { text: "Network", note: "Every packet is captured", part: 1, when: [0], at: v(-5.7, NET, 2.7) },
    { text: "Kafka stream", at: v(-4.35, NET + 3, 0.1) },
    ...votes.map((x, i): Label => ({ text: `${x.name} ${x.weight * 100}%`, at: spots[i].clone().add(v(0, 0, 0.95)), small: true })),
    { text: "Limit 0.65", at: v(3.25, BRAIN + 0.05 + LIMIT * TALL, heart.z), small: true }, { text: "Score 0.82", at: v(heart.x, BRAIN + TALL + 0.42, heart.z), tone: "hot" },
    { text: "Honeypot", note: "A decoy that traps the attacker", part: 3, when: [2, 3], at: v(5.3, TRAP, 4.2), tone: "hot" }, { text: "Dashboard", note: "Shows what was recorded", part: 4, when: [3], at: v(5.5, LOG, -0.1) },
    { text: "AI scoring", note: "Three models fill one score", part: 2, when: [1], at: v(0, BRAIN, 2.35) },
  ];

  return {
    root, labels,
    view: { dist: 18.6, y: -0.9, tilt: 0.56, yaw: 0.2, aspect: 1.95, sway: 0.04, bloom: 0.3 },
    focus: (step) => step === 0 ? [-4.3, -0.3, 0.6, 6.8, 5.6] : step === 1 ? [0.2, 0.5, 0.5, 6.6, 5.4] : step === 2 ? [4, -0.4, 1.4, 7, 6.8] : [5.4, -0.4, 1, 5.6, 7],
    tick({ t, step, p }) {
      const seenIt = step > 0 ? 1 : span(p, 0.1, 0.6), full = (i: number) => (step > 1 ? 1 : step === 1 ? span(p, 0.08 + i * 0.2, 0.28 + i * 0.2) : 0);
      const over = step > 1 ? 1 : step === 1 ? span(p, 0.62, 0.72) : 0, led = step > 2 ? 1 : step === 2 ? span(p, 0.05, 0.5) : 0, shut = step > 2 ? 1 : step === 2 ? span(p, 0.45, 0.7) : 0;
      const told = step === 3 ? span(p, 0.1, 0.5) : 0;
      foe.rotation.y = t * 0.5;
      [...wires, ...bridges].forEach((c) => c.run(t));
      desks.forEach((d, i) => d.state(0, Math.max(0, Math.sin(t * 2 + i * 1.7)) ** 4));
      sensor.state(seenIt * 0.5, 0.6);
      eye.rotation.y = t * 0.9;
      strike.grow(seenIt, 1);
      seeds.forEach((s, i) => {
        const u = (s.o + t * 0.1) % 1, from = desks[s.d].group.position;
        if (u < 0.2) q.set(mix(from.x, -4.5, u / 0.2), NET + 0.4 + Math.sin(u / 0.2 * Math.PI) * 0.3, mix(from.z, 0.1, u / 0.2));
        else if (u < 0.62) lanes[s.lane].getPoint((u - 0.2) / 0.42, q);
        else exit.getPoint((u - 0.62) / 0.38, q);
        const bad = s.evil && u >= 0.2 && u < 0.62 && seenIt > 0.5;
        beads.set(i, q.add(s.j), bad ? HOT : ICE, (s.evil && (u < 0.2 || u >= 0.62) ? 0 : 1.05) * clamp(u * 14) * clamp((1 - u) * 12));
      });
      beads.done();
      let floor = BRAIN + 0.05;
      shares.forEach((x, i) => {
        const h = Math.max(0.001, x.h * full(i));
        x.m.scale.y = h;
        x.m.position.y = floor + h / 2;
        x.m.visible = full(i) > 0.01;
        floor += h;
        x.mat.color.set([0x3f8f9c, 0x35708f, 0x9fe4ec][i]).lerp(HOT, over * (i === 1 ? 0.7 : 0.9));
        x.mat.emissive.copy(ICE).lerp(HOT, over);
        x.mat.emissiveIntensity = 0.22 + 0.06 * Math.sin(t * 3 + i);
        const busy = step === 1 ? full(i) * (1 - over * 0.5) : step === 0 ? 0.15 : 0.4;
        minds[i].glow.emissiveIntensity = 0.12 + busy * 0.6;
        minds[i].base.emissiveIntensity = 0.03 + busy * 0.2;
        minds[i].g.children.forEach((c, k) => { if (c.name === "loop") c.rotation.set(t * (k % 2 ? 0.7 : -0.5), t * 0.9 + k, 0); });
      });
      mark.scale.setScalar(1 + over * 0.07 * Math.sin(t * 5));
      lure.grow(led, 1);
      notes.grow(told);
      decoy.state(shut * 0.5);
      comb.forEach((c) => {
        const wave = 0.5 + 0.5 * Math.sin(t * 2.4 - c.ring * 1.2 + c.a), h = c.ring === 1 ? mix(0.2, 0.72, shut) : mix(0.12, 0.3, shut) + wave * 0.06;
        c.m.scale.y = h;
        c.m.position.y = TRAP + h / 2;
        c.mat.emissiveIntensity = 0.06 + shut * (0.16 + wave * 0.24);
      });
      console_.state(0, Math.max(told, 0.25));
      store.state(0, told * (0.6 + 0.4 * Math.sin(t * 6)));
      labels[6].show = step < 2;
      labels[7].show = over > 0.5;
    },
  };
}
