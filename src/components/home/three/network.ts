import * as THREE from "three";
import { DEEP, Dots, HOT, ICE, STEEL, edges, glass, metal, random, span, tube, v, type Label, type Model, type Tone } from "./kit";

type Id = "core" | "tech" | "biz" | "serv" | "dev" | "qa" | "it" | "fin" | "hr" | "exec" | "web" | "files" | "train" | "conf" | "radius";
const place: Record<Id, [number, number]> = {
  core: [0, -0.4], tech: [-3.3, 0.5], biz: [0, 2.2], serv: [3.3, 0.5],
  dev: [-5.6, -0.7], qa: [-5.5, 1.3], it: [-3.9, 2.7], fin: [-1.7, 3.8], hr: [0.3, 4.3], exec: [2.1, 3.6],
  web: [5.5, -0.8], files: [5.7, 1.2], train: [4.3, 2.8], conf: [2, -2.6], radius: [-2, -2.6],
};
const names: Partial<Record<Id, string>> = { core: "R-CORE", tech: "R-TECH", biz: "R-BUSINESS", serv: "R-SERVICES", dev: "Development", qa: "QA", it: "IT", fin: "Finance", hr: "HR", exec: "Executive", web: "Web server", files: "File server", train: "Training lab", conf: "Conference", radius: "RADIUS" };
const links: [Id, Id][] = [["core", "tech"], ["core", "biz"], ["core", "serv"], ["core", "conf"], ["core", "radius"], ["tech", "dev"], ["tech", "qa"], ["tech", "it"], ["biz", "fin"], ["biz", "hr"], ["biz", "exec"], ["serv", "web"], ["serv", "files"], ["serv", "train"]];
const routers: Id[] = ["core", "tech", "biz", "serv"];

/** Each story is a result from the report. A blocked route ends at the router that refuses it. */
const stories: { path: Id[]; blocked?: boolean; down?: Id }[] = [
  { path: ["dev", "tech", "core", "serv", "web"] },
  { path: ["fin", "biz"], blocked: true },
  { path: ["train", "serv"], blocked: true },
  { path: ["it", "tech"], down: "radius" },
];

