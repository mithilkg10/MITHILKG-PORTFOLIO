import * as THREE from "three";
import { DEEP, Dots, HOT, ICE, WHITE, clamp, edges, glass, metal, mix, random, span, v, type Label, type Model } from "./kit";

const Y = [-2.1, -0.7, 0.75, 2.2];
const W = 5.4, D = 3.6;

/** VYOMRIX in four floors: events rise from 11 hosts, 39 rule tiles test them, matches merge into one incident, and a response goes back down. */
export default function soc(): Model {
  const root = new THREE.Group();
  const rnd = random(11);
  const plate = new THREE.BoxGeometry(W, 0.07, D);
  Y.forEach((y) => {
    const m = new THREE.Mesh(plate, glass(DEEP, 0.2)), e = edges(plate, ICE, 0.55);
    m.position.y = e.position.y = y;
    root.add(m, e);
  });

  // Floor 1: eleven hosts.
  const hosts = Array.from({ length: 11 }, (_, i) => {
    const c = i % 4, r = Math.floor(i / 4), h = 0.24 + rnd() * 0.34;
    const mat = metal(0x203443, ICE, 0.12);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, h, 0.46), mat);
    m.position.set(-1.95 + c * 1.3 + (r === 2 ? 0.65 : 0), Y[0] + h / 2 + 0.05, -1.15 + r * 1.15);
    const e = edges(m.geometry, ICE, 0.5);
    e.position.copy(m.position);
    root.add(m, e);
    return { at: m.position.clone().setY(Y[0] + h + 0.1), mat, edge: e.material as THREE.LineBasicMaterial };
  });
  const bad = [hosts[5], hosts[6]];

  // Floor 2: 39 rule tiles, 13 by 3.
  const tiles = Array.from({ length: 39 }, (_, i) => {
    const mat = metal(0x14303c, ICE, 0.1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.09, 0.82), mat);
    m.position.set((i % 13 - 6) * 0.39, Y[1] + 0.09, (Math.floor(i / 13) - 1) * 1.05);
    root.add(m);
    return { m, mat, hot: [17, 19, 21, 6, 32, 8, 30, 20].includes(i) };
  });
  const hotTiles = tiles.filter((x) => x.hot);

  // Floor 3: the incident.
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), metal(0x3a2a10, HOT, 0.42));
  core.position.set(0, Y[2] + 0.62, 0);
  const cage = edges(new THREE.IcosahedronGeometry(0.68, 0), HOT, 0.8);
  cage.position.copy(core.position);
  root.add(core, cage);

  // Floor 4: response, and the ring it sends down.
  const switchgear = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 12, 64), metal(0x1f4b57, ICE, 0.5));
  switchgear.rotation.x = Math.PI / 2;
  switchgear.position.y = Y[3] + 0.28;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 96), new THREE.MeshBasicMaterial({ color: ICE, transparent: true }));
  ring.rotation.x = Math.PI / 2;
  const domes = bad.map((h) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 16), glass(ICE, 0.22));
    m.position.copy(h.at).setY(Y[0] + 0.25);
    root.add(m);
    return m;
  });
  root.add(switchgear, ring);

  const n = 420, beads = new Dots(n, 0.13), seeds = Array.from({ length: n }, (_, i) => ({ from: hosts[i % 11], phase: rnd(), jx: (rnd() - 0.5) * 0.5, jz: (rnd() - 0.5) * 0.5, evil: i % 11 === 5 || i % 11 === 6, tile: hotTiles[i % hotTiles.length].m.position }));
  root.add(beads.points);
  const q = v(0, 0, 0);
  const labels: Label[] = [
    { text: "Hosts and sensors", at: v(-W / 2 - 1.15, Y[0], D / 2), tone: "ice" },
    { text: "39 Sigma rules", at: v(-W / 2 - 1.15, Y[1], D / 2), tone: "ice" },
    { text: "One incident", at: v(-W / 2 - 1.15, Y[2], D / 2), tone: "ice" },
    { text: "Response", at: v(-W / 2 - 1.15, Y[3], D / 2), tone: "ice" },
  ];

  return {
    root, labels,
    view: { dist: 14.4, y: 0.1, tilt: 0.36, yaw: 0.62, aspect: 1.62 },
    tick({ t, step, p }) {
      const detect = step > 1 ? 1 : step === 1 ? span(p, 0.05, 0.4) : 0;
      const joined = step > 2 ? 1 : step === 2 ? span(p, 0.05, 0.6) : 0;
      const sent = step === 3 ? span(p, 0.08, 0.5) : 0, safe = step === 3 ? span(p, 0.42, 0.62) : 0;
      seeds.forEach((s, i) => {
        const u = (s.phase + t * 0.13) % 1, o = s.from.at;
        if (!s.evil) {
          const k = Math.min(1, u * 1.25);
          q.set(o.x + s.jx * k * 1.6, mix(o.y, Y[1] - 0.06, k), o.z + s.jz * k * 1.6);
          beads.set(i, q, ICE, 0.75 * clamp(u * 8) * clamp((0.8 - u) * 6));
          return;
        }
        // Hostile events pass through the rule that catches them and gather on the incident.
        const a = clamp(u / 0.4), b = clamp((u - 0.4) / 0.6);
        q.set(mix(o.x, s.tile.x, a), mix(o.y, Y[1] + 0.12, a), mix(o.z, s.tile.z, a));
        if (b > 0) q.lerp(core.position, b * b);
        const alive = (b > 0 ? joined || detect * clamp(1 - b * 3) : 1) * (1 - safe);
        beads.set(i, q, HOT, 1.5 * alive * clamp(u * 8));
      });
      beads.done();
      tiles.forEach((x, i) => {
        const pulse = x.hot ? detect * (0.75 + 0.25 * Math.sin(t * 5 + i)) * (1 - safe * 0.7) : 0;
        const scan = Math.max(0, 1 - Math.abs(((t * 0.35 + 0.1) % 1.3) * 13 - (i % 13)) * 0.5) * 0.5;
        x.mat.emissive.copy(ICE).lerp(HOT, pulse > 0.05 ? 1 : 0);
        x.mat.emissiveIntensity = 0.08 + scan * 0.6 + pulse * 0.5;
        x.m.position.y = Y[1] + 0.09 + pulse * 0.16;
      });
      const s = Math.max(0.001, joined) * (1 - safe * 0.35);
      core.scale.setScalar(s);
      cage.scale.setScalar(s * (1 + 0.05 * Math.sin(t * 3)));
      core.rotation.set(t * 0.3, t * 0.5, 0);
      cage.rotation.set(-t * 0.2, t * 0.3, 0);
      const c = core.material as THREE.MeshStandardMaterial;
      c.emissive.copy(HOT).lerp(ICE, safe);
      (cage.material as THREE.LineBasicMaterial).color.copy(HOT).lerp(ICE, safe);
      switchgear.rotation.z = t;
      (switchgear.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35 + (step === 3 ? 1.1 : 0);
      ring.visible = sent > 0 && sent < 1;
      ring.position.y = mix(Y[3] + 0.28, Y[0] + 0.1, sent);
      ring.scale.setScalar(mix(0.62, 2, sent));
      bad.forEach((h, i) => {
        const compromised = 1 - safe;
        h.mat.emissive.copy(ICE).lerp(HOT, compromised);
        h.mat.emissiveIntensity = 0.3 + compromised * 0.25;
        h.edge.color.copy(ICE).lerp(HOT, compromised);
        domes[i].scale.setScalar(Math.max(0.001, safe));
        (domes[i].material as THREE.MeshStandardMaterial).color.copy(ICE).lerp(WHITE, 0.2);
      });
    },
  };
}
