import * as THREE from "three";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/examples/jsm/lines/LineSegmentsGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { clamp } from "./kit";

export type P = [number, number];

/** Delaunay triangulation by insertion. A few hundred points take a few milliseconds. */
export function triangulate(p: P[]) {
  const far: P[] = [[-50, -40], [50, -40], [0, 60]], all = [...p, ...far], n = p.length;
  const circle = (a: number, b: number, c: number) => {
    const [ax, ay] = all[a], [bx, by] = all[b], [cx, cy] = all[c];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), A = ax * ax + ay * ay, B = bx * bx + by * by, C = cx * cx + cy * cy;
    const x = (A * (by - cy) + B * (cy - ay) + C * (ay - by)) / d, y = (A * (cx - bx) + B * (ax - cx) + C * (bx - ax)) / d;
    return { t: [a, b, c] as [number, number, number], x, y, r: (ax - x) ** 2 + (ay - y) ** 2 };
  };
  let tris = [circle(n, n + 1, n + 2)];
  for (let i = 0; i < n; i++) {
    const rim = new Map<string, [number, number]>(), [x, y] = p[i];
    tris = tris.filter((t) => {
      if ((x - t.x) ** 2 + (y - t.y) ** 2 >= t.r) return true;
      ([[0, 1], [1, 2], [2, 0]] as const).forEach(([a, b]) => {
        const e: [number, number] = [t.t[a], t.t[b]], key = [...e].sort((m, k) => m - k).join();
        if (rim.has(key)) rim.delete(key); else rim.set(key, e);
      });
      return false;
    });
    rim.forEach(([a, b]) => tris.push(circle(a, b, i)));
  }
  return tris.map((t) => t.t).filter((t) => t.every((i) => i < n));
}

export const smooth = (pts: THREE.Vector3[], per = 4) => pts.length < 3 ? pts : new THREE.CatmullRomCurve3(pts, false, "centripetal").getPoints((pts.length - 1) * per);

/** Whether a point lies inside a closed outline. */
export const inside = (x: number, y: number, poly: P[]) => poly.reduce((hit, [ax, ay], i) => { const [bx, by] = poly[(i + 1) % poly.length]; return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !hit : hit; }, false);

/** Glowing strokes of any width, revealed in the order they were added. */
export class Strokes {
  private at: number[] = []; private col: number[] = []; private key: number[] = [];
  add(pts: THREE.Vector3[], color: (u: number) => THREE.Color, k: (u: number) => number, order: number) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const u = i / (pts.length - 1), w = (i + 1) / (pts.length - 1), a = pts[i], b = pts[i + 1];
      this.at.push(a.x, a.y, a.z, b.x, b.y, b.z);
      [u, w].forEach((q) => { const c = color(q), f = k(q); this.col.push(c.r * f, c.g * f, c.b * f); });
      this.key.push(order + u * 0.5);
    }
  }
  build(width: number, opacity = 1) {
    const order = this.key.map((_, i) => i).sort((a, b) => this.key[a] - this.key[b]);
    const pick = (src: number[]) => new Float32Array(order.flatMap((i) => src.slice(i * 6, i * 6 + 6)));
    const g = new LineSegmentsGeometry();
    g.setPositions(pick(this.at));
    g.setColors(pick(this.col));
    const m = new LineSegments2(g, new LineMaterial({ linewidth: width, worldUnits: true, vertexColors: true, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.frustumCulled = false;
    const total = order.length;
    return { mesh: m, show: (u: number) => { g.instanceCount = Math.round(total * clamp(u)); m.visible = u > 0; } };
  }
}
