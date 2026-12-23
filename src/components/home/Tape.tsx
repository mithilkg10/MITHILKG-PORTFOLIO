"use client";

import { useEffect, useRef, useState } from "react";
import { Picture } from "./Picture";

const signs = {
  key: <><circle cx="50" cy="51" r="8" /><path d="M50 59v23M50 71h9M50 80h7" /></>,
  bug: <><ellipse cx="50" cy="66" rx="9" ry="13" /><path d="M50 53v26M41 62l-9-5M59 62l9-5M41 68H30M59 68h11M42 75l-8 6M58 75l8 6M46 54l-4-6M54 54l4-6" /></>,
  path: <><circle cx="34" cy="76" r="5" /><circle cx="50" cy="52" r="5" /><circle cx="66" cy="76" r="5" /><path d="M37 71l10-15M53 56l10 15M39 76h22" /></>,
  card: <><rect x="33" y="56" width="34" height="23" rx="3" /><path d="M33 64h34M39 73h8" /></>,
  mules: <><circle cx="50" cy="66" r="6" /><circle cx="34" cy="78" r="3.5" /><circle cx="66" cy="78" r="3.5" /><circle cx="50" cy="46" r="3.5" /><path d="M50 60V50M45 70l-8 6M55 70l8 6" /></>,
  link: <><path d="M46 62l-7 7a6.5 6.5 0 0 0 9 9l5-5M54 70l7-7a6.5 6.5 0 0 0-9-9l-5 5M44 54l-3-6M57 78l3 6" /></>,
  shell: <path d="M37 55l11 10-11 10M52 77h13" />,
  clock: <><circle cx="50" cy="65" r="14" /><path d="M50 57v8l6 4" /></>,
  lock: <><rect x="38" y="62" width="24" height="18" rx="2" /><path d="M43 62v-6a7 7 0 0 1 14 0v6" /></>,
  web: <><rect x="34" y="55" width="32" height="24" rx="2" /><path d="M34 62h32M46 67l-4 4 4 4M54 67l4 4-4 4" /></>,
  out: <path d="M50 48v22M42 62l8 8 8-8M35 70v10h30V70" />,
};
type Frame = [sign: keyof typeof signs, danger: string, screen: string];
/** Each danger sign is followed by a screen from the tools that answer it. */
const reels: Record<"left" | "right" | "across", Frame[]> = {
  left: [["key", "Brute force", "vyomrix-honeypot"], ["bug", "Malware", "vyomrix-process-tree"], ["path", "Intrusion", "vyomrix-incident"]],
  right: [["card", "Fraud", "veto-command"], ["mules", "Mule accounts", "veto-mule-network"], ["link", "Tampering", "carbon-ledger"]],
  across: [["key", "Brute force", "vyomrix-honeypot"], ["shell", "PowerShell", "vyomrix-process-tree"], ["clock", "Scheduled task", "vyomrix-hunting"], ["lock", "Credential access", "vyomrix-incident"], ["web", "Web attack", "vyomrix-firewall"], ["out", "Data theft", "vyomrix-attack-coverage"]],
};

/** A strip of film that never ends. Frames wait outside the visible strip, where lazy pictures would never load, so they load as soon as the strip is drawn. */
export function Strip({ side }: { side: keyof typeof reels }) {
  const wide = side === "across";
  return (
    <div className={`hx-strip ${side}`} data-line={side === "right" ? "start" : undefined} aria-hidden="true">
      <div>
        {[0, 1].flatMap((copy) => reels[side].flatMap(([sign, danger, screen]) => [
          <figure key={`${copy}${sign}`} className="sign">
            <svg viewBox="0 0 100 92"><path className="tri" d="M50 7 94 86H6Z" /><g>{signs[sign]}</g></svg>
            <figcaption>{danger}</figcaption>
          </figure>,
          <figure key={`${copy}${screen}`}><Picture src={`/pictures/${screen}`} widths={wide ? [480, 1280] : [480]} sizes={wide ? "320px" : "200px"} width={480} height={300} alt="" eager /></figure>,
        ]))}
      </div>
    </div>
  );
}

/** The tape once more, across the whole page, with the six attacks that the lab investigates next. */
export function TapeAcross() {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    const view = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); view.disconnect(); } }, { rootMargin: "1200px 0px" });
    view.observe(box.current!);
    return () => view.disconnect();
  }, []);
  return (
    <div ref={box} className={playing ? "hx-across" : "hx-across paused"}>
      {near && <Strip side="across" />}
      <button type="button" className="hx-pause" aria-label={playing ? "Pause the tape" : "Play the tape"} onClick={() => setPlaying(!playing)}>
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={playing ? "M5 3h3.5v14H5zM11.5 3H15v14h-3.5z" : "M5 2.5 17 10 5 17.5z"} /></svg>
      </button>
    </div>
  );
}
