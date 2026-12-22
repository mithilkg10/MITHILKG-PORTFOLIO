"use client";

import { useEffect, useRef, useState } from "react";

const HEX = "0123456789ABCDEF";
const noise = () => HEX[Math.floor(Math.random() * HEX.length)];

/**
 * Text that decrypts from hex when it scrolls into view. The real words stay in the page and hold
 * the layout, so nothing jumps and screen readers never meet the scrambled letters.
 */
export function Scramble({ text, speed = 26, delay = 0 }: { text: string; speed?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cover, setCover] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const run = () => {
      const start = performance.now() + delay;
      timer = window.setInterval(() => {
        const done = Math.floor((performance.now() - start) / 1000 * speed);
        if (done >= text.length) { window.clearInterval(timer); setCover(null); return; }
        setCover([...text].map((c, i) => (c === " " || i < done ? c : noise())).join(""));
      }, 40);
    };
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { view.disconnect(); run(); } }, { rootMargin: "0px 0px -8% 0px" });
    view.observe(el);
    return () => { view.disconnect(); window.clearInterval(timer); };
  }, [text, speed, delay]);

  const real = text.split(" "), hex = cover?.split(" ");
  return (
    <span ref={ref} className={hex ? "hx-scramble on" : "hx-scramble"}>
      {real.map((word, i) => (
        <span key={i} className="w"><span className="r">{word}</span>{hex && <span className="c" aria-hidden="true">{hex[i]}</span>}{i < real.length - 1 ? " " : ""}</span>
      ))}
    </span>
  );
}

/** Types each phrase, holds it, deletes it and moves on. */
export function Typed({ words }: { words: string[] }) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let word = 0, n = 0, back = false, timer = 0;
    const next = () => {
      n += back ? -1 : 1;
      setText(words[word].slice(0, n));
      let wait = back ? 32 : 70;
      if (!back && n === words[word].length) { back = true; wait = 2000; }
      else if (back && n === 0) { back = false; word = (word + 1) % words.length; wait = 260; }
      timer = window.setTimeout(next, wait);
    };
    timer = window.setTimeout(next, 900);
    return () => window.clearTimeout(timer);
  }, [words]);
  return <p className="hx-typed"><span className="sr-only">{words.join(". ")}</span><span aria-hidden="true">{text}<i /></span></p>;
}

/** Lifts its content into place the first time it is reached. Anything already on screen stays put. */
export function Rise({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.classList.add("below");
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.remove("below"); view.disconnect(); } }, { rootMargin: "0px 0px -6% 0px" });
    view.observe(el);
    return () => view.disconnect();
  }, []);
  return <div ref={ref} className={`hx-rise ${className}`}>{children}</div>;
}
