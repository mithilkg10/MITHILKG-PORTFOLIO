import * as THREE from "three";
import { Dots, HOT, ICE, clamp, metal, mix, random, span, v, type Label, type Model } from "./kit";
import { Cable, Trail, cable, desk, phone, plate, server } from "./iso";

/** Weights of all 35 rules in VETO/src/engine/rules.ts, in file order. The last four are trust rules, which lower the score. */
const weights = [10, 18, 6, 12, 10, 12, 12, 8, 14, 6, 12, 22, 15, 16, 12, 10, 20, 24, 12, 6, 6, 8, 6, 6, 14, 12, 15, 15, 25, 20, 8, -20, -8, -18, -4];

/** Veto on four plates: customers pay, 35 rule bars score each payment, risky ones wait at the investigator's desk, the rest reach the bank. */
export default function fraud(): Model {
  const root = new THREE.Group(), rnd = random(3), Y = -0.6;
  root.add(plate(3.2, 4.2, -5.6, Y, 0, ICE).group, plate(4.8, 4.8, 0, Y + 0.5, -0.5, 0x7fb4ff).group, plate(3, 3.6, 5.7, Y + 1.2, -0.7, 0x8ff0df).group);
  const hold = plate(3.8, 2.1, 1.2, Y - 1.15, 3.5, HOT);
  root.add(hold.group);

  const phones = Array.from({ length: 8 }, (_, i) => { const d = phone(-6.5 + (i % 2) * 1.5 + (Math.floor(i / 2) % 2) * 0.3, Y, -1.45 + Math.floor(i / 2) * 1, 1.05); root.add(d.group); return d; });
  const banks = [-1.55, -0.65, 0.25].map((z, i) => { const d = server(5.9 + i * 0.1, Y + 1.2, z, 1.15); root.add(d.group); return d; });
  const analyst = desk(2.2, Y - 1.15, 3.5, 1.4);
  root.add(analyst.group);

  // One standing bar for each rule. Its height is the rule's weight; the cool ones lower the score.
  const gate = v(0, Y + 0.5, -0.5), top = Math.max(...weights.map(Math.abs));
  const bars = weights.map((w, i) => {
    const a = i / weights.length * Math.PI * 2, h = 0.16 + Math.abs(w) / top * 0.86, tone = w > 0 ? HOT : ICE;
    const mat = metal(w > 0 ? 0xa8742f : 0x3f8694, tone, 0.1);
    mat.metalness = 0.1;
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, h, 0.19), mat);
    m.position.set(gate.x + Math.cos(a) * 1.85, gate.y + h / 2, gate.z + Math.sin(a) * 1.85);
    m.rotation.y = -a;
    root.add(m);
    return { mat, a };
  });
  const rings = [0.75, 1.15].map((r) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 96), new THREE.MeshBasicMaterial({ color: ICE })); m.rotation.x = Math.PI / 2; m.position.copy(gate).setY(gate.y + 0.04); root.add(m); return m; });

  const inlet = cable(v(-4.4, Y + 0.3, 0), v(0, gate.y + 0.75, -0.5), 1.1), outlet = cable(v(0, gate.y + 0.75, -0.5), v(5.5, Y + 1.7, -0.7), 1), detour = cable(v(0, gate.y + 0.75, -0.5), v(0.4, Y - 0.7, 3.5), 0.4);
  const cables = [new Cable(cable(v(-4, Y, 0), v(-2.4, Y + 0.5, -0.3))), new Cable(cable(v(2.4, Y + 0.5, -0.5), v(4.2, Y + 1.2, -0.7))), new Cable(cable(v(0.6, Y + 0.5, 1.9), v(0.9, Y - 1.15, 2.45)))];
  cables.forEach((c) => root.add(c.mesh));
  const path = new Trail(detour.getPoints(6)), freed = new Trail([v(1.2, Y - 0.7, 3.1), v(4.6, Y + 0.6, 2.2), v(5.6, Y + 1.7, 0.3)], ICE, 0.05);
  freed.mesh.material.color.set(0x4fb8c9);
  root.add(path.mesh, freed.mesh);

  const n = 144, coins = new Dots(n, 0.21), flow = Array.from({ length: n }, (_, i) => ({ o: rnd(), s: 0.09 + rnd() * 0.07, j: v(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.5), risky: i % 9 === 0 }));
  root.add(coins.points);
  // Payments on hold stand in front of the investigator.
  const held = Array.from({ length: 6 }, (_, i) => {
    const mat = metal(0xb07a35, HOT, 0.3), m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 28), mat);
    mat.metalness = 0.15;
    root.add(m);
    return { m, mat, x: -0.1 + (i % 3) * 0.55, z: 3.15 + Math.floor(i / 3) * 0.65, ok: i % 3 !== 1 };
  });
  const labels: Label[] = [
    { text: "Customers", note: "Payments leave their phones", part: 1, when: [0], at: v(-5.6, Y, 2.65) }, { text: "35 rules", note: "Each bar adds to the risk score", part: 2, when: [1], at: v(-1.3, Y + 0.5, 2.35) }, { text: "Bank", note: "Safe payments arrive", part: 4, when: [0, 3], at: v(5.8, Y + 1.2, 1.6) },
    { text: "Investigator", note: "Risky payments wait here", part: 3, when: [2, 3], at: v(1.3, Y - 1.15, 5.1), tone: "hot" },
  ];
  const q = v(0, 0, 0);

  return {
    root, labels,
    view: { dist: 19.2, y: -0.62, tilt: 0.6, yaw: 0.24, aspect: 1.95, sway: 0.04, bloom: 0.32 },
    focus: (step) => step === 0 ? [-3.8, -0.1, 0.4, 7.8, 5] : step === 1 ? [0, 0.2, -0.2, 6, 5] : step === 2 ? [0.8, -0.8, 2, 6.2, 6.4] : [3.2, -0.3, 2, 8, 6.6],
    tick({ t, step, p }) {
      const scan = step > 0 ? 1 : 0, stopping = step > 1 ? 1 : 0, decide = step === 3 ? span(p, 0.2, 0.6) : 0;
      cables.forEach((c) => c.run(t));
      phones.forEach((d, i) => d.state(0, Math.max(0, Math.sin(t * 2.2 + i * 1.9)) ** 6 * 2));
      banks.forEach((d, i) => d.state(0, Math.max(0, Math.sin(t * 3 + i)) ** 4));
      analyst.state(0, step === 3 ? 1 : stopping * 0.4);
      const sweep = (t * 1.4) % (Math.PI * 2);
      bars.forEach((b) => {
        const near = Math.max(0, 1 - Math.abs(((b.a - sweep + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 1.4);
        b.mat.emissiveIntensity = 0.06 + scan * (0.12 + near * 0.5);
      });
      rings.forEach((r, i) => { r.scale.setScalar(1 + 0.05 * Math.sin(t * 2.4 + i * 2)); (r.material as THREE.MeshBasicMaterial).color.copy(stopping && i === 0 ? HOT : ICE); });
      flow.forEach((f, i) => {
        const u = (f.o + t * f.s) % 1, a = clamp(u * 2), b = clamp(u * 2 - 1), off = f.risky && stopping;
        if (b <= 0) inlet.getPoint(a, q); else (off ? detour : outlet).getPoint(b, q);
        q.addScaledVector(f.j, mix(1, 0.35, b > 0 ? 1 - b : a));
        coins.set(i, q, f.risky && scan && u > 0.35 ? HOT : ICE, 1.1 * clamp(u * 10) * clamp((1 - u) * 10));
      });
      coins.done();
      path.grow(step === 2 ? span(p, 0.05, 0.4) : stopping, step === 3 ? 0.9 : 1);
      freed.grow(decide);
      held.forEach((h, i) => {
        const here = step > 2 ? 1 : step === 2 ? span(p, 0.3 + i * 0.06, 0.45 + i * 0.06) : 0, gone = h.ok ? decide : 0;
        h.m.visible = here > 0.01 && gone < 0.98;
        h.m.position.set(mix(h.x, 5.6, gone), Y - 1.05 + Math.sin(gone * Math.PI) * 1.1 + gone * 2.6 + 0.04 * Math.sin(t * 2 + i), mix(h.z, 0.2, gone));
        h.m.scale.setScalar(Math.max(0.01, here * (h.ok ? 1 : 1 - decide * 0.35)));
        h.mat.emissive.copy(HOT).lerp(ICE, h.ok ? decide : 0);
        h.mat.color.set(0xb07a35).lerp(h.ok ? ICE : new THREE.Color(0x40220c), decide * 0.8);
      });
    },
  };
}
