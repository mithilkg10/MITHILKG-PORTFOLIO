"use client";

import Image from "next/image";
import { useState } from "react";
import type { Screen } from "@/lib/data/homeData";

/** One large, sharp screen with the others as thumbnails beneath it. */
export function Screens({ of, name }: { of: Screen[]; name: string }) {
  const [view, setView] = useState(0);
  const s = of[view];
  return (
    <figure className="hx-screens">
      <Image key={s.src} src={s.src} alt={`${name}, ${s.label} screen`} width={2360} height={1475} quality={92} sizes="(max-width: 1320px) 94vw, 1240px" />
      <figcaption role="status"><b>{s.label}</b> {s.note}</figcaption>
      <div role="group" aria-label={`${name} screens`}>
        {of.map((x, i) => (
          <button key={x.src} type="button" aria-pressed={i === view} onClick={() => setView(i)}>
            <Image src={x.src} alt="" width={2360} height={1475} sizes="(max-width: 700px) 32vw, 200px" />
            <span>{x.label}</span>
          </button>
        ))}
      </div>
    </figure>
  );
}
