"use client";

import { useEffect, useRef } from "react";

const VERT = `
attribute vec4 a; // seed, lane, depth, hostile (0, or trail strength 0..1)
uniform float time, dpr;
uniform vec2 res, target, mouse;
uniform vec4 band; // x0, x1, centre y, height
uniform float gate;
varying float vHot, vAlpha;
void main(){
  float hostile = step(.001, a.w);
  float speed = .022 + .03 * a.z;
  float t = fract(a.x + time * speed);
  float x = mix(band.x - 60., band.y + 60., t);
  float env = .55 + .45 * smoothstep(band.x, gate, x);
  float wave = sin(x * .0052 + time * .35 + a.y * 2.4) * .16 + sin(x * .011 - time * .22 + a.z * 6.) * .06;
  float y = band.z + (a.y * env * .5 + wave) * band.w;
  float past = step(gate, x);
  float alpha = .2 + .7 * a.z;
  if (hostile > .5) {
    float u = clamp((x - gate) / max(target.x - gate, 1.), 0., 1.);
    float e = u * u * (3. - 2. * u);
    y = mix(y, target.y + a.y * 46., e);
    alpha = mix(alpha * a.w, a.w, past) * (1. - smoothstep(.985, 1., u));
  } else {
    alpha *= 1. - past * smoothstep(gate, gate + (band.y - gate) * .7, x) * .96;
    alpha *= 1. - past * .45;
  }
  alpha *= smoothstep(band.x - 60., band.x + 90., x);
  vec2 p = vec2(x, y);
  vec2 d = p - mouse;
  float m = exp(-dot(d, d) / 9000.);
  p += normalize(d + .01) * m * 34. * (1. - hostile * past);
  vHot = hostile * past;
  vAlpha = alpha;
  gl_Position = vec4(p.x / res.x * 2. - 1., 1. - p.y / res.y * 2., 0., 1.);
  gl_PointSize = (1.1 + a.z * a.z * 2.4 + vHot * 2.4 * a.w) * dpr;
}`;
const FRAG = `
precision mediump float;
varying float vHot, vAlpha;
void main(){
  float d = length(gl_PointCoord - .5);
  float s = smoothstep(.5, .28, d);
  gl_FragColor = vec4(mix(vec3(.56,.86,.93), vec3(.94,.71,.36), vHot), 1.) * s * vAlpha;
}`;

/**
 * The hero picture: raw events stream in, pass a detection gate, and the hostile ones
 * change colour and converge on the analyst. Reads its geometry from the layout.
 */
export function SignalField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    const gl = canvas?.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!canvas || !host || !gl) return;

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      return shader;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    // Fixed seed, so every visit draws the same field.
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const data: number[] = [];
    const quiet = window.innerWidth < 760 ? 3600 : 11000;
    for (let i = 0; i < quiet; i++) data.push(rnd(), (rnd() + rnd() - 1) * 1.25, rnd(), 0);
    for (let i = 0; i < 38; i++) {
      const seed = rnd(), lane = rnd() * 2 - 1, depth = 0.35 + rnd() * 0.5;
      for (let k = 0; k < 46; k++) data.push(seed - k * 0.0021, lane, depth, Math.pow(1 - k / 46, 1.6));
    }
    const count = data.length / 4;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uTime = u("time"), uMouse = u("mouse");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, visible = true, mx = -9999, my = -9999;

    const draw = (now: number) => {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, reduced.matches ? 40 : 40 + now / 1000);
      gl.uniform2f(uMouse, mx, my);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    const loop = (now: number) => {
      draw(now);
      frame = visible && !reduced.matches ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(loop); };

    const layout = () => {
      const box = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(box.width * dpr);
      canvas.height = Math.round(box.height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const rel = (sel: string) => {
        const r = host.querySelector(sel)!.getBoundingClientRect();
        return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
      };
      const band = rel("[data-stream]"), gate = rel("[data-gate]"), face = rel("[data-target]");
      gl.uniform1f(u("dpr"), dpr);
      gl.uniform2f(u("res"), box.width, box.height);
      gl.uniform4f(u("band"), 0, box.width, band.y + band.h / 2, band.h);
      gl.uniform1f(u("gate"), gate.x);
      // Beside the portrait on wide screens, just above it on narrow ones.
      const beside = face.y < band.y + band.h - 40;
      gl.uniform2f(u("target"), beside ? face.x + 4 : face.x + face.w * 0.6, beside ? band.y + band.h / 2 : face.y - 2);
      draw(performance.now());
      start();
    };

    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      mx = e.clientX - box.left;
      my = e.clientY - box.top;
    };
    const resize = new ResizeObserver(layout);
    resize.observe(host);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    });
    seen.observe(canvas);
    if (window.matchMedia("(hover: hover)").matches) window.addEventListener("pointermove", move, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className="hx-field" aria-hidden="true" />;
}
