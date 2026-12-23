import * as THREE from "three";
import { onTheme, themeMix } from "../theme";

const shots = ["vyomrix-incident", "veto-mule-network", "vyomrix-attack-coverage", "carbon-ledger", "vyomrix-process-tree", "veto-command", "vyomrix-honeypot", "veto-rules", "vyomrix-hunting", "carbon-dashboard"];
const FRAME = 400, TALL = 320, SHOT = { w: 364, h: 228 };
/** The camera's distance from the photo in CSS pixels. At the photo's depth one unit is exactly one pixel. */
const FAR = 1500;

/** One strip of film: ten screens with sprocket holes cut above and below. */
async function print() {
  const el = document.createElement("canvas");
  el.width = FRAME * shots.length; el.height = TALL;
  const g = el.getContext("2d")!;
  g.fillStyle = "#0a0f15"; g.fillRect(0, 0, el.width, TALL);
  await Promise.all(shots.map((name, i) => new Promise<void>((done) => {
    const img = new Image();
    img.onload = () => {
      g.save(); g.beginPath(); g.roundRect(i * FRAME + (FRAME - SHOT.w) / 2, (TALL - SHOT.h) / 2, SHOT.w, SHOT.h, 14); g.clip();
      g.drawImage(img, i * FRAME + (FRAME - SHOT.w) / 2, (TALL - SHOT.h) / 2, SHOT.w, SHOT.h); g.restore(); done();
    };
    img.onerror = () => done();
    img.src = `/pictures/${name}-480.webp`;
  })));
  g.globalCompositeOperation = "destination-out";
  for (let x = 10; x < el.width; x += 40) for (const y of [11, TALL - 33]) { g.beginPath(); g.roundRect(x, y, 20, 22, 5); g.fill(); }
  return el;
}

const vertex = `varying vec2 vUv; varying vec3 vN; varying float vZ;
void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position, 1.); vZ = p.z + ${FAR.toFixed(1)}; gl_Position = projectionMatrix * p; }`;
const fragment = `uniform sampler2D map; uniform float run, mixT, deep; varying vec2 vUv; varying vec3 vN; varying float vZ;
void main(){
  vec4 c = texture2D(map, vec2(vUv.x + run, vUv.y)); if (c.a < .5) discard;
  vec3 ice = mix(vec3(.53, .82, .86), vec3(1., .27, .23), mixT), warm = mix(vec3(.94, .71, .36), vec3(1., .55, .45), mixT);
  float side = abs(vN.z), front = smoothstep(-deep, deep * .7, vZ);
  // In the red theme the screens lose their own blue, so the tape belongs to the page.
  float grey = dot(c.rgb, vec3(.3, .59, .11));
  vec3 col = mix(c.rgb, mix(vec3(grey), vec3(grey * 1.35, grey * .5, grey * .45), .55), mixT);
  col *= mix(.5, 2.1, front) * (.45 + .55 * side);
  col += warm * pow(1. - side, 3.) * .5;
  float rim = smoothstep(.018, .0, min(vUv.y, 1. - vUv.y));
  col = mix(col, mix(ice, warm, front) * mix(.4, 1.1, front), rim);
  gl_FragColor = vec4(col, 1.);
}`;

/** The path of the tape around a photo of this size: in from the right, behind, round the left side, across the front and away. */
function path(w: number, h: number, reach: number) {
  return new THREE.CatmullRomCurve3([
    [2.9, 0.5, -1.7], [1.5, 0.56, -1.35], [0.35, 0.5, -1.05], [-reach * 0.82, 0.3, -0.62], [-reach, 0.02, 0.05], [-reach * 0.66, -0.3, 0.5], [0, -0.48, 0.66], [0.75, -0.54, 0.5], [1.6, -0.46, 0.25], [2.9, -0.24, 0.3],
  ].map(([x, y, z]) => new THREE.Vector3(x * w, y * h, z * w)), false, "centripetal");
}

