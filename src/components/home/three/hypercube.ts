import * as THREE from "three";
import { Dots, HOT, ICE, ease, v, type Model } from "./kit";

const N = 8, COUNT = 1 << N;
const INDIGO = new THREE.Color("#6d6ff5");
const bits = (x: number) => { let n = 0; for (; x; x &= x - 1) n++; return n; };

/** A true eight-dimensional cube: 256 corners and 1,024 edges, turned in 8D and projected down to 3D. Step 0 is 3D, step 5 is 8D. */
export default function hypercube(): Model {
  const root = new THREE.Group();
  const nodes = new Dots(COUNT, 0.15);
  const pairs: [number, number][] = [];
  for (let i = 0; i < COUNT; i++) for (let k = 0; k < N; k++) if (!(i & (1 << k))) pairs.push([i, i | (1 << k)]);
  const pos = new Float32Array(pairs.length * 6), col = new Float32Array(pairs.length * 6);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const wires = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  wires.frustumCulled = false;
  root.add(wires, nodes.points);

  // Slow swings in planes that pair distant axes: the shape folds through itself, then returns to full symmetry.
  const planes: [number, number, number, number][] = [[0, 4, 0.11, 0.9], [1, 5, 0.09, 0.8], [2, 6, 0.13, 0.7], [3, 7, 0.1, 0.8], [0, 2, 0.07, 0.5], [1, 3, 0.08, 0.5]];
  const open = new Float32Array(N).fill(0);
  open.fill(1, 0, 3);
  const point = Array.from({ length: COUNT }, () => v(0, 0, 0));
  const tint = Array.from({ length: COUNT }, () => new THREE.Color());
  const glow = new Float32Array(COUNT);
  const x = new Float32Array(N);
  const axes = Array.from({ length: N }, () => v(0, 0, 0));
  let first = true;

  return {
    root, labels: [],
    view: { dist: 12, tilt: 0.16, aspect: 1.05, sway: 0.42 },
    tick({ t, dt, step, px }) {
      const dims = step + 3;
      let live = 0;
      for (let k = 0; k < N; k++) {
        const goal = k < dims ? 1 : 0;
        open[k] = first || !dt ? goal : open[k] + (goal - open[k]) * Math.min(1, dt * 1.7);
        live += open[k];
      }
      first = false;
      // Axes fan out evenly around the view line. With three of them this is an ordinary cube seen corner-on.
      const reach = 2.75 * Math.sin(Math.PI / 2 / live);
      axes.forEach((d, k) => d.set(Math.cos(k * Math.PI / live), Math.sin(k * Math.PI / live), (k % 2 ? -1 : 1) * 0.707).multiplyScalar(reach * open[k]));
      // One intrusion every nine seconds: it spreads link by link, then containment follows it out.
      const cycle = Math.floor(t / 9), u = t / 9 - cycle, source = (cycle * 89 + 37) % COUNT & ((1 << dims) - 1);
      const spread = u * 11, contain = (u - 0.36) * 14;
      for (let i = 0; i < COUNT; i++) {
        for (let k = 0; k < N; k++) x[k] = i & (1 << k) ? 1 : -1;
        for (const [a, b, w, far] of planes) {
          const th = Math.sin(t * w) * far * Math.min(open[a], open[b]), c = Math.cos(th), s = Math.sin(th), p = x[a], q = x[b];
          x[a] = p * c - q * s;
          x[b] = p * s + q * c;
        }
        point[i].set(0, 0, 0);
        for (let k = 0; k < N; k++) point[i].addScaledVector(axes[k], x[k]);
        // Corners folded onto each other in lower dimensions share their brightness.
        let share = 1;
        for (let k = 3; k < N; k++) share *= 0.5 + open[k] * 0.5;
        const h = bits((i ^ source) & ((1 << dims) - 1));
        const bad = h < 4 && spread > h && contain < h ? 1 - h * 0.17 : 0;
        const wave = Math.max(0, 1 - Math.abs(contain - h) * 0.9) * (contain > 0 ? 1 : 0);
        tint[i].copy(ICE).lerp(INDIGO, ease((point[i].length() - 0.7) / 2.1) * 0.7).lerp(ICE, wave * 0.8).lerp(HOT, bad);
        glow[i] = share * (0.95 + bad * 0.9 + wave * 0.8);
        nodes.set(i, point[i], tint[i], glow[i]);
      }
      nodes.done();
      // Lines are one pixel wide, so a small picture packs them closer and needs each one dimmer.
      const crowd = ease((live - 3) / 5), faint = 1.1 * (1 - crowd) + crowd * 0.62 * Math.min(1, px / 1250);
      pairs.forEach(([a, b], e) => {
        const o = e * 6, ka = glow[a] * faint, kb = glow[b] * faint;
        pos.set([point[a].x, point[a].y, point[a].z, point[b].x, point[b].y, point[b].z], o);
        col.set([tint[a].r * ka, tint[a].g * ka, tint[a].b * ka, tint[b].r * kb, tint[b].g * kb, tint[b].b * kb], o);
      });
      g.attributes.position.needsUpdate = true;
      g.attributes.color.needsUpdate = true;
    },
  };
}
