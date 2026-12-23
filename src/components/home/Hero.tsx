"use client";

import Link from "next/link";
import { personal } from "@/lib/data/resume";
import { links } from "@/lib/data/homeData";
import { Picture } from "./Picture";
import { Scramble, Typed } from "./Scramble";
import { Stage } from "./three/Stage";

const board = () => import("./three/skull").then((m) => m.default);
const acts = [{ title: "Draw", text: "", seconds: 3.8 }, { title: "Watch", text: "", seconds: 60 }];
const work = ["I write detections.", "I investigate alerts.", "I design secure networks.", "I stop payment fraud.", "I build the security tools."];

export function Hero() {
  const [first, ...rest] = personal.name.split(" ");
  return (
    <section className="hx-hero" id="top">
      <div className="hx-line">
        <div className="hx-face"><Picture src="/pictures/mithil" widths={[320, 640]} sizes="(max-width: 820px) 32vw, 320px" width={640} height={800} alt={personal.name} eager /></div>
        <h1 aria-label={personal.name}><Scramble text={first} speed={6} /><br /><Scramble text={rest.join(" ")} speed={6} delay={350} /></h1>
        <Typed words={work} />
        <Stage className="hero" load={board} steps={acts} still={1} loopFrom={1} rail="none"
          describe="A danger board. A skull made of glowing lines and dots stands in front of a warning triangle with crossed bones, above a hanging sign that reads Danger. Its eyes follow the pointer." />
      </div>
      <div className="hx-lede">
        <p>Cybersecurity engineer. MSc Cyber Security Engineering at the University of Warwick, former ISRO LEOS intern, based in the UK.</p>
        <div className="hx-actions">
          <Link className="primary" href="#projects">See the projects</Link>
          <a href={links.vyomrixDemo} target="_blank" rel="noopener noreferrer">Open the live SOC demo</a>
        </div>
      </div>
      <div className="hx-tape" aria-hidden="true" />
    </section>
  );
}
