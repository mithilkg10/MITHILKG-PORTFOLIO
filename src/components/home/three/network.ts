import * as THREE from "three";
import { attacks, type Place } from "@/lib/data/networkAttacks";
import { Dots, HOT, ICE, clamp, random, span, v, type Focus, type Label, type Model } from "./kit";
import { Cable, Trail, cable, desk, plate, router, server, switchBox, threat, type Device } from "./iso";

type Id = Place | "core" | "tech" | "biz" | "serv" | "partner";
const TOP = 3.35, MID = 1.35, LOW = -1.55;

/** Where everything stands. Heights are the floor each device sits on. */
const at: Record<Id, [number, number, number]> = {
  partner: [-0.75, TOP, 0.25], attacker: [0.85, TOP + 0.6, -0.15],
  core: [0, MID, 0], radius: [-3.7, MID - 0.15, -0.5], conf: [3.7, MID - 0.15, -0.5],
  tech: [-4.7, LOW, -1.35], dev: [-6, LOW, 0.55], qa: [-4.7, LOW, 1.1], it: [-3.4, LOW, 0.55],
  biz: [0, LOW, -0.85], fin: [-1.3, LOW, 1.05], hr: [0, LOW, 1.6], exec: [1.3, LOW, 1.05],
  serv: [4.7, LOW, -1.35], dhcp: [3.1, LOW, -0.35], web: [3.75, LOW, 0.4], mail: [5.7, LOW, 0.4], files: [6.4, LOW, -0.35], train: [4.72, LOW, 1.4],
};
const links: [Id, Id][] = [["partner", "core"], ["core", "radius"], ["core", "conf"], ["core", "tech"], ["core", "biz"], ["core", "serv"],
  ["tech", "dev"], ["tech", "qa"], ["tech", "it"], ["biz", "fin"], ["biz", "hr"], ["biz", "exec"],
  ["serv", "dhcp"], ["serv", "web"], ["serv", "mail"], ["serv", "files"], ["serv", "train"]];
const parent: Partial<Record<Id, Id>> = { attacker: "partner", partner: "core", radius: "core", conf: "core", tech: "core", biz: "core", serv: "core" };
links.slice(6).forEach(([a, b]) => { parent[b] = a; });
const names: Record<Place, string> = { attacker: "Attacker", dev: "Development", qa: "QA", it: "IT", fin: "Finance", hr: "HR", exec: "Executive", dhcp: "DHCP and DNS", web: "Web", mail: "Mail", files: "Files", train: "Training lab", conf: "Conference", radius: "RADIUS" };

const climb = (id: Id): Id[] => parent[id] ? [id, ...climb(parent[id]!)] : [id];
function route(from: Id, to: Id): Id[] {
  const up = climb(from), down = climb(to), meet = up.find((x) => down.includes(x))!;
  return [...up.slice(0, up.indexOf(meet) + 1), ...down.slice(0, down.indexOf(meet)).reverse()];
}

