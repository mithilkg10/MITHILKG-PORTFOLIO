import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { themeMix } from "../theme";
import { BG, type Frame, type Model } from "./kit";

/**
 * The models are painted once, in blue and amber. For the red theme this last pass repaints the finished picture:
 * bright blue and grey become warm white, dark blue becomes deep red, and amber becomes full red.
 */
const theme = {
  uniforms: { tDiffuse: { value: null }, mixed: { value: 0 } },
  vertexShader: "varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float mixed; varying vec2 at;
    void main() {
      vec4 c = texture2D(tDiffuse, at);
      float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)), lean = (c.b - c.r) / max(hi, 0.002);
      vec3 cool = mix(vec3(hi, hi * 0.16, hi * 0.18), vec3(hi * 1.09, hi * 0.93, hi * 0.9), smoothstep(0.42, 0.92, hi));
      vec3 warm = vec3(hi * 1.08, mix(lo, c.g, 0.12) * 0.75, lo * 0.72);
      vec3 red = mix(cool, warm, smoothstep(0.02, 0.4, -lean));
      gl_FragColor = vec4(mix(c.rgb, red, mixed), c.a);
    }`,
};

export class Engine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private grade = new ShaderPass(theme);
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
    this.composer.addPass(this.grade);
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
    // A model that lives on the left edge shows only what stands to the right of its centre line.
    const { edge } = this.model.view;
    if (edge !== undefined) this.camera.setViewOffset(w, h, w / 2 - h * edge, 0, w, h);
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
    this.grade.uniforms.mixed.value = themeMix();
    this.grade.enabled = themeMix() > 0;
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
    this.grade.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
