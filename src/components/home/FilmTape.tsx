"use client";

import { useEffect, useRef, useState } from "react";

/** A film of real screens that runs behind the photo, round it and out across the front. It is decoration: every screen appears again further down. */
export function FilmTape() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const film = useRef<{ play: (on: boolean) => void } | null>(null);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    let gone = false, stop = () => {};
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) setPlaying(false);
    // Without WebGL the photo simply stands alone.
    import("./three/tape").then(async ({ startTape }) => {
      const tape = await startTape(canvas.current!, () => gone, still);
      if (gone) return tape?.stop();
      if (tape) { film.current = tape; stop = tape.stop; }
    }).catch(() => {});
    return () => { gone = true; stop(); };
  }, []);

  return (
    <>
      <canvas ref={canvas} className="hx-tape" aria-hidden="true" />
      <button type="button" className="hx-pause" aria-label={playing ? "Pause the film around the photo" : "Play the film around the photo"} onClick={() => { film.current?.play(!playing); setPlaying(!playing); }}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? "M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" : "M5 2.5 17 10 5 17.5z"} /></svg>
      </button>
    </>
  );
}
