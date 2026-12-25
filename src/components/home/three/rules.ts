import * as THREE from "three";
import { DEEP, Dots, HOT, ICE, clamp, edges, metal, mix, random, v, type Label, type Model } from "./kit";

/** The ten Sigma rules written for the lab. Seven matched recorded evidence, three never triggered and stay dark. */
const rules: [string, boolean][] = [
  ["Defender change", false],
  ["Encoded PowerShell", true],
  ["Failed logon", true],
  ["Logon burst", true],
  ["LSASS access", false],
  ["Office shell", false],
  ["Archive staging", true],
  ["Scheduled task", true],
  ["Path traversal", true],
  ["SQL injection", true],
];

export default function sigma(): Model {
  const root = new THREE.Group();
  const rnd = random(31);
  const labels: Label[] = [];
  const pillars = rules.map(([name, matched], i) => {
    const row = Math.floor(i / 5), x = (i % 5 - 2) * 1.8 + (row ? 0.4 : -0.4), z = row ? 1.3 : -1.3, h = matched ? 1.15 + (i * 0.37 % 1) * 0.75 : 0.45;
    const geo = new THREE.CylinderGeometry(0.46, 0.46, h, 6), mat = metal(matched ? 0x1f4b57 : 0x121a22, ICE, matched ? 0.2 : 0);
    const m = new THREE.Mesh(geo, mat), e = edges(geo, matched ? ICE : DEEP, matched ? 0.9 : 0.6);
    m.position.set(x, h / 2 - 1, z);
    e.position.copy(m.position);
    root.add(m, e);
    const label: Label = { text: name, at: row ? v(x, -1.35, z + 0.5) : v(x, h - 0.66, z), tone: matched ? "ice" : "plain", small: true };
    labels.push(label);
    return { top: v(x, h - 1, z), mat, matched, edge: e.material as THREE.LineBasicMaterial, hit: 0 };
  });
  const lit = pillars.filter((x) => x.matched);
  const n = 260, rain = new Dots(n, 0.12), sparks = new Dots(lit.length * 14, 0.2);
  const drops = Array.from({ length: n }, () => ({ x: (rnd() - 0.5) * 8, z: (rnd() - 0.5) * 4.6, o: rnd(), s: 0.1 + rnd() * 0.12 }));
  root.add(rain.points, sparks.points);
  const q = v(0, 0, 0);

  return {
    root, labels,
    view: { dist: 14.6, y: 0.25, tilt: 0.42, yaw: 0.12, aspect: 1.45, sway: 0.3 },
    tick({ t }) {
      drops.forEach((d, i) => { const u = (d.o + t * d.s) % 1; q.set(d.x, mix(3.2, -1, u), d.z); rain.set(i, q, ICE, 0.45 * clamp(u * 5) * clamp((1 - u) * 5)); });
      rain.done();
      lit.forEach((x, i) => {
        // Each matching event falls onto its rule and lights it.
        const u = (t * 0.3 + i * 0.37) % 1, fall = clamp(u / 0.4), flash = u > 0.4 ? 1 - (u - 0.4) / 0.6 : 0;
        x.mat.emissive.copy(ICE).lerp(HOT, flash);
        x.mat.emissiveIntensity = 0.16 + flash * 0.4;
        x.edge.color.copy(ICE).lerp(HOT, flash);
        for (let k = 0; k < 14; k++) {
          const a = k / 14 * Math.PI * 2, r = (1 - flash) * 0.95;
          if (flash > 0) q.set(x.top.x + Math.cos(a) * r, x.top.y + 0.05, x.top.z + Math.sin(a) * r);
          else q.set(x.top.x, mix(3.4, x.top.y, fall * fall) + k * 0.05, x.top.z);
          sparks.set(i * 14 + k, q, HOT, flash > 0 ? flash * 0.6 : (1 - k / 14) * 1.3);
        }
      });
      sparks.done();
    },
  };
}
