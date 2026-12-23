"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Picture } from "./Picture";
import { Scramble } from "./Scramble";
import { Cases, Hive, Journey, Pounds, Rules, Wall } from "./scenes";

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

type Shot = { label: string; short: string; big: string; title: string; text: string; link: string; href: string; art: ReactNode };
/** Six frames of ten seconds. The row under the screen says the same in brief, for anyone who does not wait. */
const shots: Shot[] = [
  { label: "Who I am", short: "MSc at Warwick, former ISRO intern", big: "Warwick", title: "MSc Cyber Security Engineering, 2026 to 2027", text: "Before that, nine weeks as an intern at ISRO LEOS and a B.Tech with a CGPA of 8.8.", link: "Experience and study", href: "#experience", art: <Journey /> },
  { label: "What I built", short: "A SOC platform with 39 rules", big: "39", title: "detection rules in a security platform I built", text: "VYOMRIX reads logs, finds the attack and helps an analyst stop it. It covers 33 ATT&CK techniques.", link: "See VYOMRIX", href: "#vyomrix", art: <Rules /> },
  { label: "What I investigated", short: "Six attacks, each with evidence", big: "6", title: "attacks run and investigated in my lab", text: "Five passed. One is marked partial, because the evidence proved only some of it.", link: "Open the cases", href: "#lab", art: <Cases /> },
  { label: "What I prevent", short: "97% of test fraud flagged", big: "97%", title: "of fraud value flagged by Veto", text: "35 readable rules score each payment and a person decides. Measured on a synthetic bank.", link: "See Veto", href: "#veto", art: <Pounds /> },
  { label: "What I research", short: "First author, accepted twice", big: "2", title: "first-author acceptances for AI cyber defence", text: "A talk at ICIICE 2026 and a book chapter. Three models score traffic and lead attackers into a decoy.", link: "Read the research", href: "#research", art: <Hive /> },
  { label: "Where I fit", short: "9 certificates, open to roles", big: "9", title: "certificates, from Google, IBM, Cisco and more", text: "I am looking for SOC, detection, incident response and security engineering roles in the UK and India.", link: "Contact me", href: "#contact", art: <Wall /> },
];

/** One minute about MKG on a cinema screen, between two film reels that never stop until the visitor asks. */
export function Reel() {
  const [playing, setPlaying] = useState(true);
  const [seen, setSeen] = useState(false);
  const [now, setNow] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  // The minute runs only while the screen is in view, so nobody arrives in the middle of it.
  useEffect(() => {
    const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.45 });
    view.observe(screen.current!);
    return () => view.disconnect();
  }, []);
  const shot = shots[now];
  return (
    <section id="profile" className={`hx-reel${playing ? "" : " paused"}${seen ? "" : " waiting"}`} aria-labelledby="profile-title">
      <Strip side="left" />
      <div className="hx-gate">
        <header>
          <h2 id="profile-title"><Scramble text="Know me in 60 seconds" /></h2>
          <button type="button" className="hx-stop" onClick={() => setPlaying(!playing)}>{playing ? "Stop the film" : "Play the film"}</button>
        </header>
        <div className="hx-screen" ref={screen} aria-live={playing ? "off" : "polite"}>
          <div key={now} className="hx-shot">
            <div>
              <p className="label">{shot.label}</p>
              <p className={/\d/.test(shot.big) ? "big" : "big word"}>{shot.big}</p>
              <h3>{shot.title}</h3>
              <p>{shot.text}</p>
              <a href={shot.href}>{shot.link}</a>
            </div>
            {shot.art}
          </div>
        </div>
        <ol className="hx-cues">
          {shots.map((s, i) => (
            <li key={s.label}>
              <button type="button" className={i < now ? "past" : undefined} aria-current={i === now ? "step" : undefined} onClick={() => setNow(i)}
                onAnimationEnd={(e) => { if (e.animationName === "hx-cue") setNow((now + 1) % shots.length); }}>
                <b>{s.label}</b><span>{s.short}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <Strip side="right" />
    </section>
  );
}
