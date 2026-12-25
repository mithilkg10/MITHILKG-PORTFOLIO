"use client";

import { useState } from "react";
import type { Screen } from "@/lib/data/homeData";
import { Picture } from "./Picture";

const shape = { width: 2360, height: 1475 };

/** One large, sharp screen with the others as thumbnails beneath it. */
export function Screens({ of, name }: { of: Screen[]; name: string }) {
  const [view, setView] = useState(0);
  const s = of[view];
  return (
    <figure className="hx-screens">
      <Picture key={s.src} src={s.src} widths={[480, 1280, 2360]} sizes="(max-width: 1320px) 94vw, 1240px" {...shape} alt={`${name}, ${s.label} screen`} eager />
      <figcaption role="status"><b>{s.label}</b> {s.note}</figcaption>
      <div role="group" aria-label={`${name} screens`}>
        {of.map((x, i) => (
          <button key={x.src} type="button" aria-pressed={i === view} onClick={() => setView(i)}>
            <Picture src={x.src} widths={[480]} sizes="200px" {...shape} alt="" />
            <span>{x.label}</span>
          </button>
        ))}
      </div>
    </figure>
  );
}
