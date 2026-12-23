"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One line that starts at the photo, runs down the edge of the page and turns into the drawing of every section.
 * It lights up as far as the visitor has read. Elements join it with data-line: start, screen, stop or end.
 */
export function SignalLine() {
  const box = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState({ w: 0, h: 0, d: "" });

  useEffect(() => {
    const flow = box.current!.parentElement!, lit = box.current!.querySelector<HTMLElement>(".lit")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measure = () => {
      const page = flow.getBoundingClientRect(), w = flow.clientWidth;
      /** The points where the line meets each element, as data-join asks: shares of its width and height. */
      const at = (name: string) => Array.from(flow.querySelectorAll(`[data-line=${name}]`), (e) => {
        const r = e.getBoundingClientRect(), [jx, jy] = (e.getAttribute("data-join") ?? "1,0.5").split(",").map(Number);
        return { x: r.left - page.left + r.width * jx, y: r.top - page.top + r.height * jy, top: r.top - page.top, bottom: r.bottom - page.top, mid: r.left - page.left + r.width / 2 };
      });
      const [start] = at("start"), [screen] = at("screen"), [end] = at("end");
      if (!start || !screen || !end) return;
      // The trunk keeps to the middle of the right margin.
      const x = Math.round((screen.x + w) / 2), bend = Math.min(48, (x - screen.x) * 1.6);
      const join = (to: { x: number; y: number }) => `M${x} ${to.y - bend}Q${x} ${to.y} ${x - bend} ${to.y}H${to.x}`;
      const leave = (from: { x: number; y: number }) => `M${from.x} ${from.y}H${x - bend}Q${x} ${from.y} ${x} ${from.y + bend}V${end.y - bend}`;
      // On a phone the photo sits above the text, so the line goes straight to the margin instead of down through the words.
      const opening = window.innerWidth > 900 ? `M${start.mid} ${start.bottom}V${screen.top}${leave(screen)}` : leave(start) + join(screen);
      setLine({ w, h: Math.round(page.height), d: opening + [...at("stop"), end].map(join).join("") });
    };
    let frame = 0;
    const read = () => { frame = 0; lit.style.height = still ? "100%" : `${Math.max(0, window.innerHeight * 0.62 - flow.getBoundingClientRect().top)}px`; };
    const scroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    const size = new ResizeObserver(() => { measure(); read(); });
    size.observe(flow);
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { size.disconnect(); window.removeEventListener("scroll", scroll); cancelAnimationFrame(frame); };
  }, []);

  const drawing = <svg width={line.w} height={line.h}><path d={line.d} /></svg>;
  return <div ref={box} className="hx-signal" aria-hidden="true">{drawing}<div className="lit">{drawing}</div></div>;
}
