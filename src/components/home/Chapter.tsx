"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Scramble } from "./Scramble";

/** Opens a section: words on the left, one drawing on the right that builds itself when it is reached.
    join is the point of the drawing, as shares of its width and height, where the line down the page arrives. */
export function Chapter({ title, art, join, children }: { title: string; art: ReactNode; join: [x: number, y: number]; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add("wait");
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.remove("wait"); view.disconnect(); } }, { threshold: 0.3 });
    view.observe(el);
    return () => view.disconnect();
  }, []);
  return (
    <header className="hx-head">
      <div>
        <h2><Scramble text={title} /></h2>
        {children}
      </div>
      <div ref={box} className="art" data-line="stop" data-join={join.join()}>{art}</div>
    </header>
  );
}