/** The MedTechnX network as a small city: four routers, nine zones, and traffic that the access lists allow or refuse. */
export default function network(): Model {
  const root = new THREE.Group();
  const rnd = random(5);
  const at = (id: Id, y = 0) => v(place[id][0], y, place[id][1] - 0.8);

  const grid = new THREE.GridHelper(26, 52, DEEP, 0x0d1c26);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.5;
  grid.position.y = -0.06;
  root.add(grid);

  const curve = (a: Id, b: Id) => {
    const p = at(a, 0.3), q = at(b, 0.3), m = p.clone().lerp(q, 0.5).setY(0.95);
    return new THREE.QuadraticBezierCurve3(p, m, q);
  };
  const wire = new Map<string, { curve: THREE.Curve<THREE.Vector3>; mat: THREE.MeshBasicMaterial }>();
  links.forEach(([a, b]) => {
    const c = curve(a, b), mat = new THREE.MeshBasicMaterial({ color: DEEP, transparent: true, opacity: 0.7 });
    root.add(tube(c, 0.022, mat));
    wire.set(`${a}>${b}`, { curve: c, mat });
    wire.set(`${b}>${a}`, { curve: curve(b, a), mat });
  });

  const bodies = {} as Record<Id, { mats: THREE.MeshStandardMaterial[]; edge: THREE.LineBasicMaterial }>;
  (Object.keys(place) as Id[]).forEach((id) => {
    const g = new THREE.Group();
    g.position.copy(at(id));
    root.add(g);
    if (routers.includes(id)) {
      const big = id === "core" ? 1.25 : 1;
      const geo = new THREE.CylinderGeometry(0.46 * big, 0.52 * big, 0.62 * big, 6), mat = metal(0x1f3c4a, ICE, 0.25);
      const m = new THREE.Mesh(geo, mat), e = edges(geo, ICE, 0.95);
      m.position.y = e.position.y = 0.31 * big;
      g.add(m, e);
      bodies[id] = { mats: [mat], edge: e.material as THREE.LineBasicMaterial };
      return;
    }
    // A zone is a platform with a few buildings on it.
    const base = new THREE.CylinderGeometry(0.78, 0.78, 0.08, 40), edge = edges(base, ICE, 0.5);
    g.add(new THREE.Mesh(base, metal(STEEL)), edge);
    const mats: THREE.MeshStandardMaterial[] = [];
    const blocks = id === "radius" || id === "web" || id === "files" ? 2 : 5;
    for (let i = 0; i < blocks; i++) {
      const w = blocks === 2 ? 0.34 : 0.2 + rnd() * 0.1, h = blocks === 2 ? 0.75 : 0.22 + rnd() * 0.55;
      const a = i / blocks * Math.PI * 2 + 0.4, r = blocks === 2 ? 0.27 : 0.4;
      const geo = new THREE.BoxGeometry(w, h, w), mat = metal(0x1a2f3d, ICE, 0.14), m = new THREE.Mesh(geo, mat), e = edges(geo, ICE, 0.35);
      m.position.set(Math.cos(a) * r, h / 2 + 0.05, Math.sin(a) * r);
      e.position.copy(m.position);
      g.add(m, e);
      mats.push(mat);
    }
    bodies[id] = { mats, edge: edge.material as THREE.LineBasicMaterial };
  });

  const shield = new THREE.Mesh(new THREE.SphereGeometry(0.86, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), glass(HOT, 0.3));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.03, 8, 64), new THREE.MeshBasicMaterial({ color: HOT }));
  rim.rotation.x = Math.PI / 2;
  root.add(shield, rim);
  const n = 46, trail = new Dots(n, 0.4), quiet = new Dots(60, 0.15);
  root.add(trail.points, quiet.points);
  const drift = Array.from({ length: 60 }, (_, i) => ({ c: wire.get(links[i % links.length].join(">"))!.curve, o: rnd(), s: 0.05 + rnd() * 0.08, d: i % 2 }));

  const tags = (Object.keys(place) as Id[]).map((id): Label & { id: Id } => ({ id, text: names[id]!, at: at(id, routers.includes(id) ? 1.05 : 1.12), small: !routers.includes(id) }));

  return {
    root, labels: tags,
    view: { dist: 17.6, y: 0.1, tilt: 0.66, aspect: 1.85, sway: 0.16 },
    tick({ t, step, p }) {
      const s = stories[step] ?? stories[0], color = s.blocked ? HOT : ICE;
      const hops = s.path.slice(1).map((b, i) => wire.get(`${s.path[i]}>${b}`)!);
      const head = span(p, 0.04, 0.5) * hops.length, end = s.path[s.path.length - 1], hit = span(p, 0.42, 0.56);
      wire.forEach((w) => { w.mat.color.copy(DEEP); w.mat.opacity = 0.7; });
      hops.forEach((w, i) => { const k = Math.min(1, Math.max(0, head - i)); w.mat.color.copy(DEEP).lerp(color, k); w.mat.opacity = 1; });
      for (let i = 0; i < n; i++) {
        const u = Math.max(0, head - i * 0.014), k = Math.min(hops.length - 1, Math.floor(u));
        trail.set(i, hops[k].curve.getPoint(Math.min(1, u - k)), color, (1 - i / n) * 1.5 * (1 - span(p, 0.5, 0.62)));
      }
      trail.done();
      drift.forEach((d, i) => { const u = (d.o + t * d.s) % 1; quiet.set(i, d.c.getPoint(d.d ? u : 1 - u), ICE, 0.5); });
      quiet.done();
      (Object.keys(bodies) as Id[]).forEach((id) => {
        const from = id === s.path[0] ? 1 : 0, to = id === end ? hit : 0, off = s.down === id ? span(p, 0.1, 0.3) : 0;
        const lit = Math.max(from, to), tone: THREE.Color = (s.blocked && (from || to)) || off ? HOT : ICE;
        bodies[id].mats.forEach((m) => { m.emissive.copy(tone); m.emissiveIntensity = (routers.includes(id) ? 0.2 : 0.07) + lit * 0.32 + off * (0.25 + 0.25 * Math.sin(t * 9)); });
        bodies[id].edge.color.copy(tone);
        const tag = tags.find((x) => x.id === id)!;
        tag.tone = ((from || to > 0.5 || off) ? (tone === HOT ? "hot" : "ice") : "plain") as Tone;
      });
      const k = s.blocked ? hit : 0;
      shield.visible = rim.visible = k > 0.01;
      shield.position.copy(at(end));
      rim.position.copy(at(end, 0.02));
      shield.scale.setScalar(Math.max(0.01, k));
      rim.scale.setScalar(Math.max(0.01, k * (1 + 0.04 * Math.sin(t * 4))));
    },
  };
}
