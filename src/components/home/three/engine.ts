import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { BG, type Frame, type Model } from "./kit";

export class Engine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private env: THREE.Texture;
  private yaw = 0; private pitch = 0; private vyaw = 0; private vpitch = 0;
  private t = 0; private width = 1; private height = 1; private ratio: number;
  private slow = 0;
  private look = { x: 0, y: 0 };
  /** Where the pointer is on the page, from -1 to 1. The model eases towards it. */
  readonly aim = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement, readonly model: Model) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    this.ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.75 : 2);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.scene.background = new THREE.Color(BG);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.env;
    this.scene.environmentIntensity = 0.3;
    const key = new THREE.DirectionalLight(0xbfefff, 1.5);
    key.position.set(4, 9, 6);
    const rim = new THREE.DirectionalLight(0x6366f1, 0.9);
    rim.position.set(-7, 3, -6);
    this.scene.add(key, rim, model.root);
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), model.view.bloom ?? 0.55, 0.42, model.view.bloom ? 0.82 : 0.5);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.width = w;
    this.height = h;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.ratio);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  turn(x: number, y: number) { this.vyaw = x; this.vpitch = y; this.yaw += x; this.pitch = Math.max(-0.5, Math.min(0.6, this.pitch + y)); }

  /** Draws one frame and reports whether a drag is still coasting. */
  draw(f: Omit<Frame, "t" | "px" | "look">, real: number) {
    this.t += f.dt;
    this.yaw += this.vyaw; this.pitch = Math.max(-0.5, Math.min(0.6, this.pitch + this.vpitch));
    this.vyaw *= 0.92; this.vpitch *= 0.9;
    // Ease a turned model back towards its composed view.
    this.pitch *= 0.995;
    const { dist, y = 0, tilt = 0, yaw = 0, aspect, sway = 0.22 } = this.model.view;
    this.look.x += (this.aim.x - this.look.x) * 0.05; this.look.y += (this.aim.y - this.look.y) * 0.05;
    this.model.tick({ ...f, look: this.look, t: this.t, px: Math.min(this.width, this.height) * this.ratio });
    const a = yaw + this.yaw + Math.sin(this.t * 0.16) * sway, b = tilt + this.pitch;
    const d = dist * Math.max(1, aspect / this.camera.aspect);
    this.camera.position.set(Math.sin(a) * Math.cos(b) * d, y + Math.sin(b) * d, Math.cos(a) * Math.cos(b) * d);
    this.camera.lookAt(0, y, 0);
    this.composer.render();
    // Slower devices get fewer pixels before they get fewer frames.
    this.slow = real > 0.03 ? this.slow + 1 : Math.max(0, this.slow - 1);
    if (this.slow > 25 && this.ratio > 0.8) { this.ratio *= 0.75; this.slow = 0; this.resize(this.width, this.height); }
    return Math.abs(this.vyaw) + Math.abs(this.vpitch) > 0.0004;
  }

  project(p: THREE.Vector3) {
    const q = this.model.root.localToWorld(p.clone()).project(this.camera);
    return { x: (q.x + 1) / 2 * this.width, y: (1 - q.y) / 2 * this.height };
  }

  dispose() {
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => x.dispose());
    });
    this.env.dispose();
    this.bloom.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
