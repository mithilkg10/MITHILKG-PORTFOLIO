"use client";

import { useState, type ReactNode } from "react";
import { experience } from "@/lib/data/portfolioOverrides";
import { education } from "@/lib/data/resume";
import { Picture } from "./Picture";
import { Scramble } from "./Scramble";

const signs = {
  key: <><circle cx="50" cy="51" r="8" /><path d="M50 59v23M50 71h9M50 80h7" /></>,
  bug: <><ellipse cx="50" cy="66" rx="9" ry="13" /><path d="M50 53v26M41 62l-9-5M59 62l9-5M41 68H30M59 68h11M42 75l-8 6M58 75l8 6M46 54l-4-6M54 54l4-6" /></>,
  path: <><circle cx="34" cy="76" r="5" /><circle cx="50" cy="52" r="5" /><circle cx="66" cy="76" r="5" /><path d="M37 71l10-15M53 56l10 15M39 76h22" /></>,
  card: <><rect x="33" y="56" width="34" height="23" rx="3" /><path d="M33 64h34M39 73h8" /></>,
  mules: <><circle cx="50" cy="66" r="6" /><circle cx="34" cy="78" r="3.5" /><circle cx="66" cy="78" r="3.5" /><circle cx="50" cy="46" r="3.5" /><path d="M50 60V50M45 70l-8 6M55 70l8 6" /></>,
  link: <><path d="M46 62l-7 7a6.5 6.5 0 0 0 9 9l5-5M54 70l7-7a6.5 6.5 0 0 0-9-9l-5 5M44 54l-3-6M57 78l3 6" /></>,
};
/* Frames wait outside the visible strip, where lazy pictures would never load, so these small ones load at once. */
type Frame = [sign: keyof typeof signs, danger: string, screen: string];
/** Each danger sign is followed by the screen of the tool that answers it. */
const reels: Record<"left" | "right", Frame[]> = {
  left: [["key", "Brute force", "vyomrix-honeypot"], ["bug", "Malware", "vyomrix-process-tree"], ["path", "Intrusion", "vyomrix-incident"]],
  right: [["card", "Fraud", "veto-command"], ["mules", "Mule accounts", "veto-mule-network"], ["link", "Tampering", "carbon-ledger"]],
};

function Strip({ side }: { side: "left" | "right" }) {
  return (
    <div className={`hx-strip ${side}`} aria-hidden="true">
      <div>
        {[0, 1].flatMap((copy) => reels[side].flatMap(([sign, danger, screen]) => [
          <figure key={`${copy}${sign}`} className="sign">
            <svg viewBox="0 0 100 92"><path className="tri" d="M50 7 94 86H6Z" /><g>{signs[sign]}</g></svg>
            <figcaption>{danger}</figcaption>
          </figure>,
          <figure key={`${copy}${screen}`}><Picture src={`/pictures/${screen}`} widths={[480]} sizes="200px" width={480} height={300} alt="" eager /></figure>,
        ]))}
      </div>
    </div>
  );
}

const isro = experience[0];
const facts: { label: string; title: string; text: ReactNode; href: string }[] = [
  { label: "Studying", title: "MSc Cyber Security Engineering", text: "University of Warwick, 2026 – 2027", href: "#experience" },
  { label: "Worked at", title: "ISRO LEOS", text: `${isro.role}, ${isro.period.replaceAll(" ", "\u00a0")}`, href: "#experience" },
  { label: "Built", title: "A security operations platform", text: "VYOMRIX runs 39 detection rules, from first log to contained attack", href: "#vyomrix" },
  { label: "Investigated", title: "Six cases in my own lab", text: "Each with its evidence, its result and its limits", href: "#lab" },
  { label: "Researched", title: "First author, accepted at ICIICE 2026", text: "A multi-agent AI framework for cyber defence", href: "#research" },
  { label: "Graduated", title: "B.Tech Information Science", text: `${education.institution}, CGPA\u00a0${education.cgpa}`, href: "#experience" },
];

/** The short version of the whole page, framed by two film reels that never stop until the visitor asks. */
export function Reel() {
  const [playing, setPlaying] = useState(true);
  return (
    <section id="profile" className={playing ? "hx-reel" : "hx-reel paused"} aria-labelledby="profile-title">
      <Strip side="left" />
      <div className="hx-gate">
        <h2 id="profile-title"><Scramble text="For every danger, an answer I built" /></h2>
        <p>I work in security operations and detection engineering. This is my record in six lines, and each one opens the detail.</p>
        <ul>
          {facts.map((f) => (
            <li key={f.label}><a href={f.href}><span>{f.label}</span><b>{f.title}</b><small>{f.text}</small></a></li>
          ))}
        </ul>
        <div className="hx-actions">
          <a className="primary" href="#contact">Contact me</a>
          <button type="button" className="hx-stop" onClick={() => setPlaying(!playing)}>{playing ? "Stop the film" : "Play the film"}</button>
        </div>
      </div>
      <Strip side="right" />
    </section>
  );
}
