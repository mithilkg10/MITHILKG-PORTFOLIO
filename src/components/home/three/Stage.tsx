"use client";

import { useEffect, useRef, useState } from "react";
import { onTheme } from "../theme";
import type { Build, Label } from "./kit";

export type Step = { title: string; text: string; seconds?: number; score?: { reached: number; stopped: number };
  /** What is happening within the step. Each part starts at its share of the step's time. */
  phases?: { from: number; title: string; text: string }[] };
const HOLD = 5;

/**
 * Runs one 3D model and its story. The model loads when it is about to scroll into view, draws only
 * while visible, turns when dragged, and shows a single still when the visitor prefers reduced motion.
 */
export function Stage({ load, describe, steps, start = 0, still = start, loopFrom = 0, className = "", rail = "story" }: {
  load: () => Promise<Build>;
  describe: string;
  steps: Step[];
  start?: number;
  /** The step shown when motion is reduced. */
  still?: number;
  /** After the last step the story returns here. */
  loopFrom?: number;
  className?: string;
  /** story: numbered steps. attacks: buttons that launch one, with its result. */
  rail?: "story" | "attacks" | "none";
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const clock = useRef({ step: start, at: 0, playing: true });
  const wake = useRef<() => void>(() => {});
  const [step, setStep] = useState(start);
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ready, setReady] = useState<"wait" | "on" | "none">("wait");

  useEffect(() => {
    const host = box.current, el = canvas.current, tags = labels.current;
    if (!host || !el || !tags) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false, stop = () => {};
    if (reduced.matches) { clock.current.playing = false; clock.current.step = still; setPlaying(false); }

    const boot = async () => {
      const [build, { Engine }] = await Promise.all([load(), import("./engine")]);
      if (gone) return;
      let engine: InstanceType<typeof Engine>;
      try { engine = new Engine(el, build()); } catch { setReady("none"); return; }

      const nodes = engine.model.labels.map((l: Label) => {
        const n = document.createElement("span");
        if (l.part) {
          const [i, b, s] = ["i", "b", "small"].map((x) => n.appendChild(document.createElement(x)));
          i.textContent = String(l.part); b.textContent = l.text; s.textContent = l.note ?? "";
        } else n.textContent = l.text;
        tags.append(n);
        return n;
      });
      let frame = 0, last = 0, seen = false, shown = -1, stage = 0;
      const draw = (now: number) => {
        frame = 0;
        const c = clock.current;
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
        last = now;
        if (c.playing) {
          c.at += dt;
          if (c.at > (steps[c.step].seconds ?? HOLD)) { c.at = 0; c.step = c.step + 1 < steps.length ? c.step + 1 : loopFrom; }
        }
        if (c.step !== shown) { shown = c.step; setStep(c.step); }
        // A paused story sits near the end of its step, where the outcome is visible.
        const p = c.playing || !reduced.matches ? c.at / (steps[c.step].seconds ?? HOLD) : 0.8;
        host.parentElement!.style.setProperty("--p", p.toFixed(3));
        const ph = steps[c.step].phases?.filter((x) => p >= x.from).length ?? 0;
        if (ph !== stage) { stage = ph; setPhase(Math.max(0, ph - 1)); }
        const moving = engine.draw({ dt: c.playing ? dt : 0, step: c.step, p }, dt, reduced.matches);
        host.classList.toggle("near", engine.near > 0.9);
        engine.model.labels.forEach((l, i) => {
          const s = engine.project(l.at), on = !!l.part && (!l.when || l.when.includes(c.step));
          const x = Math.min(Math.max(s.x, 124), host.clientWidth - 124), y = Math.min(Math.max(s.y, 30), host.clientHeight - 34), off = Math.abs(x - s.x) > 60 || y !== s.y;
          // The heading of the part being explained always stays in view.
          if (on) { s.x = x; s.y = y; }
          nodes[i].style.transform = `translate(-50%,-50%) translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
          nodes[i].className = `${l.tone ?? "plain"}${l.small ? " small" : ""}${l.part ? " part" : ""}${on ? " on" : ""}`;
          nodes[i].style.opacity = l.show === false || (l.part && !on && off) ? "0" : "1";
        });
        if (seen && (c.playing || moving)) frame = requestAnimationFrame(draw);
        else last = 0;
      };
      wake.current = () => { if (!frame && seen) frame = requestAnimationFrame(draw); };

      const size = new ResizeObserver(() => { engine.resize(host.clientWidth, host.clientHeight); wake.current(); });
      size.observe(host);
      const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake.current(); });
      view.observe(host);
      const repaint = onTheme(() => wake.current());

      let grab: { x: number; y: number } | null = null;
      const down = (e: PointerEvent) => { grab = { x: e.clientX, y: e.clientY }; host.classList.add("held"); };
      const move = (e: PointerEvent) => {
        if (e.pointerType === "mouse") { engine.aim.x = e.clientX / window.innerWidth * 2 - 1; engine.aim.y = 1 - e.clientY / window.innerHeight * 2; }
        if (!grab) return;
        engine.turn((e.clientX - grab.x) * 0.006, e.pointerType === "touch" ? 0 : (e.clientY - grab.y) * 0.004);
        grab = { x: e.clientX, y: e.clientY };
        wake.current();
      };
      const up = () => { grab = null; host.classList.remove("held"); };
      host.addEventListener("pointerdown", down);
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
      const lost = () => setReady("none");
      el.addEventListener("webglcontextlost", lost);
      setReady("on");

      stop = () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        view.disconnect();
        repaint();
        host.removeEventListener("pointerdown", down);
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        el.removeEventListener("webglcontextlost", lost);
        tags.replaceChildren();
        engine.dispose();
      };
    };

    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      boot().catch(() => setReady("none"));
    }, { rootMargin: "600px 0px" });
    near.observe(host);
    return () => { gone = true; near.disconnect(); stop(); };
    // The model is fixed for the life of the component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const go = (i: number) => { Object.assign(clock.current, { step: i, at: 0 }); setStep(i); wake.current(); };
  const toggle = () => { clock.current.playing = !playing; setPlaying(!playing); wake.current(); };
  const pause = (
    <button type="button" className="hx-pause" onClick={toggle} aria-label={playing ? "Pause the model" : "Play the model"}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? "M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" : "M5 2.5 17 10 5 17.5z"} /></svg>
    </button>
  );

  const now = steps[step].phases?.[phase] ?? steps[step], score = steps[step].score;
  const caption = (
    <div className="hx-now" aria-live={playing ? "off" : "polite"}>
      <b>{rail === "story" && <i>{step + 1}</i>}{now.title}</b><p>{now.text}</p>
    </div>
  );

  return (
    <div className={`hx-stage ${className} ${playing ? "" : "paused"}`}>
      {rail === "attacks" && (
        <div className="hx-launch">
          <div role="group" aria-label="Launch an attack">
            {steps.map((s, i) => <button key={s.title} type="button" aria-pressed={i === step} onClick={() => go(i)}>{s.title}</button>)}
          </div>
          <p>{pause}<b className="hot">Reached {score?.reached}</b> <b className="ice">Stopped {score?.stopped}</b></p>
          {caption}
        </div>
      )}
      {rail === "story" && (
        <div className="hx-rail story">
          {pause}
          <ol>
            {steps.map((s, i) => (
              <li key={s.title}><button type="button" className={i < step ? "past" : undefined} aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>{s.title}</button></li>
            ))}
          </ol>
          {caption}
        </div>
      )}
      <div ref={box} className="hx-scene" data-state={ready} role="img" aria-label={describe}>
        <canvas ref={canvas} aria-hidden="true" />
        <div ref={labels} className="hx-tags" aria-hidden="true" />
      </div>
      {ready === "none" && <p className="hx-fallback">This browser cannot draw the 3D model. The steps above tell the same story.</p>}
      {rail === "none" && pause}
    </div>
  );
}
