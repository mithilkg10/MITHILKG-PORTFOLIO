import * as THREE from "three";

export const BG = 0x020408;
export const ICE = new THREE.Color("#87d2db");
export const DEEP = new THREE.Color("#1d5f73");
export const HOT = new THREE.Color("#efb45c");
export const WHITE = new THREE.Color("#ffffff");
export const STEEL = new THREE.Color("#1a2733");

export type Tone = "ice" | "hot" | "plain" | "tag";
export type Label = { text: string; at: THREE.Vector3; tone?: Tone; small?: boolean; show?: boolean;
  /** A numbered heading for one part of the drawing, with a line on what it does. It stands out during the steps in when. */
  part?: number; note?: string; when?: number[] };
/** What the camera should frame: the middle of it, then its width and height. */
export type Focus = [x: number, y: number, z: number, width: number, height: number];
/** t: seconds since start. step and p: which part of the story is playing and how far through it is (0 to 1). px: height of the picture in real pixels. look: where the pointer is, from -1 to 1. */
export type Frame = { t: number; dt: number; step: number; p: number; px: number; look: { x: number; y: number } };
export type Model = {
  root: THREE.Group;
  labels: Label[];
  /** Camera distance, height of the look point, resting tilt and the width:height the model was composed for. bloom: how far bright parts glow. right: the model stands against the left side of the screen, with this x of its own at the right edge of the canvas. */
  view: { dist: number; y?: number; tilt?: number; yaw?: number; aspect: number; sway?: number; bloom?: number; right?: number };
  /** The part being explained right now. The camera moves in on it; null shows everything. */
  focus?(step: number, p: number): Focus | null;
  tick(f: Frame): void;
};
export type Build = () => Model;

export const clamp = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => { const c = clamp(x); return c * c * (3 - 2 * c); };
/** Eased progress of p through the window a..b. */
export const span = (p: number, a: number, b: number) => ease((p - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Fixed seed, so every visit gets the same composition. */
export function random(seed = 7) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

let dot: THREE.Texture | undefined;
export function glowTexture() {
  if (dot) return dot;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff");
  r.addColorStop(0.22, "#ffffffd0");
  r.addColorStop(0.5, "#ffffff30");
  r.addColorStop(1, "#ffffff00");
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  dot = new THREE.CanvasTexture(c);
  return dot;
}

/** A cloud of glowing points whose position, colour and brightness can change every frame. */
export class Dots {
  readonly points: THREE.Points;
  readonly pos: Float32Array;
  readonly col: Float32Array;
  constructor(readonly count: number, size: number) {
    this.pos = new Float32Array(count * 3);
    this.col = new Float32Array(count * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(this.col, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({
      size: size * 1.7, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.points.frustumCulled = false;
  }
  set(i: number, p: THREE.Vector3, c: THREE.Color, k = 1) {
    this.pos.set([p.x, p.y, p.z], i * 3);
    this.col.set([c.r * k, c.g * k, c.b * k], i * 3);
  }
  done() {
    this.points.geometry.attributes.position.needsUpdate = true;
    this.points.geometry.attributes.color.needsUpdate = true;
  }
}

export const metal = (color: THREE.ColorRepresentation = STEEL, emissive: THREE.ColorRepresentation = 0x000000, k = 1) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.55, roughness: 0.42, emissive, emissiveIntensity: k });
export const glass = (color: THREE.ColorRepresentation = ICE, opacity = 0.1) =>
  new THREE.MeshStandardMaterial({ color, metalness: 0.2, roughness: 0.1, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
export const line = (color: THREE.ColorRepresentation = ICE, opacity = 0.6) =>
  new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });

export function edges(geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation = ICE, opacity = 0.6) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 20), line(color, opacity));
}

export function tube(curve: THREE.Curve<THREE.Vector3>, radius: number, material: THREE.Material, segments = 48) {
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 8), material);
}
