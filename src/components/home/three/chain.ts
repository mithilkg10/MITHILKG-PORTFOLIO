import * as THREE from "three";
import { Dots, HOT, ICE, clamp, edges, glass, metal, mix, span, v, type Label, type Model } from "./kit";

const N = 16, BAD = 6;

/** CarbonEx ledger as a rising helix of sealed blocks. A new trade locks on, one old block is edited, and verification stops at it. */
export default function chain(): Model {
  const root = new THREE.Group();
  const spin = new THREE.Group();
  root.add(spin);
  const at = (i: number) => { const a = i * 0.66; return v(Math.cos(a) * 2.05, (i - (N - 1) / 2) * 0.36, Math.sin(a) * 2.05); };
  const geo = new THREE.BoxGeometry(0.66, 0.66, 0.66), seed = new THREE.OctahedronGeometry(0.2, 0);
  const blocks = Array.from({ length: N }, (_, i) => {
    const g = new THREE.Group(), shell = new THREE.Mesh(geo, glass(ICE, 0.13)), frame = edges(geo, ICE, 0.95), heart = new THREE.Mesh(seed, metal(0x1f4b57, ICE, 0.7));
    g.add(shell, frame, heart);
    g.position.copy(at(i));
    g.rotation.y = -i * 0.66;
    spin.add(g);
    return { g, heart, shell: shell.material as THREE.MeshStandardMaterial, frame: frame.material as THREE.LineBasicMaterial, glow: heart.material as THREE.MeshStandardMaterial };
  });
  const bonds = Array.from({ length: N - 1 }, (_, i) => {
    const c = new THREE.LineCurve3(at(i), at(i + 1)), mat = new THREE.MeshBasicMaterial({ color: ICE, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 1, 0.028, 8), mat);
    spin.add(m);
    return { m, mat };
  });
  const dots = new Dots(260, 0.09), pulse = new Dots(24, 0.42);
  for (let i = 0; i < 260; i++) {
    const a = i * 2.399, r = 0.5 + (i * 0.618 % 1) * 3.4;
    dots.set(i, v(Math.cos(a) * r, (i / 260 - 0.5) * 7, Math.sin(a) * r), ICE, 0.35);
  }
  dots.done();
  spin.add(dots.points, pulse.points);
  const tip = v(0, 0, 0), wrong = v(0, 0, 0);
  const labels: Label[] = [{ text: "New trade", at: tip, tone: "ice" }, { text: "Edited record", at: wrong, tone: "hot" }];
  const last = blocks[N - 1];

  return {
    root, labels,
    view: { dist: 13.6, tilt: 0.16, aspect: 1.2, sway: 0 },
    tick({ t, step, p }) {
      spin.rotation.y = t * 0.16;
      const come = step === 0 ? span(p, 0.05, 0.75) : 1, seal = step === 0 ? 0 : step === 1 ? span(p, 0.05, 0.4) : 1;
      const edit = step === 2 ? span(p, 0.15, 0.35) : step === 3 ? 1 : 0;
      last.g.position.copy(at(N - 1)).multiply(v(mix(2.3, 1, come), 1, mix(2.3, 1, come)));
      last.g.position.y += (1 - come) * 0.9;
      last.g.rotation.x = (1 - come) * 2.4;
      bonds[N - 2].m.visible = seal > 0.02;
      bonds[N - 2].mat.opacity = seal;
      // Verification climbs the chain and cannot pass a block whose hash no longer matches.
      const reach = step === 3 ? Math.min(BAD, span(p, 0.02, 0.5) * (BAD + 3)) : step === 1 ? span(p, 0.3, 1) * (N - 1) : -9;
      blocks.forEach((b, i) => {
        const bad = i === BAD ? edit : 0, seen = Math.max(0, 1 - Math.abs(reach - i) * 0.8);
        const jolt = i === BAD && step === 2 ? Math.sin(t * 46) * 0.05 * Math.sin(clamp((p - 0.12) * 4) * Math.PI) : 0;
        if (i !== N - 1) { b.g.position.copy(at(i)); b.g.position.x += jolt; }
        const out = step === 3 && p > 0.35 && i > BAD ? span(p, 0.35, 0.5) : 0;
        b.frame.color.copy(ICE).lerp(HOT, bad);
        b.frame.opacity = 0.75 - out * 0.5 + seen * 0.5;
        b.shell.color.copy(ICE).lerp(HOT, bad);
        b.shell.opacity = 0.12 + bad * 0.24 + seen * 0.3 - out * 0.06;
        b.glow.emissive.copy(ICE).lerp(HOT, bad);
        b.glow.emissiveIntensity = (0.45 + seen * 0.6 + bad * 0.2) * (1 - out * 0.8);
        b.heart.rotation.set(t * 0.5 + i, t * 0.4, 0);
        b.g.scale.setScalar(1 + bad * 0.16 + (i === N - 1 ? Math.sin(seal * Math.PI) * 0.25 : 0));
      });
      bonds.forEach((b, i) => { const broken = i === BAD ? edit : 0; b.mat.color.copy(ICE).lerp(HOT, broken); if (i < N - 2) b.mat.opacity = 0.85 - broken * 0.45; });
      for (let i = 0; i < 24; i++) {
        const u = Math.max(0, reach - i * 0.05), k = Math.min(N - 2, Math.floor(u));
        pulse.set(i, at(k).lerp(at(k + 1), Math.min(1, u - k)), ICE, reach < 0 ? 0 : (1 - i / 24) * 1.4 * (step === 1 ? 1 - span(p, 0.92, 1) : 1));
      }
      pulse.done();
      const turn = (x: THREE.Vector3, from: THREE.Vector3) => x.copy(from).setY(from.y + 0.62).applyAxisAngle(v(0, 1, 0), spin.rotation.y);
      turn(tip, last.g.position);
      turn(wrong, blocks[BAD].g.position);
      labels[0].show = step < 2;
      labels[1].show = edit > 0.4;
    },
  };
}
