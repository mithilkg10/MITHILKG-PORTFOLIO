import * as THREE from "three";
import { DEEP, Dots, HOT, ICE, clamp, metal, mix, random, span, v, type Label, type Model } from "./kit";

/** Weights of all 35 rules in VETO/src/engine/rules.ts, in file order. The last four are trust rules, which lower the score. */
const weights = [10, 18, 6, 12, 10, 12, 12, 8, 14, 6, 12, 22, 15, 16, 12, 10, 20, 24, 12, 6, 6, 8, 6, 6, 14, 12, 15, 15, 25, 20, 8, -20, -8, -18, -4];
const R = 1.75;

/** Payments fly through a ring made of Veto's 35 rules. Bar length is the rule's real weight. Risky payments are held in orbit. */
export default function fraud(): Model {
  const root = new THREE.Group();
  const rnd = random(23);
  const ring = new THREE.Group();
  root.add(ring);
  const bars = weights.map((w, i) => {
    const a = i / weights.length * Math.PI * 2, len = 0.22 + Math.abs(w) / 25 * 1.15, trust = w < 0;
    const mat = metal(trust ? 0x24505c : 0x4a3617, trust ? ICE : HOT, 0.3);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.17, len, 0.36), mat);
    const r = R + len / 2;
    m.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
    m.rotation.z = a - Math.PI / 2;
    ring.add(m);
    return { mat, m, a };
  });
  const hoop = (r: number, k: number, c: THREE.Color) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(r, k, 10, 160), new THREE.MeshBasicMaterial({ color: c }));
    root.add(m);
    return m;
  };
  hoop(R - 0.06, 0.022, ICE);
  const orbit = hoop(1.05, 0.008, HOT);

  // Money flows along the z axis, spread wide at both ends and pinched at the ring.
  const n = 900, flow = new Dots(n, 0.12);
  const seeds = Array.from({ length: n }, () => ({ o: rnd(), a: rnd() * Math.PI * 2, r: Math.sqrt(rnd()), s: 0.045 + rnd() * 0.03 }));
  const held = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), metal(0x4a3617, HOT, 0.6));
    root.add(m);
    return { m, a: i / 7 * Math.PI * 2, delay: i * 0.05, from: v(-2.2 + rnd() * 4.4, -1.4 + rnd() * 2.8, 7.5) };
  });
  root.add(flow.points);
  root.rotation.y = 0;
  const labels: Label[] = [
    { text: "Payments in", at: v(0, -1.7, 4), tone: "ice" },
    { text: "35 rules", at: v(0, R + 1.6, 0), tone: "hot" },
    { text: "Held", at: v(0, 0, 0), tone: "hot" },
    { text: "Sent", at: v(0, -1.7, -4.6), tone: "ice" },
  ];
  const q = v(0, 0, 0);

  return {
    root, labels,
    view: { dist: 16.5, y: 0, tilt: 0.2, yaw: 1.02, aspect: 1.5, sway: 0.2 },
    tick({ t, step, p }) {
      const scan = step === 1 ? 1 : 0, hold = step > 2 ? 1 : step === 2 ? p : step === 1 ? 0 : 0, decide = step === 3 ? span(p, 0.25, 0.7) : 0;
      labels[2].show = step >= 2 && decide < 0.5;
      ring.rotation.z = t * 0.07;
      const sweep = (t * 2.2) % (Math.PI * 2);
      bars.forEach((b, i) => {
        let d = Math.abs(b.a - sweep); d = Math.min(d, Math.PI * 2 - d);
        const k = Math.max(0, 1 - d * 1.1) * (0.35 + scan * 0.9);
        b.mat.emissiveIntensity = 0.14 + k * 0.55 + (step >= 2 && i % 5 === 1 ? 0.25 : 0);
        b.m.position.z = Math.max(0, k - 0.35) * 0.3;
      });
      seeds.forEach((s, i) => {
        const u = (s.o + t * s.s) % 1, z = mix(8, -8, u), open = mix(0.62, 2.5, Math.pow(Math.abs(z) / 8, 1.5));
        q.set(Math.cos(s.a + z * 0.12) * s.r * open * 1.2, Math.sin(s.a + z * 0.12) * s.r * open * 0.9, z);
        const past = z < 0 ? 1 : 0;
        flow.set(i, q, past ? ICE : i % 9 === 0 ? HOT : ICE, (past && i % 9 === 0 ? 0 : 0.85) * clamp(u * 10) * clamp((1 - u) * 10));
      });
      flow.done();
      orbit.visible = step >= 2;
      (orbit.material as THREE.MeshBasicMaterial).color.copy(HOT).lerp(DEEP, decide);
      held.forEach((h, i) => {
        const k = span(hold, h.delay, h.delay + 0.45);
        const a = h.a + t * 0.6;
        q.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0);
        h.m.position.copy(h.from).lerp(q, k);
        // A person clears two of the seven. The rest are refused.
        const clear = i % 4 === 1;
        if (decide > 0) { if (clear) h.m.position.z -= decide * 8; }
        h.m.scale.setScalar(Math.max(0.001, clamp(hold * 6) * (clear ? 1 - span(decide, 0.7, 1) : 1 - decide)));
        (h.m.material as THREE.MeshStandardMaterial).emissive.copy(HOT).lerp(ICE, clear ? clamp(decide * 4) : 0);
        h.m.rotation.set(t + i, t * 0.7, 0);
      });
    },
  };
}
