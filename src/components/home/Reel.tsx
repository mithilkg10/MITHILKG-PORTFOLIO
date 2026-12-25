"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Scramble } from "./Scramble";
import { Strip } from "./Tape";
import { Cases, Hive, Journey, Pounds, Rules, Wall } from "./scenes";

type Shot = { label: string; short: string; big: string; title: string; text: string; link: string; href: string; art: ReactNode };
/** Six frames of ten seconds. The row under the screen says the same in brief, for anyone who does not wait. */
const shots: Shot[] = [
  { label: "Who I am", short: "MSc at Warwick, former ISRO intern", big: "Warwick", title: "MSc Cyber Security Engineering, 2026 to 2027", text: "Before that, nine weeks as an intern at ISRO LEOS and a B.Tech with a CGPA of 8.8.", link: "Experience and study", href: "#experience", art: <Journey /> },
  { label: "What I built", short: "A security platform with 39 rules", big: "39", title: "detection rules in a security platform I built", text: "VYOMRIX reads logs, finds the attack and helps an analyst stop it. It covers 33 ATT&CK techniques.", link: "See VYOMRIX", href: "#vyomrix", art: <Rules /> },
  { label: "What I investigated", short: "Six attacks, each with evidence", big: "6", title: "attacks run and investigated in my lab", text: "Five passed. One is marked partial, because the evidence proved only some of it.", link: "Open the cases", href: "#lab", art: <Cases /> },
  { label: "What I prevent", short: "97% of test fraud flagged", big: "97%", title: "of fraud value flagged by Veto", text: "35 readable rules score each payment and a person decides. Measured on a synthetic bank.", link: "See Veto", href: "#veto", art: <Pounds /> },
  { label: "What I research", short: "First author, accepted twice", big: "2", title: "first-author acceptances for AI cyber defence", text: "A talk at ICIICE 2026 and a book chapter. Three models score traffic and lead attackers into a decoy.", link: "Read the research", href: "#research", art: <Hive /> },
  { label: "Where I fit", short: "Open to roles across cyber security", big: "9", title: "certificates, from Google, IBM, Cisco and more", text: "I am open to cyber security roles across the UK: secure systems, networks, applications, identity, risk, and detection and response.", link: "Contact me", href: "#contact", art: <Wall /> },
];

/** One minute about MKG, in six drawings that follow each other, between two strips of film. */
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