export async function startTape(el: HTMLCanvasElement, gone: () => boolean, still: boolean) {
  const host = el.parentElement!, face = host.querySelector<HTMLElement>(".hx-face")!;
  const strip = await print();
  if (gone()) return;
  const gl = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1, 100, 4000);
  camera.position.z = FAR;
  const map = new THREE.CanvasTexture(strip);
  map.wrapS = THREE.RepeatWrapping; map.anisotropy = gl.capabilities.getMaxAnisotropy();
  const ink = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, side: THREE.DoubleSide, uniforms: { map: { value: map }, run: { value: 0 }, mixT: { value: 0 }, deep: { value: 300 } } });
  const tape = new THREE.Mesh(new THREE.BufferGeometry(), ink);
  // An unseen copy of the photo's outline hides the part of the tape that is behind it.
  const mask = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false }));
  mask.renderOrder = -1;
  scene.add(mask, tape);

  let frame = 0, last = 0, seen = false, playing = !still;
  const lean = { x: 0, y: 0 };
  const draw = (now: number) => {
    frame = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    if (playing) {
      ink.uniforms.run.value = (ink.uniforms.run.value - dt * 0.011) % 1;
      tape.rotation.y += (lean.x * 0.07 - tape.rotation.y) * 0.05;
      tape.rotation.x += (lean.y * 0.05 - tape.rotation.x) * 0.05;
    }
    ink.uniforms.mixT.value = themeMix();
    gl.render(scene, camera);
    if (seen && playing) frame = requestAnimationFrame(draw); else last = 0;
  };
  const wake = () => { if (!frame && seen) frame = requestAnimationFrame(draw); };

  const fit = () => {
    const a = host.getBoundingClientRect(), b = face.getBoundingClientRect();
    const w = b.width, h = b.height, cut = Math.min(Math.max(14, innerWidth * 0.026), 38), wide = innerWidth > 900;
    gl.setPixelRatio(Math.min(devicePixelRatio, 2));
    gl.setSize(a.width, a.height, false);
    camera.aspect = a.width / a.height;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(a.height / 2 / FAR));
    camera.updateProjectionMatrix();
    const x = b.left + w / 2 - a.left - a.width / 2, y = a.height / 2 - (b.top + h / 2 - a.top);
    tape.position.set(x, y, 0); mask.position.set(x, y, 0);
    mask.geometry.dispose();
    mask.geometry = new THREE.ShapeGeometry(new THREE.Shape([[-w / 2 + cut, h / 2], [w / 2, h / 2], [w / 2, -h / 2 + cut], [w / 2 - cut, -h / 2], [-w / 2, -h / 2], [-w / 2, h / 2 - cut]].map(([p, q]) => new THREE.Vector2(p, q))));

    const curve = path(w, h, wide ? 1 : 0.7), size = w * 0.44, long = curve.getLength(), N = 260;
    const pos: number[] = [], uv: number[] = [], index: number[] = [];
    const up = new THREE.Vector3(), t = new THREE.Vector3();
    for (let i = 0; i <= N; i++) {
      const p = curve.getPointAt(i / N); curve.getTangentAt(i / N, t);
      // Leaning the strip shows a little of its face from above, as a loose reel would hang.
      up.set(0.1, 1, -0.32).addScaledVector(t, -up.dot(t)).normalize();
      for (const s of [-1, 1]) { pos.push(p.x + up.x * s * size / 2, p.y + up.y * s * size / 2, p.z + up.z * s * size / 2); uv.push(i / N * long / (size * FRAME / TALL * shots.length), (s + 1) / 2); }
      if (i < N) { const k = i * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    tape.geometry.dispose();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(index); geo.computeVertexNormals();
    tape.geometry = geo;
    ink.uniforms.deep.value = w;
    // Drawn at once, because resizing clears the canvas.
    gl.render(scene, camera);
    wake();
  };
  const size = new ResizeObserver(fit);
  size.observe(host); size.observe(face);
  const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); });
  view.observe(host);
  const repaint = onTheme(wake);
  const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { lean.x = e.clientX / innerWidth * 2 - 1; lean.y = e.clientY / innerHeight * 2 - 1; } };
  window.addEventListener("pointermove", move);
  el.dataset.state = "on";

  return {
    play(on: boolean) { playing = on; wake(); },
    stop() {
      cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); repaint(); window.removeEventListener("pointermove", move);
      tape.geometry.dispose(); mask.geometry.dispose(); mask.material.dispose(); ink.dispose(); map.dispose(); gl.dispose();
    },
  };
}
