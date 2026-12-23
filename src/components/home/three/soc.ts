import * as THREE from "three";
import { Dots, HOT, ICE, clamp, edges, metal, mix, random, span, v, type Label, type Model } from "./kit";
import { Cable, Trail, cable, desk, plate, router, server, threat } from "./iso";

const HOSTS = -1.75, RULES = -0.2, CASE = 1.45;

/** VYOMRIX as three rising plates: events leave 11 hosts, 39 rule keys test them, matches become one incident, and the response goes back down. */
export default function soc(): Model {
  const root = new THREE.Group(), rnd = random(11);
  root.add(plate(5, 4.6, -4.1, HOSTS, 0.7, ICE).group, plate(5.2, 3.6, 1.1, RULES, 0, 0x7fb4ff).group, plate(3.3, 3, 5.4, CASE, -0.7, 0x8ff0df).group);

  // Eleven hosts: four servers at the back, seven desks in front.
  const hosts = Array.from({ length: 11 }, (_, i) => {
    const d = i < 4 ? server(-5.6 + i * 1, HOSTS, -0.75, 0.9) : i < 8 ? desk(-5.6 + (i - 4) * 1.02, HOSTS, 1, 0.92) : desk(-5.1 + (i - 8) * 1.02, HOSTS, 2.2, 0.92);
    root.add(d.group);
    return { d, at: d.group.position.clone().setY(HOSTS + (i < 4 ? 1 : 0.4)) };
  });
  const bad = [8, 5];
  const foe = threat(-7.6, HOSTS + 0.75, 3.1, 0.85);
  root.add(foe);
  const entry = new Trail([foe.position.clone(), hosts[8].at.clone().setY(HOSTS + 0.28)]), hop = new Trail([hosts[8].at.clone().setY(HOSTS + 0.28), hosts[5].at.clone().setY(HOSTS + 0.28)]);

  // 39 rule keys, 13 by 3.
  const keys = Array.from({ length: 39 }, (_, i) => {
    const mat = metal(0x2c4058, ICE, 0.05), m = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.16, 0.78), mat);
    mat.metalness = 0.1;
    m.position.set(1.1 + (i % 13 - 6) * 0.375, RULES + 0.1, (Math.floor(i / 13) - 1) * 1.02);
    root.add(m);
    return { m, mat, hot: [17, 19, 21, 6, 32, 8, 30, 20].includes(i) };
  });
  const hotKeys = keys.filter((x) => x.hot);

  // The incident, and the analyst who owns it.
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), metal(0x6b4317, HOT, 0.45));
  core.position.set(5.2, CASE + 0.95, -1.1);
  const cage = edges(new THREE.IcosahedronGeometry(0.72, 0), HOT, 0.9);
  cage.position.copy(core.position);
  const analyst = desk(5.5, CASE, 0.25, 1.3), hub = router(4.3, CASE, 0.2, 0.62);
  root.add(core, cage, analyst.group, hub.group, entry.mesh, hop.mesh);

  // The way back: one line per compromised host, then a ring that seals it.
  const from = v(4.3, CASE + 0.2, 0.2);
  const orders = bad.map((i) => new Trail([from, v(1.4, CASE + 0.5, 2.6), hosts[i].at.clone().setY(HOSTS + 0.3)], ICE, 0.05));
  const seals = bad.map((i) => {
    const g = new THREE.Group();
    [0.1, 0.32, 0.54].forEach((y) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.028, 8, 64), new THREE.MeshBasicMaterial({ color: ICE })); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); });
    g.position.copy(hosts[i].d.group.position);
    root.add(g);
    return g;
  });
  orders.forEach((o) => { o.mesh.material.color.set(0x4fb8c9); root.add(o.mesh); });
  const cables = [new Cable(cable(v(-1.6, HOSTS, 0.2), v(-1.5, RULES, 0.2))), new Cable(cable(v(3.7, RULES, -0.4), v(3.76, CASE, -0.5)))];
  cables.forEach((c) => root.add(c.mesh));

  const n = 176, beads = new Dots(n, 0.16);
  const seeds = Array.from({ length: n }, (_, i) => ({ h: i % 11, phase: rnd(), evil: bad.includes(i % 11), key: (bad.includes(i % 11) ? hotKeys[i % hotKeys.length] : keys[Math.floor(rnd() * 39)]).m.position }));
  root.add(beads.points);
  const q = v(0, 0, 0);
  const labels: Label[] = [
    { text: "Attacker", at: v(-7.6, HOSTS + 1.55, 3.1), tone: "tag", small: true },
    { text: "11 computers", note: "Each one sends its logs", part: 1, when: [0, 3], at: v(-4.6, HOSTS, 3.5) }, { text: "39 Sigma rules", note: "Bright ones caught something", part: 2, when: [1], at: v(1.1, RULES, 2.45) },
    { text: "One incident", at: v(5.2, CASE + 2, -1.1), tone: "hot" }, { text: "Analyst", note: "Works one case, not many alerts", part: 3, when: [2], at: v(5.6, CASE, 1.4) },
  ];

  return {
    root, labels,
    view: { dist: 17.6, y: -0.05, tilt: 0.56, yaw: 0.26, aspect: 2.1, sway: 0.04, bloom: 0.34 },
    focus: (step, p) => step === 0 ? [-4.7, -1.1, 1, 7.4, 5.4] : step === 1 ? [0.6, 0.1, 0.3, 7, 5] : step === 2 ? [4.2, 1.5, -0.3, 6.6, 5.4] : p < 0.25 ? null : [-4.7, -1.1, 1, 7.4, 5.4],
    tick({ t, step, p }) {
      const detect = step > 1 ? 1 : step === 1 ? span(p, 0.05, 0.4) : 0;
      const joined = step > 2 ? 1 : step === 2 ? span(p, 0.05, 0.55) : 0;
      const order = step === 3 ? span(p, 0.05, 0.42) : 0, safe = step === 3 ? span(p, 0.4, 0.56) : 0;
      foe.rotation.y = t * 0.5;
      entry.grow(step > 0 ? 1 : span(p, 0.15, 0.6), 1 - safe);
      hop.grow(step > 0 ? 1 : span(p, 0.55, 0.9), 1 - safe);
      cables.forEach((c) => c.run(t));
      seeds.forEach((s, i) => {
        const u = (s.phase + t * 0.14) % 1, o = hosts[s.h].at, a = clamp(u / (s.evil ? 0.5 : 0.85)), b = s.evil ? clamp((u - 0.5) / 0.5) : 0;
        q.set(mix(o.x, s.key.x, a), mix(o.y, RULES + 0.24, a) + Math.sin(a * Math.PI) * 1.25, mix(o.z, s.key.z, a));
        if (b > 0) { q.lerpVectors(s.key, core.position, b); q.y += Math.sin(b * Math.PI) * 0.9; }
        const hot = s.evil && (step > 0 || p > 0.6) && !safe;
        const alive = b > 0 ? joined * (1 - safe) : 1;
        beads.set(i, q, hot ? HOT : ICE, (hot ? 1.5 : 0.85) * alive * clamp(u * 9) * (s.evil ? 1 : clamp((0.9 - u) * 8)));
      });
      beads.done();
      keys.forEach((x, i) => {
        const pulse = x.hot ? detect * (0.8 + 0.2 * Math.sin(t * 5 + i)) * (1 - safe * 0.7) : 0;
        const scan = Math.max(0, 1 - Math.abs(((t * 0.35 + 0.1) % 1.3) * 13 - (i % 13)) * 0.5);
        x.mat.color.set(0x2c4058).lerp(HOT, pulse * 0.85);
        x.mat.emissive.copy(pulse > 0.05 ? HOT : ICE);
        x.mat.emissiveIntensity = 0.04 + scan * 0.35 + pulse * 0.3;
        x.m.position.y = RULES + 0.1 + pulse * 0.2 + scan * 0.05;
      });
      const s = Math.max(0.001, joined) * (1 - safe * 0.35);
      core.scale.setScalar(s);
      cage.scale.setScalar(s * (1 + 0.05 * Math.sin(t * 3)));
      core.rotation.set(t * 0.3, t * 0.5, 0);
      cage.rotation.set(-t * 0.2, t * 0.3, 0);
      const c = core.material as THREE.MeshStandardMaterial;
      c.emissive.copy(HOT).lerp(ICE, safe);
      c.color.set(0x6b4317).lerp(ICE, safe * 0.5);
      (cage.material as THREE.LineBasicMaterial).color.copy(HOT).lerp(ICE, safe);
      labels[3].show = joined > 0.5;
      analyst.state(0, joined);
      hub.state(0, order);
      orders.forEach((o) => o.grow(order, 1 - span(p, 0.7, 0.85)));
      const owned = [step > 0 ? 1 : span(p, 0.5, 0.65), step > 0 ? 1 : span(p, 0.85, 0.97)];
      bad.forEach((h, i) => {
        hosts[h].d.state(owned[i] * (1 - safe), safe);
        seals[i].scale.setScalar(Math.max(0.001, safe));
        seals[i].rotation.y = t;
      });
    },
  };
}