/** MedTechnX as floating plates: the outside, the core firewall, and three branches. Each attack spreads only where the access rules let it. */
export default function network(): Model {
  const root = new THREE.Group(), rnd = random(5);
  const spot = (id: Id, up = 0.2) => v(at[id][0], at[id][1] + up, at[id][2]);
  const slab = (...a: Parameters<typeof plate>) => { const p = plate(...a); root.add(p.group); return p; };
  slab(3.5, 1.9, 0.05, TOP, 0.05, 0x8294aa);
  slab(2.2, 1.7, -3.7, MID - 0.15, -0.5);
  slab(2.2, 1.7, 3.7, MID - 0.15, -0.5);
  slab(4.5, 4.4, -4.7, LOW, 0, ICE);
  slab(4.5, 4.4, 0, LOW, 0.2, 0x7fb4ff);
  slab(4.7, 4.4, 4.85, LOW, 0, 0x8ff0df);

  const bodies = {} as Record<Id, Device>;
  (Object.keys(at) as Id[]).forEach((id) => {
    if (id === "attacker") return;
    const [x, y, z] = at[id];
    const d = id === "core" ? router(x, y, z, 1.35, true) : ["partner", "tech", "biz", "serv"].includes(id) ? router(x, y, z, id === "partner" ? 0.9 : 1)
      : ["dhcp", "web", "mail", "files", "radius"].includes(id) ? server(x, y, z, 0.92) : id === "conf" ? switchBox(x, y, z, 1) : desk(x, y, z, 1.25);
    bodies[id] = d;
    root.add(d.group);
  });
  const villain = threat(...at.attacker, 1);
  root.add(villain);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.045, 10, 96), new THREE.MeshBasicMaterial({ color: ICE }));
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, MID + 0.22, 0);
  const wall = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 96), new THREE.MeshBasicMaterial({ color: HOT, transparent: true }));
  wall.rotation.x = Math.PI / 2;
  root.add(ring, wall);

  const cables = links.map(([a, b]) => { const c = new Cable(cable(spot(a), spot(b))); root.add(c.mesh); return c; });

  // One set of thick paths per attack, plus the places where it is turned away.
  const scenes = attacks.map((a) => {
    const reach = a.reached.map((id) => ({ id, path: route(a.from, id) })).map(({ id, path }) => {
      const t = new Trail(path.map((x) => spot(x, x === "attacker" ? 0 : 0.24)));
      root.add(t.mesh);
      return { id, t };
    });
    const [gx, gy, gz] = at[a.gate];
    const probe = new Trail(route(a.from, a.gate).map((x) => spot(x, x === "attacker" ? 0 : 0.24)));
    root.add(probe.mesh);
    return { a, reach, probe, gate: v(gx, gy + 0.22, gz) };
  });

  const shards = new Dots(90, 0.16), dir = Array.from({ length: 90 }, () => v(rnd() - 0.5, rnd() * 0.5, rnd() - 0.5).normalize().multiplyScalar(0.6 + rnd()));
  root.add(shards.points);
  const labels: (Label & { id: Place })[] = (Object.keys(names) as Place[]).map((id) => ({
    id, text: names[id], small: true,
    at: spot(id, id === "attacker" ? 0.85 : ["dhcp", "web", "mail", "files", "radius"].includes(id) ? 1.25 : id === "conf" ? 0.62 : 0.78),
    tone: id === "attacker" ? "tag" : "plain",
  }));
  const plain: Label[] = [
    { text: "Outside", note: "Internet and partners", part: 1, at: v(2.75, TOP, 0.4) }, { text: "Core firewall", note: "Joins and guards all three", part: 2, at: v(-2.1, MID + 1.05, -0.2) },
    { text: "Technical", note: "Development, QA, IT", part: 3, at: v(-5, LOW, 2.75) }, { text: "Business", note: "Finance, HR, Executive", part: 4, at: v(0, LOW, 3) }, { text: "Services", note: "Shared servers, training lab", part: 5, at: v(5, LOW, 2.8) },
  ];

  return {
    root, labels: [...labels, ...plain],
    view: { dist: 19.6, y: 0, tilt: 0.62, yaw: 0.3, aspect: 1.85, sway: 0.04, bloom: 0.26 },
    focus: (step, p) => p > 0.62 ? ([[2.2, 0.8, 0.2, 9, 8.6], [2, -0.1, 0.3, 10.5, 8], [3.6, 0, 0.3, 9, 8], [0.4, 0, 0.2, 12.5, 8]] as Focus[])[step] : ([[0.2, 2.8, 0.2, 5.4, 4.6], [0, -0.7, 0.5, 5.8, 5.4], [4.8, -0.9, 0.3, 5.8, 5.2], [-4.6, -0.9, 0, 5.8, 5.2]] as Focus[])[step],
    tick({ t, step, p }) {
      // One heading at a time: where the attack starts, then the gate that decides.
      const lit = p > 0.62 ? 0 : step === 0 ? (p < 0.26 ? 1 : 2) : [4, 5, 3][step - 1];
      for (const l of plain) if (l.part) l.when = l.part === lit ? [step] : [];
      cables.forEach((c) => c.run(t));
      villain.rotation.y = t * 0.5;
      villain.scale.setScalar(1 + 0.03 * Math.sin(t * 3));
      const probe = span(p, 0.02, 0.3), hit = span(p, 0.26, 0.34), spread = span(p, 0.3, 0.72);
      scenes.forEach((s, i) => {
        const on = i === step;
        s.probe.grow(on ? probe : 0);
        s.reach.forEach((r) => r.t.grow(on ? spread : 0));
      });
      const s = scenes[step] ?? scenes[0], burst = clamp((p - 0.28) / 0.72);
      wall.position.copy(s.gate);
      wall.scale.setScalar((s.a.gate === "core" ? 1.02 : 0.7) * (0.9 + 0.22 * ((t * 0.9) % 1)));
      (wall.material as THREE.MeshBasicMaterial).opacity = hit * (1 - ((t * 0.9) % 1));
      dir.forEach((d, i) => {
        const u = (t * 0.7 + i / 90) % 1;
        shards.set(i, s.gate.clone().addScaledVector(d, 0.35 + u * 0.9), HOT, burst > 0 ? 0.9 * hit * (1 - u) : 0);
      });
      shards.done();
      labels.forEach((l) => {
        if (l.id === "attacker") { l.show = s.a.from === "attacker"; return; }
        const source = l.id === s.a.from, taken = s.a.reached.includes(l.id) ? span(p, 0.62, 0.74) : 0;
        bodies[l.id].state(source ? 1 : taken, 0);
        l.tone = source ? "tag" : taken > 0.5 ? "hot" : "plain";
      });
      villain.visible = s.a.from === "attacker";
      (["core", "tech", "biz", "serv", "partner"] as const).forEach((id) => bodies[id].state(0, id === s.a.gate ? hit * 2 : 0));
    },
  };
}
