import Link from "next/link";
import { personal } from "@/lib/data/resume";
import { links } from "@/lib/data/homeData";
import { FilmTape } from "./FilmTape";
import { Picture } from "./Picture";
import { Scramble, Typed } from "./Scramble";

const work = ["I write detections.", "I investigate alerts.", "I design secure networks.", "I stop payment fraud.", "I build the security tools."];
const wins = [["39", "detection rules in my own SIEM", "#vyomrix"], ["6", "lab attacks investigated", "#lab"], ["2", "first-author research acceptances", "#research"], ["9", "certificates earned", "#certifications"]];

/** Who, what level and what for, readable before anything is scrolled or pressed. */
export function Hero() {
  const [first, ...rest] = personal.name.split(" ");
  return (
    <section className="hx-hero" id="top">
      <h1 aria-label={personal.name}><Scramble text={first} speed={6} /><br /><Scramble text={rest.join(" ")} speed={6} delay={350} /></h1>
      <Typed words={work} />
      <div className="hx-face"><Picture src="/pictures/mithil" widths={[320, 640]} sizes="(max-width: 900px) 32vw, 340px" width={640} height={800} alt={personal.name} eager /></div>
      <div className="hx-lede">
        <div>
          <h2>Cybersecurity engineer for SOC, detection and incident response</h2>
          <p>MSc at the University of Warwick, former ISRO LEOS intern, open to roles in the UK and India.</p>
        </div>
        <dl className="hx-wins">{wins.map(([n, what, href]) => <div key={what}><dt><a href={href}>{what}</a></dt><dd>{n}</dd></div>)}</dl>
        <div className="hx-actions">
          <Link className="primary" href="#profile">Know me in 60 seconds</Link>
          <a href={links.vyomrixDemo} target="_blank" rel="noopener noreferrer">Open the live SOC demo</a>
        </div>
      </div>
      <FilmTape />
    </section>
  );
}
