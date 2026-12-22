import * as THREE from "three";
import { DEEP, Dots, HOT, ICE, clamp, ease, metal, mix, span, v, type Label, type Model } from "./kit";

const S = 0.5;
const hex = (q: number, r: number) => v(S * Math.sqrt(3) * (q + r / 2), 0, S * 1.5 * r);

/** ABHEDYA as a hive: traffic crosses the comb, three scoring cells judge it, and a suspect is led into the honeypot. */
export default function honeycomb(): Model {
  const root = new THREE.Group();
  const cells: { q: number; r: number; at: THREE.Vector3 }[] = [];
  const M = 8;
  for (let q = -M; q <= M; q++) for (let r = Math.max(-M, -q - M); r <= Math.min(M, -q + M); r++) cells.push({ q, r, at: hex(q, r) });
  const geo = new THREE.CylinderGeometry(S * 0.93, S * 0.93, 1, 6);
  const mesh = new THREE.InstancedMesh(geo, metal(0xffffff), cells.length);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  root.add(mesh);
  // Outline of every cell top, moved with its cell.
  const rimPos = new Float32Array(cells.length * 36), rimCol = new Float32Array(cells.length * 36);
  const rg = new THREE.BufferGeometry();
  rg.setAttribute("position", new THREE.BufferAttribute(rimPos, 3));
  rg.setAttribute("color", new THREE.BufferAttribute(rimCol, 3));
  const rims = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  rims.frustumCulled = false;
  root.add(rims);

  const judges = [hex(-1, -1), hex(1, -2), hex(0, 1)], pot = hex(3, 0), entry = hex(-7, 3);
  const route = new THREE.CatmullRomCurve3([entry, hex(-4, 2), hex(-2, 0.5), hex(0, -0.7), hex(1.6, -0.6), pot].map((p) => p.clone().setY(1.25)));
  const dots = new Dots(300, 0.2);
  root.add(dots.points);
  const labels: Label[] = [
    { text: "XGBoost", at: judges[0].clone().setY(2.1) }, { text: "CNN-LSTM", at: judges[1].clone().setY(2.1) }, { text: "Deep Q-Network", at: judges[2].clone().setY(2.1) },
    { text: "Honeypot", at: pot.clone().setY(2.3), tone: "hot" },
  ];
  const m = new THREE.Matrix4(), c = new THREE.Color(), q = v(0, 0, 0), low = new THREE.Color(0x0c1a22), night = new THREE.Color(0x020408);
  const spiral = (i: number) => i / 180;

  return {
    root, labels,
    view: { dist: 17, y: 0.2, tilt: 0.62, yaw: -0.25, aspect: 1.15, sway: 0.24 },
    tick({ t, step, p }) {
      const judge = step === 1 ? span(p, 0.05, 0.3) : step === 2 ? 1 - span(p, 0.4, 0.9) : step === 0 ? 0 : 0;
      const lure = step > 2 ? 1 : step === 2 ? span(p, 0.1, 0.8) : 0;
      const trapped = step === 3 ? 1 : step === 2 ? span(p, 0.65, 0.95) : 0;
      const head = step === 0 ? mix(0, 0.3, ease(p)) : step === 1 ? mix(0.3, 0.55, ease(p)) : mix(0.55, 1, lure);
      const suspect = route.getPoint(head);
      labels[0].show = labels[1].show = labels[2].show = step === 1 || step === 2;
      labels.slice(0, 3).forEach((l) => { l.tone = "ice"; });
      cells.forEach((cell, i) => {
        const far = cell.at.length(), wave = Math.sin(far * 0.9 - t * 1.1) * 0.5 + 0.5;
        const near = Math.max(0, 1 - Math.hypot(cell.at.x - suspect.x, cell.at.z - suspect.z) / 1.7) * (1 - trapped);
        const j = judges.some((x) => x.distanceTo(cell.at) < 0.1) ? judge : 0;
        const dp = cell.at.distanceTo(pot), isPot = dp < 0.1, wall = dp > 0.1 && dp < 1.1 ? 1 : 0;
        const ripple = trapped * Math.max(0, 1 - Math.abs(((t * 1.6) % 5) - dp) * 1.2) * 0.8;
        let h = 0.25 + wave * 0.35 + near * 0.35 + j * 1.15 + wall * (0.4 + trapped * 0.75);
        if (isPot) h = 0.16;
        h *= 1 - ease((far - 5) / 3) * 0.6;
        m.makeScale(1, h, 1).setPosition(cell.at.x, h / 2, cell.at.z);
        mesh.setMatrixAt(i, m);
        const hot = clamp(near + (isPot || wall ? 0.35 + trapped * 0.65 : 0) + ripple * 0.7), fade = 1 - ease((far - 2.8) / 3) * 0.99;
        c.copy(low).lerp(DEEP, wave * 0.55 * fade).lerp(ICE, j).lerp(HOT, hot * 0.5).lerp(night, 1 - fade);
        mesh.setColorAt(i, c);
        c.copy(DEEP).lerp(ICE, wave * 0.6 + j).lerp(HOT, hot).multiplyScalar(fade * (0.5 + wave * 0.4 + hot * 0.8 + j));
        for (let e = 0; e < 6; e++) for (let s = 0; s < 2; s++) {
          const a = (e + s) / 6 * Math.PI * 2, o = i * 36 + e * 6 + s * 3;
          rimPos[o] = cell.at.x + Math.sin(a) * S * 0.93; rimPos[o + 1] = h + 0.01; rimPos[o + 2] = cell.at.z + Math.cos(a) * S * 0.93;
          rimCol[o] = c.r; rimCol[o + 1] = c.g; rimCol[o + 2] = c.b;
        }
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      rg.attributes.position.needsUpdate = rg.attributes.color.needsUpdate = true;
      for (let i = 0; i < 300; i++) {
        if (i < 60) { // the suspect and its trail
          const k = Math.max(0, head - i * 0.0035);
          dots.set(i, route.getPoint(k), HOT, 1.7 * (1 - i / 60) * (1 - trapped));
        } else if (i < 180) { // ordinary traffic
          const row = (i % 12) - 5.5, u = (spiral(i * 37 % 180) + t * 0.05) % 1;
          q.set(mix(-6.5, 6.5, u), 1.15 + Math.sin(u * 9 + i) * 0.12, row * 0.8);
          dots.set(i, q, ICE, 0.7 * clamp(u * 6) * clamp((1 - u) * 6) * clamp(1.4 - Math.abs(row) / 6));
        } else { // what the decoy records
          const u = ((i - 180) / 120 + t * 0.12) % 1, a = u * 16 + i;
          q.set(pot.x + Math.cos(a) * 0.32 * (1 - u * 0.4), 0.2 + u * 2, pot.z + Math.sin(a) * 0.32 * (1 - u * 0.4));
          dots.set(i, q, HOT, trapped * 1.1 * (1 - u));
        }
      }
      dots.done();
    },
  };
}
